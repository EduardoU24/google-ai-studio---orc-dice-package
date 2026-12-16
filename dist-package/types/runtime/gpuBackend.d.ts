/**
 * Pure Direct WebGPU Renderer (`navigator.gpu`, WGSL pipelines, dynamic UBOs,
 * modular async pipeline specialization, and hardware-instanced multi-thousand-die swarms).
 *
 * Zero Three.js. Pure WebGPU 1.0 + WGSL. Zero per-frame heap allocations during rendering.
 */
import { DieType, GpuBackendKind } from '../contracts/types';
import { RawNumeralAtlas } from '../geometry/numeralAtlas';
import { DieMeshData } from '../geometry/polyhedra';
import { TrayGeometryBundle } from '../geometry/tray';
export type { GpuBackendKind };
export declare class WebGPURequiredError extends Error {
    constructor(message: string);
}
export interface InstancedBatchCommand {
    meshKey: string;
    atlasKey: string;
    instances: Float32Array;
    instanceCount: number;
    drawShadows?: boolean;
}
export interface DieDrawCommand {
    meshKey: string;
    atlasKey: string;
    modelMatrix: Float32Array;
    shadowX: number;
    shadowZ: number;
    shadowScale: number;
    shadowAlpha: number;
    shadowGlow: [number, number, number];
    shadowGlowAlpha: number;
    tint: [number, number, number];
    accent: [number, number, number];
    glow: [number, number, number];
    intensity: number;
    layerId: number;
    inkFinish: number;
    params: [number, number, number, number];
    numColor: [number, number, number];
    numOutline: [number, number, number];
    numDepth: number;
    critStrength: number;
    critColor: [number, number, number];
    critMode: number;
    metalness: number;
    roughness: number;
    clearcoat: number;
    transmission: number;
    interiorMode: number;
    glassClarity: number;
    interiorFill: number;
    agitation: number;
    localGravity: [number, number, number];
    labelVfxMode: number;
    worldCenter: [number, number, number];
    dieScale: number;
    sloshPhase: number;
    viscosity: number;
    ior: number;
    dieSeed: number;
    wireframe: boolean;
}
export interface RenderSceneFrame {
    viewProj: Float32Array;
    cameraPos: [number, number, number];
    time: number;
    exposure: number;
    showTray: boolean;
    showShadows: boolean;
    qualityTier: number;
    dice: DieDrawCommand[];
    diceCount?: number;
    instancedBatches?: InstancedBatchCommand[];
    instancedBatchCount?: number;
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
export declare function createFoundryGpuBackend(canvas: HTMLCanvasElement, tray: TrayGeometryBundle): Promise<FoundryGpuBackend>;
export declare function dieMeshKey(dieType: DieType, profile: string): string;
export declare function dieAtlasKey(dieType: DieType, profile: string, decalStyle: string, symbolPack?: string, overrideSig?: string): string;
