/**
 * Typed catalog lookups, filtering, validation, and manifest builder for @orc/dice-foundry.
 */

import type {
  EDiceFamilyFlags,
  IDiceEntry,
  IDiceManifest,
  IDiceRecipe,
  IExistingDiceSnapshotEntry,
  ModularShaderArchetypeId,
  ORCShaderPreset,
} from '../contracts/types';
import { MAX_PALETTE_ENTRIES, PALETTE_BUFFER_FLOATS } from '../shaders/instancedShaders';
import { VOLUMETRIC_SHADER_BUCKETS } from '../shaders/pbrShaders';
import { DICE_COMPATIBILITY_MAPPINGS } from './compatibility';
import { DICE_ENTRIES, DICE_ENTRY_BY_SLUG } from './entries';
import existingEntriesSnapshot from './existing-entries.json';
import {
  DECAL_STYLES,
  DIE_TYPES,
  INK_FINISHES,
  INTERIOR_CORES,
  LABEL_VFX_PRESETS,
  MODEL_PROFILES,
  MODULAR_SHADER_ARCHETYPES,
  ORC_SHADER_PRESETS,
  SYMBOL_PACKS,
} from './presets';
import { DICE_RECIPES, DICE_RECIPE_BY_ID, DICE_RECIPE_BY_PRESET_ID } from './recipes';

export const PACK_ID = 'orc-dice-foundry' as const;
export const PACKAGE_NAME = '@orc/dice-foundry' as const;
export const PACKAGE_VERSION = '1.0.0' as const;

export const EXISTING_ORC_ENTRIES: readonly IExistingDiceSnapshotEntry[] =
  existingEntriesSnapshot as IExistingDiceSnapshotEntry[];

export const DEFAULT_BUDGETS = {
  maxHeroCost: 1440,
  maxHeroInstances: 256,
  maxInstancedDice: 5000,
  paletteCapacity: MAX_PALETTE_ENTRIES,
  paletteBytes: PALETTE_BUFFER_FLOATS * 4,
} as const;

export function getEntryBySlug(slug: string): IDiceEntry | undefined {
  return DICE_ENTRY_BY_SLUG.get(slug);
}

export function getRecipeById(id: string): IDiceRecipe | undefined {
  return DICE_RECIPE_BY_ID.get(id);
}

/**
 * Resolve any identifier — entry slug (`dice.surface.magma`), recipe id (`surface.magma`),
 * or preset id (`magma`) — to its canonical `IDiceRecipe`.
 */
export function resolveDiceRecipe(idOrSlug: string): IDiceRecipe | undefined {
  const byEntry = DICE_ENTRY_BY_SLUG.get(idOrSlug);
  if (byEntry) return DICE_RECIPE_BY_ID.get(byEntry.recipeId);
  const byRecipe = DICE_RECIPE_BY_ID.get(idOrSlug);
  if (byRecipe) return byRecipe;
  return DICE_RECIPE_BY_PRESET_ID.get(idOrSlug);
}

export function resolveShaderPreset(idOrSlug: string): ORCShaderPreset {
  const recipe = resolveDiceRecipe(idOrSlug);
  const targetId = recipe?.presetId ?? idOrSlug;
  return ORC_SHADER_PRESETS.find((p) => p.id === targetId) ?? ORC_SHADER_PRESETS[0];
}

export function filterEntriesByArchetype(archetype: ModularShaderArchetypeId): IDiceEntry[] {
  return DICE_ENTRIES.filter((e) => e.archetype === archetype);
}

export function filterEntriesByFamily(flag: EDiceFamilyFlags): IDiceEntry[] {
  if (flag === 0) return [...DICE_ENTRIES];
  return DICE_ENTRIES.filter((e) => (e.flags & flag) !== 0);
}

export function filterVolumetricEntries(): IDiceEntry[] {
  return DICE_ENTRIES.filter((e) => e.interiorMode !== 'solid');
}

export function filterFeaturedRecipes(): IDiceRecipe[] {
  return DICE_RECIPES.filter((r) => r.featured);
}

export interface CatalogValidationReport {
  valid: boolean;
  errors: string[];
}

export function validateDiceCatalog(): CatalogValidationReport {
  const errors: string[] = [];
  const seenSlugs = new Set<string>();
  const seenRecipeIds = new Set<string>();
  const seenLayers = new Set<string>();

  for (const recipe of DICE_RECIPES) {
    if (seenRecipeIds.has(recipe.id)) errors.push(`Duplicate recipe id: ${recipe.id}`);
    seenRecipeIds.add(recipe.id);
    if (seenLayers.has(recipe.layer)) errors.push(`Duplicate shader layer: ${recipe.layer}`);
    seenLayers.add(recipe.layer);
    if (recipe.cost <= 0) errors.push(`Non-positive visual cost for ${recipe.id}`);
  }

  for (const entry of DICE_ENTRIES) {
    if (seenSlugs.has(entry.slug)) errors.push(`Duplicate entry slug: ${entry.slug}`);
    seenSlugs.add(entry.slug);
    if (!DICE_RECIPE_BY_ID.has(entry.recipeId)) {
      errors.push(`Entry ${entry.slug} references missing recipe ${entry.recipeId}`);
    }
    if (entry.pack !== PACK_ID) {
      errors.push(`Entry ${entry.slug} has wrong pack "${entry.pack}"`);
    }
    for (const locale of ['en', 'es', 'de', 'fr', 'zh', 'jp'] as const) {
      if (!entry.name[locale]?.trim()) errors.push(`Entry ${entry.slug} missing name.${locale}`);
      if (!entry.desc[locale]?.trim()) errors.push(`Entry ${entry.slug} missing desc.${locale}`);
    }
  }

  for (const compat of DICE_COMPATIBILITY_MAPPINGS) {
    if (!DICE_RECIPE_BY_ID.has(compat.recommendedRecipeId)) {
      errors.push(`Compatibility mapping ${compat.legacySlug} points to missing recipe ${compat.recommendedRecipeId}`);
    }
    for (const variantId of compat.variantRecipeIds) {
      if (!DICE_RECIPE_BY_ID.has(variantId)) {
        errors.push(`Compatibility mapping ${compat.legacySlug} variant ${variantId} not found`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

export function buildDiceManifest(): IDiceManifest {
  return {
    packId: PACK_ID,
    packageName: PACKAGE_NAME,
    version: PACKAGE_VERSION,
    engine: 'webgpu-wasm',
    counts: {
      polyhedra: DIE_TYPES.length,
      modelProfiles: MODEL_PROFILES.length,
      presets: ORC_SHADER_PRESETS.length,
      entries: DICE_ENTRIES.length,
      recipes: DICE_RECIPES.length,
      officialSnapshotEntries: EXISTING_ORC_ENTRIES.length,
      compatibilityMappings: DICE_COMPATIBILITY_MAPPINGS.length,
      archetypes: MODULAR_SHADER_ARCHETYPES.length,
      volumetricInteriors: INTERIOR_CORES.filter((c) => c.id !== 'auto').length,
      volumetricShaderBuckets: VOLUMETRIC_SHADER_BUCKETS.length,
      labelVfxPresets: LABEL_VFX_PRESETS.filter((v) => v.id !== 'auto').length,
      decalStyles: DECAL_STYLES.length,
      inkFinishes: INK_FINISHES.length,
      symbolPacks: SYMBOL_PACKS.length,
      locales: 6,
    },
    budgets: { ...DEFAULT_BUDGETS },
    dependencies: {},
    peerDependencies: {
      '@webgpu/types': '^0.1.74',
    },
    recommendedFamilyEnumExpansions: [
      'Cosmic (for Starforged, Deep Space Stardust, Singularity, Abyssal Void)',
      'Horology / Clockwork (for Gilded Clockwork, Clockwork Atelier)',
      'Prismatic / Glass (for Opal Prism, Cathedral Glass, Sakura Blossom)',
      'Necrotic / Acid (for Necrotic Ooze, Venom Vial)',
    ],
    recipes: DICE_RECIPES.map((r) => r.id),
  };
}
