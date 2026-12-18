/**
 * Pure Direct WebGPU Renderer (`navigator.gpu`, WGSL pipelines, dynamic UBOs,
 * modular async pipeline specialization, and hardware-instanced multi-thousand-die swarms).
 *
 * Zero Three.js. Pure WebGPU 1.0 + WGSL. Zero per-frame heap allocations during rendering.
 */
import { DieDrawCommand, DieType, GpuBackendKind, InstancedBatchCommand, RenderSceneFrame } from '../contracts/types';
import { RawNumeralAtlas } from '../geometry/numeralAtlas';
import { DieMeshData } from '../geometry/polyhedra';
import { TrayGeometryBundle } from '../geometry/tray';
export type { DieDrawCommand, GpuBackendKind, InstancedBatchCommand, RenderSceneFrame };
export declare class WebGPURequiredError extends Error {
    constructor(message: string);
}
export interface FoundryGpuBackend {
    readonly kind: GpuBackendKind;
    readonly zeroToOneDepth: boolean;
    readonly isSoftware: boolean;
    readonly sampleCount: number;
    resize: (cssWidth: number, cssHeight: number, dpr: number) => void;
    uploadDieMesh: (key: string, mesh: DieMeshData) => void;
    uploadAtlas: (key: string, atlas: RawNumeralAtlas) => void;
    uploadShaderPalette: (paletteData: Float32Array) => void;
    hasMesh: (key: string) => boolean;
    hasAtlas: (key: string) => boolean;
    isFramePending?: () => boolean;
    hasPendingShaders?: () => boolean;
    render: (frame: RenderSceneFrame) => void;
    dispose: () => void;
}
export declare function createFoundryGpuBackend(canvas: HTMLCanvasElement, tray: TrayGeometryBundle, tower?: TrayGeometryBundle): Promise<FoundryGpuBackend>;
export declare function dieMeshKey(dieType: DieType, profile: string): string;
export declare function dieAtlasKey(dieType: DieType, profile: string, decalStyle: string, symbolPack?: string, overrideSig?: string): string;
