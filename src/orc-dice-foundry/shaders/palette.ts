/**
 * Modular Shader Palette Compiler & Preset Customization API.
 *
 * Pure visual data transformations — zero DOM, zero physics, zero engine lock-in.
 * Compiles any set of ORCShaderPresets (built-in or user-customized) into:
 *  - The 6 KB GPU uniform palette buffer (`PALETTE_BUFFER_FLOATS = 1536`) consumed
 *    by the hardware-instanced multi-thousand-die pipelines.
 *  - Resolved linear-space PBR & volumetric parameters for external engines.
 */

import {
  InkFinishId,
  InteriorCoreId,
  LabelVfxId,
  ORC_SHADER_PRESETS,
  ORCMaterialPreset,
  ORCShaderPreset,
  ORCSurfaceSpec,
  getShaderArchetypeIndex,
  resolveShaderInterior,
  resolveShaderLabelVfx,
} from '../data/presets';
import {
  MAX_PALETTE_ENTRIES,
  PALETTE_BUFFER_FLOATS,
  PALETTE_STRIDE_FLOATS,
} from './instancedShaders';
import {
  INK_FINISH_INDEX_MAP,
  INTERIOR_MODE_INDEX_MAP,
  LABEL_VFX_INDEX_MAP,
  LAYER_INDEX_MAP,
} from './pbrShaders';
import { hexToLinearRgb } from '../math/mat4';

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
export function createCustomVisualPreset(
  basePresetOrId: ORCShaderPreset | string,
  overrides: Partial<Omit<ORCShaderPreset, 'surface'>> & {
    surface?: Partial<ORCSurfaceSpec>;
  },
): ORCShaderPreset {
  const base =
    typeof basePresetOrId === 'string'
      ? (ORC_SHADER_PRESETS.find((p) => p.id === basePresetOrId) ?? ORC_SHADER_PRESETS[0])
      : basePresetOrId;

  return {
    ...base,
    ...overrides,
    params: overrides.params ? [...overrides.params] : [...base.params],
    surface: {
      ...base.surface,
      ...(overrides.surface ?? {}),
    },
  };
}

/**
 * Resolve a preset + optional material/core/label overrides into linear-space
 * GPU-ready parameters usable by both ORC's direct renderer and third-party engines.
 */
export function resolveDieVisualAppearance(
  preset: ORCShaderPreset,
  options: PalettePackOptions = {},
): ResolvedVisualAppearance {
  const autoInt = resolveShaderInterior(preset.layer);
  const surface = options.materialOverride?.surface ?? preset.surface;
  const forceCore = options.interiorCoreOverride && options.interiorCoreOverride !== 'auto';
  const modeName: Exclude<InteriorCoreId, 'auto'> = forceCore
    ? (options.interiorCoreOverride as Exclude<InteriorCoreId, 'auto'>)
    : autoInt.mode;
  const interiorModeId = INTERIOR_MODE_INDEX_MAP[modeName] ?? 0;
  const glassClarity =
    modeName === 'solid'
      ? 0
      : forceCore && options.glassClarityOverride !== undefined
        ? options.glassClarityOverride
        : autoInt.clarity;
  const labelVfxName =
    options.labelVfxOverride && options.labelVfxOverride !== 'auto'
      ? options.labelVfxOverride
      : resolveShaderLabelVfx(preset.layer);
  const labelVfxId = LABEL_VFX_INDEX_MAP[labelVfxName] ?? 0;
  const inkFinishId = INK_FINISH_INDEX_MAP[options.inkFinish ?? 'auto'] ?? 0;

  return {
    layerId: LAYER_INDEX_MAP[preset.layer] ?? 0,
    archetypeIndex: getShaderArchetypeIndex(preset.layer),
    tintLinear: hexToLinearRgb(preset.tint),
    accentLinear: hexToLinearRgb(preset.accent),
    glowLinear: hexToLinearRgb(preset.glow),
    numeralColorLinear: hexToLinearRgb(preset.numeralColor),
    numeralOutlineLinear: hexToLinearRgb(preset.numeralOutline),
    surface,
    interiorModeId,
    glassClarity,
    interiorFill: autoInt.fill,
    ior: autoInt.ior,
    viscosity: autoInt.viscosity,
    labelVfxId,
    inkFinishId,
    params: [preset.params[0] ?? 3.0, preset.params[1] ?? 0.4, preset.params[2] ?? 0.0],
    intensity: preset.intensity * (options.intensityScale ?? 1.0),
  };
}

/**
 * Pack up to 64 presets into the 6 KB std140/WGSL uniform palette buffer
 * consumed by the hardware-instanced multi-thousand-die shader pipeline.
 */
export function packShaderPaletteBuffer(
  presets: readonly ORCShaderPreset[] = ORC_SHADER_PRESETS,
  out: Float32Array = new Float32Array(PALETTE_BUFFER_FLOATS),
  options: PalettePackOptions = {},
): Float32Array {
  const count = Math.min(presets.length, MAX_PALETTE_ENTRIES);
  for (let i = 0; i < count; i++) {
    const resolved = resolveDieVisualAppearance(presets[i], options);
    const o = i * PALETTE_STRIDE_FLOATS;
    // v0: tint.rgb, intensity
    out[o + 0] = resolved.tintLinear[0];
    out[o + 1] = resolved.tintLinear[1];
    out[o + 2] = resolved.tintLinear[2];
    out[o + 3] = resolved.intensity;
    // v1: accent.rgb, archetypeId (0..7)
    out[o + 4] = resolved.accentLinear[0];
    out[o + 5] = resolved.accentLinear[1];
    out[o + 6] = resolved.accentLinear[2];
    out[o + 7] = resolved.archetypeIndex;
    // v2: glow.rgb, inkFinish
    out[o + 8] = resolved.glowLinear[0];
    out[o + 9] = resolved.glowLinear[1];
    out[o + 10] = resolved.glowLinear[2];
    out[o + 11] = resolved.inkFinishId;
    // v3: numColor.rgb, interiorMode
    out[o + 12] = resolved.numeralColorLinear[0];
    out[o + 13] = resolved.numeralColorLinear[1];
    out[o + 14] = resolved.numeralColorLinear[2];
    out[o + 15] = resolved.interiorModeId;
    // v4: metalness, roughness, clearcoat, clarity
    out[o + 16] = resolved.surface.metalness;
    out[o + 17] = resolved.surface.roughness;
    out[o + 18] = resolved.surface.clearcoat;
    out[o + 19] = resolved.glassClarity;
    // v5: p0, p1, labelVfxMode, emissiveStrength
    out[o + 20] = resolved.params[0];
    out[o + 21] = resolved.params[1];
    out[o + 22] = resolved.labelVfxId;
    out[o + 23] = resolved.surface.emissiveStrength;
  }
  return out;
}
