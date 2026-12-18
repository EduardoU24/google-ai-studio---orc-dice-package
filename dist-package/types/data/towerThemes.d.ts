/**
 * Genre-Themed Dice Tower & Velvet Mat Visual Registry (`@orc/dice-foundry`).
 *
 * Defines 6 AAA genre themes (Royal Arcane, Eldritch Horror, Noir Thriller,
 * High Fantasy, Steampunk Foundry, Cyber Vault) driving GPU procedural shaders
 * in `TRAY_WGSL` across both the 3D Dice Tower and Hexagonal Rolling Mat with
 * zero additional WebGPU pipelines or texture uploads.
 *
 * Pure deterministic data module — zero DOM, zero RNG, zero clocks.
 */
import type { DieSoundClass } from '../contracts/types';
export type TowerThemeId = 'royal-velvet' | 'eldritch-horror' | 'noir-thriller' | 'high-fantasy' | 'steampunk-brass' | 'cyber-vault';
export interface TowerThemeSpec {
    readonly id: TowerThemeId;
    readonly patternId: number;
    readonly name: string;
    readonly shortLabel: string;
    readonly genre: string;
    readonly description: string;
    /** RGB tint multiplier for velvet/felt rolling bed & interior baffles (hex) */
    readonly feltHex: string;
    /** RGB tint for tower architectural shell / mat leather rim (hex) */
    readonly frameHex: string;
    /** RGB tint for metal rivets, arch molding, finials & hardware (hex) */
    readonly metalHex: string;
    /** Emissive / sigil / shockwave reveal accent glow color (hex) */
    readonly glowHex: string;
    /** Felt roughness (0.70..0.96) */
    readonly feltRoughness: number;
    /** Frame metalness & roughness */
    readonly frameMetalness: number;
    readonly frameRoughness: number;
    /** Hardware metalness & roughness */
    readonly metalMetalness: number;
    readonly metalRoughness: number;
    /** Recommended matching dice preset IDs for one-click genre pairing */
    readonly recommendedDiceIds: readonly string[];
    /** Suggested host SFX surface hint */
    readonly recommendedSound: DieSoundClass;
    /** Badge accent color for host UI chrome */
    readonly badgeHex: string;
}
export declare const TOWER_THEMES: readonly TowerThemeSpec[];
export declare const TOWER_THEME_BY_ID: ReadonlyMap<TowerThemeId, TowerThemeSpec>;
export declare function getTowerTheme(id?: string): TowerThemeSpec;
