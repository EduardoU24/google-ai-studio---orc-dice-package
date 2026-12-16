/**
 * FoundryDiceRealizer & OrcDiceVisualRenderer — Physics-Agnostic Visual Runtime.
 *
 * Ready for direct registration inside OpenRollClient via:
 *   `orc.dice.registerRealizer('orc-dice-foundry', realizer)`
 *
 * Host applications own physics, roll authority, networking, audio, and UI;
 * this realizer owns ONLY GPU geometry, procedural V-carve atlases, modular
 * WGSL shaders, loaded-die visual alignment, pooling, and draw budgets.
 */
import { type DieType, type ExternalCameraState, type ExternalDieVisualPose, type GpuBackendKind, type IDiceBudgetPolicy, type IDiceBudgetSnapshot, type IDiceDriverTickInput, type IDiceInstance, type IDiceRealizer, type IDiceSpawnRequest, type IDiceUpdatePatch, type InstancedBatchCommand, type ModelProfileId, type ORCShaderPreset, type PalettePackOptions, type VisualRendererOptions, type DecalStyleId, type SymbolPackId } from '../contracts/types';
export interface FoundryDiceRealizerOptions extends VisualRendererOptions {
    budgetPolicy?: Partial<IDiceBudgetPolicy>;
}
/**
 * Stateful, budget-governed ORC Realizer (`IDiceRealizer`).
 */
export declare class FoundryDiceRealizer implements IDiceRealizer {
    readonly packId: "orc-dice-foundry";
    private gpu;
    private wasm;
    private cpuMeshCache;
    private presetMap;
    private presetIndexMap;
    private paletteBuf;
    private instances;
    private budget;
    private pool;
    private driver;
    private nextSpawnOrder;
    private nextAutoId;
    private constructor();
    static create(canvas: HTMLCanvasElement, options?: FoundryDiceRealizerOptions): Promise<FoundryDiceRealizer>;
    get backendKind(): GpuBackendKind;
    get zeroToOneDepth(): boolean;
    hasPendingShaders(): boolean;
    resize(cssWidth: number, cssHeight: number, dpr?: number): void;
    setPalette(presets?: readonly ORCShaderPreset[], options?: PalettePackOptions): void;
    ensureDieMesh(dieType: DieType, profile?: ModelProfileId): string;
    ensureLowPolyLodMesh(dieType: DieType): string;
    ensureAtlas(dieType: DieType, profile?: ModelProfileId, decalStyle?: DecalStyleId, symbolPack?: SymbolPackId, faceOverrides?: Record<string, string>): string;
    spawn(request: IDiceSpawnRequest): IDiceInstance | null;
    update(id: string, patch: IDiceUpdatePatch): boolean;
    despawn(id: string): boolean;
    clearAll(): void;
    tick(input: IDiceDriverTickInput): void;
    render(camera: ExternalCameraState, extraInstancedBatches?: InstancedBatchCommand[]): void;
    getCost(): number;
    getActiveCount(): number;
    getBudgetSnapshot(): IDiceBudgetSnapshot;
    exportDieGlb(dieType: DieType, profile?: ModelProfileId, recipeOrPreset?: string): ArrayBuffer;
    dispose(): void;
}
export declare function createFoundryDiceRealizer(canvas: HTMLCanvasElement, options?: FoundryDiceRealizerOptions): Promise<FoundryDiceRealizer>;
/**
 * Stateless push-mode visual renderer facade (`OrcDiceVisualRenderer`) for host
 * engines that submit external poses directly every frame without managed instances.
 */
export declare class OrcDiceVisualRenderer {
    private gpu;
    private wasm;
    private cpuMeshCache;
    private presetMap;
    private paletteBuf;
    private pool;
    private constructor();
    static create(canvas: HTMLCanvasElement, options?: VisualRendererOptions): Promise<OrcDiceVisualRenderer>;
    get backendKind(): GpuBackendKind;
    get zeroToOneDepth(): boolean;
    hasPendingShaders(): boolean;
    resize(cssWidth: number, cssHeight: number, dpr?: number): void;
    setPalette(presets?: readonly ORCShaderPreset[], options?: PalettePackOptions): void;
    ensureDieMesh(dieType: DieType, profile?: ModelProfileId): string;
    ensureLowPolyLodMesh(dieType: DieType): string;
    ensureAtlas(dieType: DieType, profile?: ModelProfileId, decalStyle?: DecalStyleId, symbolPack?: SymbolPackId, faceOverrides?: Record<string, string>): string;
    renderPoses(camera: ExternalCameraState, poses: readonly ExternalDieVisualPose[], instancedBatches?: InstancedBatchCommand[]): void;
    exportDieGlb(dieType: DieType, profile?: ModelProfileId, preset?: ORCShaderPreset | string): ArrayBuffer;
    dispose(): void;
}
