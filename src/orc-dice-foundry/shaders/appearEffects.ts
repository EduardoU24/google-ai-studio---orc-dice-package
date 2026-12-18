/**
 * Style-Aware Dice Appear & Disappear Shader Effect Registry.
 *
 * Maps every one of the 48 ORC dice shader presets onto 1 of 8 bespoke WebGPU
 * vertex + fragment transition shaders tailored to that die's material archetype
 * and visual identity (crystal condensation, volcanic ember forge, molten metal
 * cast, quicksilver coalescence, spectral mist phase, runic stone assembly,
 * chromatic prism shimmer, or holographic cyber scanline).
 *
 * Pure deterministic data & helper module — zero DOM, zero RNG, zero clocks.
 */

export type DiceAppearEffectId =
  | 'auto'
  | 'crystal-condense'
  | 'ember-forge'
  | 'metallic-cast'
  | 'mercury-coalesce'
  | 'spectral-mist'
  | 'stone-assemble'
  | 'prism-shimmer'
  | 'cyber-scan';

export type ResolvedDiceAppearEffectId = Exclude<DiceAppearEffectId, 'auto'>;

export interface DiceAppearEffectSpec {
  readonly id: ResolvedDiceAppearEffectId;
  readonly shaderMode: number; // 0..7 matching WGSL evalDiceAppear()
  readonly name: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly appearDurationSec: number;
  readonly disappearDurationSec: number;
  readonly edgeTintHex: string;
}

export const DICE_APPEAR_EFFECTS: readonly DiceAppearEffectSpec[] = [
  {
    id: 'crystal-condense',
    shaderMode: 0,
    name: 'Crystal Condensation',
    shortLabel: 'Crystal',
    description: 'Faceted crystalline frost-prism sweep condensing glass & gem dice out of refracted light.',
    appearDurationSec: 0.72,
    disappearDurationSec: 0.56,
    edgeTintHex: '#bfe6ff',
  },
  {
    id: 'ember-forge',
    shaderMode: 1,
    name: 'Volcanic Ember Forge',
    shortLabel: 'Ember',
    description: 'Incandescent magma crust burning from white-hot fissures into cooled volcanic stone & dragon relics.',
    appearDurationSec: 0.80,
    disappearDurationSec: 0.62,
    edgeTintHex: '#ff7a1c',
  },
  {
    id: 'metallic-cast',
    shaderMode: 2,
    name: 'Molten Anvil Cast',
    shortLabel: 'Forge Cast',
    description: 'Crucible pour-line solidifying white-hot molten metal into forged steel, brass & gilded dice.',
    appearDurationSec: 0.68,
    disappearDurationSec: 0.52,
    edgeTintHex: '#ffd17a',
  },
  {
    id: 'mercury-coalesce',
    shaderMode: 3,
    name: 'Quicksilver Coalesce',
    shortLabel: 'Mercury',
    description: 'Organic liquid-metal droplets pulling together with mirror-chrome meniscus surface tension.',
    appearDurationSec: 0.74,
    disappearDurationSec: 0.58,
    edgeTintHex: '#b9e3ff',
  },
  {
    id: 'spectral-mist',
    shaderMode: 4,
    name: 'Astral Wisp Phase',
    shortLabel: 'Spectral',
    description: 'Swirling ethereal mist and constellation motes phasing spectral, shadow & cosmic dice into reality.',
    appearDurationSec: 0.82,
    disappearDurationSec: 0.64,
    edgeTintHex: '#c699ff',
  },
  {
    id: 'stone-assemble',
    shaderMode: 5,
    name: 'Runic Monolith Assemble',
    shortLabel: 'Monolith',
    description: 'Faceted faces slide inward along their normals and fuse along glowing carved runic seams.',
    appearDurationSec: 0.76,
    disappearDurationSec: 0.58,
    edgeTintHex: '#8ce6c2',
  },
  {
    id: 'prism-shimmer',
    shaderMode: 6,
    name: 'Chromatic Prism Shimmer',
    shortLabel: 'Prism',
    description: 'Spectral rainbow dispersion wave crystallizing iridescent opal, aurora & stained-glass dice.',
    appearDurationSec: 0.78,
    disappearDurationSec: 0.60,
    edgeTintHex: '#f6b8ff',
  },
  {
    id: 'cyber-scan',
    shaderMode: 7,
    name: 'Holographic Scanline',
    shortLabel: 'Cyber Scan',
    description: 'Precision laser scan-plane materializing cyber-circuit, storm & arcane lattice dice from wireframe.',
    appearDurationSec: 0.64,
    disappearDurationSec: 0.48,
    edgeTintHex: '#5ef2ff',
  },
] as const;

export const APPEAR_EFFECT_INDEX_MAP: Readonly<Record<ResolvedDiceAppearEffectId, number>> = {
  'crystal-condense': 0,
  'ember-forge': 1,
  'metallic-cast': 2,
  'mercury-coalesce': 3,
  'spectral-mist': 4,
  'stone-assemble': 5,
  'prism-shimmer': 6,
  'cyber-scan': 7,
};

/**
 * Resolves the canonical appear/disappear shader effect tailored to any ORC preset layer.
 * Every one of the 48 presets maps cleanly to an unmistakable style-matched transition.
 */
export function resolveDieAppearEffect(layer: string): ResolvedDiceAppearEffectId {
  switch (layer) {
    case 'magma':
    case 'dragon-heart':
    case 'sauron-eye':
    case 'solar-eclipse':
    case 'phoenix-feather':
      return 'ember-forge';

    case 'gilded':
    case 'clockwork':
    case 'clockwork-atelier':
    case 'aether-boiler':
    case 'damascus-steel':
    case 'rust':
    case 'starforged':
    case 'obsidian-gold':
      return 'metallic-cast';

    case 'liquid-mercury':
    case 'ooze':
    case 'venom-vial':
    case 'mana-elixir':
    case 'abyssal-jelly':
      return 'mercury-coalesce';

    case 'spectral':
    case 'spectral-dagger':
    case 'shadow':
    case 'ethereal-wisp':
    case 'abyssal':
    case 'abyssal-veil':
    case 'deep-space':
    case 'black-hole':
    case 'black-dice':
    case 'eldritch-grimoire':
      return 'spectral-mist';

    case 'runestone':
    case 'bone':
    case 'wood':
    case 'fungal':
    case 'jade-dragon':
    case 'blood-marble':
    case 'porcelain-cobalt':
    case 'biolum-coral':
    case 'amber-fossil':
    case 'aether-paladin':
      return 'stone-assemble';

    case 'opal-prism':
    case 'mother-of-pearl':
    case 'abalone-shell':
    case 'sakura-pearl':
    case 'stained-cathedral':
    case 'aurora-borealis':
    case 'faewild-spore':
    case 'sakura-glass':
      return 'prism-shimmer';

    case 'cyber-circuit':
    case 'mercury-cyber':
    case 'storm-core':
    case 'spider-web':
    case 'noir-cipher':
      return 'cyber-scan';

    case 'crystal':
    case 'frost':
    case 'blood-glass':
    case 'widow-crimson':
    default:
      return 'crystal-condense';
  }
}

export function getDiceAppearEffectSpec(
  effectOrLayer: DiceAppearEffectId | string,
  fallbackLayer = '',
): DiceAppearEffectSpec {
  const resolved: ResolvedDiceAppearEffectId =
    effectOrLayer === 'auto'
      ? resolveDieAppearEffect(fallbackLayer)
      : effectOrLayer in APPEAR_EFFECT_INDEX_MAP
        ? (effectOrLayer as ResolvedDiceAppearEffectId)
        : resolveDieAppearEffect(effectOrLayer);
  return DICE_APPEAR_EFFECTS[APPEAR_EFFECT_INDEX_MAP[resolved]] ?? DICE_APPEAR_EFFECTS[0];
}
