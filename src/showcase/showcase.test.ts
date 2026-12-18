import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DIE_TYPES,
  ORC_SHADER_PRESETS,
  SWARM_BODY_FLOATS,
  blendLoadedDieRotation,
  extractFrustumPlanes,
  getFoundryWasmKernel,
  getTopFaceFromQuaternion,
  mat4LookAt,
  mat4Multiply,
  mat4Perspective,
  quatFromEulerXYZ,
} from '../orc-dice-foundry';
import {
  REWORKED_SHADER_IDS,
  buildMatrixGrid,
  getMatrixShadersForGroup,
} from './matrixGrid';
import { computeLoadedBlendAlpha, resolveLoadedTargetValue } from './loadedLanding';
import {
  CRIT_SFX_THEMES,
  DIE_SOUND_PROFILES,
  TRAY_SURFACES,
  getDieAcousticScale,
} from './soundEngine';
import { DiceSwarmEngine } from './swarmEngine';
import {
  DEFAULT_SETS_POD_GEOM,
  FULL_SET_DIE_TYPES,
  SETS_GRID_ID,
  SETS_GRID_SCHEMA_VERSION,
  buildSetsGridSnapshot,
  computeSetRollTotal,
  deserializeSetsGrid,
  generateUniqueSetRollPlan,
  serializeSetsGrid,
} from './setsGrid';
import { createTumbleButton3DMesh, createTumbleButtonAtlas } from './setsGrid3dButton';

test('Showcase Matrix Grid layout builder paginates reworked shaders, guards colliding axes, and emits edge-softness steps', () => {
  const reworked = getMatrixShadersForGroup('reworked');
  assert.equal(reworked.length, REWORKED_SHADER_IDS.length);
  assert.equal(reworked.length, 28);

  const page0 = buildMatrixGrid({
    rowAxis: 'shaders',
    colAxis: 'intensities',
    filterGroup: 'reworked',
    page: 0,
    rowsPerPage: 4,
    activeShaderId: 'dragon-heart',
    activeProfile: 'soft-blend',
    activeDieType: 'd20',
    activeIntensity: 1.0,
    activeEdgeSoftness: 0.72,
  });
  assert.equal(page0.totalPages, 7);
  assert.equal(page0.cells.length, 16);

  const galleryAll = buildMatrixGrid({
    rowAxis: 'shaders',
    colAxis: 'single',
    filterGroup: 'all',
    page: 0,
    showAll: true,
    activeShaderId: 'dragon-heart',
    activeProfile: 'soft-blend',
    activeDieType: 'd20',
    activeIntensity: 1.0,
    activeEdgeSoftness: 0.72,
  });
  assert.equal(galleryAll.isGallery, true);
  assert.equal(galleryAll.cells.length, 48);
  assert.equal(galleryAll.gridCols, 8);
  assert.equal(galleryAll.gridRows, 6);
});

test('Showcase DiceSwarmEngine simulates 5,000 dice, bounces, sleeps, and packs dual-bucket LOD cleanly', async () => {
  const wasm = await getFoundryWasmKernel();
  const swarm = new DiceSwarmEngine();
  const fit = swarm.populate(wasm, 5000, 'd20', ORC_SHADER_PRESETS.length);
  assert.equal(swarm.getCount(), 5000);
  assert.ok(fit.dist > 30 && fit.bound >= 44);

  swarm.tumbleAll(wasm);
  assert.equal(swarm.isAwake(), true);
  assert.equal(swarm.step(wasm, 1 / 60), 5000);
  assert.ok(wasm.swarmBodies[1] > 0.4);

  swarm.populate(wasm, 1, 'd20', ORC_SHADER_PRESETS.length);
  wasm.swarmBodies[1] = 3.0;
  wasm.swarmBodies[9] = 0;
  wasm.swarmBodies[15] = 1.0;
  let awake = 1;
  for (let s = 0; s < 360 && awake > 0; s++) {
    awake = wasm.stepSwarmBodies(1, 1 / 60, -30, 50, 0.35, 0.82);
  }
  assert.equal(awake, 0);

  swarm.populate(wasm, 5000, 'd20', ORC_SHADER_PRESETS.length);
  const proj = new Float32Array(16);
  const view = new Float32Array(16);
  const vp = new Float32Array(16);
  const planes = new Float32Array(24);
  mat4Perspective(proj, (45 * Math.PI) / 180, 16 / 9, 0.2, 480, false);
  mat4LookAt(view, 0, 95, 130, 0, 0, 0, 0, 1, 0);
  mat4Multiply(vp, proj, view);
  extractFrustumPlanes(vp, false, planes);

  const pack = swarm.packVisibleInstances(wasm, planes, 0, 95, 130, 140, 0.72, 0);
  assert.ok(pack.totalVisible > 4000);
  assert.ok(pack.nearCount > 0 && pack.farCount > 0);

  swarm.regridAll(wasm);
  assert.equal(swarm.isAwake(), false);
  assert.equal(wasm.swarmBodies[SWARM_BODY_FLOATS * 0 + 15], 0);
});

test('Showcase loaded-die visual landing resolves targets and aligns all 7 polyhedra cleanly at alpha=1', () => {
  assert.equal(resolveLoadedTargetValue('d20', 'off', 20), undefined);
  assert.equal(resolveLoadedTargetValue('d20', 'max', 5), 20);
  assert.equal(resolveLoadedTargetValue('d20', 'min', 5), 1);
  assert.equal(resolveLoadedTargetValue('d20', 'custom', 17), 17);
  assert.equal(resolveLoadedTargetValue('d100', 'max', 50), 0);
  assert.equal(resolveLoadedTargetValue('d100', 'min', 50), 10);
  assert.equal(resolveLoadedTargetValue('d100', 'custom', 73), 70);

  // Blend curve stays 0 during fast tumble and hits 1.0 when settled
  const fastAlpha = computeLoadedBlendAlpha(8.0, 9.0, 0, 0.2);
  const slowAlpha = computeLoadedBlendAlpha(0.9, 0.8, 0.05, 1.0);
  const settledAlpha = computeLoadedBlendAlpha(0.02, 0.02, 0.28, 1.6);
  assert.equal(fastAlpha, 0);
  assert.ok(slowAlpha > 0 && slowAlpha < 1);
  assert.equal(settledAlpha, 1);

  const arbitraryQ = quatFromEulerXYZ(0.91, -1.27, 0.44);
  for (const dieType of DIE_TYPES) {
    for (const mode of ['max', 'min'] as const) {
      const target = resolveLoadedTargetValue(dieType, mode, 1);
      assert.notEqual(target, undefined);
      const landedQ = blendLoadedDieRotation(dieType, arbitraryQ, target!, 1.0);
      const reading = getTopFaceFromQuaternion(dieType, landedQ);
      assert.equal(reading.value, target, `expected ${dieType} (${mode}) to land on ${target}, got ${reading.value}`);
    }
  }
});

test('Showcase AAA SFX catalog covers all 48 presets with 10 acoustic materials, 6 tray surfaces, and 5 crit themes', () => {
  assert.equal(DIE_SOUND_PROFILES.length, 10);
  assert.equal(TRAY_SURFACES.length, 6);
  assert.equal(CRIT_SFX_THEMES.length, 5);

  const validSounds = new Set(DIE_SOUND_PROFILES.map((p) => p.id));
  const usedSounds = new Set<string>();
  for (const preset of ORC_SHADER_PRESETS) {
    assert.ok(validSounds.has(preset.sound), `preset ${preset.id} uses unknown sound class ${preset.sound}`);
    usedSounds.add(preset.sound);
  }
  assert.ok(usedSounds.size >= 9, `expected presets to span rich acoustic variety, got ${usedSounds.size}`);

  // Physical size scaling: d4 is higher pitched & lighter than d20
  const d4Scale = getDieAcousticScale('d4');
  const d20Scale = getDieAcousticScale('d20');
  assert.ok(d4Scale.pitch > d20Scale.pitch);
  assert.ok(d4Scale.mass < d20Scale.mass);
});

test('Showcase Gigantic Dice Sets Grid builds all 48x7=336 serialized dice sets and round-trips JSON losslessly', () => {
  const snap = buildSetsGridSnapshot({
    filterGroup: 'all',
    profile: 'soft-blend',
    edgeSoftness: 0.72,
    decalStyle: 'serif',
    symbolPack: 'numerals',
    serializedAt: '2026-01-01T00:00:00.000Z',
  });

  assert.equal(snap.schemaVersion, SETS_GRID_SCHEMA_VERSION);
  assert.equal(snap.gridId, SETS_GRID_ID);
  assert.equal(snap.layout.totalSets, ORC_SHADER_PRESETS.length);
  assert.equal(snap.layout.totalSets, 48);
  assert.equal(snap.layout.totalDice, 48 * 7);
  assert.equal(snap.sets.length, 48);

  const serialIds = new Set<string>();
  const dieIds = new Set<string>();
  for (const s of snap.sets) {
    assert.ok(/^SET-\d{2}$/.test(s.serialId), `unexpected serialId ${s.serialId}`);
    serialIds.add(s.serialId);
    assert.equal(s.dice.length, FULL_SET_DIE_TYPES.length);
    assert.deepEqual(
      s.dice.map((d) => d.dieType),
      [...FULL_SET_DIE_TYPES],
    );
    assert.equal(s.rollTotal, computeSetRollTotal(s.dice));
    for (const d of s.dice) {
      dieIds.add(d.dieId);
      const qLen = Math.hypot(d.quat[0], d.quat[1], d.quat[2], d.quat[3]);
      assert.ok(Math.abs(qLen - 1) < 1e-4, `quaternion not unit length for ${d.dieId}`);
    }
  }
  assert.equal(serialIds.size, 48);
  assert.equal(dieIds.size, 336);

  // Full JSON round-trip
  const json = serializeSetsGrid(snap, false);
  const parsed = deserializeSetsGrid(json);
  assert.ok(parsed, 'expected deserializeSetsGrid to return a valid snapshot');
  assert.equal(parsed.sets.length, 48);
  assert.equal(parsed.layout.totalDice, 336);
  assert.equal(parsed.sets[0].serialId, 'SET-01');
  assert.equal(parsed.sets[47].serialId, 'SET-48');
  assert.equal(parsed.sets[0].dice[6].dieId, 'SET-01-d20');

  // Rejects corrupted payloads cleanly
  assert.equal(deserializeSetsGrid('{not-json'), null);
  assert.equal(deserializeSetsGrid(JSON.stringify({ schemaVersion: '9.9.9' })), null);
});

test('Showcase Sets Grid roll planner generates distinct seeds, SO(3) orientations, and trajectories on every roll', () => {
  const snap = buildSetsGridSnapshot({
    filterGroup: 'all',
    profile: 'soft-blend',
    edgeSoftness: 0.72,
    decalStyle: 'serif',
    symbolPack: 'numerals',
  });
  const set0 = snap.sets[0];
  const homes0 = set0.dice.map((d) => ({
    dieType: d.dieType,
    homeX: d.homePos[0],
    homeY: d.homePos[1],
    homeZ: d.homePos[2],
  }));

  // Consecutive rolls on the exact same set must never repeat
  const seeds = new Set<number>();
  const signatures = new Set<string>();
  let prevSeed = 0;
  for (let r = 1; r <= 12; r++) {
    const plan = generateUniqueSetRollPlan({
      setIndex: set0.setIndex,
      serialId: set0.serialId,
      centerX: set0.centerX,
      centerZ: set0.centerZ,
      diceHomes: homes0,
      rollNonce: r,
      previousSeed: prevSeed,
      entropyBits: (0x9e3779b9 ^ Math.imul(r, 0x85ebca6b)) >>> 0,
    });
    assert.equal(plan.dice.length, 7);
    assert.notEqual(plan.seed, prevSeed);
    seeds.add(plan.seed);
    prevSeed = plan.seed;

    const sig = plan.dice
      .map(
        (d) =>
          `${d.startQuat.x.toFixed(3)},${d.startQuat.y.toFixed(3)},${d.startQuat.z.toFixed(3)},${d.startQuat.w.toFixed(3)}|${d.linVel.map((v) => v.toFixed(2)).join(',')}`,
      )
      .join(';');
    signatures.add(sig);

    for (const d of plan.dice) {
      const qLen = Math.hypot(d.startQuat.x, d.startQuat.y, d.startQuat.z, d.startQuat.w);
      assert.ok(Math.abs(qLen - 1) < 1e-4);
      assert.ok(d.startPos[1] >= 1.0 && d.linVel[1] > 1.0);
    }
  }
  assert.equal(seeds.size, 12);
  assert.equal(signatures.size, 12);

  // Tumble-all across all 48 sets produces 48 distinct seeds and staggered delays
  const allSeeds = new Set<number>();
  for (let i = 0; i < snap.sets.length; i++) {
    const s = snap.sets[i];
    const plan = generateUniqueSetRollPlan({
      setIndex: s.setIndex,
      serialId: s.serialId,
      centerX: s.centerX,
      centerZ: s.centerZ,
      diceHomes: s.dice.map((d) => ({
        dieType: d.dieType,
        homeX: d.homePos[0],
        homeY: d.homePos[1],
        homeZ: d.homePos[2],
      })),
      rollNonce: 1,
      previousSeed: 0,
      entropyBits: 0x12345678,
      delaySec: i * 0.015,
    });
    allSeeds.add(plan.seed);
  }
  assert.equal(allSeeds.size, 48);
});

test('Showcase 3D Tumble push-button mesh and V-carve play atlas bake cleanly with finite normals and UVs', async () => {
  const wasm = await getFoundryWasmKernel();
  const mesh = createTumbleButton3DMesh();
  assert.ok(mesh.vertexCount >= 100);
  assert.equal(mesh.vertices.length, mesh.vertexCount * 13);
  assert.ok(mesh.wireIndices.length >= 60 * 2);
  assert.ok(mesh.boundsMax[1] > mesh.boundsMin[1]);
  for (let i = 0; i < mesh.vertices.length; i++) {
    assert.ok(Number.isFinite(mesh.vertices[i]), `non-finite vertex float at ${i}`);
  }

  const atlas = createTumbleButtonAtlas(wasm);
  assert.equal(atlas.width, 256);
  assert.equal(atlas.height, 256);
  assert.equal(atlas.decalRgba.length, 256 * 256 * 4);
  assert.equal(atlas.normalRgba.length, 256 * 256 * 4);
  let carvedPixels = 0;
  for (let i = 0; i < atlas.decalRgba.length; i += 4) {
    if (atlas.decalRgba[i] > 120) carvedPixels++;
  }
  assert.ok(carvedPixels > 2500, `expected carved ▶ play glyph pixels, got ${carvedPixels}`);
});

