/**
 * Pure Visual Orientation & Loaded-Die Positioning Utilities.
 *
 * Physics-agnostic and UI-agnostic: operates exclusively on unit quaternions,
 * 3D vectors, and polyhedron face normals so any host engine (ORC physics,
 * Rapier, Jolt, PhysX, server-authoritative rolls, or keyframe playback) can:
 *  - Orient any die so a specific face or numeric value points straight up (+Y)
 *    or toward an arbitrary target direction (e.g. camera showcase).
 *  - Read which face/value is currently facing up from any quaternion.
 *  - Compute minimal shortest-arc correction rotations for "loaded" / rigged
 *    visual landings without touching the external physics simulation.
 */

import { DieType } from '../contracts/types';
import { getPolyhedronBlueprint, quaternionForFaceUp } from '../geometry/polyhedra';
import {
  Quat,
  quatFromAxisAngle,
  quatFromUnitVectors,
  quatMultiply,
  quatNormalize,
  quatSlerp,
} from './mat4';

export type Vec3Tuple = readonly [number, number, number];

export interface TopFaceReading {
  faceIndex: number;
  value: number;
  label: string;
  /** Dot product between the oriented face normal (or apex) and the reference axis (-1..1). */
  alignmentDot: number;
}

export interface LoadedDieAlignment {
  /** Index of the requested face in the polyhedron blueprint. */
  faceIndex: number;
  /** World-space correction quaternion `deltaQ` such that `targetQuat = deltaQ * currentQuat`. */
  correctionQuat: Quat;
  /** Final oriented quaternion where the target value faces straight up (+Y). */
  targetQuat: Quat;
  /** Angular distance in radians between `currentQuat` and `targetQuat`. */
  angleRadians: number;
}

function rotateVec3ByQuat(vx: number, vy: number, vz: number, q: Quat): [number, number, number] {
  const tx = 2 * (q.y * vz - q.z * vy);
  const ty = 2 * (q.z * vx - q.x * vz);
  const tz = 2 * (q.x * vy - q.y * vx);
  return [
    vx + q.w * tx + (q.y * tz - q.z * ty),
    vy + q.w * ty + (q.z * tx - q.x * tz),
    vz + q.w * tz + (q.x * ty - q.y * tx),
  ];
}

function normalizeVec3(v: Vec3Tuple): [number, number, number] {
  const len = Math.hypot(v[0], v[1], v[2]);
  if (len < 1e-8) return [0, 1, 0];
  return [v[0] / len, v[1] / len, v[2] / len];
}

/**
 * Resolve the local reference vector on a die that must point upward (+Y)
 * for `faceIndex` to read as the top result.
 * For standard face-up polyhedra (d6, d8, d10, d100, d12, d20) this is the
 * face normal; for apex-up tetrahedra (d4) it is the opposite of the bottom face normal.
 */
export function getLocalUpVectorForFace(dieType: DieType, faceIndex: number): [number, number, number] {
  const bp = getPolyhedronBlueprint(dieType, 1.0);
  const clampedIdx = Math.max(0, Math.min(bp.faces.length - 1, faceIndex));
  const n = bp.faces[clampedIdx].normal;
  if (bp.readMode === 'apex-up') {
    return [-n[0], -n[1], -n[2]];
  }
  return [n[0], n[1], n[2]];
}

/**
 * Find the face index corresponding to a numeric die value (e.g. `20` on d20,
 * `0` or `100` on d100, `10` or `0` on d10). Returns `-1` if no face matches.
 */
export function findFaceIndexForValue(dieType: DieType, value: number): number {
  const bp = getPolyhedronBlueprint(dieType, 1.0);
  const normalizedTarget =
    dieType === 'd100' && value === 100
      ? 0
      : dieType === 'd10' && value === 0
        ? 10
        : value;
  return bp.faces.findIndex((f) => f.value === normalizedTarget);
}

/**
 * Compute an exact unit quaternion placing `faceIndex` straight up (+Y),
 * optionally rotated around the world vertical axis by `yawRadians`.
 */
export function quaternionForFaceUpWithYaw(
  dieType: DieType,
  faceIndex: number,
  yawRadians = 0,
): Quat {
  const base = quaternionForFaceUp(dieType, faceIndex);
  if (Math.abs(yawRadians) < 1e-6) return base;
  const yawQ = quatFromAxisAngle(0, 1, 0, yawRadians);
  return quatNormalize(quatMultiply(yawQ, base));
}

/**
 * Compute an exact unit quaternion placing numeric `value` straight up (+Y),
 * optionally spun around the vertical axis by `yawRadians`.
 * Falls back to face index 0 if `value` is not valid for `dieType`.
 */
export function quaternionForValueUp(
  dieType: DieType,
  value: number,
  yawRadians = 0,
): Quat {
  const idx = findFaceIndexForValue(dieType, value);
  return quaternionForFaceUpWithYaw(dieType, idx >= 0 ? idx : 0, yawRadians);
}

/**
 * Compute a unit quaternion orienting `faceIndex` directly toward an arbitrary
 * world direction vector (useful for camera-facing inspection or showcase trays).
 */
export function quaternionForFaceToward(
  dieType: DieType,
  faceIndex: number,
  worldTargetDir: Vec3Tuple,
): Quat {
  const localVec = getLocalUpVectorForFace(dieType, faceIndex);
  const dir = normalizeVec3(worldTargetDir);
  return quatNormalize(
    quatFromUnitVectors(localVec, dir),
  );
}

/**
 * Compute a unit quaternion orienting numeric `value` toward an arbitrary
 * world direction vector.
 */
export function quaternionForValueToward(
  dieType: DieType,
  value: number,
  worldTargetDir: Vec3Tuple,
): Quat {
  const idx = findFaceIndexForValue(dieType, value);
  return quaternionForFaceToward(dieType, idx >= 0 ? idx : 0, worldTargetDir);
}

/**
 * Pure visual face readout: given any world orientation quaternion, return the
 * face most aligned with `worldDir` (defaults to world +Y straight up).
 */
export function getFaceTowardDirection(
  dieType: DieType,
  quat: Quat,
  worldDir: Vec3Tuple = [0, 1, 0],
): TopFaceReading {
  const bp = getPolyhedronBlueprint(dieType, 1.0);
  const dir = normalizeVec3(worldDir);
  const qn = quatNormalize(quat);
  const sign = bp.readMode === 'apex-up' ? -1 : 1;

  let bestIdx = 0;
  let bestDot = -Infinity;
  for (let i = 0; i < bp.faces.length; i++) {
    const fn = bp.faces[i].normal;
    const [wx, wy, wz] = rotateVec3ByQuat(fn[0] * sign, fn[1] * sign, fn[2] * sign, qn);
    const d = wx * dir[0] + wy * dir[1] + wz * dir[2];
    if (d > bestDot) {
      bestDot = d;
      bestIdx = i;
    }
  }
  const face = bp.faces[bestIdx];
  return {
    faceIndex: bestIdx,
    value: face.value,
    label: face.label,
    alignmentDot: bestDot,
  };
}

/**
 * Pure visual top-face readout for any quaternion (no WASM or physics dependency).
 */
export function getTopFaceFromQuaternion(dieType: DieType, quat: Quat): TopFaceReading {
  return getFaceTowardDirection(dieType, quat, [0, 1, 0]);
}

/**
 * Loaded-Die / Server-Authoritative Roll Alignment:
 * Given a die's current world orientation `currentQuat` (from any external physics
 * engine or animation) and a desired `targetValue`, computes the minimal shortest-arc
 * correction quaternion that rotates `targetValue` to point straight up (+Y) while
 * naturally preserving the die's existing heading/yaw.
 */
export function computeLoadedDieAlignment(
  dieType: DieType,
  currentQuat: Quat,
  desiredValue: number,
  upAxis: Vec3Tuple = [0, 1, 0],
): LoadedDieAlignment {
  const idx = findFaceIndexForValue(dieType, desiredValue);
  const faceIndex = idx >= 0 ? idx : 0;
  const qCurr = quatNormalize(currentQuat);
  const localVec = getLocalUpVectorForFace(dieType, faceIndex);
  const [curWx, curWy, curWz] = rotateVec3ByQuat(localVec[0], localVec[1], localVec[2], qCurr);
  const targetDir = normalizeVec3(upAxis);

  const correctionQuat = quatNormalize(
    quatFromUnitVectors([curWx, curWy, curWz], targetDir),
  );
  const targetQuat = quatNormalize(quatMultiply(correctionQuat, qCurr));

  const dot = Math.max(-1, Math.min(1, curWx * targetDir[0] + curWy * targetDir[1] + curWz * targetDir[2]));
  const angleRadians = Math.acos(dot);

  return {
    faceIndex,
    correctionQuat,
    targetQuat,
    angleRadians,
  };
}

/**
 * Smoothly blend a die's visual orientation from its live physics quaternion toward
 * a loaded-die target face (`blendAlpha` in `[0, 1]`).
 *
 * Typical usage in ORC:
 * - While tumbling rapidly: `blendAlpha = 0` (100% raw physics quaternion).
 * - As die slows / settles: ramp `blendAlpha` smoothly `0 -> 1` so the die lands
 *   indistinguishably on the server-authoritative / loaded face!
 */
export function blendLoadedDieRotation(
  dieType: DieType,
  currentQuat: Quat,
  desiredValue: number,
  blendAlpha: number,
  upAxis: Vec3Tuple = [0, 1, 0],
): Quat {
  const t = Math.max(0, Math.min(1, blendAlpha));
  if (t <= 0) return quatNormalize(currentQuat);
  const { targetQuat } = computeLoadedDieAlignment(dieType, currentQuat, desiredValue, upAxis);
  if (t >= 1) return targetQuat;
  return quatSlerp(quatNormalize(currentQuat), targetQuat, t);
}

/**
 * Engine-agnostic column-major 4x4 TRS matrix builder (no WASM required).
 */
export function composeVisualMatrix4(
  pos: Vec3Tuple,
  quat: Quat,
  scale: number,
  out: Float32Array = new Float32Array(16),
): Float32Array {
  const x = quat.x;
  const y = quat.y;
  const z = quat.z;
  const w = quat.w;
  const x2 = x + x;
  const y2 = y + y;
  const z2 = z + z;
  const xx = x * x2;
  const xy = x * y2;
  const xz = x * z2;
  const yy = y * y2;
  const yz = y * z2;
  const zz = z * z2;
  const wx = w * x2;
  const wy = w * y2;
  const wz = w * z2;

  out[0] = (1 - (yy + zz)) * scale;
  out[1] = (xy + wz) * scale;
  out[2] = (xz - wy) * scale;
  out[3] = 0;

  out[4] = (xy - wz) * scale;
  out[5] = (1 - (xx + zz)) * scale;
  out[6] = (yz + wx) * scale;
  out[7] = 0;

  out[8] = (xz + wy) * scale;
  out[9] = (yz - wx) * scale;
  out[10] = (1 - (xx + yy)) * scale;
  out[11] = 0;

  out[12] = pos[0];
  out[13] = pos[1];
  out[14] = pos[2];
  out[15] = 1;
  return out;
}

export { quaternionForFaceUp };
