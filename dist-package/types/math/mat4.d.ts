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
export declare function mat4Identity(out: Float32Array): Float32Array;
/**
 * Right-handed perspective projection matrix.
 * `zeroToOne = true` for WebGPU NDC depth [0, 1]; `false` for symmetric NDC depth [-1, 1].
 */
export declare function mat4Perspective(out: Float32Array, fovYRad: number, aspect: number, near: number, far: number, zeroToOne: boolean): Float32Array;
export declare function mat4LookAt(out: Float32Array, eyeX: number, eyeY: number, eyeZ: number, centerX: number, centerY: number, centerZ: number, upX?: number, upY?: number, upZ?: number): Float32Array;
export declare function mat4Multiply(out: Float32Array, a: Float32Array, b: Float32Array): Float32Array;
export declare function quatNormalize(q: Quat): Quat;
export declare function quatMultiply(a: Quat, b: Quat): Quat;
export declare function quatFromAxisAngle(ax: number, ay: number, az: number, angleRad: number): Quat;
export declare function quatFromEulerXYZ(rx: number, ry: number, rz: number): Quat;
export declare function quatFromUnitVectors(from: Vec3, to: Vec3): Quat;
export declare function quatRotateVec3(q: Quat, v: Vec3): Vec3;
export declare function quatSlerp(a: Quat, b: Quat, t: number): Quat;
export declare function quatDotAbs(a: Quat, b: Quat): number;
export declare function hexToLinearRgb(hex: string): [number, number, number];
/**
 * Full column-major 4x4 matrix inversion (writes into `out`, zero allocations).
 * Returns false if matrix is singular.
 */
export declare function mat4Invert(out: Float32Array, a: Float32Array): boolean;
/**
 * Unprojects NDC screen coordinates `ndcX, ndcY` in [-1, 1] into a world-space ray
 * (writes origin into `outOrigin[0..2]` and unit direction into `outDir[0..2]`).
 */
export declare function unprojectScreenRay(invViewProj: Float32Array, ndcX: number, ndcY: number, zeroToOneDepth: boolean, outOrigin: Float32Array, outDir: Float32Array): void;
/**
 * Ray-sphere intersection. Returns closest positive distance `t` or `-1` on miss.
 */
export declare function raySphereIntersect(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, cx: number, cy: number, cz: number, radius: number): number;
/**
 * Intersects a ray with horizontal plane `y = planeY`.
 * Returns true if the ray hits in front of the origin (`t > 0`).
 */
export declare function rayPlaneYIntersect(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, planeY: number, outHit: Float32Array): boolean;
/**
 * Extracts 6 normalized Gribb-Hartmann frustum planes from column-major `viewProj`
 * into `outPlanes` (24 floats: [nx, ny, nz, d] * 6, inward-pointing normals).
 */
export declare function extractFrustumPlanes(m: Float32Array, zeroToOneDepth: boolean, outPlanes: Float32Array): void;
/**
 * Conservative sphere-vs-frustum test against 6 planes extracted by `extractFrustumPlanes`.
 */
export declare function isSphereInFrustum(planes: Float32Array, cx: number, cy: number, cz: number, radius: number): boolean;
