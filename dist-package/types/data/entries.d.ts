/**
 * ORC-compatible IDiceEntry[] catalog for pack `orc-dice-foundry`.
 *
 * Every entry is deliberately namespaced as `dice.surface.<id>` so it never
 * collides with existing `orc-official` slugs, and carries natural localized
 * names and descriptions in all six ORC locales (en, es, de, fr, zh, jp).
 */
import { type IDiceEntry } from '../contracts/types';
export declare const DICE_ENTRIES: readonly IDiceEntry[];
export declare const DICE_ENTRY_BY_SLUG: ReadonlyMap<string, IDiceEntry>;
