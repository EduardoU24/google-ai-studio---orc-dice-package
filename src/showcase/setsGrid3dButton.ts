/**
 * Procedural 3D Interactive Tumble Push-Button Mesh & V-Carved Play Emblem Atlas.
 *
 * Renders directly through the native WebGPU Foundry PBR pipeline as a tactile,
 * beveled brass-and-gold tabletop actuator next to each 7-piece dice set pod.
 * Physically depresses when clicked and glows on hover/trigger.
 */

import {
  DIE_VERTEX_FLOATS,
  type DieMeshData,
  type FoundryWasmKernel,
  type RawNumeralAtlas,
} from '../orc-dice-foundry';

const SIDES = 16;

interface Vert {
  px: number;
  py: number;
  pz: number;
  nx: number;
  ny: number;
  nz: number;
  u: number;
  v: number;
  edge: number;
  tx: number;
  ty: number;
  tz: number;
  tw: number;
}

/**
 * Build a chamfered 3D foundry push-button mesh centered at local (0, 0, 0)
 * with base at y = -0.22 and top face at y = +0.24, radius = 1.0 (scaled by buttonRadius).
 */
export function createTumbleButton3DMesh(): DieMeshData {
  const verts: Vert[] = [];

  const pushTri = (a: Vert, b: Vert, c: Vert) => {
    verts.push(a, b, c);
  };

  // Profile rings from bottom plinth to beveled top actuator cap
  const rings: Array<{ r: number; y: number; edge: number }> = [
    { r: 1.00, y: -0.22, edge: 0.72 }, // 0: base outer rim
    { r: 0.96, y: 0.04, edge: 0.88 },  // 1: housing shoulder
    { r: 0.84, y: 0.08, edge: 0.96 },  // 2: collar step in
    { r: 0.82, y: 0.20, edge: 0.92 },  // 3: actuator barrel top
    { r: 0.72, y: 0.25, edge: 0.78 },  // 4: chamfered cap rim
  ];

  // Side & bevel quads connecting consecutive rings
  for (let ri = 0; ri < rings.length - 1; ri++) {
    const r0 = rings[ri];
    const r1 = rings[ri + 1];
    const dr = r1.r - r0.r;
    const dy = r1.y - r0.y;
    const segLen = Math.hypot(dr, dy) || 1;
    // Outward normal in radial-Y plane: (+dy, -dr) normalized
    const nRad = dy / segLen;
    const nY = -dr / segLen;

    for (let s = 0; s < SIDES; s++) {
      const a0 = (s / SIDES) * Math.PI * 2;
      const a1 = ((s + 1) / SIDES) * Math.PI * 2;
      const c0 = Math.cos(a0);
      const s0 = Math.sin(a0);
      const c1 = Math.cos(a1);
      const s1 = Math.sin(a1);

      const v00: Vert = {
        px: c0 * r0.r,
        py: r0.y,
        pz: s0 * r0.r,
        nx: c0 * nRad,
        ny: nY,
        nz: s0 * nRad,
        u: 0.04,
        v: 0.04,
        edge: r0.edge,
        tx: -s0,
        ty: 0,
        tz: c0,
        tw: 1,
      };
      const v10: Vert = {
        px: c1 * r0.r,
        py: r0.y,
        pz: s1 * r0.r,
        nx: c1 * nRad,
        ny: nY,
        nz: s1 * nRad,
        u: 0.04,
        v: 0.04,
        edge: r0.edge,
        tx: -s1,
        ty: 0,
        tz: c1,
        tw: 1,
      };
      const v11: Vert = {
        px: c1 * r1.r,
        py: r1.y,
        pz: s1 * r1.r,
        nx: c1 * nRad,
        ny: nY,
        nz: s1 * nRad,
        u: 0.04,
        v: 0.04,
        edge: r1.edge,
        tx: -s1,
        ty: 0,
        tz: c1,
        tw: 1,
      };
      const v01: Vert = {
        px: c0 * r1.r,
        py: r1.y,
        pz: s0 * r1.r,
        nx: c0 * nRad,
        ny: nY,
        nz: s0 * nRad,
        u: 0.04,
        v: 0.04,
        edge: r1.edge,
        tx: -s0,
        ty: 0,
        tz: c0,
        tw: 1,
      };

      // Outward CCW winding when viewed from outside
      pushTri(v00, v01, v11);
      pushTri(v00, v11, v10);
    }
  }

  // Top flat cap disk with planar UVs (0.1..0.9) for the crisp V-carved ▶ play emblem
  const topRing = rings[rings.length - 1];
  const centerTop: Vert = {
    px: 0,
    py: topRing.y,
    pz: 0,
    nx: 0,
    ny: 1,
    nz: 0,
    u: 0.5,
    v: 0.5,
    edge: 0.0,
    tx: 1,
    ty: 0,
    tz: 0,
    tw: 1,
  };
  for (let s = 0; s < SIDES; s++) {
    const a0 = (s / SIDES) * Math.PI * 2;
    const a1 = ((s + 1) / SIDES) * Math.PI * 2;
    const c0 = Math.cos(a0);
    const s0 = Math.sin(a0);
    const c1 = Math.cos(a1);
    const s1 = Math.sin(a1);
    const p0: Vert = {
      px: c0 * topRing.r,
      py: topRing.y,
      pz: s0 * topRing.r,
      nx: 0,
      ny: 1,
      nz: 0,
      u: 0.5 + c0 * 0.42,
      v: 0.5 + s0 * 0.42,
      edge: 0.25,
      tx: 1,
      ty: 0,
      tz: 0,
      tw: 1,
    };
    const p1: Vert = {
      px: c1 * topRing.r,
      py: topRing.y,
      pz: s1 * topRing.r,
      nx: 0,
      ny: 1,
      nz: 0,
      u: 0.5 + c1 * 0.42,
      v: 0.5 + s1 * 0.42,
      edge: 0.25,
      tx: 1,
      ty: 0,
      tz: 0,
      tw: 1,
    };
    // +Y outward CCW: center -> p1 -> p0
    pushTri(centerTop, p1, p0);
  }

  const sideVertexCount = (rings.length - 1) * SIDES * 6;
  const topVertexCount = SIDES * 3;
  const vertexCount = verts.length;
  const vertices = new Float32Array(vertexCount * DIE_VERTEX_FLOATS);
  for (let i = 0; i < vertexCount; i++) {
    const v = verts[i];
    const o = i * DIE_VERTEX_FLOATS;
    vertices[o] = v.px;
    vertices[o + 1] = v.py;
    vertices[o + 2] = v.pz;
    vertices[o + 3] = v.nx;
    vertices[o + 4] = v.ny;
    vertices[o + 5] = v.nz;
    vertices[o + 6] = v.u;
    vertices[o + 7] = v.v;
    vertices[o + 8] = v.edge;
    vertices[o + 9] = v.tx;
    vertices[o + 10] = v.ty;
    vertices[o + 11] = v.tz;
    vertices[o + 12] = v.tw;
  }

  // Wireframe indices around triangle edges
  const wireIndices = new Uint16Array(vertexCount * 2);
  let wi = 0;
  for (let t = 0; t + 2 < vertexCount; t += 3) {
    wireIndices[wi++] = t;
    wireIndices[wi++] = t + 1;
    wireIndices[wi++] = t + 1;
    wireIndices[wi++] = t + 2;
    wireIndices[wi++] = t + 2;
    wireIndices[wi++] = t;
  }

  return {
    dieType: 'd6',
    profile: 'soft-blend',
    vertices,
    vertexCount,
    faceVertexCount: topVertexCount,
    bevelVertexCount: sideVertexCount,
    wireIndices: wireIndices.subarray(0, wi),
    boundsMin: [-1, -0.22, -1],
    boundsMax: [1, 0.25, 1],
  };
}

/**
 * Bake a crisp 256×256 V-carved ▶ play/tumble emblem + outer ring atlas for the 3D button top cap.
 * Uses pure math (no HTMLCanvas dependency) so it works identically in browser and Node tests.
 */
export function createTumbleButtonAtlas(_wasm?: FoundryWasmKernel | null): RawNumeralAtlas {
  const size = 256;
  const decalRgba = new Uint8Array(size * size * 4);
  const normalRgba = new Uint8Array(size * size * 4);
  const heightField = new Float32Array(size * size);

  // Signed distance to equilateral right-pointing play triangle centered slightly right of (0.5, 0.5)
  const ax = 0.37;
  const ay = 0.28;
  const bx = 0.72;
  const by = 0.50;
  const cx = 0.37;
  const cy = 0.72;

  const distSeg = (px: number, py: number, x1: number, y1: number, x2: number, y2: number): number => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
  };

  const cross2 = (x1: number, y1: number, x2: number, y2: number) => x1 * y2 - y1 * x2;

  for (let y = 0; y < size; y++) {
    const v = (y + 0.5) / size;
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;
      const idx = y * size + x;

      // 1. Play triangle SDF
      const d1 = cross2(bx - ax, by - ay, u - ax, v - ay);
      const d2 = cross2(cx - bx, cy - by, u - bx, v - by);
      const d3 = cross2(ax - cx, ay - cy, u - cx, v - cy);
      const insideTri = (d1 >= 0 && d2 >= 0 && d3 >= 0) || (d1 <= 0 && d2 <= 0 && d3 <= 0);
      const edgeDist = Math.min(
        distSeg(u, v, ax, ay, bx, by),
        distSeg(u, v, bx, by, cx, cy),
        distSeg(u, v, cx, cy, ax, ay),
      );
      const sdfTri = insideTri ? -edgeDist : edgeDist;

      // 2. Crisp concentric engraved ring around the play icon
      const rad = Math.hypot(u - 0.5, v - 0.5);
      const sdfRing = Math.abs(rad - 0.365) - 0.022;

      const sdf = Math.min(sdfTri, sdfRing);

      // Smooth anti-aliased masks matching numeralAtlas channel convention:
      // R = ink fill, G = cavity depth, B = soft AO, A = bevel lip
      const ink = Math.max(0, Math.min(1, 0.5 - sdf / 0.016));
      const cavity = Math.max(0, Math.min(1, 0.5 - (sdf - 0.010) / 0.026));
      const lip = Math.max(0, Math.min(1, 1.0 - Math.abs(sdf - 0.016) / 0.024));
      const ao = Math.max(0, Math.min(1, 0.5 - (sdf - 0.024) / 0.042));

      const o = idx * 4;
      decalRgba[o] = Math.round(ink * 255);
      decalRgba[o + 1] = Math.round(cavity * 255);
      decalRgba[o + 2] = Math.round(ao * 255);
      decalRgba[o + 3] = Math.round(lip * 255);

      heightField[idx] = -cavity * 0.85 + lip * 0.25;
    }
  }

  // Tangent-space Sobel normal map for crisp V-carve bevel catchlights
  for (let y = 0; y < size; y++) {
    const ym = Math.max(0, y - 1);
    const yp = Math.min(size - 1, y + 1);
    for (let x = 0; x < size; x++) {
      const xm = Math.max(0, x - 1);
      const xp = Math.min(size - 1, x + 1);
      const gx = (heightField[y * size + xp] - heightField[y * size + xm]) * 3.0;
      const gy = (heightField[yp * size + x] - heightField[ym * size + x]) * 3.0;
      const nx = -gx;
      const ny = -gy;
      const nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      const o = (y * size + x) * 4;
      normalRgba[o] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      normalRgba[o + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      normalRgba[o + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      normalRgba[o + 3] = 255;
    }
  }

  return {
    width: size,
    height: size,
    decalRgba,
    normalRgba,
  };
}
