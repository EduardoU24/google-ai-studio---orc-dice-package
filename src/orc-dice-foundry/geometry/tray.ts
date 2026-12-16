/**
 * Zero-Three.js Octagonal Mahogany & Felt Dice Tray Geometry Builder.
 * Emits raw interleaved static meshes (pos3, norm3, uv2 = 8 floats/vertex) batched into
 * 3 draw calls (felt floor, walnut wood rails, brushed brass inlay trim & clasps) plus
 * a soft radial contact shadow disc for grounded dice depth.
 */

export const TRAY_INNER_RADIUS = 5.4;
export const TRAY_WALL_HEIGHT = 1.65;
export const TRAY_SIDES = 8;

/** Interleaved vertex stride: pos3, norm3, uv2 (8 floats = 32 bytes) */
export const STATIC_VERTEX_FLOATS = 8;
export const STATIC_VERTEX_STRIDE_BYTES = STATIC_VERTEX_FLOATS * 4;

export interface StaticMeshData {
  vertices: Float32Array;
  vertexCount: number;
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

function pushQuad(
  out: number[],
  a: V3, b: V3, c: V3, d: V3,
  n: V3,
  uMax = 1, vMax = 1,
) {
  // Tri 1: a, b, c
  out.push(a[0], a[1], a[2], n[0], n[1], n[2], 0, 0);
  out.push(b[0], b[1], b[2], n[0], n[1], n[2], uMax, 0);
  out.push(c[0], c[1], c[2], n[0], n[1], n[2], uMax, vMax);
  // Tri 2: a, c, d
  out.push(a[0], a[1], a[2], n[0], n[1], n[2], 0, 0);
  out.push(c[0], c[1], c[2], n[0], n[1], n[2], uMax, vMax);
  out.push(d[0], d[1], d[2], n[0], n[1], n[2], 0, vMax);
}

/**
 * Emits an oriented 3D box rotated around Y by `rotY`, translated to `(cx, cy, cz)`.
 */
function pushBox(
  out: number[],
  w: number, h: number, d: number,
  cx: number, cy: number, cz: number,
  rotY: number,
) {
  const hw = w * 0.5, hh = h * 0.5, hd = d * 0.5;
  const c = Math.cos(rotY), s = Math.sin(rotY);

  const xf = (x: number, y: number, z: number): V3 => [
    cx + x * c + z * s,
    cy + y,
    cz - x * s + z * c,
  ];
  const xn = (x: number, y: number, z: number): V3 => [
    x * c + z * s,
    y,
    -x * s + z * c,
  ];

  // +Y top
  pushQuad(out, xf(-hw, hh, hd), xf(hw, hh, hd), xf(hw, hh, -hd), xf(-hw, hh, -hd), xn(0, 1, 0), w * 0.3, d * 0.3);
  // -Y bottom
  pushQuad(out, xf(-hw, -hh, -hd), xf(hw, -hh, -hd), xf(hw, -hh, hd), xf(-hw, -hh, hd), xn(0, -1, 0));
  // +Z front
  pushQuad(out, xf(-hw, -hh, hd), xf(hw, -hh, hd), xf(hw, hh, hd), xf(-hw, hh, hd), xn(0, 0, 1), w * 0.3, h * 0.3);
  // -Z back
  pushQuad(out, xf(hw, -hh, -hd), xf(-hw, -hh, -hd), xf(-hw, hh, -hd), xf(hw, hh, -hd), xn(0, 0, -1), w * 0.3, h * 0.3);
  // +X right
  pushQuad(out, xf(hw, -hh, hd), xf(hw, -hh, -hd), xf(hw, hh, -hd), xf(hw, hh, hd), xn(1, 0, 0));
  // -X left
  pushQuad(out, xf(-hw, -hh, -hd), xf(-hw, -hh, hd), xf(-hw, hh, hd), xf(-hw, hh, -hd), xn(-1, 0, 0));
}

function createFeltFloorTexture(): { width: number; height: number; rgba: Uint8Array } {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;

  const cx = size * 0.5;
  const cy = size * 0.5;

  const rad = ctx.createRadialGradient(cx, cy, size * 0.05, cx, cy, size * 0.52);
  rad.addColorStop(0, '#2a2e38');
  rad.addColorStop(0.55, '#1d2028');
  rad.addColorStop(1, '#12141a');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, size, size);

  // Fine woven felt grain
  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  let seed = 1337;
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const n = ((seed >>> 24) / 255 - 0.5) * 16;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);

  // Subtle inlaid brass compass & octagonal geometry
  ctx.strokeStyle = 'rgba(217, 178, 99, 0.24)';
  ctx.lineWidth = 1.5;
  for (const r of [0.18, 0.34, 0.45]) {
    ctx.beginPath();
    ctx.arc(cx, cy, size * r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(217, 178, 99, 0.16)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * size * 0.18, cy + Math.sin(a) * size * 0.18);
    ctx.lineTo(cx + Math.cos(a) * size * 0.46, cy + Math.sin(a) * size * 0.46);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(217, 178, 99, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const px = cx + Math.cos(a) * size * 0.44;
    const py = cy + Math.sin(a) * size * 0.44;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  const finalPixels = ctx.getImageData(0, 0, size, size).data;
  return { width: size, height: size, rgba: new Uint8Array(finalPixels) };
}

function createWoodGrainTexture(): { width: number; height: number; rgba: Uint8Array } {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;

  ctx.fillStyle = '#332017';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const wave = Math.sin(y * 0.22) * 0.5 + 0.5;
    const grain = Math.sin(y * 0.65 + wave * 3.0) * 14;
    const r = Math.max(0, Math.min(255, Math.round(58 + grain)));
    const g = Math.max(0, Math.min(255, Math.round(36 + grain * 0.65)));
    const b = Math.max(0, Math.min(255, Math.round(26 + grain * 0.45)));
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y, size, 1);
  }

  const finalPixels = ctx.getImageData(0, 0, size, size).data;
  return { width: size, height: size, rgba: new Uint8Array(finalPixels) };
}

export function buildTrayGeometryBundle(): TrayGeometryBundle {
  // 1. Octagonal felt floor (Y = 0)
  const feltVerts: number[] = [];
  const floorR = TRAY_INNER_RADIUS * 1.12;
  for (let i = 0; i < TRAY_SIDES; i++) {
    const a0 = (i * Math.PI * 2) / TRAY_SIDES + Math.PI / TRAY_SIDES;
    const a1 = ((i + 1) * Math.PI * 2) / TRAY_SIDES + Math.PI / TRAY_SIDES;
    const x0 = Math.cos(a0) * floorR;
    const z0 = Math.sin(a0) * floorR;
    const x1 = Math.cos(a1) * floorR;
    const z1 = Math.sin(a1) * floorR;
    // CCW when viewed from +Y
    feltVerts.push(0, 0, 0, 0, 1, 0, 0.5, 0.5);
    feltVerts.push(x1, 0, z1, 0, 1, 0, 0.5 + Math.cos(a1) * 0.48, 0.5 + Math.sin(a1) * 0.48);
    feltVerts.push(x0, 0, z0, 0, 1, 0, 0.5 + Math.cos(a0) * 0.48, 0.5 + Math.sin(a0) * 0.48);
  }

  // 2. Mahogany wood rails + brass inlay trim & clasps (batched into 2 static buffers!)
  const woodVerts: number[] = [];
  const brassVerts: number[] = [];

  const apothem = TRAY_INNER_RADIUS * Math.cos(Math.PI / TRAY_SIDES);
  const sideLength = 2 * TRAY_INNER_RADIUS * Math.sin(Math.PI / TRAY_SIDES);
  const railThickness = 0.72;

  for (let i = 0; i < TRAY_SIDES; i++) {
    const angle = (i * Math.PI * 2) / TRAY_SIDES;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const rotY = -angle + Math.PI / 2;

    // Outer mahogany rail
    const railDist = apothem + railThickness * 0.48;
    pushBox(
      woodVerts,
      sideLength + railThickness * 0.96,
      TRAY_WALL_HEIGHT,
      railThickness,
      cosA * railDist,
      TRAY_WALL_HEIGHT * 0.48,
      sinA * railDist,
      rotY,
    );

    // Inner dark suede/felt bumper strip along bottom-inner face (using wood buffer slightly darker or brass trim)
    const trimDist = apothem + railThickness * 0.48;
    pushBox(
      brassVerts,
      sideLength + railThickness * 0.55,
      0.045,
      0.11,
      cosA * trimDist,
      TRAY_WALL_HEIGHT * 0.985,
      sinA * trimDist,
      rotY,
    );

    // Mitered corner brass clasp
    const cornerAngle = angle + Math.PI / TRAY_SIDES;
    const claspR = TRAY_INNER_RADIUS + railThickness * 0.62;
    pushBox(
      brassVerts,
      0.26,
      0.08,
      0.26,
      Math.cos(cornerAngle) * claspR,
      TRAY_WALL_HEIGHT * 0.99,
      Math.sin(cornerAngle) * claspR,
      -cornerAngle,
    );
  }

  // 3. Unit contact shadow quad disc (Y = 0.014, UV in [0..1] for radial soft falloff)
  const shadowVerts: number[] = [];
  const sr = 1.15;
  pushQuad(
    shadowVerts,
    [-sr, 0, sr],
    [sr, 0, sr],
    [sr, 0, -sr],
    [-sr, 0, -sr],
    [0, 1, 0],
    1,
    1,
  );

  return {
    feltMesh: { vertices: new Float32Array(feltVerts), vertexCount: feltVerts.length / STATIC_VERTEX_FLOATS },
    woodMesh: { vertices: new Float32Array(woodVerts), vertexCount: woodVerts.length / STATIC_VERTEX_FLOATS },
    brassMesh: { vertices: new Float32Array(brassVerts), vertexCount: brassVerts.length / STATIC_VERTEX_FLOATS },
    shadowDiscMesh: { vertices: new Float32Array(shadowVerts), vertexCount: shadowVerts.length / STATIC_VERTEX_FLOATS },
    feltTexture: createFeltFloorTexture(),
    woodTexture: createWoodGrainTexture(),
  };
}
