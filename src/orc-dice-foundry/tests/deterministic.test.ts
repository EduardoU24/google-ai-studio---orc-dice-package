import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DIE_TYPES,
  DiceVisualDriver,
  EDiceQualityTier,
  EDiceRenderBucket,
  blendLoadedDieRotation,
  composeVisualMatrix4,
  computeLoadedDieAlignment,
  extractFrustumPlanes,
  getFaceTowardDirection,
  getFoundryWasmKernel,
  getPolyhedronBlueprint,
  getTopFaceFromQuaternion,
  isSphereInFrustum,
  mat4Invert,
  mat4LookAt,
  mat4Multiply,
  mat4Perspective,
  quatFromEulerXYZ,
  quaternionForFaceToward,
  quaternionForFaceUp,
  quaternionForValueUp,
  rayPlaneYIntersect,
  raySphereIntersect,
  readDieFaceValue,
  STATIC_VERTEX_FLOATS,
  TRAY_INNER_RADIUS,
  TRAY_SIDES,
  TRAY_WALL_ANGLE_OFFSET,
  buildTrayGeometryBundle,
  seededRange,
  seededUnit,
  unprojectScreenRay,
  type IDiceInstance,
} from '../index';

function collectPackageTsFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'tests') continue;
      collectPackageTsFiles(full, out);
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      out.push(full);
    }
  }
  return out;
}

test('package source enforces zero non-deterministic clocks/RNG, zero React/Three/Rapier, and zero as any / as unknown', () => {
  const pkgRoot = path.resolve(import.meta.dirname, '..');
  const files = collectPackageTsFiles(pkgRoot);
  assert.ok(files.length >= 16, 'package contains expected TypeScript modules');

  const forbidden: Array<[string, RegExp]> = [
    ['Math.random', /\bMath\.random\s*\(/],
    ['Date.now', /\bDate\.now\s*\(/],
    ['performance.now', /\bperformance\.now\s*\(/],
    ['as any cast', /\bas\s+any\b/],
    ['as unknown cast', /\bas\s+unknown\b/],
    ['React import', /from\s+['"]react['"]/],
    ['Three.js import', /from\s+['"]three['"]/],
    ['Rapier import', /from\s+['"]@dimforge\/rapier3d-compat['"]/],
    ['showcase cross-import', /from\s+['"][^'"]*showcase/],
  ];

  for (const file of files) {
    const rel = path.relative(pkgRoot, file);
    const src = fs.readFileSync(file, 'utf8');
    for (const [label, rx] of forbidden) {
      assert.equal(rx.test(src), false, `Forbidden ${label} found in ${rel}`);
    }
  }
});

test('all 7 polyhedral dice blueprints have exact face counts and unit outward normals', () => {
  const expectedSides: Record<string, number> = {
    d4: 4,
    d6: 6,
    d8: 8,
    d10: 10,
    d100: 10,
    d12: 12,
    d20: 20,
  };

  for (const dieType of DIE_TYPES) {
    const bp = getPolyhedronBlueprint(dieType);
    assert.equal(bp.faces.length, expectedSides[dieType], `${dieType} face count`);
    assert.equal(bp.packedFaceNormals.length, bp.faces.length * 3, `${dieType} packed normals`);
    assert.ok(bp.convexHullVertices.length >= 12, `${dieType} convex hull verts`);
    for (const face of bp.faces) {
      const len = Math.hypot(face.normal[0], face.normal[1], face.normal[2]);
      assert.ok(Math.abs(len - 1) < 1e-4, `${dieType} normal unit length`);
      const outward =
        face.normal[0] * face.center[0] +
        face.normal[1] * face.center[1] +
        face.normal[2] * face.center[2];
      assert.ok(outward > 0, `${dieType} face ${face.label} outward normal`);
    }
  }
});

test('WASM compute kernel matches CPU twins for quaternion matrices, face readout, and V-carve Sobel normals', async () => {
  const wasm = await getFoundryWasmKernel();
  assert.ok(wasm.memoryBytes >= 12 * 1024 * 1024, 'WASM linear memory pre-allocated');

  const mat = new Float32Array(16);
  for (const dieType of DIE_TYPES) {
    const bp = getPolyhedronBlueprint(dieType);
    for (let i = 0; i < bp.faces.length; i++) {
      const q = quaternionForFaceUp(dieType, i);
      wasm.writeModelMatrix(1.5, 2.25, -0.75, q.x, q.y, q.z, q.w, 1.0, mat);
      assert.ok(Math.abs(mat[12] - 1.5) < 1e-5);
      assert.ok(Math.abs(mat[13] - 2.25) < 1e-5);
      assert.ok(Math.abs(mat[14] - -0.75) < 1e-5);
      assert.ok(Math.abs(mat[15] - 1.0) < 1e-5);

      const wasmFace = wasm.findBestFaceIndex(
        bp.packedFaceNormals,
        bp.faces.length,
        q.x,
        q.y,
        q.z,
        q.w,
        bp.readMode === 'apex-up',
      );
      const jsRead = readDieFaceValue(dieType, q);
      assert.equal(wasmFace, i, `${dieType} WASM face ${i}`);
      assert.equal(jsRead.faceIndex, i, `${dieType} JS face ${i}`);
    }
  }

  // Sobel V-carve atlas verification
  const w = 16;
  const h = 16;
  const hRgba = new Uint8Array(w * h * 4);
  const iRgba = new Uint8Array(w * h * 4);
  const oRgba = new Uint8Array(w * h * 4);
  for (let p = 0; p < w * h; p++) {
    hRgba[p * 4] = 224;
    hRgba[p * 4 + 3] = 255;
  }
  for (let y = 6; y < 10; y++) {
    for (let x = 6; x < 10; x++) {
      const idx = (y * w + x) * 4;
      hRgba[idx] = 24;
      iRgba[idx] = 255;
    }
  }
  const { decalRgba, normalRgba } = wasm.bakeVCarveAtlas(w, h, hRgba, iRgba, oRgba, 2.35);
  assert.equal(normalRgba[0], 128);
  assert.equal(normalRgba[2], 255);
  assert.notEqual(normalRgba[(7 * w + 5) * 4], 128, 'Sobel wall normal tilted');
  assert.equal(decalRgba[(7 * w + 7) * 4], 255);
});

test('orientation & loaded-die shortest-arc alignment work deterministically across all 7 die types', () => {
  for (const dieType of DIE_TYPES) {
    const bp = getPolyhedronBlueprint(dieType);
    for (let faceIdx = 0; faceIdx < bp.faces.length; faceIdx++) {
      const face = bp.faces[faceIdx];
      const qUp = quaternionForValueUp(dieType, face.value, 0.73);
      const reading = getTopFaceFromQuaternion(dieType, qUp);
      assert.equal(reading.value, face.value);
      assert.ok(reading.alignmentDot > 0.999);

      const targetDir = [0.6, 0.5, -0.6245] as const;
      const qCam = quaternionForFaceToward(dieType, faceIdx, targetDir);
      const toward = getFaceTowardDirection(dieType, qCam, targetDir);
      assert.equal(toward.faceIndex, faceIdx);
      assert.ok(toward.alignmentDot > 0.999);
    }

    const tilted = quatFromEulerXYZ(1.13, -0.82, 2.07);
    const desired = bp.faces[bp.faces.length - 1].value;
    const aligned = computeLoadedDieAlignment(dieType, tilted, desired);
    assert.ok(Number.isFinite(aligned.angleRadians) && aligned.angleRadians >= 0 && aligned.angleRadians <= Math.PI + 1e-4);
    assert.equal(getTopFaceFromQuaternion(dieType, aligned.targetQuat).value, desired);

    const blended1 = blendLoadedDieRotation(dieType, tilted, desired, 1.0);
    assert.equal(getTopFaceFromQuaternion(dieType, blended1).value, desired);

    const mat = composeVisualMatrix4([1.5, 2.5, -3.5], blended1, 1.25);
    assert.equal(mat[12], 1.5);
    assert.equal(mat[13], 2.5);
    assert.equal(mat[14], -3.5);
    assert.equal(mat[15], 1.0);
  }
});

test('mat4Invert, unprojectScreenRay, ray intersections, and frustum culling match WebGPU [0,1] and symmetric [-1,1] clip conventions', () => {
  for (const zeroToOne of [true, false]) {
    const proj = new Float32Array(16);
    const view = new Float32Array(16);
    const vp = new Float32Array(16);
    const invVp = new Float32Array(16);
    const planes = new Float32Array(24);
    const origin = new Float32Array(3);
    const dir = new Float32Array(3);
    const hit = new Float32Array(3);

    mat4Perspective(proj, (45 * Math.PI) / 180, 16 / 9, 0.2, 120, zeroToOne);
    mat4LookAt(view, 0, 10, 14, 0, 0, 0, 0, 1, 0);
    mat4Multiply(vp, proj, view);
    assert.equal(mat4Invert(invVp, vp), true);

    unprojectScreenRay(invVp, 0, 0, zeroToOne, origin, dir);
    assert.ok(raySphereIntersect(origin[0], origin[1], origin[2], dir[0], dir[1], dir[2], 0, 0, 0, 0.8) > 0);
    assert.equal(raySphereIntersect(origin[0], origin[1], origin[2], dir[0], dir[1], dir[2], 25, 0, 0, 0.8), -1);
    assert.equal(rayPlaneYIntersect(origin[0], origin[1], origin[2], dir[0], dir[1], dir[2], 0, hit), true);
    assert.ok(Math.abs(hit[0]) < 1e-3 && Math.abs(hit[2]) < 1e-3);

    extractFrustumPlanes(vp, zeroToOne, planes);
    assert.equal(isSphereInFrustum(planes, 0, 0, 0, 0.8), true);
    assert.equal(isSphereInFrustum(planes, 0, 20, 40, 0.8), false);
    assert.equal(isSphereInFrustum(planes, 60, 0, 0, 0.8), false);
  }
});

test('seededUnit, seededRange, and DiceVisualDriver are bit-deterministic and motion=0 holds animation still', () => {
  assert.equal(seededUnit(42), seededUnit(42));
  assert.notEqual(seededUnit(42), seededUnit(43));
  const r = seededRange(1337, 2.0, 5.0);
  assert.ok(r >= 2.0 && r <= 5.0);

  const makeMockDie = (seed: number): IDiceInstance => ({
    id: `d-${seed}`,
    dieType: 'd20',
    recipeId: 'surface.blood-glass',
    presetId: 'blood-glass',
    seed,
    position: [0, 0.8, 0],
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: 1,
    profile: 'soft-blend',
    edgeSoftness: 0.72,
    decalStyle: 'serif',
    inkFinish: 'auto',
    symbolPack: 'numerals',
    faceOverrides: {},
    interiorCore: 'auto',
    labelVfx: 'auto',
    loadedBlendAlpha: 0,
    agitation: 0.9,
    sloshPhase: 1.25,
    localGravity: [0, 1, 0],
    critStrength: 0,
    critColor: [1, 0.85, 0.35],
    critMode: 0,
    wireframe: false,
    priority: 60,
    cost: 20,
    bucket: EDiceRenderBucket.Hero,
    spawnOrder: 1,
  });

  const driverA = new DiceVisualDriver();
  const driverB = new DiceVisualDriver();
  const dieA = makeMockDie(999);
  const dieB = makeMockDie(999);

  for (let i = 1; i <= 10; i++) {
    driverA.tick([dieA], { seconds: i * 0.016, dt: 0.016, motion: 1, quality: EDiceQualityTier.Balanced });
    driverB.tick([dieB], { seconds: i * 0.016, dt: 0.016, motion: 1, quality: EDiceQualityTier.Balanced });
  }
  assert.equal(dieA.agitation, dieB.agitation);
  assert.equal(dieA.sloshPhase, dieB.sloshPhase);
  assert.equal(driverA.getVisualTime(), driverB.getVisualTime());

  // motion = 0 freezes visual clock and sloshPhase
  const frozenTime = driverA.getVisualTime();
  const frozenPhase = dieA.sloshPhase;
  const frozenAgitation = dieA.agitation;
  driverA.tick([dieA], { seconds: 99.0, dt: 0.05, motion: 0, quality: EDiceQualityTier.Low });
  assert.equal(driverA.getVisualTime(), frozenTime);
  assert.equal(dieA.sloshPhase, frozenPhase);
  assert.equal(dieA.agitation, frozenAgitation);
  assert.equal(driverA.getQuality(), EDiceQualityTier.Low);
});

test('hexagonal purple velvet tray geometry has 6 sides, finite unit normals, and valid velvet/leather buffers', () => {
  assert.equal(TRAY_SIDES, 6);
  assert.ok(Math.abs(TRAY_WALL_ANGLE_OFFSET - Math.PI / 6) < 1e-6);
  assert.ok(TRAY_INNER_RADIUS > 5.0);

  const tray = buildTrayGeometryBundle();
  assert.ok(tray.feltMesh.vertexCount > 48, 'felt mesh includes hex floor, 6 velvet walls, top roll & corner folds');
  assert.ok(tray.woodMesh.vertexCount > 120, 'leather shell includes outer walls, top rim, base & 6 pinched corner ears');
  assert.ok(tray.brassMesh.vertexCount > 400, 'silver snap rivets built for all 6 corners');
  assert.equal(tray.feltTexture.width, 1024);
  assert.equal(tray.feltTexture.height, 1280);
  assert.equal(tray.feltTexture.rgba.byteLength, 1024 * 1280 * 4);
  assert.equal(tray.woodTexture.rgba.byteLength, tray.woodTexture.width * tray.woodTexture.height * 4);

  // Verify every emitted vertex across felt, leather, and snap buttons has finite coordinates & unit normals
  for (const mesh of [tray.feltMesh, tray.woodMesh, tray.brassMesh]) {
    assert.equal(mesh.vertexCount % 3, 0);
    assert.equal(mesh.vertices.length, mesh.vertexCount * STATIC_VERTEX_FLOATS);
    for (let i = 0; i < mesh.vertexCount; i++) {
      const o = i * STATIC_VERTEX_FLOATS;
      for (let k = 0; k < STATIC_VERTEX_FLOATS; k++) {
        assert.ok(Number.isFinite(mesh.vertices[o + k]), `finite vertex float at ${i}:${k}`);
      }
      const nLen = Math.hypot(mesh.vertices[o + 3], mesh.vertices[o + 4], mesh.vertices[o + 5]);
      assert.ok(Math.abs(nLen - 1) < 1e-3, `unit normal length ${nLen}`);
    }
  }
});

