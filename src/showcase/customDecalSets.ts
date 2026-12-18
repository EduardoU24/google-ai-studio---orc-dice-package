/**
 * Custom Decal Dice Sets Registry, Per-Face Decal Mapper & Critical Min/Max Evaluator.
 *
 * Host/showcase module (strictly outside @orc/dice-foundry).
 * Defines 8 signature 7-piece custom-decal dice sets, 7 Crit Max VFX archetypes,
 * 4 Crit Min (fumble) VFX archetypes, and deterministic face-override mapping across
 * all 7 polyhedral dice (d4, d6, d8, d10, d100, d12, d20).
 */

import {
  type DecalStyleId,
  type DieSoundClass,
  type DieType,
  type InkFinishId,
  type LabelVfxId,
  type ModelProfileId,
  getPolyhedronBlueprint,
} from '../orc-dice-foundry';
import type { CritSfxThemeId } from './soundEngine';

export type CritMaxVfxStyleId =
  | 'solar-burst'
  | 'golden-halo'
  | 'arcane-nova'
  | 'lightning-strike'
  | 'crimson-flare'
  | 'sakura-bloom'
  | 'frost-nova';

export type CritMinVfxStyleId =
  | 'abyssal-crack'
  | 'void-shatter'
  | 'ember-scorch'
  | 'frost-fracture';

export type CritVfxStyleId = CritMaxVfxStyleId | CritMinVfxStyleId;

export interface CritVfxStyleSpec {
  id: CritVfxStyleId;
  kind: 'max' | 'min';
  name: string;
  tagline: string;
  primaryColor: string;
  secondaryColor: string;
  coreColor: string;
}

export const CRIT_MAX_VFX_STYLES: readonly CritVfxStyleSpec[] = [
  {
    id: 'solar-burst',
    kind: 'max',
    name: 'Solar Supernova',
    tagline: 'Radiant golden god-rays, twin shockwaves & rising embers',
    primaryColor: '#ffbe3d',
    secondaryColor: '#ff6b1a',
    coreColor: '#fff7d6',
  },
  {
    id: 'golden-halo',
    kind: 'max',
    name: 'Sovereign Halo',
    tagline: 'Ascending gilded pillars, filigree crown ring & star flares',
    primaryColor: '#f5d061',
    secondaryColor: '#ffe9a6',
    coreColor: '#ffffff',
  },
  {
    id: 'arcane-nova',
    kind: 'max',
    name: 'Arcane Runic Nova',
    tagline: 'Twin counter-rotating runic rings, violet-cyan mana & motes',
    primaryColor: '#9b6dff',
    secondaryColor: '#3ce6ff',
    coreColor: '#f3e8ff',
  },
  {
    id: 'lightning-strike',
    kind: 'max',
    name: 'Tempest Lightning',
    tagline: 'Forked skyward plasma bolt, electric corona & ionized sparks',
    primaryColor: '#4fd1ff',
    secondaryColor: '#a78bfa',
    coreColor: '#eefbff',
  },
  {
    id: 'crimson-flare',
    kind: 'max',
    name: 'Dragonfire Flare',
    tagline: 'Roaring scarlet vortex ring, flame tongues & molten cinders',
    primaryColor: '#ff3b30',
    secondaryColor: '#ff9500',
    coreColor: '#fff0d1',
  },
  {
    id: 'sakura-bloom',
    kind: 'max',
    name: 'Sakura Spirit Bloom',
    tagline: 'Swirling luminous petals, rose-gold aura & prism sparkles',
    primaryColor: '#ff82b8',
    secondaryColor: '#ffd166',
    coreColor: '#fff1f7',
  },
  {
    id: 'frost-nova',
    kind: 'max',
    name: 'Glacial Prism Nova',
    tagline: 'Six-pointed crystal mandala, ice rays & diamond dust burst',
    primaryColor: '#6ee7ff',
    secondaryColor: '#c4f1ff',
    coreColor: '#ffffff',
  },
];

export const CRIT_MIN_VFX_STYLES: readonly CritVfxStyleSpec[] = [
  {
    id: 'abyssal-crack',
    kind: 'min',
    name: 'Abyssal Fracture',
    tagline: 'Jagged crimson tabletop fissures, ash plume & dark pulse',
    primaryColor: '#ef4444',
    secondaryColor: '#7f1d1d',
    coreColor: '#fca5a5',
  },
  {
    id: 'void-shatter',
    kind: 'min',
    name: 'Void Shatter',
    tagline: 'Imploding shadow singularity & fractured obsidian shards',
    primaryColor: '#a855f7',
    secondaryColor: '#3b0764',
    coreColor: '#e9d5ff',
  },
  {
    id: 'ember-scorch',
    kind: 'min',
    name: 'Cinder Burnout',
    tagline: 'Charred scorch ring, sputtering embers & rising soot smoke',
    primaryColor: '#f97316',
    secondaryColor: '#451a03',
    coreColor: '#fed7aa',
  },
  {
    id: 'frost-fracture',
    kind: 'min',
    name: 'Frost Shatter',
    tagline: 'Spiderweb ice cracks, falling frozen splinters & chill mist',
    primaryColor: '#38bdf8',
    secondaryColor: '#1e3a8a',
    coreColor: '#bae6fd',
  },
];

export const ALL_CRIT_VFX_STYLES: readonly CritVfxStyleSpec[] = [
  ...CRIT_MAX_VFX_STYLES,
  ...CRIT_MIN_VFX_STYLES,
];

export function getCritVfxStyleSpec(id: CritVfxStyleId): CritVfxStyleSpec {
  return ALL_CRIT_VFX_STYLES.find((s) => s.id === id) ?? CRIT_MAX_VFX_STYLES[0];
}

export interface CustomDecalSetSpec {
  id: string;
  name: string;
  tagline: string;
  shaderId: string;
  profile: ModelProfileId;
  edgeSoftness: number;
  decalStyle: DecalStyleId;
  inkFinish: InkFinishId;
  labelVfx: LabelVfxId;
  maxDecal: string;
  minDecal: string;
  accentDecals?: readonly string[];
  critMaxVfx: CritMaxVfxStyleId;
  critMinVfx: CritMinVfxStyleId;
  critSfxTheme: CritSfxThemeId;
  sound: DieSoundClass;
  critMaxBanner: string;
  critMinBanner: string;
}

export const CUSTOM_DECAL_SETS: readonly CustomDecalSetSpec[] = [
  {
    id: 'dragonlord-relic',
    name: 'Dragonlord Relic',
    tagline: 'Dragon-crest max face, seared flame fumble & solar supernova',
    shaderId: 'dragon-heart',
    profile: 'cathedral',
    edgeSoftness: 0.56,
    decalStyle: 'runic',
    inkFinish: 'glowing',
    labelVfx: 'molten-ember',
    maxDecal: '🐉',
    minDecal: '🔥',
    accentDecals: ['❖'],
    critMaxVfx: 'solar-burst',
    critMinVfx: 'abyssal-crack',
    critSfxTheme: 'heroic',
    sound: 'crystal',
    critMaxBanner: 'DRAGON CRIT!',
    critMinBanner: 'SCORCHED FUMBLE',
  },
  {
    id: 'crown-of-radiance',
    name: 'Crown of Radiance',
    tagline: 'Royal crown max face, skull fumble & sovereign golden halo',
    shaderId: 'gilded',
    profile: 'monolith',
    edgeSoftness: 0.42,
    decalStyle: 'deco',
    inkFinish: 'gilded',
    labelVfx: 'arcane-pulse',
    maxDecal: '👑',
    minDecal: '💀',
    accentDecals: ['✦'],
    critMaxVfx: 'golden-halo',
    critMinVfx: 'void-shatter',
    critSfxTheme: 'heroic',
    sound: 'metal',
    critMaxBanner: 'SOVEREIGN NAT 20!',
    critMinBanner: 'CROWN SHATTERED',
  },
  {
    id: 'astral-sigil',
    name: 'Astral Sigil',
    tagline: 'Celestial star max face, void-rift fumble & runic nova',
    shaderId: 'deep-space',
    profile: 'gemcut',
    edgeSoftness: 0.28,
    decalStyle: 'runic',
    inkFinish: 'glowing',
    labelVfx: 'prismatic-holo',
    maxDecal: '✦',
    minDecal: '🕳',
    accentDecals: ['✧', '☽'],
    critMaxVfx: 'arcane-nova',
    critMinVfx: 'void-shatter',
    critSfxTheme: 'arcane',
    sound: 'arcane',
    critMaxBanner: 'ASTRAL CONVERGENCE!',
    critMinBanner: 'VOID COLLAPSE',
  },
  {
    id: 'stormcaller-tempest',
    name: 'Stormcaller Tempest',
    tagline: 'Lightning-bolt max face, dread skull fumble & skyward plasma bolt',
    shaderId: 'storm-core',
    profile: 'sharp',
    edgeSoftness: 0.22,
    decalStyle: 'deco',
    inkFinish: 'glowing',
    labelVfx: 'electric-arc',
    maxDecal: '⚡',
    minDecal: '☠',
    accentDecals: ['◈'],
    critMaxVfx: 'lightning-strike',
    critMinVfx: 'abyssal-crack',
    critSfxTheme: 'forged',
    sound: 'obsidian',
    critMaxBanner: 'TEMPEST STRIKE!',
    critMinBanner: 'SHORT CIRCUIT',
  },
  {
    id: 'crimson-blood-oath',
    name: 'Crimson Blood Oath',
    tagline: 'Crossed-blades max face, blood-drop fumble & dragonfire flare',
    shaderId: 'blood-glass',
    profile: 'soft-blend',
    edgeSoftness: 0.72,
    decalStyle: 'serif',
    inkFinish: 'enamel',
    labelVfx: 'molten-ember',
    maxDecal: '⚔',
    minDecal: '🩸',
    accentDecals: ['♦'],
    critMaxVfx: 'crimson-flare',
    critMinVfx: 'ember-scorch',
    critSfxTheme: 'forged',
    sound: 'glass',
    critMaxBanner: 'BLOOD OATH CRIT!',
    critMinBanner: 'OATH BROKEN',
  },
  {
    id: 'sakura-spirit',
    name: 'Sakura Spirit',
    tagline: 'Blossom max face, wilted-rose fumble & celestial petal storm',
    shaderId: 'sakura-glass',
    profile: 'pillow',
    edgeSoftness: 0.84,
    decalStyle: 'serif',
    inkFinish: 'gilded',
    labelVfx: 'prismatic-holo',
    maxDecal: '🌸',
    minDecal: '🥀',
    accentDecals: ['✿'],
    critMaxVfx: 'sakura-bloom',
    critMinVfx: 'frost-fracture',
    critSfxTheme: 'arcane',
    sound: 'crystal',
    critMaxBanner: 'SPIRIT BLOSSOM!',
    critMinBanner: 'PETALS FALLEN',
  },
  {
    id: 'clockwork-automaton',
    name: 'Clockwork Automaton',
    tagline: 'Engraved brass gear max face, blowout fumble & gilded chime',
    shaderId: 'clockwork-atelier',
    profile: 'relic',
    edgeSoftness: 0.48,
    decalStyle: 'deco',
    inkFinish: 'gilded',
    labelVfx: 'auto',
    maxDecal: '⚙',
    minDecal: '💥',
    accentDecals: ['☉'],
    critMaxVfx: 'golden-halo',
    critMinVfx: 'ember-scorch',
    critSfxTheme: 'forged',
    sound: 'clockwork',
    critMaxBanner: 'OVERCLOCKED CRIT!',
    critMinBanner: 'GEAR JAMMED',
  },
  {
    id: 'frostbound-runes',
    name: 'Frostbound Runes',
    tagline: 'Snowflake crystal max face, frozen-chains fumble & prism nova',
    shaderId: 'frost',
    profile: 'tumbled',
    edgeSoftness: 0.64,
    decalStyle: 'runic',
    inkFinish: 'etched',
    labelVfx: 'void-shimmer',
    maxDecal: '❄',
    minDecal: '⛓',
    accentDecals: ['◇'],
    critMaxVfx: 'frost-nova',
    critMinVfx: 'frost-fracture',
    critSfxTheme: 'tavern',
    sound: 'stone',
    critMaxBanner: 'GLACIAL CRIT!',
    critMinBanner: 'FROZEN SOLID',
  },
];

export const QUICK_CRIT_MAX_DECALS: readonly string[] = [
  '👑',
  '🐉',
  '⚡',
  '✦',
  '⚔',
  '🌸',
  '❄',
  '⚙',
  '☀',
  '★',
];

export const QUICK_CRIT_MIN_DECALS: readonly string[] = [
  '💀',
  '☠',
  '🔥',
  '🕳',
  '🩸',
  '🥀',
  '💥',
  '⛓',
  '🕸',
  '💔',
];

export function getCustomDecalSetById(id: string | null | undefined): CustomDecalSetSpec | null {
  if (!id) return null;
  return CUSTOM_DECAL_SETS.find((s) => s.id === id) ?? null;
}

/**
 * Compute per-face index overrides so a die's true max face (20 on d20, 12 on d12,
 * 00 on d100, etc.) and true min face (1, or 10 on d100) display custom carved decals.
 */
export function resolveCustomSetFaceOverrides(
  decals: { maxDecal?: string; minDecal?: string },
  dieType: DieType,
): Record<string, string> {
  const bp = getPolyhedronBlueprint(dieType, 1.0);
  const overrides: Record<string, string> = {};

  let maxIdx = -1;
  let maxVal = -Infinity;
  let minIdx = -1;
  let minVal = Infinity;

  for (let i = 0; i < bp.faces.length; i++) {
    const face = bp.faces[i];
    const effective = dieType === 'd100' && face.value === 0 ? 100 : face.value;
    if (effective > maxVal) {
      maxVal = effective;
      maxIdx = i;
    }
    if (effective < minVal) {
      minVal = effective;
      minIdx = i;
    }
  }

  const maxSym = decals.maxDecal?.trim();
  const minSym = decals.minDecal?.trim();
  if (maxSym && maxIdx >= 0) {
    overrides[String(maxIdx)] = maxSym;
  }
  if (minSym && minIdx >= 0 && minIdx !== maxIdx) {
    overrides[String(minIdx)] = minSym;
  }

  return overrides;
}

export interface DieCritEvaluation {
  kind: 'crit-max' | 'crit-min' | 'none';
  isCritMax: boolean;
  isCritMin: boolean;
  isPrimaryD20Crit: boolean;
  maxValue: number;
  minValue: number;
}

/**
 * Evaluate whether a settled polyhedral die rolled its Critical Maximum or Critical Minimum.
 * For d20: 20 = Critical Max (Nat 20), 1 = Critical Min (Nat 1).
 * For other polyhedra: highest face (4/6/8/10/00/12) = Crit Max, lowest face (1 or 10 on d100) = Crit Min.
 */
export function evaluateDieCritOutcome(
  dieType: DieType,
  value: number,
  label?: string,
  allShapesCrit = false,
): DieCritEvaluation {
  const bp = getPolyhedronBlueprint(dieType, 1.0);
  let maxValue = -Infinity;
  let minValue = Infinity;
  for (let i = 0; i < bp.faces.length; i++) {
    const fv = dieType === 'd100' && bp.faces[i].value === 0 ? 100 : bp.faces[i].value;
    if (fv > maxValue) maxValue = fv;
    if (fv < minValue) minValue = fv;
  }

  const effective = dieType === 'd100' && (value === 0 || label === '00') ? 100 : value;
  const hitMax = effective === maxValue;
  const hitMin = effective === minValue;
  const eligible = dieType === 'd20' || allShapesCrit;

  const isCritMax = eligible && hitMax;
  const isCritMin = eligible && hitMin;

  return {
    kind: isCritMax ? 'crit-max' : isCritMin ? 'crit-min' : 'none',
    isCritMax,
    isCritMin,
    isPrimaryD20Crit: dieType === 'd20' && (hitMax || hitMin),
    maxValue,
    minValue,
  };
}
