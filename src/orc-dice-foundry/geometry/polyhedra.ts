/**
 * Zero-dependency exact mathematical polyhedral dice geometry generator.
 * Generates interleaved GPU vertex buffers (pos3, norm3, uv2, edgeMask1, tangent4 = 13 f32s)
 * with true beveled chamfers, 3D recessed face plaques (`monolith`), split gemstone facets (`gemcut`),
 * convex-hull vertices for Rapier3D WASM physics, and wireframe edge indices.
 */

import {
  Quat,
  Vec3,
  quatFromUnitVectors,
  quatMultiply,
  quatRotateVec3,
} from '../math/mat4';
import {
  DieType,
  FaceManifestEntry,
  MODEL_PROFILES,
  ModelProfileId,
  ORCFaceManifest,
} from '../data/presets';

export interface PolyhedronFaceDef {
  vertices: number[]; // indices in CCW order viewed from outside
  value: number;
  label: string;
  normal: Vec3;
  center: Vec3;
  up: Vec3;
}

export interface PolyhedronBlueprint {
  dieType: DieType;
  sides: number;
  radius: number;
  readMode: 'top-face' | 'apex-up';
  vertices: Vec3[];
  faces: PolyhedronFaceDef[];
  packedFaceNormals: Float32Array;
  convexHullVertices: Float32Array;
}

/**
 * Interleaved vertex stride: 13 floats (52 bytes) per vertex:
 *   [0..2]  position (vec3)
 *   [3..5]  normal   (vec3)
 *   [6..7]  uv       (vec2)
 *   [8]     edgeMask (f32)
 *   [9..12] tangent  (vec4: xyz + handedness sign)
 */
export const DIE_VERTEX_FLOATS = 13;
export const DIE_VERTEX_STRIDE_BYTES = DIE_VERTEX_FLOATS * 4;

export interface DieMeshData {
  dieType: DieType;
  profile: ModelProfileId;
  vertices: Float32Array;
  vertexCount: number;
  faceVertexCount: number;
  bevelVertexCount: number;
  wireIndices: Uint16Array;
  boundsMin: Vec3;
  boundsMax: Vec3;
}

function vSub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function vAdd(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function vScale(a: Vec3, s: number): Vec3 {
  return [a[0] * s, a[1] * s, a[2] * s];
}

function vDot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function vCross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function vLen(a: Vec3): number {
  return Math.hypot(a[0], a[1], a[2]);
}

function vNorm(a: Vec3): Vec3 {
  const len = vLen(a) || 1;
  return [a[0] / len, a[1] / len, a[2] / len];
}

function normalizeAll(verts: Vec3[], radius: number): Vec3[] {
  return verts.map((v) => vScale(vNorm(v), radius));
}

function packBlueprintArrays(
  vertices: Vec3[],
  faces: PolyhedronFaceDef[],
): { packedFaceNormals: Float32Array; convexHullVertices: Float32Array } {
  const packedFaceNormals = new Float32Array(faces.length * 3);
  for (let i = 0; i < faces.length; i++) {
    packedFaceNormals[i * 3] = faces[i].normal[0];
    packedFaceNormals[i * 3 + 1] = faces[i].normal[1];
    packedFaceNormals[i * 3 + 2] = faces[i].normal[2];
  }
  const convexHullVertices = new Float32Array(vertices.length * 3);
  for (let i = 0; i < vertices.length; i++) {
    convexHullVertices[i * 3] = vertices[i][0];
    convexHullVertices[i * 3 + 1] = vertices[i][1];
    convexHullVertices[i * 3 + 2] = vertices[i][2];
  }
  return { packedFaceNormals, convexHullVertices };
}

function buildFaceDef(verts: Vec3[], indices: number[], value: number, label: string): PolyhedronFaceDef {
  let cx = 0;
  let cy = 0;
  let cz = 0;
  for (const idx of indices) {
    cx += verts[idx][0];
    cy += verts[idx][1];
    cz += verts[idx][2];
  }
  const center: Vec3 = [cx / indices.length, cy / indices.length, cz / indices.length];

  const p0 = verts[indices[0]];
  const p1 = verts[indices[1]];
  const p2 = verts[indices[2]];
  let n = vNorm(vCross(vSub(p1, p0), vSub(p2, p0)));
  let ordered = [...indices];
  if (vDot(n, center) < 0) {
    ordered = [...indices].reverse();
    n = vScale(n, -1);
  }

  const toV0 = vSub(verts[ordered[0]], center);
  const proj = vSub(toV0, vScale(n, vDot(toV0, n)));
  const up = vNorm(proj);

  return { vertices: ordered, value, label, normal: n, center, up };
}

function createD4Blueprint(radius: number): PolyhedronBlueprint {
  const raw: Vec3[] = [
    [1, 1, 1],
    [-1, -1, 1],
    [-1, 1, -1],
    [1, -1, -1],
  ];
  const vertices = normalizeAll(raw, radius * 1.12);
  const faceIndices = [
    [1, 2, 3],
    [0, 3, 2],
    [0, 1, 3],
    [0, 2, 1],
  ];
  const values = [1, 2, 3, 4];
  const faces = faceIndices.map((idx, i) => buildFaceDef(vertices, idx, values[i], String(values[i])));
  return {
    dieType: 'd4',
    sides: 4,
    radius: radius * 1.12,
    readMode: 'apex-up',
    vertices,
    faces,
    ...packBlueprintArrays(vertices, faces),
  };
}

function createD6Blueprint(radius: number): PolyhedronBlueprint {
  const s = radius * 0.72;
  const vertices: Vec3[] = [
    [-s, -s, -s],
    [s, -s, -s],
    [s, s, -s],
    [-s, s, -s],
    [-s, -s, s],
    [s, -s, s],
    [s, s, s],
    [-s, s, s],
  ];
  const spec: Array<[number[], number]> = [
    [[3, 2, 6, 7], 6],
    [[0, 4, 5, 1], 1],
    [[4, 7, 6, 5], 2],
    [[0, 1, 2, 3], 5],
    [[1, 5, 6, 2], 3],
    [[0, 3, 7, 4], 4],
  ];
  const faces = spec.map(([idx, val]) => buildFaceDef(vertices, idx, val, String(val)));
  return {
    dieType: 'd6',
    sides: 6,
    radius,
    readMode: 'top-face',
    vertices,
    faces,
    ...packBlueprintArrays(vertices, faces),
  };
}

function createD8Blueprint(radius: number): PolyhedronBlueprint {
  const raw: Vec3[] = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ];
  const vertices = normalizeAll(raw, radius * 1.05);
  const spec: Array<[number[], number]> = [
    [[2, 4, 0], 1],
    [[3, 1, 5], 8],
    [[2, 0, 5], 3],
    [[3, 4, 1], 6],
    [[2, 5, 1], 5],
    [[3, 0, 4], 4],
    [[2, 1, 4], 7],
    [[3, 5, 0], 2],
  ];
  const faces = spec.map(([idx, val]) => buildFaceDef(vertices, idx, val, String(val)));
  return {
    dieType: 'd8',
    sides: 8,
    radius: radius * 1.05,
    readMode: 'top-face',
    vertices,
    faces,
    ...packBlueprintArrays(vertices, faces),
  };
}

function createTrapezohedronBlueprint(dieType: 'd10' | 'd100', radius: number): PolyhedronBlueprint {
  const R = radius * 0.98;
  const poleY = R * 1.06;
  const cos36 = Math.cos(Math.PI / 5);
  const h = poleY * ((1 - cos36) / (1 + cos36));
  const eqR = R * 0.98;

  const vertices: Vec3[] = [
    [0, poleY, 0],
    [0, -poleY, 0],
  ];
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * Math.PI) / 5;
    vertices.push([Math.cos(a) * eqR, h, Math.sin(a) * eqR]);
  }
  for (let i = 0; i < 5; i++) {
    const a = ((i + 0.5) * 2 * Math.PI) / 5;
    vertices.push([Math.cos(a) * eqR, -h, Math.sin(a) * eqR]);
  }

  const upperValues = [1, 3, 5, 7, 9];
  const lowerValues = [8, 0, 2, 4, 6];
  const faces: PolyhedronFaceDef[] = [];
  for (let i = 0; i < 5; i++) {
    const u0 = 2 + i;
    const u1 = 2 + ((i + 1) % 5);
    const l0 = 7 + i;
    const val = upperValues[i];
    const displayVal = dieType === 'd100' ? val * 10 : val === 0 ? 10 : val;
    const label = dieType === 'd100' ? String(val * 10).padStart(2, '0') : String(val);
    faces.push(buildFaceDef(vertices, [0, u1, l0, u0], displayVal, label));
  }
  for (let i = 0; i < 5; i++) {
    const l0 = 7 + i;
    const l1 = 7 + ((i + 1) % 5);
    const u1 = 2 + ((i + 1) % 5);
    const val = lowerValues[i];
    const displayVal = dieType === 'd100' ? val * 10 : val === 0 ? 10 : val;
    const label = dieType === 'd100' ? String(val * 10).padStart(2, '0') : String(val);
    faces.push(buildFaceDef(vertices, [1, l0, u1, l1], displayVal, label));
  }

  return {
    dieType,
    sides: 10,
    radius: R,
    readMode: 'top-face',
    vertices,
    faces,
    ...packBlueprintArrays(vertices, faces),
  };
}

function createD12Blueprint(radius: number): PolyhedronBlueprint {
  const phi = (1 + Math.sqrt(5)) / 2;
  const invPhi = 1 / phi;
  const raw: Vec3[] = [
    [-1, -1, -1], [-1, -1, 1], [-1, 1, -1], [-1, 1, 1],
    [1, -1, -1], [1, -1, 1], [1, 1, -1], [1, 1, 1],
    [0, -invPhi, -phi], [0, -invPhi, phi], [0, invPhi, -phi], [0, invPhi, phi],
    [-invPhi, -phi, 0], [-invPhi, phi, 0], [invPhi, -phi, 0], [invPhi, phi, 0],
    [-phi, 0, -invPhi], [-phi, 0, invPhi], [phi, 0, -invPhi], [phi, 0, invPhi],
  ];
  const vertices = normalizeAll(raw, radius * 1.02);

  const dualNormals: Vec3[] = (
    [
      [0, phi, 1], [0, -phi, -1], [0, phi, -1], [0, -phi, 1],
      [phi, 1, 0], [-phi, -1, 0], [phi, -1, 0], [-phi, 1, 0],
      [1, 0, phi], [-1, 0, -phi], [-1, 0, phi], [1, 0, -phi],
    ] as Vec3[]
  ).map(vNorm);

  const faceValues = [1, 12, 2, 11, 3, 10, 4, 9, 5, 8, 6, 7];
  const faces: PolyhedronFaceDef[] = dualNormals.map((n, faceIdx) => {
    const scored = vertices
      .map((v, idx) => ({ idx, d: vDot(v, n) }))
      .sort((a, b) => b.d - a.d)
      .slice(0, 5)
      .map((s) => s.idx);

    let cx = 0, cy = 0, cz = 0;
    for (const idx of scored) {
      cx += vertices[idx][0];
      cy += vertices[idx][1];
      cz += vertices[idx][2];
    }
    const center: Vec3 = [cx / 5, cy / 5, cz / 5];
    const ref: Vec3 = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const tangent = vNorm(vCross(ref, n));
    const bitangent = vNorm(vCross(n, tangent));

    scored.sort((ia, ib) => {
      const da = vSub(vertices[ia], center);
      const db = vSub(vertices[ib], center);
      return (
        Math.atan2(vDot(da, bitangent), vDot(da, tangent)) -
        Math.atan2(vDot(db, bitangent), vDot(db, tangent))
      );
    });

    const val = faceValues[faceIdx];
    return buildFaceDef(vertices, scored, val, String(val));
  });

  return {
    dieType: 'd12',
    sides: 12,
    radius: radius * 1.02,
    readMode: 'top-face',
    vertices,
    faces,
    ...packBlueprintArrays(vertices, faces),
  };
}

function createD20Blueprint(radius: number): PolyhedronBlueprint {
  const phi = (1 + Math.sqrt(5)) / 2;
  const raw: Vec3[] = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ];
  const vertices = normalizeAll(raw, radius * 1.04);

  const faceIndices: number[][] = [
    [0, 11, 5], [3, 8, 6], [0, 5, 1], [3, 6, 2],
    [0, 1, 7], [3, 2, 4], [0, 7, 10], [3, 4, 9],
    [0, 10, 11], [3, 9, 8], [1, 5, 9], [2, 6, 10],
    [5, 11, 4], [6, 8, 7], [11, 10, 2], [8, 9, 1],
    [10, 7, 6], [9, 4, 5], [7, 1, 8], [4, 2, 11],
  ];
  const values = [20, 1, 2, 19, 12, 9, 18, 3, 8, 13, 14, 7, 16, 5, 6, 15, 4, 17, 10, 11];
  const faces = faceIndices.map((idx, i) => buildFaceDef(vertices, idx, values[i], String(values[i])));

  return {
    dieType: 'd20',
    sides: 20,
    radius: radius * 1.04,
    readMode: 'top-face',
    vertices,
    faces,
    ...packBlueprintArrays(vertices, faces),
  };
}

const blueprintCache = new Map<string, PolyhedronBlueprint>();

export function getPolyhedronBlueprint(dieType: DieType, radius = 1.0): PolyhedronBlueprint {
  const key = `${dieType}:${radius.toFixed(3)}`;
  const cached = blueprintCache.get(key);
  if (cached) return cached;

  let bp: PolyhedronBlueprint;
  switch (dieType) {
    case 'd4': bp = createD4Blueprint(radius); break;
    case 'd6': bp = createD6Blueprint(radius); break;
    case 'd8': bp = createD8Blueprint(radius); break;
    case 'd10': bp = createTrapezohedronBlueprint('d10', radius); break;
    case 'd100': bp = createTrapezohedronBlueprint('d100', radius); break;
    case 'd12': bp = createD12Blueprint(radius); break;
    case 'd20': bp = createD20Blueprint(radius); break;
  }
  blueprintCache.set(key, bp);
  return bp;
}

export function buildOrcFaceManifest(
  dieType: DieType,
  profile: ModelProfileId = 'standard',
  radius = 1.0,
): ORCFaceManifest {
  const bp = getPolyhedronBlueprint(dieType, radius);
  const faces: FaceManifestEntry[] = bp.faces.map((f, index) => ({
    index,
    value: f.value,
    label: f.label,
    normal: [Number(f.normal[0].toFixed(6)), Number(f.normal[1].toFixed(6)), Number(f.normal[2].toFixed(6))],
    center: [Number(f.center[0].toFixed(6)), Number(f.center[1].toFixed(6)), Number(f.center[2].toFixed(6))],
    up: [Number(f.up[0].toFixed(6)), Number(f.up[1].toFixed(6)), Number(f.up[2].toFixed(6))],
  }));

  return {
    version: 1,
    die: dieType,
    sides: bp.sides,
    profile,
    radius: Number(bp.radius.toFixed(4)),
    readMode: bp.readMode,
    faces,
  };
}

export function readDieFaceValue(
  dieType: DieType,
  quaternion: Quat,
): { value: number; label: string; faceIndex: number } {
  const bp = getPolyhedronBlueprint(dieType);
  let bestIndex = 0;
  let bestScore = -Infinity;

  for (let i = 0; i < bp.faces.length; i++) {
    const rot = quatRotateVec3(quaternion, bp.faces[i].normal);
    const score = bp.readMode === 'apex-up' ? -rot[1] : rot[1];
    if (score > bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }

  return {
    value: bp.faces[bestIndex].value,
    label: bp.faces[bestIndex].label,
    faceIndex: bestIndex,
  };
}

export function quaternionForFaceUp(dieType: DieType, faceIndex: number): Quat {
  const bp = getPolyhedronBlueprint(dieType);
  const safeIdx = Math.max(0, Math.min(bp.faces.length - 1, faceIndex));
  const face = bp.faces[safeIdx];
  const n = vNorm(face.normal);
  const target: Vec3 = bp.readMode === 'apex-up' ? [0, -1, 0] : [0, 1, 0];
  let q = quatFromUnitVectors(n, target);

  const curUp = quatRotateVec3(q, face.up);
  const horizLen = Math.hypot(curUp[0], curUp[2]);
  if (horizLen > 1e-4) {
    const yaw = quatFromUnitVectors([curUp[0] / horizLen, 0, curUp[2] / horizLen], [0, 0, -1]);
    q = quatMultiply(yaw, q);
  }
  return q;
}

export const ATLAS_COLS = 5;
export const ATLAS_ROWS = 4;

/**
 * Generates raw GPU-ready interleaved mesh buffers (zero Three.js) with analytical tangent vectors
 * matching the 5x4 V-carve normal map UV projection.
 */
export function createBeveledDieMeshData(
  dieType: DieType,
  profileId: ModelProfileId = 'standard',
  radius = 1.0,
): DieMeshData {
  const bp = getPolyhedronBlueprint(dieType, radius);
  const profile = MODEL_PROFILES.find((p) => p.id === profileId) ?? MODEL_PROFILES[0];
  const inset = profile.bevelInset;
  const edgeDrop = profile.edgeDrop;
  const recess = profile.faceRecess;

  const vertsOut: number[] = [];
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

  const pushVertex = (p: Vec3, n: Vec3, uv: [number, number], edgeMask: number, tan: [number, number, number, number]) => {
    vertsOut.push(
      p[0], p[1], p[2],
      n[0], n[1], n[2],
      uv[0], uv[1],
      edgeMask,
      tan[0], tan[1], tan[2], tan[3],
    );
    if (p[0] < minX) minX = p[0];
    if (p[1] < minY) minY = p[1];
    if (p[2] < minZ) minZ = p[2];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] > maxY) maxY = p[1];
    if (p[2] > maxZ) maxZ = p[2];
  };

  const fallbackTangent = (n: Vec3): [number, number, number, number] => {
    const ref: Vec3 = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const t = vNorm(vCross(ref, n));
    return [t[0], t[1], t[2], 1.0];
  };

  const pushTri = (
    a: Vec3, b: Vec3, c: Vec3,
    na: Vec3, nb: Vec3, nc: Vec3,
    uva: [number, number], uvb: [number, number], uvc: [number, number],
    ema: number, emb: number, emc: number,
    explicitTan?: [number, number, number, number],
  ) => {
    const tanA = explicitTan ?? fallbackTangent(na);
    const tanB = explicitTan ?? fallbackTangent(nb);
    const tanC = explicitTan ?? fallbackTangent(nc);
    pushVertex(a, na, uva, ema, tanA);
    pushVertex(b, nb, uvb, emb, tanB);
    pushVertex(c, nc, uvc, emc, tanC);
  };

  const faceInsetVerts: Vec3[][] = [];
  const edgeMap = new Map<
    string,
    Array<{ faceIdx: number; vA: number; vB: number; insetA: Vec3; insetB: Vec3; normal: Vec3 }>
  >();
  const vertexCorners = new Map<number, Array<{ pt: Vec3; normal: Vec3 }>>();

  for (let fIdx = 0; fIdx < bp.faces.length; fIdx++) {
    const face = bp.faces[fIdx];
    const verts = face.vertices;
    const insetPts: Vec3[] = verts.map((vi) => {
      const orig = bp.vertices[vi];
      const moved = vAdd(vScale(orig, 1 - inset), vScale(face.center, inset));
      return vScale(moved, 1 - edgeDrop * 0.25);
    });
    faceInsetVerts.push(insetPts);

    for (let k = 0; k < verts.length; k++) {
      const vi = verts[k];
      if (!vertexCorners.has(vi)) vertexCorners.set(vi, []);
      vertexCorners.get(vi)!.push({ pt: insetPts[k], normal: face.normal });
    }

    for (let k = 0; k < verts.length; k++) {
      const next = (k + 1) % verts.length;
      const vA = verts[k];
      const vB = verts[next];
      const key = vA < vB ? `${vA}:${vB}` : `${vB}:${vA}`;
      if (!edgeMap.has(key)) edgeMap.set(key, []);
      edgeMap.get(key)!.push({
        faceIdx: fIdx,
        vA,
        vB,
        insetA: insetPts[k],
        insetB: insetPts[next],
        normal: face.normal,
      });
    }
  }

  // Blank neutral UV coordinate deep in empty top-left corner of cell 0 (uncarved)
  const blankUv: [number, number] = [0.002, 0.002];
  const bevelSteps = Math.max(1, Math.min(3, profile.bevelSteps ?? 1));
  const faceDome = profile.faceDome ?? 0;

  // Helper: smooth normal blend on a vertex touching face normal `fn`
  const faceEdgeNormal = (pt: Vec3, fn: Vec3): Vec3 => {
    if (profile.splitBevelNormals) return fn;
    const rad = vNorm(pt);
    const blend = faceDome > 0 ? 0.26 : bevelSteps >= 3 ? 0.16 : 0.08;
    return vNorm(vAdd(vScale(fn, 1 - blend), vScale(rad, blend)));
  };

  // 1. Emit main faces (flat or gently domed pillow cushion)
  for (let fIdx = 0; fIdx < bp.faces.length; fIdx++) {
    const face = bp.faces[fIdx];
    const outerPts = faceInsetVerts[fIdx];
    const n = face.normal;
    const up = face.up;
    const right = vNorm(vCross(up, n));
    const faceTan: [number, number, number, number] = [right[0], right[1], right[2], -1.0];

    const cellCol = fIdx % ATLAS_COLS;
    const cellRow = Math.floor(fIdx / ATLAS_COLS);
    const u0 = cellCol / ATLAS_COLS;
    const v0 = cellRow / ATLAS_ROWS;
    const cellW = 1 / ATLAS_COLS;
    const cellH = 1 / ATLAS_ROWS;

    const baseCenter = vScale(face.center, 1 - edgeDrop * 0.25);
    const activePts =
      recess > 0
        ? outerPts.map((p) => {
            const inward = vAdd(vScale(p, 0.86), vScale(baseCenter, 0.14));
            return vSub(inward, vScale(n, recess));
          })
        : outerPts;

    const plaqueCenter =
      recess > 0
        ? vSub(baseCenter, vScale(n, recess))
        : faceDome > 0
          ? vAdd(baseCenter, vScale(n, faceDome))
          : baseCenter;

    let maxR = 0.001;
    for (const p of activePts) {
      const d = vSub(p, plaqueCenter);
      maxR = Math.max(maxR, Math.hypot(vDot(d, right), vDot(d, up)));
    }

    const uvFillRatio = activePts.length === 3 ? 0.36 : activePts.length === 4 ? 0.41 : 0.43;
    const projectUv = (p: Vec3): [number, number] => {
      const d = vSub(p, plaqueCenter);
      const scale = uvFillRatio / maxR;
      const lu = 0.5 + vDot(d, right) * scale;
      const lv = 0.5 - vDot(d, up) * scale;
      return [u0 + lu * cellW, v0 + lv * cellH];
    };

    const centerUv = projectUv(plaqueCenter);
    const outerEm = recess > 0 ? 0.34 : 0.50;

    if (faceDome > 0 && recess === 0) {
      // Two-ring gently domed cushion face so reflections glide seamlessly across pillow faces
      const midPts = activePts.map((p) =>
        vAdd(vAdd(vScale(plaqueCenter, 0.46), vScale(p, 0.54)), vScale(n, faceDome * 0.48)),
      );
      for (let k = 0; k < activePts.length; k++) {
        const next = (k + 1) % activePts.length;
        const mA = midPts[k];
        const mB = midPts[next];
        const pA = activePts[k];
        const pB = activePts[next];
        const nmA = vNorm(vAdd(vScale(n, 0.90), vScale(vNorm(mA), 0.10)));
        const nmB = vNorm(vAdd(vScale(n, 0.90), vScale(vNorm(mB), 0.10)));
        const npA = faceEdgeNormal(pA, n);
        const npB = faceEdgeNormal(pB, n);
        pushTri(plaqueCenter, mA, mB, n, nmA, nmB, centerUv, projectUv(mA), projectUv(mB), 0.0, 0.24, 0.24, faceTan);
        pushTri(mA, pA, pB, nmA, npA, npB, projectUv(mA), projectUv(pA), projectUv(pB), 0.24, outerEm, outerEm, faceTan);
        pushTri(mA, pB, mB, nmA, npB, nmB, projectUv(mA), projectUv(pB), projectUv(mB), 0.24, outerEm, 0.24, faceTan);
      }
    } else {
      for (let k = 0; k < activePts.length; k++) {
        const next = (k + 1) % activePts.length;
        const pA = activePts[k];
        const pB = activePts[next];
        const npA = recess > 0 ? n : faceEdgeNormal(pA, n);
        const npB = recess > 0 ? n : faceEdgeNormal(pB, n);
        pushTri(
          plaqueCenter, pA, pB,
          n, npA, npB,
          centerUv, projectUv(pA), projectUv(pB),
          0.0, outerEm, outerEm,
          faceTan,
        );
      }
    }
  }
  const faceVertexCount = vertsOut.length / DIE_VERTEX_FLOATS;

  // 2. Emit 3D stepped plaque walls (monolith / cathedral)
  if (recess > 0) {
    for (let fIdx = 0; fIdx < bp.faces.length; fIdx++) {
      const face = bp.faces[fIdx];
      const outerPts = faceInsetVerts[fIdx];
      const n = face.normal;
      const baseCenter = vScale(face.center, 1 - edgeDrop * 0.25);
      const innerPts = outerPts.map((p) => {
        const inward = vAdd(vScale(p, 0.86), vScale(baseCenter, 0.14));
        return vSub(inward, vScale(n, recess));
      });
      for (let k = 0; k < outerPts.length; k++) {
        const next = (k + 1) % outerPts.length;
        const oA = outerPts[k], oB = outerPts[next];
        const iA = innerPts[k], iB = innerPts[next];
        const wallN = vNorm(vCross(vSub(oB, oA), vSub(iA, oA)));
        const alignedN = vDot(wallN, n) >= 0 ? wallN : vScale(wallN, -1);
        pushTri(oA, oB, iB, alignedN, alignedN, alignedN, blankUv, blankUv, blankUv, 0.88, 0.88, 0.66);
        pushTri(oA, iB, iA, alignedN, alignedN, alignedN, blankUv, blankUv, blankUv, 0.88, 0.66, 0.66);
      }
    }
  }

  // 3. Emit beveled edge strips (single-strip sharp/gemcut OR multi-ring curved smooth fillets!)
  for (const pair of edgeMap.values()) {
    if (pair.length !== 2) continue;
    const e1 = pair[0], e2 = pair[1];
    const p1A = e1.insetA, p1B = e1.insetB;
    const p2A = e2.vA === e1.vA ? e2.insetA : e2.insetB;
    const p2B = e2.vB === e1.vB ? e2.insetB : e2.insetA;

    const avgNormal = vNorm(vAdd(e1.normal, e2.normal));
    const triN = vCross(vSub(p2A, p1A), vSub(p2B, p1A));
    const mid = vScale(vAdd(vAdd(p1A, p1B), vAdd(p2A, p2B)), 0.25);
    const windingOk = vDot(triN, mid) >= 0;

    if (profile.splitBevelNormals || bevelSteps === 1) {
      const facetN = profile.splitBevelNormals
        ? windingOk ? vNorm(triN) : vScale(vNorm(triN), -1)
        : avgNormal;
      const n1A = profile.splitBevelNormals ? facetN : faceEdgeNormal(p1A, e1.normal);
      const n1B = profile.splitBevelNormals ? facetN : faceEdgeNormal(p1B, e1.normal);
      const n2A = profile.splitBevelNormals ? facetN : faceEdgeNormal(p2A, e2.normal);
      const n2B = profile.splitBevelNormals ? facetN : faceEdgeNormal(p2B, e2.normal);
      const emEdge = profile.splitBevelNormals ? 0.96 : 0.50;
      if (windingOk) {
        pushTri(p1A, p2A, p2B, n1A, n2A, n2B, blankUv, blankUv, blankUv, emEdge, emEdge, emEdge);
        pushTri(p1A, p2B, p1B, n1A, n2B, n1B, blankUv, blankUv, blankUv, emEdge, emEdge, emEdge);
      } else {
        pushTri(p1A, p2B, p2A, n1A, n2B, n2A, blankUv, blankUv, blankUv, emEdge, emEdge, emEdge);
        pushTri(p1A, p1B, p2B, n1A, n1B, n2B, blankUv, blankUv, blankUv, emEdge, emEdge, emEdge);
      }
    } else {
      // Smooth curved multi-ring fillet strip interpolating both position bulge AND per-vertex normal!
      const bulgeAmt = edgeDrop * (bevelSteps >= 3 ? 0.42 : 0.24);
      const nStartA = faceEdgeNormal(p1A, e1.normal);
      const nStartB = faceEdgeNormal(p1B, e1.normal);
      const nEndA = faceEdgeNormal(p2A, e2.normal);
      const nEndB = faceEdgeNormal(p2B, e2.normal);

      const ringA: Vec3[] = [];
      const ringB: Vec3[] = [];
      const normA: Vec3[] = [];
      const normB: Vec3[] = [];
      const emList: number[] = [];

      for (let s = 0; s <= bevelSteps; s++) {
        const u = s / bevelSteps;
        const arch = Math.sin(u * Math.PI); // 0 at faces, 1 at center spine
        const lerpA = vAdd(vScale(p1A, 1 - u), vScale(p2A, u));
        const lerpB = vAdd(vScale(p1B, 1 - u), vScale(p2B, u));
        const ptA = vAdd(lerpA, vScale(avgNormal, arch * bulgeAmt));
        const ptB = vAdd(lerpB, vScale(avgNormal, arch * bulgeAmt));
        ringA.push(ptA);
        ringB.push(ptB);
        // Smooth Slerp-like normal transition from face 1 normal -> avgNormal -> face 2 normal
        const na = vNorm(vAdd(vScale(nStartA, 1 - u), vScale(nEndA, u)));
        const nb = vNorm(vAdd(vScale(nStartB, 1 - u), vScale(nEndB, u)));
        normA.push(na);
        normB.push(nb);
        emList.push(0.50 + arch * 0.50);
      }

      for (let s = 0; s < bevelSteps; s++) {
        const a0 = ringA[s], b0 = ringB[s];
        const a1 = ringA[s + 1], b1 = ringB[s + 1];
        const na0 = normA[s], nb0 = normB[s];
        const na1 = normA[s + 1], nb1 = normB[s + 1];
        const em0 = emList[s], em1 = emList[s + 1];
        if (windingOk) {
          pushTri(a0, a1, b1, na0, na1, nb1, blankUv, blankUv, blankUv, em0, em1, em1);
          pushTri(a0, b1, b0, na0, nb1, nb0, blankUv, blankUv, blankUv, em0, em1, em0);
        } else {
          pushTri(a0, b1, a1, na0, nb1, na1, blankUv, blankUv, blankUv, em0, em1, em1);
          pushTri(a0, b0, b1, na0, nb0, nb1, blankUv, blankUv, blankUv, em0, em0, em1);
        }
      }
    }
  }

  // 4. Emit corner caps with smooth face-aligned boundary normals -> spherical apex normal
  for (const [vi, entries] of vertexCorners.entries()) {
    if (entries.length < 3) continue;
    const orig = bp.vertices[vi];
    const vN = vNorm(orig);
    const ref: Vec3 = Math.abs(vN[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const t = vNorm(vCross(ref, vN));
    const b = vNorm(vCross(vN, t));

    const sorted = [...entries].sort((a, c) => {
      const da = vSub(a.pt, orig);
      const dc = vSub(c.pt, orig);
      return Math.atan2(vDot(da, b), vDot(da, t)) - Math.atan2(vDot(dc, b), vDot(dc, t));
    });

    let cx = 0, cy = 0, cz = 0;
    for (const s of sorted) {
      cx += s.pt[0]; cy += s.pt[1]; cz += s.pt[2];
    }
    const avgPt: Vec3 = [cx / sorted.length, cy / sorted.length, cz / sorted.length];
    const smoothCurvedCap = !profile.splitBevelNormals && bevelSteps > 1;
    const bulgeAmt = edgeDrop * (bevelSteps >= 3 ? 0.42 : 0.24);
    const capBoost = profileId === 'tumbled' ? 0.24 : 0.14;
    const capCenter = smoothCurvedCap
      ? vAdd(avgPt, vScale(vN, bulgeAmt * 1.18))
      : vScale(avgPt, 1 + edgeDrop * capBoost);

    const smoothCornerVertNormal = (entry: { pt: Vec3; normal: Vec3 }): Vec3 => {
      if (profile.splitBevelNormals) return vN;
      return faceEdgeNormal(entry.pt, entry.normal);
    };

    for (let k = 0; k < sorted.length; k++) {
      const next = (k + 1) % sorted.length;
      const eA = sorted[k];
      const eB = sorted[next];
      const pA = eA.pt;
      const pB = eB.pt;
      const nA = smoothCornerVertNormal(eA);
      const nB = smoothCornerVertNormal(eB);

      if (!smoothCurvedCap) {
        const emPerimeter = profile.splitBevelNormals ? 0.96 : 0.50;
        const triN = vCross(vSub(pA, capCenter), vSub(pB, capCenter));
        if (vDot(triN, capCenter) >= 0) {
          pushTri(capCenter, pA, pB, vN, nA, nB, blankUv, blankUv, blankUv, 1.0, emPerimeter, emPerimeter);
        } else {
          pushTri(capCenter, pB, pA, vN, nB, nA, blankUv, blankUv, blankUv, 1.0, emPerimeter, emPerimeter);
        }
      } else {
        // Match the exact arched multi-ring vertices & normals emitted by Step 3 so the mesh is 100% watertight
        const edgeAvgN = vNorm(vAdd(eA.normal, eB.normal));
        const arcPts: Vec3[] = [];
        const arcNorms: Vec3[] = [];
        const arcEm: number[] = [];
        for (let s = 0; s <= bevelSteps; s++) {
          const u = s / bevelSteps;
          const arch = Math.sin(u * Math.PI);
          const lerpPt = vAdd(vScale(pA, 1 - u), vScale(pB, u));
          arcPts.push(vAdd(lerpPt, vScale(edgeAvgN, arch * bulgeAmt)));
          arcNorms.push(vNorm(vAdd(vScale(nA, 1 - u), vScale(nB, u))));
          arcEm.push(0.50 + arch * 0.50);
        }
        for (let s = 0; s < bevelSteps; s++) {
          const q0 = arcPts[s], q1 = arcPts[s + 1];
          const qn0 = arcNorms[s], qn1 = arcNorms[s + 1];
          const em0 = arcEm[s], em1 = arcEm[s + 1];
          const triN = vCross(vSub(q0, capCenter), vSub(q1, capCenter));
          if (vDot(triN, capCenter) >= 0) {
            pushTri(capCenter, q0, q1, vN, qn0, qn1, blankUv, blankUv, blankUv, 1.0, em0, em1);
          } else {
            pushTri(capCenter, q1, q0, vN, qn1, qn0, blankUv, blankUv, blankUv, 1.0, em1, em0);
          }
        }
      }
    }
  }

  const vertexCount = vertsOut.length / DIE_VERTEX_FLOATS;
  const bevelVertexCount = vertexCount - faceVertexCount;

  // Build wireframe line-list indices (3 edges per triangle)
  const triCount = Math.floor(vertexCount / 3);
  const wireIndices = new Uint16Array(triCount * 6);
  for (let t = 0; t < triCount; t++) {
    const base = t * 3;
    const o = t * 6;
    wireIndices[o] = base;
    wireIndices[o + 1] = base + 1;
    wireIndices[o + 2] = base + 1;
    wireIndices[o + 3] = base + 2;
    wireIndices[o + 4] = base + 2;
    wireIndices[o + 5] = base;
  }

  return {
    dieType,
    profile: profileId,
    vertices: new Float32Array(vertsOut),
    vertexCount,
    faceVertexCount,
    bevelVertexCount,
    wireIndices,
    boundsMin: [minX, minY, minZ],
    boundsMax: [maxX, maxY, maxZ],
  };
}

/**
 * Ultra-low-poly Distance-LOD polyhedron mesh for massive multi-thousand dice swarms.
 * Emits 1 triangle per triangular face (20 tris / 60 verts for D20 — ~26x fewer vertices
 * than beveled profiles!) with exact 5x4 numeral atlas UVs and softly blended corner
 * normals + edgeMask so specular highlights catch every facet cleanly.
 */
export function createLowPolySwarmDieMeshData(
  dieType: DieType,
  radius = 1.0,
): DieMeshData {
  const bp = getPolyhedronBlueprint(dieType, radius);
  const vertsOut: number[] = [];
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

  const pushVert = (p: Vec3, n: Vec3, uv: [number, number], em: number, tan: [number, number, number, number]) => {
    vertsOut.push(
      p[0], p[1], p[2],
      n[0], n[1], n[2],
      uv[0], uv[1],
      em,
      tan[0], tan[1], tan[2], tan[3],
    );
    if (p[0] < minX) minX = p[0];
    if (p[1] < minY) minY = p[1];
    if (p[2] < minZ) minZ = p[2];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] > maxY) maxY = p[1];
    if (p[2] > maxZ) maxZ = p[2];
  };

  for (let fIdx = 0; fIdx < bp.faces.length; fIdx++) {
    const face = bp.faces[fIdx];
    const n = face.normal;
    const up = face.up;
    const right = vNorm(vCross(up, n));
    const faceTan: [number, number, number, number] = [right[0], right[1], right[2], -1.0];

    const col = fIdx % ATLAS_COLS;
    const row = Math.floor(fIdx / ATLAS_COLS);
    const u0 = col / ATLAS_COLS;
    const v0 = row / ATLAS_ROWS;
    const cellW = 1 / ATLAS_COLS;
    const cellH = 1 / ATLAS_ROWS;

    const pts = face.vertices.map((vi) => bp.vertices[vi]);
    let maxR = 0.001;
    for (const p of pts) {
      const d = vSub(p, face.center);
      maxR = Math.max(maxR, Math.hypot(vDot(d, right), vDot(d, up)));
    }
    const uvFillRatio = pts.length === 3 ? 0.36 : pts.length === 4 ? 0.41 : 0.43;
    const projectUv = (p: Vec3): [number, number] => {
      const d = vSub(p, face.center);
      const scale = uvFillRatio / maxR;
      const lu = 0.5 + vDot(d, right) * scale;
      const lv = 0.5 - vDot(d, up) * scale;
      return [u0 + lu * cellW, v0 + lv * cellH];
    };

    const softCornerNormal = (p: Vec3): Vec3 => {
      const rad = vNorm(p);
      return vNorm(vAdd(vScale(n, 0.84), vScale(rad, 0.16)));
    };

    // Minimal triangle fan from vertex 0 (1 tri for 3-gon, 2 for 4-gon, 3 for 5-gon)
    const p0 = pts[0];
    const n0 = softCornerNormal(p0);
    const uv0 = projectUv(p0);
    for (let k = 1; k < pts.length - 1; k++) {
      const p1 = pts[k];
      const p2 = pts[k + 1];
      pushVert(p0, n0, uv0, 0.72, faceTan);
      pushVert(p1, softCornerNormal(p1), projectUv(p1), 0.72, faceTan);
      pushVert(p2, softCornerNormal(p2), projectUv(p2), 0.72, faceTan);
    }
  }

  const vertexCount = vertsOut.length / DIE_VERTEX_FLOATS;
  const triCount = Math.floor(vertexCount / 3);
  const wireIndices = new Uint16Array(triCount * 6);
  for (let t = 0; t < triCount; t++) {
    const base = t * 3;
    const o = t * 6;
    wireIndices[o] = base;
    wireIndices[o + 1] = base + 1;
    wireIndices[o + 2] = base + 1;
    wireIndices[o + 3] = base + 2;
    wireIndices[o + 4] = base + 2;
    wireIndices[o + 5] = base;
  }

  return {
    dieType,
    profile: 'sharp',
    vertices: new Float32Array(vertsOut),
    vertexCount,
    faceVertexCount: vertexCount,
    bevelVertexCount: 0,
    wireIndices,
    boundsMin: [minX, minY, minZ],
    boundsMax: [maxX, maxY, maxZ],
  };
}

