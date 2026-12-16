/**
 * Native WebAssembly (WASM 1.0) Compute Kernel for ORC Dice Foundry.
 *
 * Compiles & instantiates a real WebAssembly binary module with pre-allocated
 * linear memory (zero runtime GC allocations) exporting three hot-path kernels:
 *   1. `bakeVCarveAtlas` — Sobel 3x3 tangent-space normal-map + 4-channel decal
 *      packer with flat-pixel fast-path directly in WASM linear memory.
 *   2. `quatToMat4`      — Rigid-body quaternion + translation + uniform scale
 *      to column-major 4x4 GPU transform matrix.
 *   3. `findBestFace`    — Quaternion-rotated outward face-normal dot-product
 *      argmax for instant settled die face readout.
 */
/**
 * Emits the compiled WebAssembly 1.0 module binary bytes (`Uint8Array`).
 */
export declare function buildFoundryWasmBytes(): Uint8Array;
export declare const SWARM_BODY_FLOATS = 16;
export declare const SWARM_MAX_CAPACITY = 8192;
export interface FoundryWasmKernel {
    readonly memoryBytes: number;
    readonly swarmBodies: Float32Array;
    writeModelMatrix: (px: number, py: number, pz: number, qx: number, qy: number, qz: number, qw: number, scale: number, dest: Float32Array, destOffset?: number) => void;
    findBestFaceIndex: (packedNormals: Float32Array, faceCount: number, qx: number, qy: number, qz: number, qw: number, apexUp: boolean) => number;
    bakeVCarveAtlas: (width: number, height: number, hRgba: Uint8ClampedArray | Uint8Array, iRgba: Uint8ClampedArray | Uint8Array, oRgba: Uint8ClampedArray | Uint8Array, normalStrength?: number) => {
        decalRgba: Uint8Array;
        normalRgba: Uint8Array;
    };
    stepSwarmBodies: (count: number, dt: number, gravity: number, bound: number, restitution: number, friction: number) => number;
}
export declare function getFoundryWasmKernel(): Promise<FoundryWasmKernel>;
