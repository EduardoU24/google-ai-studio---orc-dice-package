/**
 * Canonical @orc/dice-foundry Recipes (all 48 procedural dice presets as pure data).
 *
 * Each recipe binds a visual preset to its Modular Shader Archetype,
 * volumetric interior mode, modular WGSL shader bucket, PBR surface spec,
 * label VFX, and visual budget cost.
 */
import type { IDiceRecipe, ResolvedInteriorMode } from '../contracts/types';
export declare function computeRecipeVisualCost(interiorMode: ResolvedInteriorMode, animated: boolean, archetypeId: string): number;
export declare const DICE_RECIPES: readonly IDiceRecipe[];
export declare const DICE_RECIPE_BY_ID: ReadonlyMap<string, IDiceRecipe>;
export declare const DICE_RECIPE_BY_PRESET_ID: ReadonlyMap<string, IDiceRecipe>;
