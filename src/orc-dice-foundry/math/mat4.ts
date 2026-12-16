/**
 * Zero-dependency, zero-allocation 3D vector, quaternion, and column-major 4x4 matrix math
 * supporting WebGPU ([0, 1] clip-Z) and optional symmetric ([-1, 1] clip-Z) projections.
 */

export interface Quat {
  x: number;
  y: number;
  z: number;
  w: number;
}

export type Vec3 = [number, number, number];

export function mat4Identity(out: Float32Array): Float32Array {
  out.fill(0);
  out[0] = 1;
  out[5] = 1;
  out[10] = 1;
  out[15] = 1;
  return out;
}

/**
 * Right-handed perspective projection matrix.
 * `zeroToOne = true` for WebGPU NDC depth [0, 1]; `false` for symmetric NDC depth [-1, 1].
 */
export function mat4Perspective(
  out: Float32Array,
  fovYRad: number,
  aspect: number,
  near: number,
  far: number,
  zeroToOne: boolean,
): Float32Array {
  const f = 1.0 / Math.tan(fovYRad * 0.5);
  out.fill(0);
  out[0] = f / aspect;
  out[5] = f;
  out[11] = -1;
  if (zeroToOne) {
    const nf = 1 / (near - far);
    out[10] = far * nf;
    out[14] = far * near * nf;
  } else {
    const nf = 1 / (near - far);
    out[10] = (far + near) * nf;
    out[14] = 2 * far * near * nf;
  }
  return out;
}

export function mat4LookAt(
  out: Float32Array,
  eyeX: number,
  eyeY: number,
  eyeZ: number,
  centerX: number,
  centerY: number,
  centerZ: number,
  upX = 0,
  upY = 1,
  upZ = 0,
): Float32Array {
  let zx = eyeX - centerX;
  let zy = eyeY - centerY;
  let zz = eyeZ - centerZ;
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len;
  zy /= len;
  zz /= len;

  let xx = upY * zz - upZ * zy;
  let xy = upZ * zx - upX * zz;
  let xz = upX * zy - upY * zx;
  len = Math.hypot(xx, xy, xz);
  if (len < 1e-6) {
    xx = 1;
    xy = 0;
    xz = 0;
  } else {
    xx /= len;
    xy /= len;
    xz /= len;
  }

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  out[0] = xx;
  out[1] = yx;
  out[2] = zx;
  out[3] = 0;
  out[4] = xy;
  out[5] = yy;
  out[6] = zy;
  out[7] = 0;
  out[8] = xz;
  out[9] = yz;
  out[10] = zz;
  out[11] = 0;
  out[12] = -(xx * eyeX + xy * eyeY + xz * eyeZ);
  out[13] = -(yx * eyeX + yy * eyeY + yz * eyeZ);
  out[14] = -(zx * eyeX + zy * eyeY + zz * eyeZ);
  out[15] = 1;
  return out;
}

export function mat4Multiply(out: Float32Array, a: Float32Array, b: Float32Array): Float32Array {
  const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
  const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
  const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
  const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

  for (let col = 0; col < 4; col++) {
    const o = col * 4;
    const b0 = b[o], b1 = b[o + 1], b2 = b[o + 2], b3 = b[o + 3];
    out[o] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[o + 1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[o + 2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[o + 3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
  }
  return out;
}

export function quatNormalize(q: Quat): Quat {
  const l = Math.hypot(q.x, q.y, q.z, q.w) || 1;
  return { x: q.x / l, y: q.y / l, z: q.z / l, w: q.w / l };
}

export function quatMultiply(a: Quat, b: Quat): Quat {
  return {
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  };
}

export function quatFromAxisAngle(ax: number, ay: number, az: number, angleRad: number): Quat {
  const half = angleRad * 0.5;
  const s = Math.sin(half);
  const len = Math.hypot(ax, ay, az) || 1;
  return {
    x: (ax / len) * s,
    y: (ay / len) * s,
    z: (az / len) * s,
    w: Math.cos(half),
  };
}

export function quatFromEulerXYZ(rx: number, ry: number, rz: number): Quat {
  const cx = Math.cos(rx * 0.5), sx = Math.sin(rx * 0.5);
  const cy = Math.cos(ry * 0.5), sy = Math.sin(ry * 0.5);
  const cz = Math.cos(rz * 0.5), sz = Math.sin(rz * 0.5);
  return {
    x: sx * cy * cz + cx * sy * sz,
    y: cx * sy * cz - sx * cy * sz,
    z: cx * cy * sz + sx * sy * cz,
    w: cx * cy * cz - sx * sy * sz,
  };
}

export function quatFromUnitVectors(from: Vec3, to: Vec3): Quat {
  const r = from[0] * to[0] + from[1] * to[1] + from[2] * to[2] + 1;
  if (r < 1e-6) {
    if (Math.abs(from[0]) > Math.abs(from[2])) {
      return quatNormalize({ x: -from[1], y: from[0], z: 0, w: 0 });
    }
    return quatNormalize({ x: 0, y: -from[2], z: from[1], w: 0 });
  }
  return quatNormalize({
    x: from[1] * to[2] - from[2] * to[1],
    y: from[2] * to[0] - from[0] * to[2],
    z: from[0] * to[1] - from[1] * to[0],
    w: r,
  });
}

export function quatRotateVec3(q: Quat, v: Vec3): Vec3 {
  const x = v[0], y = v[1], z = v[2];
  const qx = q.x, qy = q.y, qz = q.z, qw = q.w;
  const ix = qw * x + qy * z - qz * y;
  const iy = qw * y + qz * x - qx * z;
  const iz = qw * z + qx * y - qy * x;
  const iw = -qx * x - qy * y - qz * z;
  return [
    ix * qw + iw * -qx + iy * -qz - iz * -qy,
    iy * qw + iw * -qy + iz * -qx - ix * -qz,
    iz * qw + iw * -qz + ix * -qy - iy * -qx,
  ];
}

export function quatSlerp(a: Quat, b: Quat, t: number): Quat {
  let bx = b.x, by = b.y, bz = b.z, bw = b.w;
  let cosHalf = a.x * bx + a.y * by + a.z * bz + a.w * bw;
  if (cosHalf < 0) {
    cosHalf = -cosHalf;
    bx = -bx;
    by = -by;
    bz = -bz;
    bw = -bw;
  }
  if (cosHalf >= 0.9995) {
    return quatNormalize({
      x: a.x + (bx - a.x) * t,
      y: a.y + (by - a.y) * t,
      z: a.z + (bz - a.z) * t,
      w: a.w + (bw - a.w) * t,
    });
  }
  const halfTheta = Math.acos(Math.min(1, cosHalf));
  const sinHalf = Math.sqrt(1 - cosHalf * cosHalf);
  const ratioA = Math.sin((1 - t) * halfTheta) / sinHalf;
  const ratioB = Math.sin(t * halfTheta) / sinHalf;
  return {
    x: a.x * ratioA + bx * ratioB,
    y: a.y * ratioA + by * ratioB,
    z: a.z * ratioA + bz * ratioB,
    w: a.w * ratioA + bw * ratioB,
  };
}

export function quatDotAbs(a: Quat, b: Quat): number {
  return Math.abs(a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w);
}

export function hexToLinearRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean.padEnd(6, '0');
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return [toLin(r), toLin(g), toLin(b)];
}

/**
 * Full column-major 4x4 matrix inversion (writes into `out`, zero allocations).
 * Returns false if matrix is singular.
 */
export function mat4Invert(out: Float32Array, a: Float32Array): boolean {
  const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
  const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
  const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
  const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

  const b00 = a00 * a11 - a01 * a10;
  const b01 = a00 * a12 - a02 * a10;
  const b02 = a00 * a13 - a03 * a10;
  const b03 = a01 * a12 - a02 * a11;
  const b04 = a01 * a13 - a03 * a11;
  const b05 = a02 * a13 - a03 * a12;
  const b06 = a20 * a31 - a21 * a30;
  const b07 = a20 * a32 - a22 * a30;
  const b08 = a20 * a33 - a23 * a30;
  const b09 = a21 * a32 - a22 * a31;
  const b10 = a21 * a33 - a23 * a31;
  const b11 = a22 * a33 - a23 * a32;

  let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
  if (Math.abs(det) < 1e-12) return false;
  det = 1.0 / det;

  out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
  out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
  out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
  out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
  out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
  out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
  out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
  out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
  out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
  out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
  out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
  out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
  out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
  out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
  out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
  out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
  return true;
}

/**
 * Unprojects NDC screen coordinates `ndcX, ndcY` in [-1, 1] into a world-space ray
 * (writes origin into `outOrigin[0..2]` and unit direction into `outDir[0..2]`).
 */
export function unprojectScreenRay(
  invViewProj: Float32Array,
  ndcX: number,
  ndcY: number,
  zeroToOneDepth: boolean,
  outOrigin: Float32Array,
  outDir: Float32Array,
): void {
  const zNear = zeroToOneDepth ? 0.0 : -1.0;
  const zFar = 1.0;

  const m = invViewProj;
  const nx = m[0] * ndcX + m[4] * ndcY + m[8] * zNear + m[12];
  const ny = m[1] * ndcX + m[5] * ndcY + m[9] * zNear + m[13];
  const nz = m[2] * ndcX + m[6] * ndcY + m[10] * zNear + m[14];
  const nw = m[3] * ndcX + m[7] * ndcY + m[11] * zNear + m[15] || 1;

  const fx = m[0] * ndcX + m[4] * ndcY + m[8] * zFar + m[12];
  const fy = m[1] * ndcX + m[5] * ndcY + m[9] * zFar + m[13];
  const fz = m[2] * ndcX + m[6] * ndcY + m[10] * zFar + m[14];
  const fw = m[3] * ndcX + m[7] * ndcY + m[11] * zFar + m[15] || 1;

  const ox = nx / nw;
  const oy = ny / nw;
  const oz = nz / nw;

  let dx = fx / fw - ox;
  let dy = fy / fw - oy;
  let dz = fz / fw - oz;
  const len = Math.hypot(dx, dy, dz) || 1;
  dx /= len;
  dy /= len;
  dz /= len;

  outOrigin[0] = ox;
  outOrigin[1] = oy;
  outOrigin[2] = oz;
  outDir[0] = dx;
  outDir[1] = dy;
  outDir[2] = dz;
}

/**
 * Ray-sphere intersection. Returns closest positive distance `t` or `-1` on miss.
 */
export function raySphereIntersect(
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  cx: number,
  cy: number,
  cz: number,
  radius: number,
): number {
  const lx = ox - cx;
  const ly = oy - cy;
  const lz = oz - cz;
  const b = lx * dx + ly * dy + lz * dz;
  const c = lx * lx + ly * ly + lz * lz - radius * radius;
  const disc = b * b - c;
  if (disc < 0) return -1;
  const sqrtD = Math.sqrt(disc);
  const t0 = -b - sqrtD;
  if (t0 >= 0) return t0;
  const t1 = -b + sqrtD;
  return t1 >= 0 ? t1 : -1;
}

/**
 * Intersects a ray with horizontal plane `y = planeY`.
 * Returns true if the ray hits in front of the origin (`t > 0`).
 */
export function rayPlaneYIntersect(
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  planeY: number,
  outHit: Float32Array,
): boolean {
  if (Math.abs(dy) < 1e-5) return false;
  const t = (planeY - oy) / dy;
  if (t <= 0 || t > 400) return false;
  outHit[0] = ox + dx * t;
  outHit[1] = planeY;
  outHit[2] = oz + dz * t;
  return true;
}

/**
 * Extracts 6 normalized Gribb-Hartmann frustum planes from column-major `viewProj`
 * into `outPlanes` (24 floats: [nx, ny, nz, d] * 6, inward-pointing normals).
 */
export function extractFrustumPlanes(
  m: Float32Array,
  zeroToOneDepth: boolean,
  outPlanes: Float32Array,
): void {
  const setPlane = (idx: number, a: number, b: number, c: number, d: number) => {
    const inv = 1 / (Math.hypot(a, b, c) || 1);
    const o = idx * 4;
    outPlanes[o] = a * inv;
    outPlanes[o + 1] = b * inv;
    outPlanes[o + 2] = c * inv;
    outPlanes[o + 3] = d * inv;
  };
  // Rows of column-major matrix m
  const r0x = m[0], r0y = m[4], r0z = m[8], r0w = m[12];
  const r1x = m[1], r1y = m[5], r1z = m[9], r1w = m[13];
  const r2x = m[2], r2y = m[6], r2z = m[10], r2w = m[14];
  const r3x = m[3], r3y = m[7], r3z = m[11], r3w = m[15];

  // Left: r3 + r0
  setPlane(0, r3x + r0x, r3y + r0y, r3z + r0z, r3w + r0w);
  // Right: r3 - r0
  setPlane(1, r3x - r0x, r3y - r0y, r3z - r0z, r3w - r0w);
  // Bottom: r3 + r1
  setPlane(2, r3x + r1x, r3y + r1y, r3z + r1z, r3w + r1w);
  // Top: r3 - r1
  setPlane(3, r3x - r1x, r3y - r1y, r3z - r1z, r3w - r1w);
  // Near: WebGPU [0,1] -> r2; symmetric [-1,1] -> r3 + r2
  if (zeroToOneDepth) {
    setPlane(4, r2x, r2y, r2z, r2w);
  } else {
    setPlane(4, r3x + r2x, r3y + r2y, r3z + r2z, r3w + r2w);
  }
  // Far: r3 - r2
  setPlane(5, r3x - r2x, r3y - r2y, r3z - r2z, r3w - r2w);
}

/**
 * Conservative sphere-vs-frustum test against 6 planes extracted by `extractFrustumPlanes`.
 */
export function isSphereInFrustum(
  planes: Float32Array,
  cx: number,
  cy: number,
  cz: number,
  radius: number,
): boolean {
  for (let i = 0; i < 6; i++) {
    const o = i * 4;
    const dist = planes[o] * cx + planes[o + 1] * cy + planes[o + 2] * cz + planes[o + 3];
    if (dist < -radius) return false;
  }
  return true;
}

