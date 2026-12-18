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

export type TowerThemeId =
  | 'royal-velvet'
  | 'eldritch-horror'
  | 'noir-thriller'
  | 'high-fantasy'
  | 'steampunk-brass'
  | 'cyber-vault';

export interface TowerThemeSpec {
  readonly id: TowerThemeId;
  readonly patternId: number; // 0..5 matching TRAY_WGSL evalThemeSurface()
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

export const TOWER_THEMES: readonly TowerThemeSpec[] = [
  {
    id: 'royal-velvet',
    patternId: 0,
    name: 'Royal Arcane',
    shortLabel: 'Royal',
    genre: 'Classic VTT',
    description: 'Plush royal plum velvet woven with the champagne ORC constellation, stitched obsidian leather, and brushed nickel hardware.',
    feltHex: '#7d387a',
    frameHex: '#25262e',
    metalHex: '#d2d8e2',
    glowHex: '#f0d8a8',
    feltRoughness: 0.94,
    frameMetalness: 0.06,
    frameRoughness: 0.56,
    metalMetalness: 0.92,
    metalRoughness: 0.22,
    recommendedDiceIds: ['abyssal', 'crystal', 'gilded', 'starforged'],
    recommendedSound: 'resin',
    badgeHex: '#c084fc',
  },
  {
    id: 'eldritch-horror',
    patternId: 1,
    name: 'Eldritch Sanctum',
    shortLabel: 'Horror',
    genre: 'Horror',
    description: 'Blood-crimson occult velvet, cracked cursed obsidian stone veined with pulsing eldritch sigils, and tarnished coffin-iron trim.',
    feltHex: '#6b1424',
    frameHex: '#18131a',
    metalHex: '#6e5c64',
    glowHex: '#ff2448',
    feltRoughness: 0.95,
    frameMetalness: 0.14,
    frameRoughness: 0.72,
    metalMetalness: 0.76,
    metalRoughness: 0.44,
    recommendedDiceIds: ['eldritch-grimoire', 'blood-glass', 'widow-crimson', 'sauron-eye'],
    recommendedSound: 'obsidian',
    badgeHex: '#f43f5e',
  },
  {
    id: 'noir-thriller',
    patternId: 2,
    name: 'Noir Precinct',
    shortLabel: 'Thriller',
    genre: 'Thriller',
    description: 'Rain-dark midnight slate felt, brushed gunmetal titanium vault walls with wet specular sheen, and cold surgical steel with amber noir light.',
    feltHex: '#253142',
    frameHex: '#1f252e',
    metalHex: '#9ba8b8',
    glowHex: '#ffb042',
    feltRoughness: 0.86,
    frameMetalness: 0.52,
    frameRoughness: 0.34,
    metalMetalness: 0.94,
    metalRoughness: 0.20,
    recommendedDiceIds: ['noir-cipher', 'black-dice', 'damascus-steel', 'shadow'],
    recommendedSound: 'metal',
    badgeHex: '#fbbf24',
  },
  {
    id: 'high-fantasy',
    patternId: 3,
    name: 'Elven Citadel',
    shortLabel: 'Fantasy',
    genre: 'High Fantasy',
    description: 'Deep emerald sanctum velvet, carved moonstone marble masonry etched with starlight runes, and luminous antique 24k gold filigree.',
    feltHex: '#175945',
    frameHex: '#cfd6dc',
    metalHex: '#e8c468',
    glowHex: '#6ce8ff',
    feltRoughness: 0.92,
    frameMetalness: 0.08,
    frameRoughness: 0.40,
    metalMetalness: 0.95,
    metalRoughness: 0.18,
    recommendedDiceIds: ['aether-paladin', 'jade-dragon', 'stained-cathedral', 'aurora-borealis'],
    recommendedSound: 'stone',
    badgeHex: '#34d399',
  },
  {
    id: 'steampunk-brass',
    patternId: 4,
    name: 'Aether Foundry',
    shortLabel: 'Steampunk',
    genre: 'Steampunk',
    description: 'Burnished oxblood-mahogany felt, riveted cast-iron boiler hull with glowing furnace grates, and hand-buffed brass & copper fittings.',
    feltHex: '#6e2c1c',
    frameHex: '#2a221d',
    metalHex: '#d99a44',
    glowHex: '#ff8a24',
    feltRoughness: 0.90,
    frameMetalness: 0.68,
    frameRoughness: 0.42,
    metalMetalness: 0.96,
    metalRoughness: 0.24,
    recommendedDiceIds: ['aether-boiler', 'clockwork-atelier', 'clockwork', 'amber-fossil'],
    recommendedSound: 'clockwork',
    badgeHex: '#fb923c',
  },
  {
    id: 'cyber-vault',
    patternId: 5,
    name: 'Neon Cyber Vault',
    shortLabel: 'Sci-Fi',
    genre: 'Cyberpunk',
    description: 'Carbon-weave stealth synth-felt, anodized graphite chassis routed with electric cyan telemetry conduits, and mirror-chrome rails.',
    feltHex: '#142d3e',
    frameHex: '#161a24',
    metalHex: '#b8d4e8',
    glowHex: '#28f0ff',
    feltRoughness: 0.78,
    frameMetalness: 0.46,
    frameRoughness: 0.28,
    metalMetalness: 0.96,
    metalRoughness: 0.14,
    recommendedDiceIds: ['cyber-circuit', 'mercury-cyber', 'deep-space', 'black-hole'],
    recommendedSound: 'arcane',
    badgeHex: '#22d3ee',
  },
] as const;

export const TOWER_THEME_BY_ID: ReadonlyMap<TowerThemeId, TowerThemeSpec> = new Map(
  TOWER_THEMES.map((t) => [t.id, t]),
);

export function getTowerTheme(id?: string): TowerThemeSpec {
  if (id && TOWER_THEME_BY_ID.has(id as TowerThemeId)) {
    return TOWER_THEME_BY_ID.get(id as TowerThemeId)!;
  }
  return TOWER_THEMES[0];
}
