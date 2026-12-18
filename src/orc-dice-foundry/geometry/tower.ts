/**
 * Zero-Three.js Gothic Royal Purple Velvet & Stitched Leather 3D Dice Tower Builder.
 * Emits raw interleaved static meshes (pos3, norm3, uv2 = 8 floats/vertex) batched into
 * 3 draw calls matching `TrayGeometryBundle` so the GPU backend reuses `trayPipeline`
 * and the velvet/leather textures with zero additional render pipelines:
 *  - feltMesh:  Royal plum velvet catch tray bed (with woven ORC logo constellation),
 *               velvet catch walls, velvet-lined tower shaft backing, 3 velvet-padded
 *               staggered interior baffles, and flared velvet top drop hopper.
 *  - woodMesh:  Matte black stitched PU-leather Gothic tower shell with corner buttresses,
 *               crenellated battlements, open arched front viewing window & exit portal,
 *               side Gothic viewing lancets, and chamfered outer catch tray shell.
 *  - brassMesh: Brushed nickel-silver arch trim studs, Gothic keystone, crown cornice
 *               molding, battlement corner finials, and catch-tray snap rivets.
 *
 * All structural coordinates are exported in `TOWER_DIMS` so host physics engines
 * (e.g. Rapier3D) can build exact 1:1 collision volumes with zero drift.
 */

import {
  STATIC_VERTEX_FLOATS,
  StaticMeshData,
  TrayGeometryBundle,
  createVelvetConstellationTexture,
} from './tray';

export interface TowerBaffleSpec {
  /** Z coordinate where the baffle attaches to a shaft wall */
  z0: number;
  /** Y height of the top velvet surface at z0 */
  y0: number;
  /** Z coordinate of the free lower lip inside the shaft */
  z1: number;
  /** Y height of the top velvet surface at z1 */
  y1: number;
  /** Structural slab thickness perpendicular to the ramp */
  thickness: number;
  /** Which shaft wall the baffle is anchored to */
  anchor: 'back' | 'front';
}

export const TOWER_DIMS = {
  /** Interior shaft half-width along X (total clear width = 4.90, > 2.3x max d20 diameter so sets never wedge side-by-side) */
  shaftHalfW: 2.45,
  /** Interior shaft back wall Z */
  shaftZBack: -5.65,
  /** Interior shaft front wall Z (plane between shaft and catch tray; total clear depth = 4.20) */
  shaftZFront: -1.45,
  /** Outer wall thickness */
  wallThick: 0.36,
  /** Main shaft crown height before battlements */
  towerHeight: 9.20,
  /** Top height of battlements */
  battlementHeight: 9.88,
  /** Tall, wide exit archway opening height (> 1.4x max d20 diameter with steep chute clearance) */
  exitArchHeight: 3.05,
  /** Exit archway half-width (clear exit mouth = 4.56 so a full 7-die set flows out cleanly) */
  exitArchHalfW: 2.28,
  /** Front viewing window bottom Y, top Y, and half-width (panoramic view of all 3 interior baffles) */
  windowBottomY: 3.68,
  windowTopY: 7.92,
  windowHalfW: 1.72,
  /** Expansive catch tray interior half-width along X */
  catchHalfW: 4.90,
  /** Catch tray interior back Z (connects flush to shaft front) */
  catchZBack: -1.45,
  /** Catch tray interior front Z */
  catchZFront: 5.85,
  /** Catch tray front bevel chamfer size */
  catchChamfer: 1.28,
  /** Catch tray inner wall height */
  catchWallH: 1.52,
  /** Drop hopper target center for dice spawning */
  dropCenterX: 0.0,
  dropCenterZ: -3.55,
  dropStartY: 10.20,
  /**
   * 3 steep (39.2°–40.7°), non-pinching staggered baffles:
   * - Horizontal drop-slot clearance at every baffle lip = 2.40 units (> max d20 diameter 2.12)
   * - Zero horizontal Z-overlap between upper baffles (zero vertical pinch)
   * - Vertical clearance above exit chute >= 2.71 units and exit arch headroom >= 2.93 units
   */
  baffles: [
    { z0: -5.65, y0: 8.35, z1: -3.85, y1: 6.80, thickness: 0.20, anchor: 'back' },
    { z0: -1.45, y0: 6.05, z1: -3.25, y1: 4.50, thickness: 0.20, anchor: 'front' },
    { z0: -5.65, y0: 3.55, z1: -1.35, y1: 0.04, thickness: 0.22, anchor: 'back' },
  ] as readonly TowerBaffleSpec[],
} as const;

type V3 = [number, number, number];
type V2 = [number, number];

function v3Sub(a: V3, b: V3): V3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function v3Cross(a: V3, b: V3): V3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function v3Dot(a: V3, b: V3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function v3Normalize(v: V3): V3 {
  const len = Math.hypot(v[0], v[1], v[2]);
  if (len < 1e-8) return [0, 1, 0];
  return [v[0] / len, v[1] / len, v[2] / len];
}

function pushTri(
  out: number[],
  a: V3, b: V3, c: V3,
  n: V3,
  uvA: V2, uvB: V2, uvC: V2,
) {
  out.push(a[0], a[1], a[2], n[0], n[1], n[2], uvA[0], uvA[1]);
  out.push(b[0], b[1], b[2], n[0], n[1], n[2], uvB[0], uvB[1]);
  out.push(c[0], c[1], c[2], n[0], n[1], n[2], uvC[0], uvC[1]);
}

function pushOrientedQuad(
  out: number[],
  a: V3, b: V3, c: V3, d: V3,
  desiredDir: V3,
  uvA: V2 = [0, 0],
  uvB: V2 = [1, 0],
  uvC: V2 = [1, 1],
  uvD: V2 = [0, 1],
) {
  const rawN = v3Cross(v3Sub(b, a), v3Sub(c, a));
  const rawLen = Math.hypot(rawN[0], rawN[1], rawN[2]);
  const desiredN = v3Normalize(desiredDir);
  let n: V3;
  let flip = false;
  if (rawLen < 1e-8) {
    n = desiredN;
  } else {
    const unitN: V3 = [rawN[0] / rawLen, rawN[1] / rawLen, rawN[2] / rawLen];
    if (v3Dot(unitN, desiredN) < 0) {
      flip = true;
      n = [-unitN[0], -unitN[1], -unitN[2]];
    } else {
      n = unitN;
    }
  }
  if (!flip) {
    pushTri(out, a, b, c, n, uvA, uvB, uvC);
    pushTri(out, a, c, d, n, uvA, uvC, uvD);
  } else {
    pushTri(out, a, c, b, n, uvA, uvC, uvB);
    pushTri(out, a, d, c, n, uvA, uvD, uvC);
  }
}

/**
 * Emits an axis-aligned box with automatic world-scaled UVs.
 * `uvRect` optionally restricts UVs (e.g. velvet wall strip `[0.04, 0.82, 0.96, 0.98]`).
 */
function pushBox(
  out: number[],
  x0: number, y0: number, z0: number,
  x1: number, y1: number, z1: number,
  uvScale = 0.45,
  uvRect?: [number, number, number, number],
) {
  const minX = Math.min(x0, x1);
  const maxX = Math.max(x0, x1);
  const minY = Math.min(y0, y1);
  const maxY = Math.max(y0, y1);
  const minZ = Math.min(z0, z1);
  const maxZ = Math.max(z0, z1);

  const dx = maxX - minX;
  const dy = maxY - minY;
  const dz = maxZ - minZ;

  const uv = (w: number, h: number): [V2, V2, V2, V2] => {
    if (uvRect) {
      return [
        [uvRect[0], uvRect[1]],
        [uvRect[2], uvRect[1]],
        [uvRect[2], uvRect[3]],
        [uvRect[0], uvRect[3]],
      ];
    }
    const u = Math.max(0.15, w * uvScale);
    const v = Math.max(0.15, h * uvScale);
    return [[0, 0], [u, 0], [u, v], [0, v]];
  };

  // +Y (top)
  const topUv = uv(dx, dz);
  pushOrientedQuad(
    out,
    [minX, maxY, minZ], [maxX, maxY, minZ], [maxX, maxY, maxZ], [minX, maxY, maxZ],
    [0, 1, 0], ...topUv,
  );
  // -Y (bottom)
  pushOrientedQuad(
    out,
    [minX, minY, maxZ], [maxX, minY, maxZ], [maxX, minY, minZ], [minX, minY, minZ],
    [0, -1, 0], ...topUv,
  );
  // +Z (front)
  const fbUv = uv(dx, dy);
  pushOrientedQuad(
    out,
    [minX, maxY, maxZ], [maxX, maxY, maxZ], [maxX, minY, maxZ], [minX, minY, maxZ],
    [0, 0, 1], ...fbUv,
  );
  // -Z (back)
  pushOrientedQuad(
    out,
    [maxX, maxY, minZ], [minX, maxY, minZ], [minX, minY, minZ], [maxX, minY, minZ],
    [0, 0, -1], ...fbUv,
  );
  // +X (right)
  const lrUv = uv(dz, dy);
  pushOrientedQuad(
    out,
    [maxX, maxY, maxZ], [maxX, maxY, minZ], [maxX, minY, minZ], [maxX, minY, maxZ],
    [1, 0, 0], ...lrUv,
  );
  // -X (left)
  pushOrientedQuad(
    out,
    [minX, maxY, minZ], [minX, maxY, maxZ], [minX, minY, maxZ], [minX, minY, minZ],
    [-1, 0, 0], ...lrUv,
  );
}

/**
 * Emits a decorative chamfered metallic stud / rivet oriented along `axis`.
 */
function pushRivet(
  out: number[],
  center: V3,
  axis: V3,
  radius: number,
  height: number,
  segments = 10,
) {
  const nAxis = v3Normalize(axis);
  const upRef: V3 = Math.abs(nAxis[1]) < 0.92 ? [0, 1, 0] : [1, 0, 0];
  const tangent = v3Normalize(v3Cross(upRef, nAxis));
  const bitangent = v3Normalize(v3Cross(nAxis, tangent));

  const pt = (ang: number, r: number, h: number): V3 => {
    const ca = Math.cos(ang) * r;
    const sa = Math.sin(ang) * r;
    return [
      center[0] + tangent[0] * ca + bitangent[0] * sa + nAxis[0] * h,
      center[1] + tangent[1] * ca + bitangent[1] * sa + nAxis[1] * h,
      center[2] + tangent[2] * ca + bitangent[2] * sa + nAxis[2] * h,
    ];
  };

  const capCenter = pt(0, 0, height + 0.008);
  const topR = radius * 0.72;
  for (let i = 0; i < segments; i++) {
    const a0 = (i * Math.PI * 2) / segments;
    const a1 = ((i + 1) * Math.PI * 2) / segments;
    const midA = (a0 + a1) * 0.5;
    const radOut: V3 = v3Normalize([
      tangent[0] * Math.cos(midA) + bitangent[0] * Math.sin(midA),
      tangent[1] * Math.cos(midA) + bitangent[1] * Math.sin(midA),
      tangent[2] * Math.cos(midA) + bitangent[2] * Math.sin(midA),
    ]);

    const b0 = pt(a0, radius, 0);
    const b1 = pt(a1, radius, 0);
    const t0 = pt(a0, topR, height);
    const t1 = pt(a1, topR, height);
    pushOrientedQuad(out, b0, b1, t1, t0, [
      radOut[0] * 0.8 + nAxis[0] * 0.6,
      radOut[1] * 0.8 + nAxis[1] * 0.6,
      radOut[2] * 0.8 + nAxis[2] * 0.6,
    ]);
    const rawCap = v3Cross(v3Sub(t0, capCenter), v3Sub(t1, capCenter));
    if (v3Dot(rawCap, nAxis) >= 0) {
      pushTri(out, capCenter, t0, t1, nAxis, [0.5, 0.5], [1, 0], [1, 1]);
    } else {
      pushTri(out, capCenter, t1, t0, nAxis, [0.5, 0.5], [1, 1], [1, 0]);
    }
  }
}

/**
 * Emits a Gothic pointed-arch spandrel pair + nickel trim studs over an opening
 * on the front wall plane (`zInner..zOuter`, span `[-halfW..+halfW]`, spring `springY..crownY`).
 */
function pushGothicArchHeader(
  woodVerts: number[],
  brassVerts: number[],
  halfW: number,
  springY: number,
  crownY: number,
  topY: number,
  zInner: number,
  zOuter: number,
  steps = 7,
) {
  const archRise = crownY - springY;
  // Build symmetric left & right spandrel strips from x = -halfW..0 and 0..+halfW
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      // Pointed Gothic curve: y rises faster near spring and meets in an ogival apex at t=1
      const xA = side * halfW * (1 - t0);
      const xB = side * halfW * (1 - t1);
      const yA = springY + archRise * Math.pow(Math.sin(t0 * Math.PI * 0.5), 0.78);
      const yB = springY + archRise * Math.pow(Math.sin(t1 * Math.PI * 0.5), 0.78);

      const xMin = Math.min(xA, xB);
      const xMax = Math.max(xA, xB);
      const yLeft = xA < xB ? yA : yB;
      const yRight = xA < xB ? yB : yA;

      // Front face (+Z)
      pushOrientedQuad(
        woodVerts,
        [xMin, topY, zOuter],
        [xMax, topY, zOuter],
        [xMax, yRight, zOuter],
        [xMin, yLeft, zOuter],
        [0, 0, 1],
        [0, 0], [0.45, 0], [0.45, 0.5], [0, 0.5],
      );
      // Back face (-Z, interior shaft)
      pushOrientedQuad(
        woodVerts,
        [xMax, topY, zInner],
        [xMin, topY, zInner],
        [xMin, yLeft, zInner],
        [xMax, yRight, zInner],
        [0, 0, -1],
        [0, 0], [0.45, 0], [0.45, 0.5], [0, 0.5],
      );
      // Underside arch soffit (faces inward/downward toward the opening center)
      const dx = xMax - xMin;
      const dy = yRight - yLeft;
      const soffitN = v3Normalize([dy, -dx, 0]);
      pushOrientedQuad(
        woodVerts,
        [xMin, yLeft, zOuter],
        [xMax, yRight, zOuter],
        [xMax, yRight, zInner],
        [xMin, yLeft, zInner],
        soffitN,
        [0, 0], [0.45, 0], [0.45, 0.3], [0, 0.3],
      );

      // Brushed nickel-silver arch trim molding bar along the Gothic curve
      const midX = (xA + xB) * 0.5;
      const midY = (yA + yB) * 0.5;
      if (i % 2 === 1) {
        pushRivet(brassVerts, [midX, midY + 0.14, zOuter + 0.01], [0, 0, 1], 0.068, 0.036, 10);
      }
    }
  }

  // Ornate Gothic diamond keystone at the arch apex
  const ksW = 0.22;
  const ksH = 0.28;
  const ksZ = zOuter + 0.055;
  pushBox(brassVerts, -ksW * 0.72, crownY - 0.04, zOuter - 0.01, ksW * 0.72, crownY + ksH, ksZ);
  pushRivet(brassVerts, [0, crownY + ksH * 0.5, ksZ], [0, 0, 1], 0.095, 0.042, 12);
}

/**
 * Emits one angled interior baffle:
 * - Royal purple velvet top cushion (`feltVerts`)
 * - Matte black stitched leather structural slab & edges (`woodVerts`)
 * - Brushed nickel trim strip along the free front lip (`brassVerts`)
 */
function pushInteriorBaffle(
  feltVerts: number[],
  woodVerts: number[],
  brassVerts: number[],
  spec: TowerBaffleSpec,
  halfW: number,
) {
  const { z0, y0, z1, y1, thickness } = spec;
  const dz = z1 - z0;
  const dy = y1 - y0;
  const len = Math.hypot(dz, dy);
  // Upward-facing normal perpendicular to the ramp slope in the YZ plane
  const signZ = dz >= 0 ? 1 : -1;
  const nY = Math.abs(dz) / len;
  const nZ = (-dy * signZ) / len; // slopes down -> normal tilts toward descent direction
  const topNormal = v3Normalize([0, nY, nZ]);
  const botNormal: V3 = [-topNormal[0], -topNormal[1], -topNormal[2]];

  const offY = -topNormal[1] * thickness;
  const offZ = -topNormal[2] * thickness;

  const padH = 0.042;
  const padOffY = topNormal[1] * padH;
  const padOffZ = topNormal[2] * padH;

  // Velvet top pad surface (matches velvet wall texture strip v in [0.82..0.98])
  const vTL: V3 = [-halfW, y0 + padOffY, z0 + padOffZ];
  const vTR: V3 = [halfW, y0 + padOffY, z0 + padOffZ];
  const vBR: V3 = [halfW, y1 + padOffY, z1 + padOffZ];
  const vBL: V3 = [-halfW, y1 + padOffY, z1 + padOffZ];
  pushOrientedQuad(
    feltVerts,
    vTL, vTR, vBR, vBL,
    topNormal,
    [0.06, 0.825], [0.94, 0.825], [0.94, 0.965], [0.06, 0.965],
  );

  // Structural black wood/leather ramp underside
  const uTL: V3 = [-halfW, y0 + offY, z0 + offZ];
  const uTR: V3 = [halfW, y0 + offY, z0 + offZ];
  const uBR: V3 = [halfW, y1 + offY, z1 + offZ];
  const uBL: V3 = [-halfW, y1 + offY, z1 + offZ];
  pushOrientedQuad(woodVerts, uBL, uBR, uTR, uTL, botNormal, [0, 0], [1.4, 0], [1.4, 1.2], [0, 1.2]);

  // Free lip edge face (facing the descent direction)
  const lipDir = v3Normalize([0, dy, dz]);
  pushOrientedQuad(woodVerts, vBL, vBR, uBR, uBL, lipDir, [0, 0], [1.4, 0], [1.4, 0.2], [0, 0.2]);

  // Subtle metallic trim rail right along the free baffle lip (catches rim light inside the window!)
  const trimT = 0.032;
  const lipMidY = y1 + padOffY * 0.4;
  const lipMidZ = z1 + padOffZ * 0.4;
  pushBox(
    brassVerts,
    -halfW + 0.04,
    lipMidY - trimT,
    lipMidZ - trimT,
    halfW - 0.04,
    lipMidY + trimT,
    lipMidZ + trimT,
  );
}

/**
 * Generates the complete 3D Gothic Royal Velvet Dice Tower geometry bundle.
 * Note: `feltTexture` and `woodTexture` can be provided from `buildTrayGeometryBundle()`
 * to share exact textures without regenerating canvases, or generated on demand.
 */
export function buildTowerGeometryBundle(
  sharedTextures?: Pick<TrayGeometryBundle, 'feltTexture' | 'woodTexture'>,
): TrayGeometryBundle {
  const feltVerts: number[] = [];
  const woodVerts: number[] = [];
  const brassVerts: number[] = [];

  const D = TOWER_DIMS;
  const sx = D.shaftHalfW;
  const sOutX = sx + D.wallThick;
  const szB = D.shaftZBack;
  const szF = D.shaftZFront;
  const szOutB = szB - D.wallThick;
  const szOutF = szF + D.wallThick;
  const tH = D.towerHeight;
  const baseBottomY = -0.18;

  const cx = D.catchHalfW;
  const cOutX = cx + 0.24;
  const czB = D.catchZBack;
  const czF = D.catchZFront;
  const cOutF = czF + 0.24;
  const ch = D.catchChamfer;
  const cWallH = D.catchWallH;

  // =========================================================================
  // 1. ROYAL PLUM VELVET CATCH TRAY BED WITH WOVEN ORC CONSTELLATION (Y = 0)
  // =========================================================================
  // Octagonal-front catch tray floor polygon (CW/CCW handled by pushTri normal check)
  const catchCenterZ = (czB + czF) * 0.5;
  const catchHalfZ = (czF - czB) * 0.5;
  const floorPoly: V2[] = [
    [-cx, czB],
    [cx, czB],
    [cx, czF - ch],
    [cx - ch, czF],
    [-(cx - ch), czF],
    [-cx, czF - ch],
  ];

  // Map catch tray bed cleanly onto the top 1024x1024 ORC constellation region (v in [0.0..0.80])
  const floorUv = (x: number, z: number): V2 => {
    const u = 0.5 + (x / (cx * 1.12)) * 0.455;
    const vNorm = 0.5 + ((z - catchCenterZ) / (catchHalfZ * 1.14)) * 0.455;
    return [u, vNorm * 0.80];
  };

  const pC: V3 = [0, 0, catchCenterZ];
  const uvC = floorUv(0, catchCenterZ);
  for (let i = 0; i < floorPoly.length; i++) {
    const a = floorPoly[i];
    const b = floorPoly[(i + 1) % floorPoly.length];
    const pA: V3 = [a[0], 0, a[1]];
    const pB: V3 = [b[0], 0, b[1]];
    const cross = v3Cross(v3Sub(pB, pC), v3Sub(pA, pC));
    if (cross[1] >= 0) {
      pushTri(feltVerts, pC, pB, pA, [0, 1, 0], uvC, floorUv(b[0], b[1]), floorUv(a[0], a[1]));
    } else {
      pushTri(feltVerts, pC, pA, pB, [0, 1, 0], uvC, floorUv(a[0], a[1]), floorUv(b[0], b[1]));
    }
  }

  // Velvet floor continuation under the lower tower shaft exit so zero seam appears
  pushOrientedQuad(
    feltVerts,
    [-sx, 0, szB], [sx, 0, szB], [sx, 0, czB + 0.05], [-sx, 0, czB + 0.05],
    [0, 1, 0],
    [0.08, 0.86], [0.92, 0.86], [0.92, 0.96], [0.08, 0.96],
  );

  // Solid matte-black leather base strictly underneath y = -0.045 (zero z-fighting with y = 0 velvet bed)
  const baseTopY = -0.045;
  // 1a. Stepped tower plinth matching the Gothic tower + corner buttress footprint (no side wings!)
  pushBox(
    woodVerts,
    -(sOutX + 0.34), baseBottomY, szOutB - 0.32,
    sOutX + 0.34, baseTopY, szOutF + 0.10,
    0.35,
  );
  // 1b. Exact chamfered octagonal-front leather chassis matching the catch tray perimeter
  const basePad = 0.24;
  const basePoly: V2[] = [
    [-(cx + basePad), czB - basePad * 0.45],
    [cx + basePad, czB - basePad * 0.45],
    [cx + basePad, czF - ch + 0.10],
    [cx - ch + 0.10, czF + basePad],
    [-(cx - ch + 0.10), czF + basePad],
    [-(cx + basePad), czF - ch + 0.10],
  ];
  const baseTopC: V3 = [0, baseTopY, catchCenterZ];
  const baseBotC: V3 = [0, baseBottomY, catchCenterZ];
  for (let i = 0; i < basePoly.length; i++) {
    const a = basePoly[i];
    const b = basePoly[(i + 1) % basePoly.length];
    const tA: V3 = [a[0], baseTopY, a[1]];
    const tB: V3 = [b[0], baseTopY, b[1]];
    const bA: V3 = [a[0], baseBottomY, a[1]];
    const bB: V3 = [b[0], baseBottomY, b[1]];
    // Top underside cap (normal +Y, cleanly below velvet bed)
    const crossTop = v3Cross(v3Sub(tB, baseTopC), v3Sub(tA, baseTopC));
    if (crossTop[1] >= 0) {
      pushTri(woodVerts, baseTopC, tB, tA, [0, 1, 0], [0.5, 0.5], [0.6, 0.5], [0.5, 0.6]);
      pushTri(woodVerts, baseBotC, bA, bB, [0, -1, 0], [0.5, 0.5], [0.5, 0.6], [0.6, 0.5]);
    } else {
      pushTri(woodVerts, baseTopC, tA, tB, [0, 1, 0], [0.5, 0.5], [0.5, 0.6], [0.6, 0.5]);
      pushTri(woodVerts, baseBotC, bB, bA, [0, -1, 0], [0.5, 0.5], [0.6, 0.5], [0.5, 0.6]);
    }
    // Outer vertical skirt around the catch-tray base
    const sdx = b[0] - a[0];
    const sdz = b[1] - a[1];
    const sl = Math.hypot(sdx, sdz) || 1;
    let onx = sdz / sl;
    let onz = -sdx / sl;
    if (onx * ((a[0] + b[0]) * 0.5) + onz * ((a[1] + b[1]) * 0.5 - catchCenterZ) < 0) {
      onx = -onx;
      onz = -onz;
    }
    pushOrientedQuad(
      woodVerts,
      tA, tB, bB, bA,
      [onx, 0, onz],
      [0, 0.1], [sl * 0.4, 0.1], [sl * 0.4, 0.9], [0, 0.9],
    );
  }

  // =========================================================================
  // 2. CATCH TRAY VELVET INNER WALLS, STITCHED LEATHER EXTERIOR & NICKEL RIVETS
  // =========================================================================
  // Segments around the catch tray perimeter (skipping the open archway in back wall)
  const catchWallSegs: ReadonlyArray<{ a: V2; b: V2; flare: number }> = [
    // Back-left shoulder flanking the tower
    { a: [-cx, czB], b: [-sOutX, czB], flare: 0.16 },
    // Back-right shoulder flanking the tower
    { a: [sOutX, czB], b: [cx, czB], flare: 0.16 },
    // Right straight wall
    { a: [cx, czB], b: [cx, czF - ch], flare: 0.24 },
    // Front-right chamfered wall
    { a: [cx, czF - ch], b: [cx - ch, czF], flare: 0.24 },
    // Front straight wall
    { a: [cx - ch, czF], b: [-(cx - ch), czF], flare: 0.24 },
    // Front-left chamfered wall
    { a: [-(cx - ch), czF], b: [-cx, czF - ch], flare: 0.24 },
    // Left straight wall
    { a: [-cx, czF - ch], b: [-cx, czB], flare: 0.24 },
  ];

  const rimThick = 0.22;
  for (const seg of catchWallSegs) {
    const dx = seg.b[0] - seg.a[0];
    const dz = seg.b[1] - seg.a[1];
    const segLen = Math.hypot(dx, dz);
    if (segLen < 1e-4) continue;
    // Outward normal in XZ plane (away from catchCenterZ)
    let nx = dz / segLen;
    let nz = -dx / segLen;
    const midX = (seg.a[0] + seg.b[0]) * 0.5;
    const midZ = (seg.a[1] + seg.b[1]) * 0.5;
    if (nx * midX + nz * (midZ - catchCenterZ) < 0) {
      nx = -nx;
      nz = -nz;
    }

    const inB0: V3 = [seg.a[0], 0, seg.a[1]];
    const inB1: V3 = [seg.b[0], 0, seg.b[1]];
    const inT0: V3 = [seg.a[0] + nx * seg.flare, cWallH, seg.a[1] + nz * seg.flare];
    const inT1: V3 = [seg.b[0] + nx * seg.flare, cWallH, seg.b[1] + nz * seg.flare];

    // Inner purple velvet wall
    pushOrientedQuad(
      feltVerts,
      inT0, inT1, inB1, inB0,
      [-nx, 0.28, -nz],
      [0.03, 0.818], [0.97, 0.818], [0.97, 0.99], [0.03, 0.99],
    );

    // Rolled plush purple velvet inner lip
    const lip0: V3 = [inT0[0] + nx * 0.08, cWallH + 0.04, inT0[2] + nz * 0.08];
    const lip1: V3 = [inT1[0] + nx * 0.08, cWallH + 0.04, inT1[2] + nz * 0.08];
    pushOrientedQuad(
      feltVerts,
      inT0, inT1, lip1, lip0,
      [-nx * 0.2, 0.98, -nz * 0.2],
      [0.05, 0.816], [0.95, 0.816], [0.95, 0.835], [0.05, 0.835],
    );

    // Stitched matte-black leather rim cap + exterior sloped wall
    const outT0: V3 = [lip0[0] + nx * rimThick, cWallH + 0.02, lip0[2] + nz * rimThick];
    const outT1: V3 = [lip1[0] + nx * rimThick, cWallH + 0.02, lip1[2] + nz * rimThick];
    const outB0: V3 = [seg.a[0] + nx * (rimThick + 0.06), baseBottomY, seg.a[1] + nz * (rimThick + 0.06)];
    const outB1: V3 = [seg.b[0] + nx * (rimThick + 0.06), baseBottomY, seg.b[1] + nz * (rimThick + 0.06)];
    pushOrientedQuad(
      woodVerts,
      lip0, lip1, outT1, outT0,
      [nx * 0.15, 0.98, nz * 0.15],
      [0, 0.04], [segLen * 0.5, 0.04], [segLen * 0.5, 0.18], [0, 0.18],
    );
    pushOrientedQuad(
      woodVerts,
      outT0, outT1, outB1, outB0,
      [nx, -0.22, nz],
      [0, 0.06], [segLen * 0.5, 0.06], [segLen * 0.5, 0.94], [0, 0.94],
    );
  }

  // Reinforced corner leather gusset caps + brushed nickel snap rivets at the 4 front catch-tray corners
  const cornerPosts: ReadonlyArray<[number, number, number, number]> = [
    [cx + 0.14, czF - ch + 0.02, 0.85, 0.52],
    [cx - ch + 0.02, czF + 0.14, 0.52, 0.85],
    [-(cx - ch + 0.02), czF + 0.14, -0.52, 0.85],
    [-(cx + 0.14), czF - ch + 0.02, -0.85, 0.52],
    [cx + 0.14, czB + 0.08, 0.85, -0.52],
    [-(cx + 0.14), czB + 0.08, -0.85, -0.52],
  ];
  for (const [px, pz, ox, oz] of cornerPosts) {
    pushBox(woodVerts, px - 0.18, baseBottomY, pz - 0.18, px + 0.18, cWallH + 0.06, pz + 0.18, 0.6);
    pushRivet(brassVerts, [px + ox * 0.18, cWallH * 0.72, pz + oz * 0.18], [ox, 0.15, oz], 0.115, 0.044, 12);
    pushRivet(brassVerts, [px, cWallH + 0.065, pz], [0, 1, 0], 0.095, 0.036, 12);
  }

  // =========================================================================
  // 3. ARCHITECTURAL GOTHIC TOWER SHAFT (4 WALLS, LANCETS, VIEWING WINDOW & EXIT)
  // =========================================================================
  // 3a. Back Wall (full height, matte black exterior + royal purple velvet interior!)
  pushBox(woodVerts, -sOutX, baseBottomY, szOutB, sOutX, tH, szB, 0.42);
  pushOrientedQuad(
    feltVerts,
    [-sx, tH - 0.04, szB + 0.015],
    [sx, tH - 0.04, szB + 0.015],
    [sx, 0.02, szB + 0.015],
    [-sx, 0.02, szB + 0.015],
    [0, 0, 1],
    [0.06, 0.825], [0.94, 0.825], [0.94, 0.985], [0.06, 0.985],
  );

  // 3b. Left & Right Side Walls with tall parametric Gothic viewing lancet slots
  const shaftMidZ = (szB + szF) * 0.5;
  const lancetZ0 = shaftMidZ - 0.56;
  const lancetZ1 = shaftMidZ + 0.56;
  const lancetY0 = D.exitArchHeight + 0.18;
  const lancetY1 = D.windowTopY - 0.28;
  for (const side of [-1, 1] as const) {
    const xIn = side * sx;
    const xOut = side * sOutX;
    const xMin = Math.min(xIn, xOut);
    const xMax = Math.max(xIn, xOut);

    // Solid rear side pier (szB .. lancetZ0)
    pushBox(woodVerts, xMin, baseBottomY, szB, xMax, tH, lancetZ0, 0.42);
    // Solid front side pier (lancetZ1 .. szF)
    pushBox(woodVerts, xMin, baseBottomY, lancetZ1, xMax, tH, szF, 0.42);
    // Sill below lancet (0 .. lancetY0)
    pushBox(woodVerts, xMin, baseBottomY, lancetZ0, xMax, lancetY0, lancetZ1, 0.42);
    // Lintel above lancet (lancetY1 .. tH)
    pushBox(woodVerts, xMin, lancetY1, lancetZ0, xMax, tH, lancetZ1, 0.42);

    // Velvet interior lining on both piers & below/above lancet
    const xVel = xIn - side * 0.012;
    const inN: V3 = [-side, 0, 0];
    pushOrientedQuad(
      feltVerts,
      [xVel, tH - 0.04, szB], [xVel, tH - 0.04, lancetZ0], [xVel, 0.02, lancetZ0], [xVel, 0.02, szB],
      inN, [0.06, 0.825], [0.46, 0.825], [0.46, 0.985], [0.06, 0.985],
    );
    pushOrientedQuad(
      feltVerts,
      [xVel, tH - 0.04, lancetZ1], [xVel, tH - 0.04, szF], [xVel, 0.02, szF], [xVel, 0.02, lancetZ1],
      inN, [0.54, 0.825], [0.94, 0.825], [0.94, 0.985], [0.54, 0.985],
    );
    pushOrientedQuad(
      feltVerts,
      [xVel, lancetY0, lancetZ0], [xVel, lancetY0, lancetZ1], [xVel, 0.02, lancetZ1], [xVel, 0.02, lancetZ0],
      inN, [0.35, 0.86], [0.65, 0.86], [0.65, 0.985], [0.35, 0.985],
    );

    // Metallic lancet sill, mullion ribs & apex accent bars on exterior
    pushBox(brassVerts, xOut - side * 0.02, lancetY0 - 0.06, lancetZ0 - 0.10, xOut + side * 0.07, lancetY0 + 0.06, lancetZ1 + 0.10);
    pushBox(brassVerts, xOut - side * 0.02, lancetY1 - 0.05, lancetZ0 - 0.10, xOut + side * 0.07, lancetY1 + 0.07, lancetZ1 + 0.10);
    pushBox(brassVerts, xOut - side * 0.01, lancetY0, lancetZ0 - 0.05, xOut + side * 0.05, lancetY1, lancetZ0 + 0.04);
    pushBox(brassVerts, xOut - side * 0.01, lancetY0, lancetZ1 - 0.04, xOut + side * 0.05, lancetY1, lancetZ1 + 0.05);
  }

  // 3c. Front Wall (Tall Wide Exit Archway + Cross-Beam + Panoramic Viewing Window)
  // Left & right full-height front columns framing the exit & viewing window
  pushBox(woodVerts, -sOutX, baseBottomY, szF, -D.exitArchHalfW, tH, szOutF, 0.42);
  pushBox(woodVerts, D.exitArchHalfW, baseBottomY, szF, sOutX, tH, szOutF, 0.42);

  // Inner cheek pilasters narrowing from exitArchHalfW to windowHalfW above exit arch spring
  const exitSpringY = D.exitArchHeight - 0.62;
  pushBox(woodVerts, -D.exitArchHalfW, exitSpringY, szF, -D.windowHalfW, tH, szOutF, 0.42);
  pushBox(woodVerts, D.windowHalfW, exitSpringY, szF, D.exitArchHalfW, tH, szOutF, 0.42);

  // Gothic Exit Portal Arch Header (generous headroom for full tumbling dice sets)
  pushGothicArchHeader(
    woodVerts,
    brassVerts,
    D.exitArchHalfW,
    exitSpringY,
    D.exitArchHeight,
    D.windowBottomY,
    szF,
    szOutF,
    8,
  );

  // Decorative stepped cornice sill beneath the front viewing window
  pushBox(woodVerts, -D.exitArchHalfW - 0.16, D.windowBottomY - 0.12, szF, D.exitArchHalfW + 0.16, D.windowBottomY + 0.06, szOutF + 0.16, 0.45);
  pushBox(brassVerts, -D.windowHalfW - 0.20, D.windowBottomY - 0.03, szOutF + 0.11, D.windowHalfW + 0.20, D.windowBottomY + 0.06, szOutF + 0.20);

  // Gothic Front Viewing Window Arch Header
  const winSpringY = D.windowTopY - 0.72;
  pushGothicArchHeader(
    woodVerts,
    brassVerts,
    D.windowHalfW,
    winSpringY,
    D.windowTopY,
    tH,
    szF,
    szOutF,
    8,
  );

  // Velvet lining on the inside face of the front wall cross-beam & crown
  pushOrientedQuad(
    feltVerts,
    [-sx, D.windowBottomY, szF - 0.012],
    [sx, D.windowBottomY, szF - 0.012],
    [sx, D.exitArchHeight, szF - 0.012],
    [-sx, D.exitArchHeight, szF - 0.012],
    [0, 0, -1],
    [0.10, 0.84], [0.90, 0.84], [0.90, 0.94], [0.10, 0.94],
  );

  // =========================================================================
  // 4. CORNER BUTTRESSES, STEPPED PLINTHS, CROWN CORNICE & CASTLE BATTLEMENTS
  // =========================================================================
  const buttressCorners: ReadonlyArray<[number, number]> = [
    [-sOutX, szOutB],
    [sOutX, szOutB],
    [-sOutX, szOutF],
    [sOutX, szOutF],
  ];
  for (const [bx, bz] of buttressCorners) {
    const sxDir = bx < 0 ? -1 : 1;
    const szDir = bz < 0 ? -1 : 1;
    // Lower flared stone/leather Gothic plinth (0 .. 2.35)
    pushBox(
      woodVerts,
      bx - 0.26, baseBottomY, bz - 0.26,
      bx + 0.26 + sxDir * 0.16, 2.35, bz + 0.26 + szDir * 0.16,
      0.45,
    );
    // Mid-tier stepped buttress shoulder (2.35 .. 5.20)
    pushBox(
      woodVerts,
      bx - 0.24, 2.35, bz - 0.24,
      bx + 0.24 + sxDir * 0.08, 5.20, bz + 0.24 + szDir * 0.08,
      0.45,
    );
    // Tall slender corner turret pilaster (0 .. battlementHeight)
    pushBox(
      woodVerts,
      bx - 0.23, 0.0, bz - 0.23,
      bx + 0.23, D.battlementHeight + 0.10, bz + 0.23,
      0.45,
    );
    // Metallic cap finial + crown spire atop each corner turret
    pushBox(
      brassVerts,
      bx - 0.27, D.battlementHeight + 0.06, bz - 0.27,
      bx + 0.27, D.battlementHeight + 0.18, bz + 0.27,
    );
    pushRivet(brassVerts, [bx, D.battlementHeight + 0.18, bz], [0, 1, 0], 0.14, 0.12, 12);
    // Three rhythmic architectural turret strap bands
    pushBox(brassVerts, bx - 0.27, 2.32, bz - 0.27, bx + 0.27, 2.45, bz + 0.27);
    pushBox(brassVerts, bx - 0.26, 5.18, bz - 0.26, bx + 0.26, 5.31, bz + 0.26);
    pushBox(brassVerts, bx - 0.26, tH - 1.35, bz - 0.26, bx + 0.26, tH - 1.22, bz + 0.26);
  }

  // Crown Machicolation / Cornice Band wrapping all 4 sides at y = tH - 0.24 .. tH + 0.06
  const corX = sOutX + 0.16;
  const corZB = szOutB - 0.16;
  const corZF = szOutF + 0.16;
  pushBox(woodVerts, -corX, tH - 0.24, corZB, corX, tH + 0.06, szB + 0.02, 0.5);
  pushBox(woodVerts, -corX, tH - 0.24, szF - 0.02, corX, tH + 0.06, corZF, 0.5);
  pushBox(woodVerts, -corX, tH - 0.24, szB, -sx + 0.02, tH + 0.06, szF, 0.5);
  pushBox(woodVerts, sx - 0.02, tH - 0.24, szB, corX, tH + 0.06, szF, 0.5);

  // Metallic crown trim bead wrapping the cornice exterior
  pushBox(brassVerts, -corX - 0.03, tH - 0.16, corZB - 0.03, corX + 0.03, tH - 0.07, corZB + 0.04);
  pushBox(brassVerts, -corX - 0.03, tH - 0.16, corZF - 0.04, corX + 0.03, tH - 0.07, corZF + 0.03);
  pushBox(brassVerts, -corX - 0.03, tH - 0.16, corZB, -corX + 0.04, tH - 0.07, corZF);
  pushBox(brassVerts, corX - 0.04, tH - 0.16, corZB, corX + 0.03, tH - 0.07, corZF);

  // Crenellated Gothic Battlement Merlons around all 4 top sides (scaled proportionally to wider shaft)
  const merlonW = 0.72;
  const merlonDepth = 0.38;
  const xStep = sx * 0.62;
  for (const zCenter of [szOutB + 0.14, szOutF - 0.14]) {
    for (const mx of [-xStep, 0.0, xStep]) {
      pushBox(
        woodVerts,
        mx - merlonW * 0.5, tH, zCenter - merlonDepth * 0.5,
        mx + merlonW * 0.5, D.battlementHeight, zCenter + merlonDepth * 0.5,
        0.55,
      );
      pushBox(
        brassVerts,
        mx - merlonW * 0.5 - 0.02, D.battlementHeight - 0.03, zCenter - merlonDepth * 0.5 - 0.02,
        mx + merlonW * 0.5 + 0.02, D.battlementHeight + 0.03, zCenter + merlonDepth * 0.5 + 0.02,
      );
    }
  }
  const sideMidZ = (szB + szF) * 0.5;
  const zStep = (szF - szB) * 0.31;
  for (const xCenter of [-sOutX + 0.14, sOutX - 0.14]) {
    for (const mz of [sideMidZ - zStep, sideMidZ, sideMidZ + zStep]) {
      pushBox(
        woodVerts,
        xCenter - merlonDepth * 0.5, tH, mz - merlonW * 0.48,
        xCenter + merlonDepth * 0.5, D.battlementHeight, mz + merlonW * 0.48,
        0.55,
      );
      pushBox(
        brassVerts,
        xCenter - merlonDepth * 0.5 - 0.02, D.battlementHeight - 0.03, mz - merlonW * 0.48 - 0.02,
        xCenter + merlonDepth * 0.5 + 0.02, D.battlementHeight + 0.03, mz + merlonW * 0.48 + 0.02,
      );
    }
  }

  // =========================================================================
  // 5. WIDE FLARED VELVET TOP DROP HOPPER (FUNNELS FULL SETS INTO SHAFT)
  // =========================================================================
  const hopTopY = tH + 0.10;
  const hopBotY = tH - 0.52;
  const hopPad = 0.30;
  pushOrientedQuad(
    feltVerts,
    [-sx - hopPad, hopTopY, szB - hopPad], [sx + hopPad, hopTopY, szB - hopPad],
    [sx, hopBotY, szB + 0.02], [-sx, hopBotY, szB + 0.02],
    [0, 0.72, 0.70], [0.06, 0.82], [0.94, 0.82], [0.94, 0.92], [0.06, 0.92],
  );
  pushOrientedQuad(
    feltVerts,
    [sx + hopPad, hopTopY, szF + hopPad], [-sx - hopPad, hopTopY, szF + hopPad],
    [-sx, hopBotY, szF - 0.02], [sx, hopBotY, szF - 0.02],
    [0, 0.72, -0.70], [0.06, 0.82], [0.94, 0.82], [0.94, 0.92], [0.06, 0.92],
  );
  pushOrientedQuad(
    feltVerts,
    [-sx - hopPad, hopTopY, szF + hopPad], [-sx - hopPad, hopTopY, szB - hopPad],
    [-sx + 0.02, hopBotY, szB], [-sx + 0.02, hopBotY, szF],
    [0.70, 0.72, 0], [0.06, 0.82], [0.94, 0.82], [0.94, 0.92], [0.06, 0.92],
  );
  pushOrientedQuad(
    feltVerts,
    [sx + hopPad, hopTopY, szB - hopPad], [sx + hopPad, hopTopY, szF + hopPad],
    [sx - 0.02, hopBotY, szF], [sx - 0.02, hopBotY, szB],
    [-0.70, 0.72, 0], [0.06, 0.82], [0.94, 0.82], [0.94, 0.92], [0.06, 0.92],
  );

  // =========================================================================
  // 6. THREE STAGGERED VELVET-PADDED INTERIOR BAFFLES
  // =========================================================================
  for (const baffle of D.baffles) {
    pushInteriorBaffle(feltVerts, woodVerts, brassVerts, baffle, sx - 0.015);
  }

  // Contact shadow disc (same unit quad as hex tray)
  const shadowVerts: number[] = [];
  const sr = 1.15;
  pushOrientedQuad(
    shadowVerts,
    [-sr, 0, sr], [sr, 0, sr], [sr, 0, -sr], [-sr, 0, -sr],
    [0, 1, 0], [0, 0], [1, 0], [1, 1], [0, 1],
  );

  const feltMesh: StaticMeshData = {
    vertices: new Float32Array(feltVerts),
    vertexCount: feltVerts.length / STATIC_VERTEX_FLOATS,
  };
  const woodMesh: StaticMeshData = {
    vertices: new Float32Array(woodVerts),
    vertexCount: woodVerts.length / STATIC_VERTEX_FLOATS,
  };
  const brassMesh: StaticMeshData = {
    vertices: new Float32Array(brassVerts),
    vertexCount: brassVerts.length / STATIC_VERTEX_FLOATS,
  };
  const shadowDiscMesh: StaticMeshData = {
    vertices: new Float32Array(shadowVerts),
    vertexCount: shadowVerts.length / STATIC_VERTEX_FLOATS,
  };

  const fallbackTex = (): { width: number; height: number; rgba: Uint8Array } => ({
    width: 1,
    height: 1,
    rgba: new Uint8Array([28, 27, 33, 255]),
  });

  return {
    feltMesh,
    woodMesh,
    brassMesh,
    shadowDiscMesh,
    feltTexture: sharedTextures?.feltTexture ?? createVelvetConstellationTexture(),
    woodTexture: sharedTextures?.woodTexture ?? fallbackTex(),
  };
}
