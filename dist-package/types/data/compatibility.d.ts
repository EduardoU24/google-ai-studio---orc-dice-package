/**
 * Non-destructive compatibility mappings from existing ORC official surface slugs
 * to @orc/dice-foundry recipe IDs and curated variant upgrades.
 *
 * Never mutates `existing-entries.json` or existing ORC pack slugs.
 */
import type { IDiceCompatibilityMapping } from '../contracts/types';
export declare const DICE_COMPATIBILITY_MAPPINGS: readonly IDiceCompatibilityMapping[];
export declare function resolveLegacySlugMapping(legacySlug: string): IDiceCompatibilityMapping | undefined;
