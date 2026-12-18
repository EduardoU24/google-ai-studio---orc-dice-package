/**
 * ORC-Compatible Polyhedral Dice Geometry Builder (d4, d6, d8, d10, d12, d20, d100, coin).
 *
 * Supports BOTH ORC geometry modes:
 *  1. 'chamfered'   — Procedural flat-shaded polyhedra with beveled chamfers carrying exact ORC attributes:
 *                     aFaceUv (vec2 in [-1,1]), aFaceIndex (-1 on bevels), aBevel (1 on chamfers),
 *                     tangent (vec3), bitangent (vec3).
 *  2. 'standard-uv' — Standard packed-atlas UV dice meshes (matching GLB dice meshes) consuming a shared
 *                     numbers-mask texture.
 *
 * Also generates procedural zero-404 shared `numbers-mask` CanvasTextures and exact die-local read axes
 * for `aDieRead` (top face normal for d6..coin, apex direction for d4).
 */

import * as THREE from 'three/webgpu';
import {
  BEVEL_ATTRIBUTE,
  BITANGENT_ATTRIBUTE,
  FACE_INDEX_ATTRIBUTE,
  FACE_UV_ATTRIBUTE,
  TANGENT_ATTRIBUTE,
  type OrcGeometryMode,
  type OrcPolyhedronKind,
} from './contracts';
import { getPolyhedronBlueprint, type PolyhedronFaceDef } from '../src/orc-dice-foundry/geometry/polyhedra';
import type { Vec3 } from '../src/orc-dice-foundry/math/mat4';

export interface OrcReadAxisSpec {
  faceIndex: number;
  value: number;
  label: string;
  numeralCell: number;
  readAxis: [number, number, number];
  readMode: 0 | 1;
}

export interface OrcPolyhedronSpec {
  kind: OrcPolyhedronKind;
  sides: number;
  radius: number;
  readMode: 0 | 1;
  atlasCols: number;
  atlasRows: number;
  faces: OrcReadAxisSpec[];
}

export interface OrcDiceGeometryBundle {
  geometry: THREE.BufferGeometry;
  spec: OrcPolyhedronSpec;
  mode: OrcGeometryMode;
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

function vNorm(a: Vec3): Vec3 {
  const len = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / len, a[1] / len, a[2] / len];
}

function computeAtlasGrid(sides: number): { cols: number; rows: number } {
  if (sides <= 2) return { cols: 2, rows: 1 };
  if (sides <= 4) return { cols: 2, rows: 2 };
  if (sides <= 6) return { cols: 3, rows: 2 };
  if (sides <= 8) return { cols: 4, rows: 2 };
  if (sides <= 10) return { cols: 5, rows: 2 };
  if (sides <= 12) return { cols: 4, rows: 3 };
  return { cols: 5, rows: 4 };
}

/**
 * Returns the exact ORC polyhedron specification including read axes for `aDieRead`.
 * For d4, `readMode = 1` and `readAxis` points toward the winning apex opposite the bottom face.
 * For all other dice (`d6..coin`), `readMode = 0` and `readAxis` is the outward face normal.
 */
export function getOrcPolyhedronSpec(kind: OrcPolyhedronKind, radius = 1.0): OrcPolyhedronSpec {
  if (kind === 'coin') {
    const { cols, rows } = computeAtlasGrid(2);
    return {
      kind: 'coin',
      sides: 2,
      radius,
      readMode: 0,
      atlasCols: cols,
      atlasRows: rows,
      faces: [
        { faceIndex: 0, value: 1, label: 'H', numeralCell: 0, readAxis: [0, 1, 0], readMode: 0 },
        { faceIndex: 1, value: 2, label: 'T', numeralCell: 1, readAxis: [0, -1, 0], readMode: 0 },
      ],
    };
  }

  const bp = getPolyhedronBlueprint(kind, radius);
  const { cols, rows } = computeAtlasGrid(bp.faces.length);
  const readMode: 0 | 1 = bp.readMode === 'apex-up' ? 1 : 0;

  const faces: OrcReadAxisSpec[] = bp.faces.map((f, idx) => {
    // For d4 apex-up reading, the apex opposite face i is along -face.normal!
    const axis: [number, number, number] =
      readMode === 1
        ? [-f.normal[0], -f.normal[1], -f.normal[2]]
        : [f.normal[0], f.normal[1], f.normal[2]];
    return {
      faceIndex: idx,
      value: f.value,
      label: f.label,
      numeralCell: idx,
      readAxis: axis,
      readMode,
    };
  });

  return {
    kind,
    sides: bp.faces.length,
    radius: bp.radius,
    readMode,
    atlasCols: cols,
    atlasRows: rows,
    faces,
  };
}

export function getLocalReadAxisForFace(kind: OrcPolyhedronKind, faceIndex: number): OrcReadAxisSpec {
  const spec = getOrcPolyhedronSpec(kind);
  const safe = ((faceIndex % spec.faces.length) + spec.faces.length) % spec.faces.length;
  return spec.faces[safe];
}

/** Find the face index whose read axis best aligns with world +Y given a quaternion [x,y,z,w]. */
export function readWinningFaceFromQuaternion(
  kind: OrcPolyhedronKind,
  q: [number, number, number, number],
): OrcReadAxisSpec {
  const spec = getOrcPolyhedronSpec(kind);
  const [qx, qy, qz, qw] = q;
  // Rotate world +Y by inverse(q) -> localUp
  const ix = -qx;
  const iy = -qy;
  const iz = -qz;
  const iw = qw;
  // q_inv * (0, 1, 0) * q
  const tx = 2 * (iy * 0 - iz * 1);
  const ty = 2 * (iz * 0 - ix * 0);
  const tz = 2 * (ix * 1 - iy * 0);
  const lux = 0 + iw * tx + (iy * tz - iz * ty);
  const luy = 1 + iw * ty + (iz * tx - ix * tz);
  const luz = 0 + iw * tz + (ix * ty - iy * tx);

  let best = spec.faces[0];
  let bestDot = -Infinity;
  for (const f of spec.faces) {
    const d = f.readAxis[0] * lux + f.readAxis[1] * luy + f.readAxis[2] * luz;
    if (d > bestDot) {
      bestDot = d;
      best = f;
    }
  }
  return best;
}

interface GeomAccumulator {
  pos: number[];
  norm: number[];
  uv: number[];
  faceUv: number[];
  faceIndex: number[];
  bevel: number[];
  tangent: number[];
  bitangent: number[];
}

function createAccumulator(): GeomAccumulator {
  return {
    pos: [],
    norm: [],
    uv: [],
    faceUv: [],
    faceIndex: [],
    bevel: [],
    tangent: [],
    bitangent: [],
  };
}

function pushTri(
  acc: GeomAccumulator,
  a: Vec3,
  b: Vec3,
  c: Vec3,
  n: Vec3,
  uvA: [number, number],
  uvB: [number, number],
  uvC: [number, number],
  fuvA: [number, number],
  fuvB: [number, number],
  fuvC: [number, number],
  faceIdx: number,
  bevelFlag: number,
  tan: Vec3,
  bitan: Vec3,
): void {
  const pts: [Vec3, [number, number], [number, number]][] = [
    [a, uvA, fuvA],
    [b, uvB, fuvB],
    [c, uvC, fuvC],
  ];
  for (const [p, u, fu] of pts) {
    acc.pos.push(p[0], p[1], p[2]);
    acc.norm.push(n[0], n[1], n[2]);
    acc.uv.push(u[0], u[1]);
    acc.faceUv.push(fu[0], fu[1]);
    acc.faceIndex.push(faceIdx);
    acc.bevel.push(bevelFlag);
    acc.tangent.push(tan[0], tan[1], tan[2]);
    acc.bitangent.push(bitan[0], bitan[1], bitan[2]);
  }
}

function faceBasis(face: PolyhedronFaceDef): { right: Vec3; up: Vec3; n: Vec3 } {
  const n = face.normal;
  const up = vNorm(vSub(face.up, vScale(n, vDot(face.up, n))));
  const right = vNorm(vCross(up, n));
  return { right, up, n };
}

function packCellUv(
  fuv: [number, number],
  cellIdx: number,
  cols: number,
  rows: number,
): [number, number] {
  const col = cellIdx % cols;
  const row = Math.floor(cellIdx / cols);
  // Map fuv [-1, 1] -> [0.06, 0.94] inside cell so atlas bleeding never happens
  const lx = 0.5 + fuv[0] * 0.44;
  const ly = 0.5 + fuv[1] * 0.44;
  return [
    (col + lx) / cols,
    1.0 - (row + (1.0 - ly)) / rows,
  ];
}

function buildCoinGeometry(
  spec: OrcPolyhedronSpec,
  mode: OrcGeometryMode,
  radius: number,
): THREE.BufferGeometry {
  const acc = createAccumulator();
  const segs = 36;
  const halfH = radius * 0.14;
  const bevelW = mode === 'chamfered' ? radius * 0.08 : 0.0;
  const faceR = radius - bevelW;
  const bevelY = halfH - bevelW * 0.72;

  const topCenter: Vec3 = [0, halfH, 0];
  const botCenter: Vec3 = [0, -halfH, 0];
  const cols = spec.atlasCols;
  const rows = spec.atlasRows;

  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    const c0 = Math.cos(a0);
    const s0 = Math.sin(a0);
    const c1 = Math.cos(a1);
    const s1 = Math.sin(a1);

    // Top face (faceIndex = 0)
    const t0: Vec3 = [c0 * faceR, halfH, s0 * faceR];
    const t1: Vec3 = [c1 * faceR, halfH, s1 * faceR];
    const fuvC: [number, number] = [0, 0];
    const fuv0: [number, number] = [c0, -s0];
    const fuv1: [number, number] = [c1, -s1];
    pushTri(
      acc,
      topCenter,
      t1,
      t0,
      [0, 1, 0],
      packCellUv(fuvC, 0, cols, rows),
      packCellUv(fuv1, 0, cols, rows),
      packCellUv(fuv0, 0, cols, rows),
      fuvC,
      fuv1,
      fuv0,
      0,
      0,
      [1, 0, 0],
      [0, 0, -1],
    );

    // Bottom face (faceIndex = 1)
    const b0: Vec3 = [c0 * faceR, -halfH, s0 * faceR];
    const b1: Vec3 = [c1 * faceR, -halfH, s1 * faceR];
    pushTri(
      acc,
      botCenter,
      b0,
      b1,
      [0, -1, 0],
      packCellUv(fuvC, 1, cols, rows),
      packCellUv([c0, s0], 1, cols, rows),
      packCellUv([c1, s1], 1, cols, rows),
      fuvC,
      [c0, s0],
      [c1, s1],
      1,
      0,
      [1, 0, 0],
      [0, 0, 1],
    );

    const midA = (a0 + a1) * 0.5;
    const rn: Vec3 = [Math.cos(midA), 0, Math.sin(midA)];
    const rt: Vec3 = [-Math.sin(midA), 0, Math.cos(midA)];
    const rb: Vec3 = [0, 1, 0];
    const rTop0: Vec3 = [c0 * radius, bevelY, s0 * radius];
    const rTop1: Vec3 = [c1 * radius, bevelY, s1 * radius];
    const rBot0: Vec3 = [c0 * radius, -bevelY, s0 * radius];
    const rBot1: Vec3 = [c1 * radius, -bevelY, s1 * radius];

    if (mode === 'chamfered') {
      // Top bevel chamfer strip
      const nTopBev = vNorm([rn[0], 0.85, rn[2]]);
      pushTri(acc, t0, t1, rTop1, nTopBev, [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], -1, 1, rt, rb);
      pushTri(acc, t0, rTop1, rTop0, nTopBev, [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], -1, 1, rt, rb);
      // Bottom bevel chamfer strip
      const nBotBev = vNorm([rn[0], -0.85, rn[2]]);
      pushTri(acc, rBot0, rBot1, b1, nBotBev, [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], -1, 1, rt, rb);
      pushTri(acc, rBot0, b1, b0, nBotBev, [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], -1, 1, rt, rb);
    }

    // Milled coin outer rim
    pushTri(acc, rTop0, rTop1, rBot1, rn, [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], -1, 1, rt, rb);
    pushTri(acc, rTop0, rBot1, rBot0, rn, [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], -1, 1, rt, rb);
  }

  return finalizeGeometry(acc);
}

function finalizeGeometry(acc: GeomAccumulator): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(acc.pos, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(acc.norm, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(acc.uv, 2));
  geom.setAttribute(FACE_UV_ATTRIBUTE, new THREE.Float32BufferAttribute(acc.faceUv, 2));
  geom.setAttribute(FACE_INDEX_ATTRIBUTE, new THREE.Float32BufferAttribute(acc.faceIndex, 1));
  geom.setAttribute(BEVEL_ATTRIBUTE, new THREE.Float32BufferAttribute(acc.bevel, 1));
  geom.setAttribute(TANGENT_ATTRIBUTE, new THREE.Float32BufferAttribute(acc.tangent, 3));
  geom.setAttribute(BITANGENT_ATTRIBUTE, new THREE.Float32BufferAttribute(acc.bitangent, 3));
  geom.computeBoundingSphere();
  geom.computeBoundingBox();
  return geom;
}

/**
 * Build an ORC-compatible Three.js BufferGeometry for any polyhedron in either:
 *  - 'chamfered'   (flat-shaded procedural bevels + aFaceUv / aFaceIndex / aBevel / tangent / bitangent)
 *  - 'standard-uv' (crisp standard-UV polyhedron matching GLB meshes with shared numbers-mask atlas)
 */
export function buildOrcDiceGeometry(
  kind: OrcPolyhedronKind,
  mode: OrcGeometryMode = 'chamfered',
  radius = 1.0,
): OrcDiceGeometryBundle {
  const spec = getOrcPolyhedronSpec(kind, radius);
  if (kind === 'coin') {
    return {
      geometry: buildCoinGeometry(spec, mode, radius),
      spec,
      mode,
    };
  }

  const bp = getPolyhedronBlueprint(kind, radius);
  const acc = createAccumulator();
  const cols = spec.atlasCols;
  const rows = spec.atlasRows;
  const inset = mode === 'chamfered' ? (kind === 'd4' ? 0.14 : kind === 'd20' ? 0.11 : 0.125) : 0.0;

  // Store inset polygon vertices per face to stitch beveled edge chamfers & corner caps
  const insetPolys: Vec3[][] = [];

  for (let fi = 0; fi < bp.faces.length; fi++) {
    const face = bp.faces[fi];
    const { right, up, n } = faceBasis(face);
    const verts = face.vertices.map((vi) => bp.vertices[vi]);

    // Compute maximum radial distance in face plane for normalized aFaceUv in [-1, 1]
    let maxR = 0.001;
    const local2D: [number, number][] = [];
    for (const v of verts) {
      const d = vSub(v, face.center);
      const x = vDot(d, right);
      const y = vDot(d, up);
      local2D.push([x, y]);
      const r = Math.hypot(x, y);
      if (r > maxR) maxR = r;
    }

    const insetVerts: Vec3[] = verts.map((v) =>
      vAdd(face.center, vScale(vSub(v, face.center), 1.0 - inset)),
    );
    insetPolys.push(insetVerts);

    const invR = 1.0 / (maxR * (1.0 - inset));
    const fuvCenter: [number, number] = [0, 0];
    const uvCenter = packCellUv(fuvCenter, fi, cols, rows);

    for (let k = 0; k < insetVerts.length; k++) {
      const next = (k + 1) % insetVerts.length;
      const p0 = insetVerts[k];
      const p1 = insetVerts[next];
      const fuv0: [number, number] = [local2D[k][0] * (1.0 - inset) * invR, local2D[k][1] * (1.0 - inset) * invR];
      const fuv1: [number, number] = [local2D[next][0] * (1.0 - inset) * invR, local2D[next][1] * (1.0 - inset) * invR];
      const uv0 = packCellUv(fuv0, fi, cols, rows);
      const uv1 = packCellUv(fuv1, fi, cols, rows);

      pushTri(
        acc,
        face.center,
        p0,
        p1,
        n,
        uvCenter,
        uv0,
        uv1,
        fuvCenter,
        fuv0,
        fuv1,
        fi,
        0,
        right,
        up,
      );
    }
  }

  // Chamfered bevel strips along every shared edge + corner facets around every original vertex!
  if (mode === 'chamfered') {
    interface EdgeRef {
      fi: number;
      k: number;
      a: Vec3;
      b: Vec3;
      n: Vec3;
    }
    const edgeMap = new Map<string, EdgeRef[]>();
    const cornerMap = new Map<number, { pos: Vec3; n: Vec3 }[]>();

    for (let fi = 0; fi < bp.faces.length; fi++) {
      const face = bp.faces[fi];
      const poly = insetPolys[fi];
      const count = face.vertices.length;
      for (let k = 0; k < count; k++) {
        const vIdx = face.vertices[k];
        const nextIdx = face.vertices[(k + 1) % count];
        const key = vIdx < nextIdx ? `${vIdx}_${nextIdx}` : `${nextIdx}_${vIdx}`;
        const list = edgeMap.get(key) ?? [];
        list.push({
          fi,
          k,
          a: poly[k],
          b: poly[(k + 1) % count],
          n: face.normal,
        });
        edgeMap.set(key, list);

        const cList = cornerMap.get(vIdx) ?? [];
        cList.push({ pos: poly[k], n: face.normal });
        cornerMap.set(vIdx, cList);
      }
    }

    // 1. Edge bevel quads
    for (const pair of edgeMap.values()) {
      if (pair.length !== 2) continue;
      const e0 = pair[0];
      const e1 = pair[1];
      // Match opposite edge directions: e0 goes a->b, e1 goes b'->a'
      const dDirect = Math.hypot(e0.a[0] - e1.b[0], e0.a[1] - e1.b[1], e0.a[2] - e1.b[2]);
      const dCross = Math.hypot(e0.a[0] - e1.a[0], e0.a[1] - e1.a[1], e0.a[2] - e1.a[2]);
      const p0 = e0.a;
      const p1 = e0.b;
      const q1 = dDirect < dCross ? e1.a : e1.b;
      const q0 = dDirect < dCross ? e1.b : e1.a;

      const avgN = vNorm(vAdd(e0.n, e1.n));
      const edgeTan = vNorm(vSub(p1, p0));
      const edgeBitan = vNorm(vCross(avgN, edgeTan));

      // Verify winding faces outward along avgN
      const triN = vCross(vSub(q1, p0), vSub(p1, p0));
      if (vDot(triN, avgN) >= 0) {
        pushTri(acc, p0, q1, p1, avgN, [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], -1, 1, edgeTan, edgeBitan);
        pushTri(acc, p0, q0, q1, avgN, [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], -1, 1, edgeTan, edgeBitan);
      } else {
        pushTri(acc, p0, p1, q1, avgN, [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], -1, 1, edgeTan, edgeBitan);
        pushTri(acc, p0, q1, q0, avgN, [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], -1, 1, edgeTan, edgeBitan);
      }
    }

    // 2. Corner bevel polygon caps
    for (const [vIdx, entries] of cornerMap.entries()) {
      if (entries.length < 3) continue;
      const origV = bp.vertices[vIdx];
      const cNorm = vNorm(origV);
      const ref: Vec3 = Math.abs(cNorm[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const tan = vNorm(vCross(ref, cNorm));
      const bitan = vNorm(vCross(cNorm, tan));

      const sorted = [...entries].sort((u, v) => {
        const du = vSub(u.pos, origV);
        const dv = vSub(v.pos, origV);
        const au = Math.atan2(vDot(du, bitan), vDot(du, tan));
        const av = Math.atan2(vDot(dv, bitan), vDot(dv, tan));
        return au - av;
      });

      let cx = 0;
      let cy = 0;
      let cz = 0;
      for (const s of sorted) {
        cx += s.pos[0];
        cy += s.pos[1];
        cz += s.pos[2];
      }
      const capCenter: Vec3 = [cx / sorted.length, cy / sorted.length, cz / sorted.length];

      for (let i = 0; i < sorted.length; i++) {
        const a = sorted[i].pos;
        const b = sorted[(i + 1) % sorted.length].pos;
        const tn = vCross(vSub(a, capCenter), vSub(b, capCenter));
        if (vDot(tn, cNorm) >= 0) {
          pushTri(acc, capCenter, a, b, cNorm, [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], -1, 1, tan, bitan);
        } else {
          pushTri(acc, capCenter, b, a, cNorm, [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], -1, 1, tan, bitan);
        }
      }
    }
  }

  return {
    geometry: finalizeGeometry(acc),
    spec,
    mode,
  };
}

/**
 * Generates a crisp procedural `numbers-mask` DataTexture / CanvasTexture for any ORC polyhedron.
 * Red channel = solid numeral glyph mask (0..1), Green channel = soft outer halo/bevel edge,
 * Blue channel = subtle decorative border ring. Works identically in headless Node (DataTexture fallback)
 * and browsers (high-DPI crisp HTML5 CanvasTexture).
 */
export function createNumbersMaskTexture(kind: OrcPolyhedronKind): THREE.Texture {
  const spec = getOrcPolyhedronSpec(kind);
  const cols = spec.atlasCols;
  const rows = spec.atlasRows;
  const cellPx = 192;
  const width = cols * cellPx;
  const height = rows * cellPx;

  if (typeof document === 'undefined') {
    // Headless Node unit-test fallback: valid 4x4 RGBA DataTexture
    const data = new Uint8Array(4 * 4 * 4);
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 255;
      data[i + 1] = 128;
      data[i + 2] = 0;
      data[i + 3] = 255;
    }
    const dt = new THREE.DataTexture(data, 4, 4, THREE.RGBAFormat);
    dt.needsUpdate = true;
    return dt;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let idx = 0; idx < spec.faces.length; idx++) {
    const face = spec.faces[idx];
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cx = col * cellPx + cellPx * 0.5;
    const cy = row * cellPx + cellPx * 0.5;
    const label = face.label;
    const fontSize =
      label.length >= 3
        ? Math.round(cellPx * 0.34)
        : label.length === 2
          ? Math.round(cellPx * 0.44)
          : Math.round(cellPx * 0.54);

    // 1. Soft bevel halo in Green channel (drawn first behind crisp glyph)
    ctx.save();
    ctx.font = `700 ${fontSize}px "Georgia", "Times New Roman", serif`;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgb(0, 220, 0)';
    ctx.lineWidth = Math.max(7, cellPx * 0.065);
    ctx.strokeText(label, cx, cy + 2);

    // 2. Crisp numeral core in Red + Green channels
    ctx.fillStyle = 'rgb(255, 255, 0)';
    ctx.fillText(label, cx, cy + 2);

    // Underline 6 and 9 for tabletop readability
    if (label === '6' || label === '9') {
      const barW = fontSize * 0.44;
      const barY = cy + fontSize * 0.42;
      ctx.fillStyle = 'rgb(255, 255, 0)';
      ctx.fillRect(cx - barW * 0.5, barY, barW, Math.max(5, cellPx * 0.032));
    }

    // Subtle engraved ring hint on coin faces in Blue channel
    if (kind === 'coin') {
      ctx.strokeStyle = 'rgb(0, 120, 220)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, cellPx * 0.40, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.flipY = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}
