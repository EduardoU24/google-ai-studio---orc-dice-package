/**
 * Modular Shader Palette Compiler & Preset Customization API.
 *
 * Pure visual data transformations — zero DOM, zero physics, zero engine lock-in.
 * Compiles any set of ORCShaderPresets (built-in or user-customized) into:
 *  - The 6 KB GPU uniform palette buffer (`PALETTE_BUFFER_FLOATS = 1536`) consumed
 *    by the hardware-instanced multi-thousand-die pipelines.
 *  - Resolved linear-space PBR & volumetric parameters for external engines.
 */
import { InkFinishId, InteriorCoreId, LabelVfxId, ORCMaterialPreset, ORCShaderPreset, ORCSurfaceSpec } from '../data/presets';
export interface PalettePackOptions {
    materialOverride?: ORCMaterialPreset;
    interiorCoreOverride?: InteriorCoreId;
    glassClarityOverride?: number;
    labelVfxOverride?: LabelVfxId;
    inkFinish?: InkFinishId;
    intensityScale?: number;
}
export interface ResolvedVisualAppearance {
    layerId: number;
    archetypeIndex: number;
    tintLinear: [number, number, number];
    accentLinear: [number, number, number];
    glowLinear: [number, number, number];
    numeralColorLinear: [number, number, number];
    numeralOutlineLinear: [number, number, number];
    surface: ORCSurfaceSpec;
    interiorModeId: number;
    glassClarity: number;
    interiorFill: number;
    ior: number;
    viscosity: number;
    labelVfxId: number;
    inkFinishId: number;
    params: [number, number, number];
    intensity: number;
}
/**
 * Create a customized visual preset derived from any built-in preset (or ID)
 * without mutating the canonical ORC_SHADER_PRESETS registry.
 */
export declare function createCustomVisualPreset(basePresetOrId: ORCShaderPreset | string, overrides: Partial<Omit<ORCShaderPreset, 'surface'>> & {
    surface?: Partial<ORCSurfaceSpec>;
}): ORCShaderPreset;
/**
 * Resolve a preset + optional material/core/label overrides into linear-space
 * GPU-ready parameters usable by both ORC's direct renderer and third-party engines.
 */
export declare function resolveDieVisualAppearance(preset: ORCShaderPreset, options?: PalettePackOptions): ResolvedVisualAppearance;
/**
 * Pack up to 64 presets into the 6 KB std140/WGSL uniform palette buffer
 * consumed by the hardware-instanced multi-thousand-die shader pipeline.
 */
export declare function packShaderPaletteBuffer(presets?: readonly ORCShaderPreset[], out?: Float32Array, options?: PalettePackOptions): Float32Array;
