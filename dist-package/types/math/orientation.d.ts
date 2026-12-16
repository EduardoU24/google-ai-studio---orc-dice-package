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
import { quaternionForFaceUp } from '../geometry/polyhedra';
import { Quat } from './mat4';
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
/**
 * Resolve the local reference vector on a die that must point upward (+Y)
 * for `faceIndex` to read as the top result.
 * For standard face-up polyhedra (d6, d8, d10, d100, d12, d20) this is the
 * face normal; for apex-up tetrahedra (d4) it is the opposite of the bottom face normal.
 */
export declare function getLocalUpVectorForFace(dieType: DieType, faceIndex: number): [number, number, number];
/**
 * Find the face index corresponding to a numeric die value (e.g. `20` on d20,
 * `0` or `100` on d100, `10` or `0` on d10). Returns `-1` if no face matches.
 */
export declare function findFaceIndexForValue(dieType: DieType, value: number): number;
/**
 * Compute an exact unit quaternion placing `faceIndex` straight up (+Y),
 * optionally rotated around the world vertical axis by `yawRadians`.
 */
export declare function quaternionForFaceUpWithYaw(dieType: DieType, faceIndex: number, yawRadians?: number): Quat;
/**
 * Compute an exact unit quaternion placing numeric `value` straight up (+Y),
 * optionally spun around the vertical axis by `yawRadians`.
 * Falls back to face index 0 if `value` is not valid for `dieType`.
 */
export declare function quaternionForValueUp(dieType: DieType, value: number, yawRadians?: number): Quat;
/**
 * Compute a unit quaternion orienting `faceIndex` directly toward an arbitrary
 * world direction vector (useful for camera-facing inspection or showcase trays).
 */
export declare function quaternionForFaceToward(dieType: DieType, faceIndex: number, worldTargetDir: Vec3Tuple): Quat;
/**
 * Compute a unit quaternion orienting numeric `value` toward an arbitrary
 * world direction vector.
 */
export declare function quaternionForValueToward(dieType: DieType, value: number, worldTargetDir: Vec3Tuple): Quat;
/**
 * Pure visual face readout: given any world orientation quaternion, return the
 * face most aligned with `worldDir` (defaults to world +Y straight up).
 */
export declare function getFaceTowardDirection(dieType: DieType, quat: Quat, worldDir?: Vec3Tuple): TopFaceReading;
/**
 * Pure visual top-face readout for any quaternion (no WASM or physics dependency).
 */
export declare function getTopFaceFromQuaternion(dieType: DieType, quat: Quat): TopFaceReading;
/**
 * Loaded-Die / Server-Authoritative Roll Alignment:
 * Given a die's current world orientation `currentQuat` (from any external physics
 * engine or animation) and a desired `targetValue`, computes the minimal shortest-arc
 * correction quaternion that rotates `targetValue` to point straight up (+Y) while
 * naturally preserving the die's existing heading/yaw.
 */
export declare function computeLoadedDieAlignment(dieType: DieType, currentQuat: Quat, desiredValue: number, upAxis?: Vec3Tuple): LoadedDieAlignment;
/**
 * Smoothly blend a die's visual orientation from its live physics quaternion toward
 * a loaded-die target face (`blendAlpha` in `[0, 1]`).
 *
 * Typical usage in ORC:
 * - While tumbling rapidly: `blendAlpha = 0` (100% raw physics quaternion).
 * - As die slows / settles: ramp `blendAlpha` smoothly `0 -> 1` so the die lands
 *   indistinguishably on the server-authoritative / loaded face!
 */
export declare function blendLoadedDieRotation(dieType: DieType, currentQuat: Quat, desiredValue: number, blendAlpha: number, upAxis?: Vec3Tuple): Quat;
/**
 * Engine-agnostic column-major 4x4 TRS matrix builder (no WASM required).
 */
export declare function composeVisualMatrix4(pos: Vec3Tuple, quat: Quat, scale: number, out?: Float32Array): Float32Array;
export { quaternionForFaceUp };
