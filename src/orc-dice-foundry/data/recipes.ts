/**
 * Canonical @orc/dice-foundry Recipes (all 48 procedural dice presets as pure data).
 *
 * Each recipe binds a visual preset to its Modular Shader Archetype,
 * volumetric interior mode, modular WGSL shader bucket, PBR surface spec,
 * label VFX, and visual budget cost.
 */

import type { IDiceRecipe, ResolvedInteriorMode } from '../contracts/types';
import {
  INTERIOR_MODE_INDEX_MAP,
  getVolumetricShaderBucket,
} from '../shaders/pbrShaders';
import {
  ORC_SHADER_PRESETS,
  getShaderArchetype,
  resolveShaderInterior,
  resolveShaderLabelVfx,
} from './presets';

export function computeRecipeVisualCost(
  interiorMode: ResolvedInteriorMode,
  animated: boolean,
  archetypeId: string,
): number {
  if (interiorMode === 'solid') {
    if (archetypeId === 'iridescent-prism' || archetypeId === 'liquid-metal') return 10;
    if (archetypeId === 'forged-metal') return 8;
    return animated ? 6 : 4;
  }
  switch (interiorMode) {
    case 'dragon-heart':
    case 'black-hole':
    case 'sauron-eye':
    case 'jellyfish':
    case 'phoenix-plume':
    case 'deep-space':
      return 28;
    case 'storm-core':
    case 'aurora':
    case 'sakura-petals':
    case 'constellation':
    case 'spider-web':
      return 24;
    case 'liquid':
    case 'clockwork':
    case 'arcane-core':
    case 'molten-heart':
      return 20;
    case 'glacial-prism':
    case 'nebula-gas':
    case 'biolum-spores':
      return 16;
    default:
      return 12;
  }
}

export const DICE_RECIPES: readonly IDiceRecipe[] = ORC_SHADER_PRESETS.map((preset) => {
  const archetype = getShaderArchetype(preset.layer);
  const interior = resolveShaderInterior(preset.layer);
  const labelVfx = resolveShaderLabelVfx(preset.layer);
  const interiorModeIdx = INTERIOR_MODE_INDEX_MAP[interior.mode] ?? 0;
  const volumetricBucket = getVolumetricShaderBucket(interiorModeIdx);
  const cost = computeRecipeVisualCost(interior.mode, preset.animated, archetype.id);

  return {
    id: `surface.${preset.id}`,
    presetId: preset.id,
    layer: preset.layer,
    archetype: archetype.id,
    archetypeIndex: archetype.index,
    category: preset.category,
    animated: preset.animated,
    featured: Boolean(preset.featured),
    defaultProfile: 'soft-blend',
    defaultDecalStyle: 'serif',
    defaultInkFinish: 'auto',
    interiorMode: interior.mode,
    volumetricBucket,
    glassClarity: interior.clarity,
    interiorFill: interior.fill,
    ior: interior.ior,
    viscosity: interior.viscosity,
    labelVfx,
    tint: preset.tint,
    accent: preset.accent,
    glow: preset.glow,
    numeralColor: preset.numeralColor,
    numeralOutline: preset.numeralOutline,
    intensity: preset.intensity,
    params: [preset.params[0] ?? 3.0, preset.params[1] ?? 0.4, preset.params[2] ?? 0.0],
    paramLabels: [...preset.paramLabels],
    surface: { ...preset.surface },
    cost,
    recommendedSound: preset.sound,
  };
});

export const DICE_RECIPE_BY_ID: ReadonlyMap<string, IDiceRecipe> = new Map(
  DICE_RECIPES.map((r) => [r.id, r]),
);

export const DICE_RECIPE_BY_PRESET_ID: ReadonlyMap<string, IDiceRecipe> = new Map(
  DICE_RECIPES.map((r) => [r.presetId, r]),
);
