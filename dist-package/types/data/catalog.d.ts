/**
 * Typed catalog lookups, filtering, validation, and manifest builder for @orc/dice-foundry.
 */
import type { EDiceFamilyFlags, IDiceEntry, IDiceManifest, IDiceRecipe, IExistingDiceSnapshotEntry, ModularShaderArchetypeId, ORCShaderPreset } from '../contracts/types';
export declare const PACK_ID: 'orc-dice-foundry';
export declare const PACKAGE_NAME: '@orc/dice-foundry';
export declare const PACKAGE_VERSION: '1.0.0';
export declare const EXISTING_ORC_ENTRIES: readonly IExistingDiceSnapshotEntry[];
export declare const DEFAULT_BUDGETS: {
    readonly maxHeroCost: 1440;
    readonly maxHeroInstances: 256;
    readonly maxInstancedDice: 5000;
    readonly paletteCapacity: 64;
    readonly paletteBytes: number;
};
export declare function getEntryBySlug(slug: string): IDiceEntry | undefined;
export declare function getRecipeById(id: string): IDiceRecipe | undefined;
/**
 * Resolve any identifier — entry slug (`dice.surface.magma`), recipe id (`surface.magma`),
 * or preset id (`magma`) — to its canonical `IDiceRecipe`.
 */
export declare function resolveDiceRecipe(idOrSlug: string): IDiceRecipe | undefined;
export declare function resolveShaderPreset(idOrSlug: string): ORCShaderPreset;
export declare function filterEntriesByArchetype(archetype: ModularShaderArchetypeId): IDiceEntry[];
export declare function filterEntriesByFamily(flag: EDiceFamilyFlags): IDiceEntry[];
export declare function filterVolumetricEntries(): IDiceEntry[];
export declare function filterFeaturedRecipes(): IDiceRecipe[];
export interface CatalogValidationReport {
    valid: boolean;
    errors: string[];
}
export declare function validateDiceCatalog(): CatalogValidationReport;
export declare function buildDiceManifest(): IDiceManifest;
