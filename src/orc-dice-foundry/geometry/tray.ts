/**
 * Zero-Three.js Hexagonal Snap-Corner Royal Plum Velvet & Stitched Leather Dice Tray Builder.
 * Emits raw interleaved static meshes (pos3, norm3, uv2 = 8 floats/vertex) batched into
 * 3 draw calls:
 *  - feltMesh:  Hexagonal dusty-plum velvet floor (with woven ORC logo constellation),
 *               6 outward-flared velvet inner walls & curved pinched-corner velvet folds.
 *  - woodMesh:  Matte black stitched PU-leather outer shell, rolled rim binding,
 *               curved pinched-corner leather cuffs & solid hexagonal base.
 *  - brassMesh: Brushed nickel-silver circular snap fastener buttons at all 6 corners.
 * Plus a soft radial contact shadow disc for grounded dice depth.
 */

export const TRAY_INNER_RADIUS = 5.75;
export const TRAY_WALL_HEIGHT = 1.62;
export const TRAY_SIDES = 6;
/** Wall normal angle offset (PI/6) gives flat back (-Z) & front (+Z) edges and pointed left/right corners. */
export const TRAY_WALL_ANGLE_OFFSET = Math.PI / 6;

/** Interleaved vertex stride: pos3, norm3, uv2 (8 floats = 32 bytes) */
export const STATIC_VERTEX_FLOATS = 8;
export const STATIC_VERTEX_STRIDE_BYTES = STATIC_VERTEX_FLOATS * 4;

/** Interleaved GPU blend-shape morph delta stride: dPosFlat(3), dNormFlat(3), dPosCurl(3), dNormCurl(3), dPosLift(3), cornerMask(1) = 16 floats (64 bytes) */
export const MORPH_DELTA_FLOATS = 16;
export const MORPH_DELTA_STRIDE_BYTES = MORPH_DELTA_FLOATS * 4;

export const DEFAULT_TRAY_MORPH_WEIGHTS = {
  openFlat: 0,
  bendCurl: 0,
  placeLift: 0,
  cornerRelax: 0,
} as const;

export interface StaticMeshData {
  vertices: Float32Array;
  vertexCount: number;
  /** Optional GPU blend-shape morph deltas (16 floats/vertex = 64 bytes/vertex). */
  morphDeltas?: Float32Array;
}

export interface TrayGeometryBundle {
  feltMesh: StaticMeshData;
  woodMesh: StaticMeshData;
  brassMesh: StaticMeshData;
  shadowDiscMesh: StaticMeshData;
  feltTexture: { width: number; height: number; rgba: Uint8Array };
  woodTexture: { width: number; height: number; rgba: Uint8Array };
}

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

/**
 * Emits an outward-oriented CCW quad whose winding is guaranteed to match `desiredDir`,
 * with exact geometric face normal aligned to `desiredDir`.
 */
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
 * Emits a chamfered cylindrical metallic snap button with subtle outer collar ring
 * oriented along outward unit axis `axis`.
 */
function pushSnapButton(
  out: number[],
  center: V3,
  axis: V3,
  radius: number,
  height: number,
  segments = 14,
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

  const bevelR = radius * 0.78;
  const bevelH = height * 0.65;
  const capCenter = pt(0, 0, height + 0.006);
  const innerRimR = radius * 0.44;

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
    const m0 = pt(a0, radius, bevelH);
    const m1 = pt(a1, radius, bevelH);
    const t0 = pt(a0, bevelR, height);
    const t1 = pt(a1, bevelR, height);
    const r0 = pt(a0, innerRimR, height + 0.005);
    const r1 = pt(a1, innerRimR, height + 0.005);

    pushOrientedQuad(out, b0, b1, m1, m0, radOut);
    const bevDir: V3 = [
      radOut[0] * 0.68 + nAxis[0] * 0.73,
      radOut[1] * 0.68 + nAxis[1] * 0.73,
      radOut[2] * 0.68 + nAxis[2] * 0.73,
    ];
    pushOrientedQuad(out, m0, m1, t1, t0, bevDir);
    pushOrientedQuad(out, t0, t1, r1, r0, nAxis);
    const rawCap = v3Cross(v3Sub(r0, capCenter), v3Sub(r1, capCenter));
    if (v3Dot(rawCap, nAxis) >= 0) {
      pushTri(out, capCenter, r0, r1, nAxis, [0.5, 0.5], [1, 0], [1, 1]);
    } else {
      pushTri(out, capCenter, r1, r0, nAxis, [0.5, 0.5], [1, 1], [1, 0]);
    }
  }
}

/**
 * Draws a refined embroidered 4-point star node stitched in metallic silver-champagne silk.
 */
function drawConstellationStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alpha: number,
  warm = false,
) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 2.1);
  if (warm) {
    glow.addColorStop(0, `rgba(238, 222, 198, ${alpha * 0.68})`);
    glow.addColorStop(0.42, `rgba(192, 162, 206, ${alpha * 0.24})`);
    glow.addColorStop(1, 'rgba(130, 88, 150, 0)');
  } else {
    glow.addColorStop(0, `rgba(232, 222, 242, ${alpha * 0.62})`);
    glow.addColorStop(0.42, `rgba(182, 154, 204, ${alpha * 0.22})`);
    glow.addColorStop(1, 'rgba(120, 82, 148, 0)');
  }
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius * 2.1, 0, Math.PI * 2);
  ctx.fill();

  const spike = radius * 1.78;
  const waist = radius * 0.30;
  ctx.fillStyle = warm
    ? `rgba(242, 228, 206, ${Math.min(0.95, alpha * 0.96)})`
    : `rgba(234, 226, 244, ${Math.min(0.92, alpha * 0.92)})`;
  ctx.beginPath();
  ctx.moveTo(x, y - spike);
  ctx.lineTo(x + waist, y - waist);
  ctx.lineTo(x + spike, y);
  ctx.lineTo(x + waist, y + waist);
  ctx.lineTo(x, y + spike);
  ctx.lineTo(x - waist, y + waist);
  ctx.lineTo(x - spike, y);
  ctx.lineTo(x - waist, y - waist);
  ctx.closePath();
  ctx.fill();
}

/**
 * Draws an embroidered constellation thread path + luminous stitched star vertices.
 */
function drawConstellationPath(
  ctx: CanvasRenderingContext2D,
  pts: ReadonlyArray<[number, number]>,
  closed: boolean,
  lineWidth: number,
  starSize: number,
  lineColor: string,
  warmStars = true,
) {
  if (pts.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Subtle recessed velvet shadow beneath raised silk embroidery thread
  ctx.strokeStyle = 'rgba(22, 7, 28, 0.45)';
  ctx.lineWidth = lineWidth * 1.9;
  ctx.beginPath();
  ctx.moveTo(pts[0][0] + 1.2, pts[0][1] + 1.4);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] + 1.2, pts[i][1] + 1.4);
  if (closed) ctx.closePath();
  ctx.stroke();

  // Soft woven lilac halo
  ctx.strokeStyle = 'rgba(202, 174, 222, 0.22)';
  ctx.lineWidth = lineWidth * 2.1;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (closed) ctx.closePath();
  ctx.stroke();

  // Primary silver-champagne silk embroidery thread
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (closed) ctx.closePath();
  ctx.stroke();
  ctx.restore();

  for (let i = 0; i < pts.length; i++) {
    drawConstellationStar(ctx, pts[i][0], pts[i][1], starSize, 0.84, warmStars);
  }
}

/**
 * Generates the high-resolution (1024x1280) Dusty Royal Plum Velvet cloth texture:
 *  - Top 1024x1024 (v in [0.00..0.80]): Hexagonal royal aubergine velvet floor with
 *    delicate metallic-silk woven ORC Logo Constellation (d20 star-map + O·R·C monogram).
 *  - Bottom 1024x256 (v in [0.80..1.00]): Inner purple velvet wall fabric strip with
 *    recessed base crease, soft corner fold shadow, and crisp perimeter topstitching.
 */
export function createVelvetConstellationTexture(): { width: number; height: number; rgba: Uint8Array } {
  const width = 1024;
  const floorH = 1024;
  const wallH = 256;
  const height = floorH + wallH;

  if (typeof document === 'undefined') {
    const rgba = new Uint8Array(width * height * 4);
    for (let i = 0; i < rgba.length; i += 4) {
      rgba[i] = 68;
      rgba[i + 1] = 31;
      rgba[i + 2] = 74;
      rgba[i + 3] = 255;
    }
    return { width, height, rgba };
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;

  const cx = width * 0.5;
  const cy = floorH * 0.5;

  // 1. Dusty Royal Aubergine / Wine-Plum Velvet Base (color-calibrated to reference photo)
  const rad = ctx.createRadialGradient(cx, cy - 20, width * 0.04, cx, cy, width * 0.54);
  rad.addColorStop(0.0, '#4a2450');
  rad.addColorStop(0.44, '#3d1c43');
  rad.addColorStop(0.78, '#2f1435');
  rad.addColorStop(1.0, '#210c26');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, width, floorH);

  // Subtle brushed-velvet directional nap tonal variation (very restrained, realistic suede)
  ctx.save();
  for (let i = 0; i < 10; i++) {
    const ang = i * 2.399963 + 0.6;
    const dist = (0.14 + ((i * 41) % 100) * 0.0031) * width;
    const px = cx + Math.cos(ang) * dist;
    const py = cy + Math.sin(ang) * dist;
    const rPatch = 150 + ((i * 47) % 120);
    const bright = i % 2 === 0;
    const g = ctx.createRadialGradient(px, py, 0, px, py, rPatch);
    g.addColorStop(0, bright ? 'rgba(104, 60, 112, 0.055)' : 'rgba(20, 7, 26, 0.08)');
    g.addColorStop(1, 'rgba(54, 24, 62, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, rPatch, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 2. Bottom Inner Velvet Wall Fabric Strip (y: 1024..1280)
  const wallGrad = ctx.createLinearGradient(0, floorH, 0, height);
  wallGrad.addColorStop(0.0, '#46214c'); // subtle rolled top edge catch
  wallGrad.addColorStop(0.16, '#3d1c43');
  wallGrad.addColorStop(0.72, '#321638');
  wallGrad.addColorStop(0.90, '#230d28'); // deep crease where wall meets floor
  wallGrad.addColorStop(1.0, '#18071c');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, floorH, width, wallH);

  // Authentic corner fold shadowing along left/right seams of each wall panel
  const cornerL = ctx.createLinearGradient(0, floorH, width * 0.16, floorH);
  cornerL.addColorStop(0, 'rgba(16, 5, 22, 0.42)');
  cornerL.addColorStop(0.5, 'rgba(16, 5, 22, 0.12)');
  cornerL.addColorStop(1, 'rgba(16, 5, 22, 0)');
  ctx.fillStyle = cornerL;
  ctx.fillRect(0, floorH, width * 0.17, wallH);

  const cornerR = ctx.createLinearGradient(width, floorH, width * 0.84, floorH);
  cornerR.addColorStop(0, 'rgba(16, 5, 22, 0.42)');
  cornerR.addColorStop(0.5, 'rgba(16, 5, 22, 0.12)');
  cornerR.addColorStop(1, 'rgba(16, 5, 22, 0)');
  ctx.fillStyle = cornerR;
  ctx.fillRect(width * 0.83, floorH, width * 0.17, wallH);

  // Fine perimeter topstitch seam along upper inner velvet wall (matches reference photo)
  ctx.save();
  ctx.strokeStyle = 'rgba(20, 6, 26, 0.56)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, floorH + 20);
  ctx.lineTo(width, floorH + 20);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(132, 86, 146, 0.30)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.moveTo(0, floorH + 24);
  ctx.lineTo(width, floorH + 24);
  ctx.stroke();
  ctx.restore();

  // 3. Tactile Micro-Suede Flocked Velvet Pile Grain (deterministic, zero blotchiness)
  const imgData = ctx.getImageData(0, 0, width, height);
  const pxData = imgData.data;
  let seed = 918273;
  for (let y = 0; y < height; y++) {
    const isWall = y >= floorH;
    const napGain = isWall ? 1.6 : 2.6;
    const weaveY = Math.sin(y * 0.55) * 1.1;
    for (let x = 0; x < width; x++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const fine = ((seed >>> 24) / 255 - 0.5) * 17.5;
      const microWeave = Math.cos(x * 0.55) * 0.9 + weaveY;
      const nap = Math.sin(x * 0.026 + y * 0.019 + Math.cos(x * 0.009 - y * 0.014) * 2.0) * napGain;
      const delta = fine + nap + microWeave * 0.55;
      const idx = (y * width + x) * 4;
      pxData[idx] = Math.max(0, Math.min(255, pxData[idx] + delta * 0.92));
      pxData[idx + 1] = Math.max(0, Math.min(255, pxData[idx + 1] + delta * 0.56));
      pxData[idx + 2] = Math.max(0, Math.min(255, pxData[idx + 2] + delta * 0.96));
    }
  }
  ctx.putImageData(imgData, 0, 0);

  // 4. Hexagonal Perimeter Stitch & Recessed Wall Crease Shadow on Floor
  const hexBorderR = width * 0.435;
  ctx.save();
  ctx.strokeStyle = 'rgba(14, 4, 20, 0.52)';
  ctx.lineWidth = 22;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const hx = cx + Math.cos(a) * (width * 0.472);
    const hy = cy + Math.sin(a) * (width * 0.472);
    if (i === 0) ctx.moveTo(hx, hy);
    else ctx.lineTo(hx, hy);
  }
  ctx.closePath();
  ctx.stroke();

  // Delicate outer hexagonal silver-lilac silk border stitch
  ctx.strokeStyle = 'rgba(206, 184, 224, 0.24)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const hx = cx + Math.cos(a) * hexBorderR;
    const hy = cy + Math.sin(a) * hexBorderR;
    if (i === 0) ctx.moveTo(hx, hy);
    else ctx.lineTo(hx, hy);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);

  // Fine inner hexagonal constellation frame
  const innerHexR = width * 0.398;
  ctx.strokeStyle = 'rgba(216, 196, 232, 0.16)';
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const hx = cx + Math.cos(a) * innerHexR;
    const hy = cy + Math.sin(a) * innerHexR;
    if (i === 0) ctx.moveTo(hx, hy);
    else ctx.lineTo(hx, hy);
  }
  ctx.closePath();
  ctx.stroke();

  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    drawConstellationStar(ctx, cx + Math.cos(a) * innerHexR, cy + Math.sin(a) * innerHexR, 4.0, 0.56, i % 2 === 0);
  }

  // Concentric astrolabe embroidery rings framing the ORC logo
  ctx.strokeStyle = 'rgba(214, 194, 230, 0.20)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(cx, cy, 306, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(222, 204, 236, 0.16)';
  ctx.lineWidth = 1.1;
  ctx.setLineDash([4, 8]);
  ctx.beginPath();
  ctx.arc(cx, cy, 268, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = 'rgba(216, 196, 232, 0.21)';
  ctx.lineWidth = 1.15;
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI * 2) / 36;
    const major = i % 6 === 0;
    const r0 = major ? 292 : 299;
    const r1 = major ? 318 : 310;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  // 5. Iconic d20 Icosahedron Star-Map Constellation Behind the ORC Emblem
  const d20OuterR = 246;
  const d20InnerR = 128;
  const d20Outer: [number, number][] = [];
  const d20Inner: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    d20Outer.push([cx + Math.cos(a) * d20OuterR, cy + Math.sin(a) * d20OuterR]);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 - Math.PI / 2;
    d20Inner.push([cx + Math.cos(a) * d20InnerR, cy + Math.sin(a) * d20InnerR]);
  }

  ctx.strokeStyle = 'rgba(218, 198, 234, 0.26)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    if (i === 0) ctx.moveTo(d20Outer[i][0], d20Outer[i][1]);
    else ctx.lineTo(d20Outer[i][0], d20Outer[i][1]);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(228, 212, 240, 0.22)';
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.moveTo(d20Inner[0][0], d20Inner[0][1]);
  ctx.lineTo(d20Inner[1][0], d20Inner[1][1]);
  ctx.lineTo(d20Inner[2][0], d20Inner[2][1]);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(210, 190, 228, 0.20)';
  ctx.lineWidth = 1.2;
  const spokePairs: ReadonlyArray<[[number, number], [number, number]]> = [
    [d20Inner[0], d20Outer[0]],
    [d20Inner[0], d20Outer[1]],
    [d20Inner[0], d20Outer[5]],
    [d20Inner[1], d20Outer[1]],
    [d20Inner[1], d20Outer[2]],
    [d20Inner[1], d20Outer[3]],
    [d20Inner[2], d20Outer[3]],
    [d20Inner[2], d20Outer[4]],
    [d20Inner[2], d20Outer[5]],
  ];
  for (const [p0, p1] of spokePairs) {
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.lineTo(p1[0], p1[1]);
    ctx.stroke();
  }

  for (let i = 0; i < 6; i++) {
    drawConstellationStar(ctx, d20Outer[i][0], d20Outer[i][1], i % 2 === 0 ? 5.6 : 4.2, 0.74, i % 2 === 0);
  }
  for (let i = 0; i < 3; i++) {
    drawConstellationStar(ctx, d20Inner[i][0], d20Inner[i][1], 5.0, 0.72, true);
  }

  // 6. Embroidered "O · R · C" Constellation Logo Woven Into the Velvet Center
  const midY = cy - 6;
  const letterH = 94;
  const halfH = letterH * 0.5;
  const oCx = cx - 118;
  const rCx = cx + 2;
  const cCx = cx + 120;
  const threadCol = 'rgba(236, 224, 240, 0.78)';

  const oPts: [number, number][] = [
    [oCx, midY - halfH],
    [oCx + 34, midY - halfH * 0.48],
    [oCx + 34, midY + halfH * 0.48],
    [oCx, midY + halfH],
    [oCx - 34, midY + halfH * 0.48],
    [oCx - 34, midY - halfH * 0.48],
  ];
  drawConstellationPath(ctx, oPts, true, 2.7, 4.6, threadCol, true);

  ctx.strokeStyle = 'rgba(222, 206, 236, 0.26)';
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(oPts[0][0], oPts[0][1]);
  ctx.lineTo(oCx, midY);
  ctx.lineTo(oPts[3][0], oPts[3][1]);
  ctx.stroke();
  drawConstellationStar(ctx, oCx, midY, 3.2, 0.62, false);

  const rLeft = rCx - 29;
  const rMidX = rCx + 6;
  const rRight = rCx + 33;
  const rStem: [number, number][] = [
    [rLeft, midY + halfH],
    [rLeft, midY + 4],
    [rLeft, midY - halfH],
  ];
  const rBowl: [number, number][] = [
    [rLeft, midY - halfH],
    [rMidX + 8, midY - halfH],
    [rRight, midY - halfH * 0.48],
    [rMidX + 8, midY + 4],
    [rLeft, midY + 4],
  ];
  const rLeg: [number, number][] = [
    [rMidX - 2, midY + 4],
    [rRight + 2, midY + halfH],
  ];
  drawConstellationPath(ctx, rStem, false, 2.7, 4.6, threadCol, true);
  drawConstellationPath(ctx, rBowl, false, 2.7, 4.4, threadCol, true);
  drawConstellationPath(ctx, rLeg, false, 2.7, 4.8, threadCol, true);

  const cPts: [number, number][] = [
    [cCx + 31, midY - halfH * 0.68],
    [cCx + 4, midY - halfH],
    [cCx - 31, midY - halfH * 0.46],
    [cCx - 31, midY + halfH * 0.46],
    [cCx + 4, midY + halfH],
    [cCx + 31, midY + halfH * 0.68],
  ];
  drawConstellationPath(ctx, cPts, false, 2.7, 4.6, threadCol, true);

  // Gossamer constellation stitch bridges linking O <-> R <-> C and the d20 star-map
  ctx.strokeStyle = 'rgba(218, 198, 236, 0.27)';
  ctx.lineWidth = 1.15;
  ctx.setLineDash([4, 5]);
  const bridges: ReadonlyArray<[[number, number], [number, number]]> = [
    [oPts[1], rStem[2]],
    [oPts[2], rStem[0]],
    [rBowl[2], cPts[2]],
    [rLeg[1], cPts[3]],
    [oPts[0], d20Inner[0]],
    [cPts[1], d20Inner[0]],
    [oPts[4], d20Inner[2]],
    [cPts[4], d20Inner[1]],
  ];
  for (const [b0, b1] of bridges) {
    ctx.beginPath();
    ctx.moveTo(b0[0], b0[1]);
    ctx.lineTo(b1[0], b1[1]);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Embroidered motto beneath ORC emblem
  ctx.font = '600 17px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(228, 214, 238, 0.46)';
  ctx.fillText('O P E N   R O L L   C L I E N T', cx, cy + 158);
  drawConstellationStar(ctx, cx - 150, cy + 158, 3.4, 0.66, true);
  drawConstellationStar(ctx, cx + 150, cy + 158, 3.4, 0.66, true);

  // 7. Ambient Embroidered Starfield Dust
  let starSeed = 424242;
  const nextRand = () => {
    starSeed = (starSeed * 1664525 + 1013904223) >>> 0;
    return (starSeed >>> 8) / 16777216;
  };
  for (let i = 0; i < 58; i++) {
    const a = nextRand() * Math.PI * 2;
    const r = 150 + nextRand() * 260;
    const sx = cx + Math.cos(a) * r;
    const sy = cy + Math.sin(a) * r;
    if (Math.hypot(sx - cx, sy - cy) > width * 0.415) continue;
    if (i % 10 === 0) {
      drawConstellationStar(ctx, sx, sy, 2.4 + nextRand() * 1.2, 0.46, i % 20 === 0);
    } else {
      const dotR = 0.9 + nextRand() * 1.2;
      ctx.fillStyle = `rgba(226, 210, 240, ${0.20 + nextRand() * 0.28})`;
      ctx.beginPath();
      ctx.arc(sx, sy, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 8. Fine Cloth-Weave Integration Pass so Embroidery Sits Inside the Velvet Nap
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = 'rgba(60, 26, 68, 0.09)';
  for (let y = 0; y < floorH; y += 3) {
    ctx.fillRect(0, y, width, 1);
  }
  ctx.restore();

  const finalPixels = ctx.getImageData(0, 0, width, height).data;
  return { width, height, rgba: new Uint8Array(finalPixels) };
}

/**
 * Generates a fine matte-black pebbled PU-leather texture with subtle edge topstitching
 * for the exterior walls, rolled rim binding, and pinched snap-corner cuffs.
 */
function createLeatherExteriorTexture(): { width: number; height: number; rgba: Uint8Array } {
  const size = 256;
  if (typeof document === 'undefined') {
    const rgba = new Uint8Array(size * size * 4);
    for (let i = 0; i < rgba.length; i += 4) {
      rgba[i] = 28;
      rgba[i + 1] = 27;
      rgba[i + 2] = 33;
      rgba[i + 3] = 255;
    }
    return { width: size, height: size, rgba };
  }

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;

  ctx.fillStyle = '#1b1b20';
  ctx.fillRect(0, 0, size, size);

  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  let seed = 77113;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const hi = ((seed >>> 24) / 255 - 0.5) * 14;
      const pebble =
        Math.sin(x * 0.68 + Math.cos(y * 0.58) * 1.4) *
        Math.cos(y * 0.68 + Math.sin(x * 0.58) * 1.4) *
        7.8;
      const v = Math.max(12, Math.min(54, Math.round(26 + pebble + hi * 0.6)));
      const idx = (y * size + x) * 4;
      d[idx] = v;
      d[idx + 1] = v;
      d[idx + 2] = Math.min(62, v + 3);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);

  // Authentic charcoal-grey leather double topstitching near seams
  ctx.strokeStyle = 'rgba(90, 88, 100, 0.54)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(size, 14);
  ctx.moveTo(0, size - 14);
  ctx.lineTo(size, size - 14);
  ctx.stroke();

  const finalPixels = ctx.getImageData(0, 0, size, size).data;
  return { width: size, height: size, rgba: new Uint8Array(finalPixels) };
}

/**
 * Computes exact, watertight per-vertex GPU Blend-Shape morph deltas (16 floats/vertex)
 * for any hexagonal velvet mat mesh (felt, leather exterior, or snap fasteners):
 *  - Target 0 (`dPosFlat`, `dNormFlat`): Exact rigid-hinge unfolding around the continuous
 *    hexagonal floor crease so all 6 walls, rims, corner ears & snaps lay completely flat at Y=0.
 *  - Target 1 (`dPosCurl`, `dNormCurl`): Smooth cylindrical leather-velvet scroll flex around Z.
 *  - Target 2 (`dPosLift`): Elevated placement pose with natural gravity-draped outer rim.
 *  - Channel 15 (`cornerMask`): Weight isolating the 6 pinched corner ears for independent corner articulation.
 */
function computeMatMorphDeltas(
  vertices: Float32Array,
  baseR: number,
  topR: number,
  wallH: number,
  baseBottomY: number,
): Float32Array {
  const vertexCount = vertices.length / STATIC_VERTEX_FLOATS;
  const deltas = new Float32Array(vertexCount * MORPH_DELTA_FLOATS);
  const cos30 = Math.cos(Math.PI / 6);
  const sectorStep = Math.PI / 3;
  const apothem = baseR * cos30;
  // Exact wall elevation angle above horizontal (~67.2 deg) so top edge lands exactly at y = 0 when unfolded
  const hingeAngle = Math.atan2(wallH, topR - baseR);
  const cf = Math.cos(hingeAngle);
  const sf = Math.sin(hingeAngle);
  const curlR = 9.0;

  for (let i = 0; i < vertexCount; i++) {
    const vo = i * STATIC_VERTEX_FLOATS;
    const mo = i * MORPH_DELTA_FLOATS;
    const px = vertices[vo];
    const py = vertices[vo + 1];
    const pz = vertices[vo + 2];
    const nx = vertices[vo + 3];
    const ny = vertices[vo + 4];
    const nz = vertices[vo + 5];

    const rXZ = Math.hypot(px, pz);
    const ux = rXZ > 1e-6 ? px / rXZ : 1;
    const uz = rXZ > 1e-6 ? pz / rXZ : 0;

    // Continuous hexagonal floor boundary radius rHex(angle) (zero seam discontinuities at corners!)
    const ang = Math.atan2(pz, px);
    const angMod = ((ang % sectorStep) + sectorStep) % sectorStep;
    const angLocal = angMod - sectorStep * 0.5; // in [-PI/6, +PI/6]
    const rHex = apothem / Math.max(0.5, Math.cos(angLocal));

    // 1. Open Flat blend shape (rigid hinge around (rHex, 0))
    const dr = rXZ - rHex;
    const dy = py;
    // Smoothly disable hinge on interior floor and bottom leather floor (y <= baseBottomY + 0.01)
    let hingeWeight = 0;
    if (py > 0.002) {
      hingeWeight = 1;
    } else if (dr > 0.01 && py > baseBottomY + 0.015) {
      // Lower leather wall apron smoothly transitions between y=0 wall base and underside floor
      hingeWeight = Math.max(0, Math.min(1, (py - baseBottomY) / Math.max(0.01, -baseBottomY)));
    }

    let dFlatX = 0;
    let dFlatY = 0;
    let dFlatZ = 0;
    let dNormFlatX = 0;
    let dNormFlatY = 0;
    let dNormFlatZ = 0;

    if (hingeWeight > 1e-4) {
      const flatDr = dr * cf + dy * sf;
      const flatDy = -dr * sf + dy * cf;
      const targetR = rHex + flatDr;
      const tx = ux * targetR;
      const tz = uz * targetR;
      const ty = Math.max(baseBottomY - 0.07, flatDy);
      dFlatX = (tx - px) * hingeWeight;
      dFlatY = (ty - py) * hingeWeight;
      dFlatZ = (tz - pz) * hingeWeight;

      const nRad = nx * ux + nz * uz;
      const nTanX = nx - ux * nRad;
      const nTanZ = nz - uz * nRad;
      const rotNRad = nRad * cf + ny * sf;
      const rotNY = -nRad * sf + ny * cf;
      const fnx = nTanX + ux * rotNRad;
      const fny = rotNY;
      const fnz = nTanZ + uz * rotNRad;
      dNormFlatX = (fnx - nx) * hingeWeight;
      dNormFlatY = (fny - ny) * hingeWeight;
      dNormFlatZ = (fnz - nz) * hingeWeight;
    }

    // 2. Smooth Cylindrical Scroll / Flex Bend blend shape (around Z axis)
    const phi = px / curlR;
    const cPhi = Math.cos(phi);
    const sPhi = Math.sin(phi);
    const radialArm = curlR - py;
    const curlX = sPhi * radialArm;
    const curlY = curlR - cPhi * radialArm;
    const curlNx = nx * cPhi - ny * sPhi;
    const curlNy = nx * sPhi + ny * cPhi;

    // 3. Elevated Place-Mat Lift + Natural Gravity Cloth Edge Drape
    const rNorm = Math.min(1.25, rXZ / (topR + 0.5));
    const liftY = 2.15 - rNorm * rNorm * 0.68 + Math.sin(ang * 3.0) * 0.06 * rNorm;
    const liftPinch = -0.055 * rNorm;

    // 4. Independent Corner Ear Mask (1 at the 6 pinched corners & upper wall corners, 0 on floor)
    const cornerProx = Math.abs(angLocal) / (sectorStep * 0.5); // 1.0 at hex vertex corner, 0.0 at edge midpoint
    const cSmooth = Math.max(0, Math.min(1, (cornerProx - 0.56) / 0.44));
    const hSmooth = Math.max(0, Math.min(1, py / 0.55));
    const cornerMask = cSmooth * cSmooth * (3 - 2 * cSmooth) * hSmooth;

    deltas[mo] = dFlatX;
    deltas[mo + 1] = dFlatY;
    deltas[mo + 2] = dFlatZ;
    deltas[mo + 3] = dNormFlatX;
    deltas[mo + 4] = dNormFlatY;
    deltas[mo + 5] = dNormFlatZ;
    deltas[mo + 6] = curlX - px;
    deltas[mo + 7] = curlY - py;
    deltas[mo + 8] = 0;
    deltas[mo + 9] = curlNx - nx;
    deltas[mo + 10] = curlNy - ny;
    deltas[mo + 11] = 0;
    deltas[mo + 12] = ux * liftPinch;
    deltas[mo + 13] = liftY;
    deltas[mo + 14] = uz * liftPinch;
    deltas[mo + 15] = cornerMask;
  }

  return deltas;
}

export function buildTrayGeometryBundle(): TrayGeometryBundle {
  const feltVerts: number[] = [];
  const leatherVerts: number[] = [];
  const snapVerts: number[] = [];

  const sides = TRAY_SIDES; // 6 (regular hexagon)
  const baseR = TRAY_INNER_RADIUS;
  const topR = TRAY_INNER_RADIUS + 0.68;
  const wallH = TRAY_WALL_HEIGHT;
  const wallThick = 0.17;
  const baseOutR = baseR + wallThick + 0.04;
  const topOutR = topR + wallThick + 0.05;
  const baseBottomY = -0.15;

  const vertexAngle = (i: number) => ((i % sides) * Math.PI * 2) / sides;
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const lerpV3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const lerpV2 = (a: V2, b: V2, t: number): V2 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

  /** Emits a cleanly subdivided watertight quad grid (uSegs x vSegs) for smooth bending & unfolding. */
  const pushSubdividedQuad = (
    out: number[],
    tl: V3, tr: V3, br: V3, bl: V3,
    desiredDir: V3,
    uvTL: V2, uvTR: V2, uvBR: V2, uvBL: V2,
    uSegs: number,
    vSegs: number,
  ) => {
    const sampleP = (u: number, v: number): V3 => lerpV3(lerpV3(tl, tr, u), lerpV3(bl, br, u), v);
    const sampleUv = (u: number, v: number): V2 => lerpV2(lerpV2(uvTL, uvTR, u), lerpV2(uvBL, uvBR, u), v);
    for (let iv = 0; iv < vSegs; iv++) {
      const v0 = iv / vSegs;
      const v1 = (iv + 1) / vSegs;
      for (let iu = 0; iu < uSegs; iu++) {
        const u0 = iu / uSegs;
        const u1 = (iu + 1) / uSegs;
        pushOrientedQuad(
          out,
          sampleP(u0, v0),
          sampleP(u1, v0),
          sampleP(u1, v1),
          sampleP(u0, v1),
          desiredDir,
          sampleUv(u0, v0),
          sampleUv(u1, v0),
          sampleUv(u1, v1),
          sampleUv(u0, v1),
        );
      }
    }
  };

  // 1. Subdivided Hexagonal Velvet Floor & Solid Leather Underside (6 concentric rings x 6 sectors -> smooth bend!)
  const floorR = baseR * 1.008;
  const floorUvScale = 0.475;
  const floorRings = 6;
  for (let i = 0; i < sides; i++) {
    const a0 = vertexAngle(i);
    const a1 = vertexAngle(i + 1);
    const pC: V3 = [0, 0, 0];
    const p0: V3 = [Math.cos(a0) * floorR, 0, Math.sin(a0) * floorR];
    const p1: V3 = [Math.cos(a1) * floorR, 0, Math.sin(a1) * floorR];
    const uvC: V2 = [0.5, 0.4];
    const uv0: V2 = [0.5 + Math.cos(a0) * floorUvScale, (0.5 + Math.sin(a0) * floorUvScale) * 0.8];
    const uv1: V2 = [0.5 + Math.cos(a1) * floorUvScale, (0.5 + Math.sin(a1) * floorUvScale) * 0.8];

    const bpC: V3 = [0, baseBottomY, 0];
    const bp0: V3 = [Math.cos(a0) * baseOutR, baseBottomY, Math.sin(a0) * baseOutR];
    const bp1: V3 = [Math.cos(a1) * baseOutR, baseBottomY, Math.sin(a1) * baseOutR];

    const emitFloorTri = (
      out: number[],
      va: V3, vb: V3, vc: V3,
      ua: V2, ub: V2, uc: V2,
      upY: number,
    ) => {
      const cr = v3Cross(v3Sub(vb, va), v3Sub(vc, va));
      const n: V3 = [0, upY, 0];
      if (cr[1] * upY >= 0) {
        pushTri(out, va, vb, vc, n, ua, ub, uc);
      } else {
        pushTri(out, va, vc, vb, n, ua, uc, ub);
      }
    };

    const gridP = (baseA: V3, baseB: V3, baseC: V3, ring: number, step: number): V3 => {
      if (ring === 0) return baseC;
      const tR = ring / floorRings;
      const tS = step / ring;
      const e0 = lerpV3(baseC, baseA, tR);
      const e1 = lerpV3(baseC, baseB, tR);
      return lerpV3(e0, e1, tS);
    };
    const gridUv = (ring: number, step: number): V2 => {
      if (ring === 0) return uvC;
      const tR = ring / floorRings;
      const tS = step / ring;
      const e0 = lerpV2(uvC, uv0, tR);
      const e1 = lerpV2(uvC, uv1, tR);
      return lerpV2(e0, e1, tS);
    };

    for (let r = 0; r < floorRings; r++) {
      for (let s = 0; s <= r; s++) {
        // Upright sub-triangle (top velvet + underside leather)
        const aTop = gridP(p0, p1, pC, r, s);
        const bTop = gridP(p0, p1, pC, r + 1, s);
        const cTop = gridP(p0, p1, pC, r + 1, s + 1);
        emitFloorTri(feltVerts, aTop, bTop, cTop, gridUv(r, s), gridUv(r + 1, s), gridUv(r + 1, s + 1), 1);

        const aBot = gridP(bp0, bp1, bpC, r, s);
        const bBot = gridP(bp0, bp1, bpC, r + 1, s);
        const cBot = gridP(bp0, bp1, bpC, r + 1, s + 1);
        emitFloorTri(leatherVerts, aBot, bBot, cBot, [0.5, 0.5], [1, 0], [1, 1], -1);

        if (s < r) {
          // Inverted sub-triangle filling the strip
          const dTop = gridP(p0, p1, pC, r, s + 1);
          emitFloorTri(feltVerts, aTop, cTop, dTop, gridUv(r, s), gridUv(r + 1, s + 1), gridUv(r, s + 1), 1);

          const dBot = gridP(bp0, bp1, bpC, r, s + 1);
          emitFloorTri(leatherVerts, aBot, cBot, dBot, [0.5, 0.5], [1, 1], [0, 1], -1);
        }
      }
    }
  }

  // 2. Six Subdivided Outward-Flared Purple Velvet Inner Walls + Matte Black Leather Exterior & Rolled Rim
  const wallU = 8;
  const wallV = 3;
  for (let i = 0; i < sides; i++) {
    const a0 = vertexAngle(i);
    const a1 = vertexAngle(i + 1);
    const wallNormalAngle = (i * Math.PI * 2) / sides + TRAY_WALL_ANGLE_OFFSET;
    const outX = Math.cos(wallNormalAngle);
    const outZ = Math.sin(wallNormalAngle);

    // Inner purple velvet wall (base -> top, subdivided 8x3 for smooth flex/bend)
    const inB0: V3 = [Math.cos(a0) * baseR, 0, Math.sin(a0) * baseR];
    const inB1: V3 = [Math.cos(a1) * baseR, 0, Math.sin(a1) * baseR];
    const inT0: V3 = [Math.cos(a0) * topR, wallH, Math.sin(a0) * topR];
    const inT1: V3 = [Math.cos(a1) * topR, wallH, Math.sin(a1) * topR];
    pushSubdividedQuad(
      feltVerts,
      inT0, inT1, inB1, inB0,
      [-outX, 0.36, -outZ],
      [0.02, 0.818], [0.98, 0.818], [0.98, 0.99], [0.02, 0.99],
      wallU, wallV,
    );

    // Plush rolled purple velvet inner top lip (subdivided 8x1)
    const lipR = topR + 0.075;
    const lipY = wallH + 0.036;
    const lip0: V3 = [Math.cos(a0) * lipR, lipY, Math.sin(a0) * lipR];
    const lip1: V3 = [Math.cos(a1) * lipR, lipY, Math.sin(a1) * lipR];
    pushSubdividedQuad(
      feltVerts,
      inT0, inT1, lip1, lip0,
      [-outX * 0.28, 0.96, -outZ * 0.28],
      [0.04, 0.814], [0.96, 0.814], [0.96, 0.832], [0.04, 0.832],
      wallU, 1,
    );

    // Crisp black leather rolled binding cap framing the top rim (subdivided 8x1)
    const midOutR = topOutR - 0.035;
    const midOut0: V3 = [Math.cos(a0) * midOutR, wallH + 0.042, Math.sin(a0) * midOutR];
    const midOut1: V3 = [Math.cos(a1) * midOutR, wallH + 0.042, Math.sin(a1) * midOutR];
    const outT0: V3 = [Math.cos(a0) * topOutR, wallH + 0.008, Math.sin(a0) * topOutR];
    const outT1: V3 = [Math.cos(a1) * topOutR, wallH + 0.008, Math.sin(a1) * topOutR];
    pushSubdividedQuad(
      leatherVerts,
      lip0, lip1, midOut1, midOut0,
      [outX * 0.08, 0.99, outZ * 0.08],
      [0, 0.04], [2.4, 0.04], [2.4, 0.14], [0, 0.14],
      wallU, 1,
    );
    pushSubdividedQuad(
      leatherVerts,
      midOut0, midOut1, outT1, outT0,
      [outX * 0.65, 0.76, outZ * 0.65],
      [0, 0.14], [2.4, 0.14], [2.4, 0.22], [0, 0.22],
      wallU, 1,
    );

    // Outer sloped matte black stitched PU-leather wall (subdivided 8x3)
    const outB0: V3 = [Math.cos(a0) * baseOutR, 0.0, Math.sin(a0) * baseOutR];
    const outB1: V3 = [Math.cos(a1) * baseOutR, 0.0, Math.sin(a1) * baseOutR];
    pushSubdividedQuad(
      leatherVerts,
      outT0, outT1, outB1, outB0,
      [outX, -0.34, outZ],
      [0, 0.05], [2.2, 0.05], [2.2, 0.95], [0, 0.95],
      wallU, wallV,
    );

    // Lower leather base bevel apron (Y = 0 -> baseBottomY, subdivided 8x1)
    const botB0: V3 = [Math.cos(a0) * baseOutR, baseBottomY, Math.sin(a0) * baseOutR];
    const botB1: V3 = [Math.cos(a1) * baseOutR, baseBottomY, Math.sin(a1) * baseOutR];
    pushSubdividedQuad(
      leatherVerts,
      outB0, outB1, botB1, botB0,
      [outX, -0.15, outZ],
      [0, 0.84], [2.2, 0.84], [2.2, 0.98], [0, 0.98],
      wallU, 1,
    );
  }

  // 3. Six Signature Curved 2-Segment Pinched Folding Snap-Corner "Ears" + Chrome Snap Rivets
  for (let i = 0; i < sides; i++) {
    const ca = vertexAngle(i);
    const ux = Math.cos(ca);
    const uz = Math.sin(ca);
    const tx = -uz;
    const tz = ux;

    const ptCorner = (r: number, y: number, sideOffset: number): V3 => [
      ux * r + tx * sideOffset,
      y,
      uz * r + tz * sideOffset,
    ];

    const rootBaseR = baseOutR - 0.04;
    const rootTopR = topOutR - 0.06;
    const midBaseR = baseOutR + 0.12;
    const midTopR = topOutR + 0.28;
    const tipBaseR = baseOutR + 0.22;
    const tipTopR = topOutR + 0.46;

    const earTopY = wallH + 0.044;
    const earBotY = 0.04;

    const rootHalfW = 0.24;
    const midHalfW = 0.155;
    const tipHalfW = 0.102;
    const midVelvetW = 0.088;
    const tipVelvetW = 0.046;

    for (const side of [-1, 1] as const) {
      const s = side;
      const rb = ptCorner(rootBaseR, earBotY, s * rootHalfW);
      const rt = ptCorner(rootTopR, earTopY, s * rootHalfW);
      const mb = ptCorner(midBaseR, earBotY + 0.04, s * midHalfW);
      const mt = ptCorner(midTopR, earTopY + 0.012, s * midHalfW);
      const tb = ptCorner(tipBaseR, earBotY + 0.08, s * tipHalfW);
      const tt = ptCorner(tipTopR, earTopY + 0.018, s * tipHalfW);

      const flank1: V3 = [tx * s * 0.92 + ux * 0.34, 0.08, tz * s * 0.92 + uz * 0.34];
      const flank2: V3 = [tx * s * 0.84 + ux * 0.52, 0.08, tz * s * 0.84 + uz * 0.52];
      pushOrientedQuad(leatherVerts, rt, mt, mb, rb, flank1, [0.04, 0.08], [0.34, 0.08], [0.34, 0.92], [0.04, 0.92]);
      pushOrientedQuad(leatherVerts, mt, tt, tb, mb, flank2, [0.34, 0.08], [0.62, 0.08], [0.62, 0.92], [0.34, 0.92]);

      const vRt = ptCorner(rootTopR - 0.03, earTopY + 0.004, s * (rootHalfW * 0.56));
      const vMt = ptCorner(midTopR - 0.02, earTopY + 0.016, s * midVelvetW);
      const vTt = ptCorner(tipTopR - 0.045, earTopY + 0.022, s * tipVelvetW);
      pushOrientedQuad(leatherVerts, rt, mt, vMt, vRt, [0, 1, 0], [0.08, 0.04], [0.35, 0.04], [0.35, 0.16], [0.08, 0.16]);
      pushOrientedQuad(leatherVerts, mt, tt, vTt, vMt, [0, 1, 0], [0.35, 0.04], [0.62, 0.04], [0.62, 0.16], [0.35, 0.16]);
    }

    const tipTL = ptCorner(tipTopR, earTopY + 0.018, -tipHalfW);
    const tipTR = ptCorner(tipTopR, earTopY + 0.018, tipHalfW);
    const tipBL = ptCorner(tipBaseR, earBotY + 0.08, -tipHalfW);
    const tipBR = ptCorner(tipBaseR, earBotY + 0.08, tipHalfW);
    pushOrientedQuad(leatherVerts, tipTL, tipTR, tipBR, tipBL, [ux, -0.18, uz], [0.42, 0.08], [0.58, 0.08], [0.58, 0.92], [0.42, 0.92]);
    const tipInnerL = ptCorner(tipTopR - 0.045, earTopY + 0.022, -tipVelvetW);
    const tipInnerR = ptCorner(tipTopR - 0.045, earTopY + 0.022, tipVelvetW);
    pushOrientedQuad(leatherVerts, tipInnerL, tipInnerR, tipTR, tipTL, [0, 1, 0], [0.2, 0.04], [0.8, 0.04], [0.8, 0.16], [0.2, 0.16]);

    const botRL = ptCorner(rootBaseR, earBotY, -rootHalfW);
    const botRR = ptCorner(rootBaseR, earBotY, rootHalfW);
    pushOrientedQuad(leatherVerts, botRL, botRR, tipBR, tipBL, [0, -1, 0]);

    const vBaseL = ptCorner(topR - 0.02, wallH + 0.032, -0.13);
    const vBaseR = ptCorner(topR - 0.02, wallH + 0.032, 0.13);
    const vMidL = ptCorner(midTopR - 0.02, earTopY + 0.017, -midVelvetW);
    const vMidR = ptCorner(midTopR - 0.02, earTopY + 0.017, midVelvetW);
    const vTipL = ptCorner(tipTopR - 0.048, earTopY + 0.023, -tipVelvetW);
    const vTipR = ptCorner(tipTopR - 0.048, earTopY + 0.023, tipVelvetW);
    pushOrientedQuad(feltVerts, vBaseL, vBaseR, vMidR, vMidL, [0, 1, 0], [0.10, 0.822], [0.90, 0.822], [0.76, 0.86], [0.24, 0.86]);
    pushOrientedQuad(feltVerts, vMidL, vMidR, vTipR, vTipL, [0, 1, 0], [0.24, 0.86], [0.76, 0.86], [0.64, 0.90], [0.36, 0.90]);

    const snapR = (rootTopR + midTopR) * 0.52;
    const snapY = wallH * 0.72;
    for (const side of [-1, 1] as const) {
      const s = side;
      const snapHalfW = (rootHalfW + midHalfW) * 0.49;
      const snapCenter = ptCorner(snapR, snapY, s * snapHalfW);
      const snapAxis: V3 = v3Normalize([tx * s * 0.92 + ux * 0.34, 0.06, tz * s * 0.92 + uz * 0.34]);
      pushSnapButton(snapVerts, snapCenter, snapAxis, 0.145, 0.042, 14);
    }
  }

  // 4. Unit contact shadow quad disc (Y = 0.014, UV in [0..1] for radial soft falloff)
  const shadowVerts: number[] = [];
  const sr = 1.15;
  pushOrientedQuad(
    shadowVerts,
    [-sr, 0, sr],
    [sr, 0, sr],
    [sr, 0, -sr],
    [-sr, 0, -sr],
    [0, 1, 0],
    [0, 0], [1, 0], [1, 1], [0, 1],
  );

  const feltArr = new Float32Array(feltVerts);
  const leatherArr = new Float32Array(leatherVerts);
  const snapArr = new Float32Array(snapVerts);

  return {
    feltMesh: {
      vertices: feltArr,
      vertexCount: feltArr.length / STATIC_VERTEX_FLOATS,
      morphDeltas: computeMatMorphDeltas(feltArr, baseR, topR, wallH, baseBottomY),
    },
    woodMesh: {
      vertices: leatherArr,
      vertexCount: leatherArr.length / STATIC_VERTEX_FLOATS,
      morphDeltas: computeMatMorphDeltas(leatherArr, baseR, topR, wallH, baseBottomY),
    },
    brassMesh: {
      vertices: snapArr,
      vertexCount: snapArr.length / STATIC_VERTEX_FLOATS,
      morphDeltas: computeMatMorphDeltas(snapArr, baseR, topR, wallH, baseBottomY),
    },
    shadowDiscMesh: { vertices: new Float32Array(shadowVerts), vertexCount: shadowVerts.length / STATIC_VERTEX_FLOATS },
    feltTexture: createVelvetConstellationTexture(),
    woodTexture: createLeatherExteriorTexture(),
  };
}
