/**
 * AAA Procedural Physical-Modeling Tabletop Dice Foley & VTT SFX Engine.
 *
 * Host-only audio showcase engine (strictly outside @orc/dice-foundry).
 * Uses zero external MP3/WAV fetches — 100% real-time Web Audio physical modeling:
 *  - 10 Distinct Die Material Acoustic Models (Resin, Wood, Bone, Stone, Obsidian,
 *    Glass, Crystal, Metal, Clockwork, Arcane) with 6-mode inharmonic resonators,
 *    damped modal body partials, grit micro-transients, and die-size mass/pitch scaling
 *  - 6 Selectable Tabletop / Tray Surface Acoustics with custom-synthesized stereo
 *    ConvolverNode room & tray early-reflection impulse responses
 *  - True Physics Event Differentiation: Floor Drop, Tray Wall/Rim Knock, Die-to-Die
 *    Facet Clack, Angular-Velocity Roll Chatter, Settle Click, Grab/Pickup Foley,
 *    and Throw-Style Foley (Tray Toss, Wooden Dice Tower Baffle Cascade, Power Spin, Gentle)
 *  - 5 AAA Cinematic Nat-20 / Nat-1 SFX Themes (Heroic, Arcane, Tavern, Forged, Minimal)
 *  - Tape-warmth soft saturation + mastering compressor + StereoPanner spatialization
 */

import {
  DieSoundClass,
  DieType,
  InteriorCoreId,
  ResolvedDiceAppearEffectId,
  ThrowStyleId,
} from '../orc-dice-foundry';

export type TraySurfaceId =
  | 'felt-oak'
  | 'hardwood'
  | 'stone-slab'
  | 'leather-cup'
  | 'steel-anvil'
  | 'arcane-altar';

export type CritSfxThemeId = 'heroic' | 'arcane' | 'tavern' | 'forged' | 'minimal';

export type DiceCollisionKind = 'floor' | 'wall' | 'die-to-die' | 'roll-tick' | 'settle' | 'pickup';

export type AuditionSfxKind =
  | 'throw'
  | 'floor'
  | 'wall'
  | 'die-to-die'
  | 'roll-sequence'
  | 'settle'
  | 'pickup'
  | 'crit-20'
  | 'crit-1';

export interface DieSoundProfileMeta {
  id: DieSoundClass;
  label: string;
  tagline: string;
}

export interface TraySurfaceMeta {
  id: TraySurfaceId;
  label: string;
  tagline: string;
}

export interface CritSfxThemeMeta {
  id: CritSfxThemeId;
  label: string;
  tagline: string;
}

export const DIE_SOUND_PROFILES: DieSoundProfileMeta[] = [
  { id: 'resin', label: 'Resin', tagline: 'Crisp hollow acrylic tabletop clack' },
  { id: 'wood', label: 'Wood', tagline: 'Warm carved walnut & oak resonance' },
  { id: 'bone', label: 'Bone', tagline: 'Dry dense ivory relic rattle' },
  { id: 'stone', label: 'Stone', tagline: 'Heavy granite & slate mineral knock' },
  { id: 'obsidian', label: 'Obsidian', tagline: 'Razor-sharp volcanic glass crack' },
  { id: 'glass', label: 'Glass', tagline: 'Clear delicate blown-glass clink' },
  { id: 'crystal', label: 'Crystal', tagline: 'Faceted gemstone prism chime' },
  { id: 'metal', label: 'Metal', tagline: 'Solid forged steel weight & ring' },
  { id: 'clockwork', label: 'Clockwork', tagline: 'Hollow brass & escapement gear ticks' },
  { id: 'arcane', label: 'Arcane', tagline: 'Eldritch harmonic shimmer & sub hum' },
];

export const TRAY_SURFACES: TraySurfaceMeta[] = [
  { id: 'felt-oak', label: 'Felt Oak', tagline: 'Plush velvet floor with crisp oak tray walls' },
  { id: 'hardwood', label: 'Hardwood', tagline: 'Lively bare tavern oak tabletop clatter' },
  { id: 'stone-slab', label: 'Stone Slab', tagline: 'Hard dungeon granite & cavernous chamber' },
  { id: 'leather-cup', label: 'Leather', tagline: 'Deep padded leather dice mat warmth' },
  { id: 'steel-anvil', label: 'Steel Anvil', tagline: 'Ringing forge iron plate & tight reflection' },
  { id: 'arcane-altar', label: 'Arcane Altar', tagline: 'Obsidian monolith in a vast mystic hall' },
];

export const CRIT_SFX_THEMES: CritSfxThemeMeta[] = [
  { id: 'heroic', label: 'Heroic', tagline: 'Orchestral brass fifths, golden chime & war-drum toll' },
  { id: 'arcane', label: 'Arcane', tagline: 'Ethereal Lydian crystal bloom & void shatter' },
  { id: 'tavern', label: 'Tavern', tagline: 'Plucked harp flourish, goblet clink & sour lute thud' },
  { id: 'forged', label: 'Forged', tagline: 'Anvil steel strike, blade draw & cracked iron groan' },
  { id: 'minimal', label: 'Minimal', tagline: 'Subtle restrained acoustic tabletop chime' },
];

interface ModalMode {
  freq: number;
  q: number;
  gain: number;
}

interface RingPartial {
  freq: number;
  gain: number;
  decaySec: number;
  type?: OscillatorType;
}

interface MaterialAcousticModel {
  tray: ModalMode[];
  die: ModalMode[];
  thumpFreq: number;
  thumpGain: number;
  crackFreq: number;
  crackGain: number;
  gritGain: number;
  bodyWeight: number;
  ringPartials?: RingPartial[];
  signature?: 'clockwork' | 'arcane' | 'crystal';
}

interface SurfaceAcousticModel {
  floorThumpHz: number;
  floorThumpGain: number;
  floorBright: number;
  floorDecaySec: number;
  wallKnockHz: number;
  wallKnockQ: number;
  wallBright: number;
  wallGain: number;
  rollGain: number;
  rollBright: number;
  irDuration: number;
  irDecay: number;
  irBrightness: number;
  irWetBase: number;
  irEarlySpread: number;
  metallicTable?: boolean;
}

const DIE_ACOUSTIC_SCALE: Record<DieType, { pitch: number; mass: number }> = {
  d4: { pitch: 1.18, mass: 0.72 },
  d6: { pitch: 1.07, mass: 0.88 },
  d8: { pitch: 1.02, mass: 0.94 },
  d10: { pitch: 1.0, mass: 1.0 },
  d100: { pitch: 0.98, mass: 1.02 },
  d12: { pitch: 0.92, mass: 1.14 },
  d20: { pitch: 0.87, mass: 1.24 },
};

export function getDieAcousticScale(dieType: DieType = 'd20'): { pitch: number; mass: number } {
  return DIE_ACOUSTIC_SCALE[dieType] ?? DIE_ACOUSTIC_SCALE.d20;
}

const MATERIAL_MODELS: Record<DieSoundClass, MaterialAcousticModel> = {
  resin: {
    tray: [
      { freq: 890, q: 11, gain: 0.92 },
      { freq: 1680, q: 15, gain: 0.84 },
      { freq: 2790, q: 18, gain: 0.56 },
      { freq: 4180, q: 15, gain: 0.34 },
      { freq: 5850, q: 12, gain: 0.18 },
    ],
    die: [
      { freq: 1420, q: 18, gain: 1.0 },
      { freq: 2490, q: 22, gain: 0.9 },
      { freq: 3920, q: 24, gain: 0.65 },
      { freq: 5640, q: 18, gain: 0.38 },
      { freq: 7600, q: 14, gain: 0.2 },
    ],
    thumpFreq: 142,
    thumpGain: 0.62,
    crackFreq: 2450,
    crackGain: 0.52,
    gritGain: 0.08,
    bodyWeight: 0.85,
  },
  wood: {
    tray: [
      { freq: 390, q: 10, gain: 1.05 },
      { freq: 760, q: 13, gain: 0.92 },
      { freq: 1340, q: 14, gain: 0.58 },
      { freq: 2280, q: 12, gain: 0.3 },
      { freq: 3500, q: 10, gain: 0.14 },
    ],
    die: [
      { freq: 620, q: 14, gain: 1.05 },
      { freq: 1180, q: 17, gain: 0.9 },
      { freq: 1960, q: 16, gain: 0.55 },
      { freq: 3180, q: 12, gain: 0.26 },
      { freq: 4700, q: 10, gain: 0.12 },
    ],
    thumpFreq: 118,
    thumpGain: 0.86,
    crackFreq: 1240,
    crackGain: 0.42,
    gritGain: 0.14,
    bodyWeight: 0.92,
    ringPartials: [
      { freq: 410, gain: 0.09, decaySec: 0.055, type: 'sine' },
      { freq: 845, gain: 0.055, decaySec: 0.04, type: 'sine' },
    ],
  },
  bone: {
    tray: [
      { freq: 740, q: 14, gain: 0.98 },
      { freq: 1490, q: 19, gain: 0.92 },
      { freq: 2620, q: 21, gain: 0.68 },
      { freq: 4120, q: 17, gain: 0.4 },
      { freq: 6050, q: 14, gain: 0.2 },
    ],
    die: [
      { freq: 1190, q: 22, gain: 1.08 },
      { freq: 2180, q: 26, gain: 0.94 },
      { freq: 3680, q: 26, gain: 0.7 },
      { freq: 5520, q: 20, gain: 0.44 },
      { freq: 7400, q: 16, gain: 0.24 },
    ],
    thumpFreq: 128,
    thumpGain: 0.72,
    crackFreq: 2150,
    crackGain: 0.62,
    gritGain: 0.22,
    bodyWeight: 0.96,
    ringPartials: [{ freq: 1240, gain: 0.045, decaySec: 0.036, type: 'sine' }],
  },
  stone: {
    tray: [
      { freq: 420, q: 9, gain: 1.05 },
      { freq: 860, q: 12, gain: 0.84 },
      { freq: 1580, q: 14, gain: 0.56 },
      { freq: 2740, q: 12, gain: 0.34 },
      { freq: 4300, q: 10, gain: 0.18 },
    ],
    die: [
      { freq: 690, q: 15, gain: 1.05 },
      { freq: 1380, q: 18, gain: 0.92 },
      { freq: 2440, q: 20, gain: 0.64 },
      { freq: 3960, q: 15, gain: 0.36 },
      { freq: 5900, q: 12, gain: 0.2 },
    ],
    thumpFreq: 96,
    thumpGain: 1.15,
    crackFreq: 1680,
    crackGain: 0.58,
    gritGain: 0.42,
    bodyWeight: 1.28,
  },
  obsidian: {
    tray: [
      { freq: 580, q: 13, gain: 0.95 },
      { freq: 1360, q: 19, gain: 0.86 },
      { freq: 2760, q: 25, gain: 0.74 },
      { freq: 4820, q: 28, gain: 0.54 },
      { freq: 7450, q: 22, gain: 0.32 },
    ],
    die: [
      { freq: 980, q: 22, gain: 1.0 },
      { freq: 2140, q: 30, gain: 0.96 },
      { freq: 4120, q: 34, gain: 0.82 },
      { freq: 6680, q: 30, gain: 0.56 },
      { freq: 9400, q: 24, gain: 0.34 },
    ],
    thumpFreq: 92,
    thumpGain: 1.05,
    crackFreq: 3850,
    crackGain: 0.82,
    gritGain: 0.34,
    bodyWeight: 1.22,
    ringPartials: [
      { freq: 2780, gain: 0.048, decaySec: 0.075, type: 'sine' },
      { freq: 4610, gain: 0.032, decaySec: 0.055, type: 'sine' },
    ],
  },
  glass: {
    tray: [
      { freq: 1980, q: 26, gain: 0.88 },
      { freq: 3560, q: 32, gain: 0.8 },
      { freq: 5480, q: 36, gain: 0.62 },
      { freq: 7680, q: 28, gain: 0.36 },
      { freq: 9800, q: 22, gain: 0.2 },
    ],
    die: [
      { freq: 2840, q: 38, gain: 1.02 },
      { freq: 4720, q: 46, gain: 0.94 },
      { freq: 6820, q: 50, gain: 0.72 },
      { freq: 9120, q: 38, gain: 0.42 },
      { freq: 11200, q: 30, gain: 0.22 },
    ],
    thumpFreq: 120,
    thumpGain: 0.48,
    crackFreq: 4600,
    crackGain: 0.68,
    gritGain: 0.08,
    bodyWeight: 0.88,
    ringPartials: [
      { freq: 2940, gain: 0.055, decaySec: 0.11, type: 'sine' },
      { freq: 4860, gain: 0.036, decaySec: 0.08, type: 'sine' },
    ],
  },
  crystal: {
    tray: [
      { freq: 2240, q: 34, gain: 0.92 },
      { freq: 3980, q: 42, gain: 0.86 },
      { freq: 6120, q: 46, gain: 0.68 },
      { freq: 8420, q: 38, gain: 0.42 },
      { freq: 10600, q: 30, gain: 0.24 },
    ],
    die: [
      { freq: 3120, q: 48, gain: 1.05 },
      { freq: 5240, q: 56, gain: 0.96 },
      { freq: 7480, q: 58, gain: 0.78 },
      { freq: 9780, q: 46, gain: 0.48 },
      { freq: 11800, q: 36, gain: 0.26 },
    ],
    thumpFreq: 112,
    thumpGain: 0.56,
    crackFreq: 5200,
    crackGain: 0.74,
    gritGain: 0.12,
    bodyWeight: 0.98,
    signature: 'crystal',
    ringPartials: [
      { freq: 2349, gain: 0.068, decaySec: 0.22, type: 'sine' },
      { freq: 3520, gain: 0.048, decaySec: 0.18, type: 'sine' },
      { freq: 5274, gain: 0.032, decaySec: 0.14, type: 'sine' },
    ],
  },
  metal: {
    tray: [
      { freq: 1080, q: 28, gain: 0.96 },
      { freq: 2040, q: 34, gain: 0.86 },
      { freq: 3480, q: 38, gain: 0.64 },
      { freq: 5260, q: 32, gain: 0.42 },
      { freq: 7600, q: 26, gain: 0.24 },
    ],
    die: [
      { freq: 1590, q: 44, gain: 1.08 },
      { freq: 2820, q: 54, gain: 0.96 },
      { freq: 4590, q: 56, gain: 0.74 },
      { freq: 6940, q: 44, gain: 0.48 },
      { freq: 9600, q: 34, gain: 0.28 },
    ],
    thumpFreq: 86,
    thumpGain: 1.28,
    crackFreq: 3150,
    crackGain: 0.78,
    gritGain: 0.18,
    bodyWeight: 1.42,
    ringPartials: [
      { freq: 1140, gain: 0.072, decaySec: 0.19, type: 'sine' },
      { freq: 2635, gain: 0.056, decaySec: 0.15, type: 'sine' },
      { freq: 4412, gain: 0.038, decaySec: 0.11, type: 'sine' },
    ],
  },
  clockwork: {
    tray: [
      { freq: 1280, q: 30, gain: 0.94 },
      { freq: 2420, q: 36, gain: 0.84 },
      { freq: 4180, q: 40, gain: 0.66 },
      { freq: 6320, q: 34, gain: 0.42 },
      { freq: 8800, q: 26, gain: 0.24 },
    ],
    die: [
      { freq: 1860, q: 44, gain: 1.04 },
      { freq: 3340, q: 52, gain: 0.92 },
      { freq: 5480, q: 54, gain: 0.72 },
      { freq: 7920, q: 42, gain: 0.46 },
      { freq: 10400, q: 32, gain: 0.26 },
    ],
    thumpFreq: 104,
    thumpGain: 0.96,
    crackFreq: 3650,
    crackGain: 0.72,
    gritGain: 0.14,
    bodyWeight: 1.18,
    signature: 'clockwork',
    ringPartials: [
      { freq: 1480, gain: 0.062, decaySec: 0.14, type: 'sine' },
      { freq: 3120, gain: 0.044, decaySec: 0.11, type: 'sine' },
      { freq: 5640, gain: 0.026, decaySec: 0.08, type: 'triangle' },
    ],
  },
  arcane: {
    tray: [
      { freq: 940, q: 24, gain: 0.9 },
      { freq: 1890, q: 32, gain: 0.84 },
      { freq: 3420, q: 38, gain: 0.66 },
      { freq: 5680, q: 34, gain: 0.44 },
      { freq: 8400, q: 26, gain: 0.26 },
    ],
    die: [
      { freq: 1420, q: 36, gain: 1.0 },
      { freq: 2780, q: 44, gain: 0.92 },
      { freq: 4860, q: 48, gain: 0.74 },
      { freq: 7420, q: 40, gain: 0.48 },
      { freq: 10200, q: 32, gain: 0.28 },
    ],
    thumpFreq: 88,
    thumpGain: 0.84,
    crackFreq: 3900,
    crackGain: 0.64,
    gritGain: 0.12,
    bodyWeight: 1.04,
    signature: 'arcane',
    ringPartials: [
      { freq: 587.33, gain: 0.055, decaySec: 0.28, type: 'sine' },
      { freq: 880.0, gain: 0.044, decaySec: 0.24, type: 'sine' },
      { freq: 1760.0, gain: 0.028, decaySec: 0.19, type: 'sine' },
    ],
  },
};

const SURFACE_MODELS: Record<TraySurfaceId, SurfaceAcousticModel> = {
  'felt-oak': {
    floorThumpHz: 112,
    floorThumpGain: 0.92,
    floorBright: 0.72,
    floorDecaySec: 0.052,
    wallKnockHz: 560,
    wallKnockQ: 7.5,
    wallBright: 1.05,
    wallGain: 0.95,
    rollGain: 0.72,
    rollBright: 0.76,
    irDuration: 0.19,
    irDecay: 24.0,
    irBrightness: 3400,
    irWetBase: 0.34,
    irEarlySpread: 1.0,
  },
  hardwood: {
    floorThumpHz: 158,
    floorThumpGain: 1.02,
    floorBright: 1.18,
    floorDecaySec: 0.044,
    wallKnockHz: 710,
    wallKnockQ: 9.0,
    wallBright: 1.24,
    wallGain: 1.05,
    rollGain: 1.15,
    rollBright: 1.22,
    irDuration: 0.24,
    irDecay: 19.0,
    irBrightness: 5200,
    irWetBase: 0.42,
    irEarlySpread: 1.12,
  },
  'stone-slab': {
    floorThumpHz: 94,
    floorThumpGain: 1.18,
    floorBright: 1.26,
    floorDecaySec: 0.038,
    wallKnockHz: 840,
    wallKnockQ: 10.5,
    wallBright: 1.32,
    wallGain: 1.12,
    rollGain: 1.08,
    rollBright: 1.34,
    irDuration: 0.44,
    irDecay: 10.5,
    irBrightness: 4600,
    irWetBase: 0.56,
    irEarlySpread: 1.45,
  },
  'leather-cup': {
    floorThumpHz: 88,
    floorThumpGain: 0.84,
    floorBright: 0.46,
    floorDecaySec: 0.064,
    wallKnockHz: 340,
    wallKnockQ: 4.5,
    wallBright: 0.62,
    wallGain: 0.76,
    rollGain: 0.52,
    rollBright: 0.54,
    irDuration: 0.14,
    irDecay: 32.0,
    irBrightness: 2200,
    irWetBase: 0.24,
    irEarlySpread: 0.85,
  },
  'steel-anvil': {
    floorThumpHz: 144,
    floorThumpGain: 1.12,
    floorBright: 1.42,
    floorDecaySec: 0.04,
    wallKnockHz: 1180,
    wallKnockQ: 22.0,
    wallBright: 1.45,
    wallGain: 1.15,
    rollGain: 1.06,
    rollBright: 1.45,
    irDuration: 0.28,
    irDecay: 16.0,
    irBrightness: 7200,
    irWetBase: 0.44,
    irEarlySpread: 1.18,
    metallicTable: true,
  },
  'arcane-altar': {
    floorThumpHz: 78,
    floorThumpGain: 1.14,
    floorBright: 1.12,
    floorDecaySec: 0.068,
    wallKnockHz: 680,
    wallKnockQ: 14.0,
    wallBright: 1.2,
    wallGain: 1.04,
    rollGain: 0.88,
    rollBright: 1.14,
    irDuration: 0.68,
    irDecay: 6.4,
    irBrightness: 5600,
    irWetBase: 0.64,
    irEarlySpread: 1.85,
  },
};

export interface DiceCollisionOptions {
  soundClass: DieSoundClass;
  impactSpeed: number;
  kind: DiceCollisionKind;
  dieType?: DieType;
  interiorMode?: Exclude<InteriorCoreId, 'auto'>;
  viscosity?: number;
  panX?: number;
  levelScale?: number;
}

class DiceSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private wetSend: GainNode | null = null;
  private wetFilter: BiquadFilterNode | null = null;
  private convolver: ConvolverNode | null = null;
  private noiseCache: AudioBuffer | null = null;
  private impulseCache: AudioBuffer | null = null;

  private enabled = true;
  private surface: TraySurfaceId = 'felt-oak';
  private critTheme: CritSfxThemeId = 'heroic';
  private masterVolume = 0.95;
  private reverbMix = 0.55;
  private rollChatter = 0.85;

  // Per-event-kind rate limits so simultaneous floor/wall/die-to-die hits stay distinct and punchy
  private lastEventMs: Record<DiceCollisionKind, number> = {
    floor: 0,
    wall: 0,
    'die-to-die': 0,
    'roll-tick': 0,
    settle: 0,
    pickup: 0,
  };

  setEnabled(value: boolean) {
    this.enabled = value;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setSurface(surface: TraySurfaceId) {
    if (this.surface === surface) return;
    this.surface = surface;
    this.rebuildSurfaceIr();
  }

  getSurface(): TraySurfaceId {
    return this.surface;
  }

  setCritTheme(theme: CritSfxThemeId) {
    this.critTheme = theme;
  }

  getCritTheme(): CritSfxThemeId {
    return this.critTheme;
  }

  setMasterVolume(vol: number) {
    this.masterVolume = Math.max(0, Math.min(1.5, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.015);
    }
  }

  getMasterVolume(): number {
    return this.masterVolume;
  }

  setReverbMix(mix: number) {
    this.reverbMix = Math.max(0, Math.min(1, mix));
    this.syncWetLevel();
  }

  getReverbMix(): number {
    return this.reverbMix;
  }

  setRollChatter(amount: number) {
    this.rollChatter = Math.max(0, Math.min(1, amount));
  }

  getRollChatter(): number {
    return this.rollChatter;
  }

  private syncWetLevel() {
    if (!this.wetSend || !this.ctx) return;
    const surf = SURFACE_MODELS[this.surface];
    const targetWet = surf.irWetBase * (0.25 + this.reverbMix * 1.45);
    this.wetSend.gain.setTargetAtTime(targetWet, this.ctx.currentTime, 0.02);
  }

  private createSoftClipCurve(): Float32Array<ArrayBuffer> {
    const samples = 1024;
    const curve = new Float32Array(new ArrayBuffer(samples * 4));
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / (samples - 1) - 1;
      curve[i] = Math.tanh(x * 1.45) / Math.tanh(1.45);
    }
    return curve;
  }

  private buildSurfaceIrBuffer(ctx: AudioContext, surf: SurfaceAcousticModel): AudioBuffer {
    const irLen = Math.max(256, Math.floor(ctx.sampleRate * surf.irDuration));
    const irBuf = ctx.createBuffer(2, irLen, ctx.sampleRate);
    const earlyTaps = [0.0048, 0.0092, 0.0145, 0.022, 0.032, 0.047, 0.068];
    for (let chIdx = 0; chIdx < 2; chIdx++) {
      const ch = irBuf.getChannelData(chIdx);
      let lpState = 0;
      const lpAlpha = Math.min(0.95, surf.irBrightness / 9000);
      for (let i = 0; i < irLen; i++) {
        const tSec = i / ctx.sampleRate;
        const decay = Math.exp(-tSec * surf.irDecay);
        const raw = (Math.random() * 2 - 1) * decay * 0.24;
        lpState = lpState + (raw - lpState) * lpAlpha;
        ch[i] = lpState;
      }
      earlyTaps.forEach((tapSec, k) => {
        const offset = Math.floor((tapSec * surf.irEarlySpread + (chIdx === 1 ? 0.0016 : 0)) * ctx.sampleRate);
        if (offset < irLen) {
          ch[offset] += (k % 2 === 0 ? 1 : -1) * (0.52 / (1 + k * 0.48));
        }
      });
    }
    return irBuf;
  }

  private rebuildSurfaceIr() {
    if (!this.ctx || !this.convolver || !this.wetFilter) return;
    const surf = SURFACE_MODELS[this.surface];
    this.convolver.buffer = this.buildSurfaceIrBuffer(this.ctx, surf);
    this.wetFilter.frequency.setTargetAtTime(surf.irBrightness, this.ctx.currentTime, 0.02);
    this.syncWetLevel();
  }

  private ensureContext(): { ctx: AudioContext; dry: AudioNode; wet: AudioNode } | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      const ctx = new AudioCtor();
      this.ctx = ctx;

      const saturator = ctx.createWaveShaper();
      saturator.curve = this.createSoftClipCurve();
      saturator.oversample = '2x';

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -11;
      comp.knee.value = 14;
      comp.ratio.value = 3.2;
      comp.attack.value = 0.0018;
      comp.release.value = 0.085;

      const bodyShelf = ctx.createBiquadFilter();
      bodyShelf.type = 'lowshelf';
      bodyShelf.frequency.value = 165;
      bodyShelf.gain.value = 2.4;

      const airShelf = ctx.createBiquadFilter();
      airShelf.type = 'highshelf';
      airShelf.frequency.value = 7200;
      airShelf.gain.value = -1.4;

      const master = ctx.createGain();
      master.gain.value = this.masterVolume;
      this.masterGain = master;

      master.connect(bodyShelf);
      bodyShelf.connect(airShelf);
      airShelf.connect(saturator);
      saturator.connect(comp);
      comp.connect(ctx.destination);

      const dryBus = ctx.createGain();
      dryBus.gain.value = 0.9;
      dryBus.connect(master);
      this.dryBus = dryBus;

      const surf = SURFACE_MODELS[this.surface];
      const convolver = ctx.createConvolver();
      convolver.buffer = this.buildSurfaceIrBuffer(ctx, surf);
      this.convolver = convolver;

      const wetFilter = ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.value = surf.irBrightness;
      this.wetFilter = wetFilter;

      const wetSend = ctx.createGain();
      wetSend.gain.value = surf.irWetBase * (0.25 + this.reverbMix * 1.45);
      wetSend.connect(convolver);
      convolver.connect(wetFilter);
      wetFilter.connect(master);
      this.wetSend = wetSend;

      // Pre-bake 0.7s broadband pink-tilted noise buffer for brushes, grit, whooshes & liquid
      const nLen = Math.floor(ctx.sampleRate * 0.7);
      const nBuf = ctx.createBuffer(1, nLen, ctx.sampleRate);
      const nCh = nBuf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < nLen; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.92 * b0 + w * 0.08;
        b1 = 0.74 * b1 + w * 0.26;
        b2 = 0.45 * b2 + w * 0.55;
        nCh[i] = w * 0.48 + b2 * 0.28 + b1 * 0.16 + b0 * 0.08;
      }
      this.noiseCache = nBuf;

      // Pre-bake ultra-crisp 12ms physical-contact impulse (fast 0.4ms rise, steep exponential decay)
      const impLen = Math.floor(ctx.sampleRate * 0.012);
      const impBuf = ctx.createBuffer(1, impLen, ctx.sampleRate);
      const impCh = impBuf.getChannelData(0);
      for (let i = 0; i < impLen; i++) {
        const u = i / impLen;
        const env = Math.sin(Math.min(1, u * 22) * Math.PI * 0.5) * Math.exp(-u * 7.2);
        impCh[i] = (Math.random() * 2 - 1) * env;
      }
      this.impulseCache = impBuf;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return {
      ctx: this.ctx,
      dry: this.dryBus ?? this.ctx.destination,
      wet: this.wetSend ?? this.ctx.destination,
    };
  }

  private createPannedVoice(
    ctx: AudioContext,
    dry: AudioNode,
    wet: AudioNode,
    panX: number,
    wetScale = 1.0,
  ): GainNode {
    const voice = ctx.createGain();
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.88, Math.min(0.88, panX));
      voice.connect(panner);
      panner.connect(dry);
      if (wetScale === 1.0) {
        panner.connect(wet);
      } else {
        const wg = ctx.createGain();
        wg.gain.value = wetScale;
        panner.connect(wg);
        wg.connect(wet);
      }
    } else {
      voice.connect(dry);
      voice.connect(wet);
    }
    return voice;
  }

  /**
   * Throw-style-aware foley:
   *  - tray-toss: cupped-hand rattle + palm release sweep
   *  - tower-drop: wooden dice-tower internal baffle cascade!
   *  - power-spin: crisp whip/spin release + high-energy clack burst
   *  - gentle: intimate low-velocity soft palm release
   */
  playThrowRattle(
    diceCount: number,
    soundClass: DieSoundClass,
    interiorMode?: Exclude<InteriorCoreId, 'auto'>,
    viscosity = 0.4,
    throwStyle: ThrowStyleId = 'tray-toss',
    dieType: DieType = 'd20',
  ) {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, dry, wet } = audio;
    const t0 = ctx.currentTime;

    // 1. Aerodynamic / hand / leather-cup release sweep tailored by throwStyle
    if (this.noiseCache) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseCache;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const g = ctx.createGain();

      if (throwStyle === 'power-spin') {
        bp.frequency.setValueAtTime(520, t0);
        bp.frequency.exponentialRampToValueAtTime(2800, t0 + 0.095);
        bp.Q.value = 2.2;
        g.gain.setValueAtTime(0.0005, t0);
        g.gain.linearRampToValueAtTime(0.11, t0 + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.13);
        src.start(t0, Math.random() * 0.3, 0.14);
      } else if (throwStyle === 'tower-drop') {
        // Hollow wooden chute breath
        bp.frequency.setValueAtTime(360, t0);
        bp.frequency.exponentialRampToValueAtTime(760, t0 + 0.14);
        bp.Q.value = 1.9;
        g.gain.setValueAtTime(0.0005, t0);
        g.gain.linearRampToValueAtTime(0.075, t0 + 0.035);
        g.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.17);
        src.start(t0, Math.random() * 0.3, 0.18);
      } else if (throwStyle === 'gentle') {
        bp.frequency.setValueAtTime(480, t0);
        bp.frequency.exponentialRampToValueAtTime(920, t0 + 0.07);
        bp.Q.value = 1.1;
        g.gain.setValueAtTime(0.0005, t0);
        g.gain.linearRampToValueAtTime(0.04, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.085);
        src.start(t0, Math.random() * 0.3, 0.095);
      } else {
        // Leather cup / cupped hand shake-and-release whoosh
        bp.frequency.setValueAtTime(540, t0);
        bp.frequency.exponentialRampToValueAtTime(1620, t0 + 0.085);
        bp.Q.value = 1.5;
        g.gain.setValueAtTime(0.0005, t0);
        g.gain.linearRampToValueAtTime(0.082, t0 + 0.024);
        g.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.11);
        src.start(t0, Math.random() * 0.3, 0.12);
      }

      src.connect(bp);
      bp.connect(g);
      g.connect(dry);
      g.connect(wet);
    }

    // 2. Style-specific multi-die shake / baffle cascade clacks
    if (throwStyle === 'tower-drop') {
      // 3 distinct wooden dice-tower baffle knocks descending in pitch & stereo!
      const baffles = Math.min(7, Math.max(3, diceCount + 2));
      let cursor = 0.012;
      for (let i = 0; i < baffles; i++) {
        const pan = (i % 2 === 0 ? -0.32 : 0.32) + (Math.random() - 0.5) * 0.14;
        const spd = 4.2 + Math.random() * 3.2;
        this.triggerCollisionAt(ctx, dry, wet, t0 + cursor, {
          soundClass,
          impactSpeed: spd,
          kind: i % 3 === 1 ? 'die-to-die' : 'wall',
          dieType,
          interiorMode,
          viscosity,
          panX: pan,
          levelScale: 0.44 + (i / baffles) * 0.32,
        });
        cursor += 0.032 + Math.random() * 0.022;
      }
    } else {
      const clacks =
        throwStyle === 'gentle'
          ? Math.min(3, Math.max(1, diceCount))
          : Math.min(7, Math.max(3, diceCount + 2));
      let cursor = 0.006;
      for (let i = 0; i < clacks; i++) {
        const pan = (Math.random() - 0.5) * 0.55;
        const speedBase = throwStyle === 'power-spin' ? 5.2 : throwStyle === 'gentle' ? 2.1 : 3.4;
        const speed = speedBase + Math.random() * 3.0 + (i === clacks - 1 ? 1.8 : 0);
        this.triggerCollisionAt(ctx, dry, wet, t0 + cursor, {
          soundClass,
          impactSpeed: speed,
          kind: 'die-to-die',
          dieType,
          interiorMode,
          viscosity,
          panX: pan,
          levelScale: (throwStyle === 'gentle' ? 0.32 : 0.46) + (i / clacks) * 0.28,
        });
        cursor += (throwStyle === 'power-spin' ? 0.014 : 0.021) + Math.random() * 0.019;
      }
    }

    // 3. Interior signature on throw launch
    this.triggerInteriorSignature(ctx, dry, wet, t0 + 0.024, interiorMode, 0.22, viscosity, 0);
  }

  /**
   * Primary physics-driven collision API supporting Floor, Wall/Rim, Die-to-Die,
   * Roll-Tick facet chatter, Settle click, and Pickup foley.
   */
  playCollision(opts: DiceCollisionOptions) {
    const nowMs = performance.now();
    const minIntervalMs =
      opts.kind === 'roll-tick'
        ? 26
        : opts.kind === 'die-to-die'
          ? 12
          : opts.kind === 'settle'
            ? 32
            : 14;
    if (nowMs - this.lastEventMs[opts.kind] < minIntervalMs) return;

    const minSpeed =
      opts.kind === 'roll-tick' || opts.kind === 'settle' || opts.kind === 'pickup' ? 0.15 : 0.65;
    if (opts.impactSpeed < minSpeed) return;

    this.lastEventMs[opts.kind] = nowMs;
    const audio = this.ensureContext();
    if (!audio) return;

    this.triggerCollisionAt(audio.ctx, audio.dry, audio.wet, audio.ctx.currentTime, opts);
  }

  /**
   * Backwards-compatible wrapper for legacy callers.
   */
  playImpact(
    soundClass: DieSoundClass,
    impactSpeed: number,
    isDieToDie = false,
    interiorMode?: Exclude<InteriorCoreId, 'auto'>,
    viscosity = 0.4,
    panX = 0,
    dieType: DieType = 'd20',
  ) {
    this.playCollision({
      soundClass,
      impactSpeed,
      kind: isDieToDie ? 'die-to-die' : 'floor',
      dieType,
      interiorMode,
      viscosity,
      panX,
    });
  }

  private triggerCollisionAt(
    ctx: AudioContext,
    dry: AudioNode,
    wet: AudioNode,
    t0: number,
    opts: DiceCollisionOptions,
  ) {
    const {
      soundClass,
      impactSpeed,
      kind,
      dieType = 'd20',
      interiorMode,
      viscosity = 0.4,
      panX = 0,
      levelScale = 1.0,
    } = opts;

    const mat = MATERIAL_MODELS[soundClass] ?? MATERIAL_MODELS.resin;
    const surf = SURFACE_MODELS[this.surface];
    const dieScale = getDieAcousticScale(dieType);

    const velNorm = Math.min(1.0, Math.max(0.06, (impactSpeed - 0.45) / 13.5));
    const velCurve = Math.pow(velNorm, 1.18);

    const kindLevel =
      kind === 'roll-tick'
        ? 0.24 * this.rollChatter
        : kind === 'settle'
          ? 0.26
          : kind === 'pickup'
            ? 0.42
            : kind === 'wall'
              ? 0.92 * surf.wallGain
              : kind === 'die-to-die'
                ? 1.02
                : 1.0;

    if (kindLevel <= 0.005) return;

    const gainPeak = (0.055 + velCurve * 0.48) * levelScale * kindLevel;
    const jitter = (0.91 + Math.random() * 0.18) * dieScale.pitch;
    const voice = this.createPannedVoice(ctx, dry, wet, panX, kind === 'roll-tick' ? 0.55 : 1.0);

    // A. FLOOR / WALL / PICKUP SURFACE BODY COUPLING
    if (kind === 'floor' && this.noiseCache) {
      const thumpAmp = gainPeak * mat.thumpGain * surf.floorThumpGain * dieScale.mass * (0.65 + 0.55 * velNorm);
      const thumpFreq = ((mat.thumpFreq * 0.55 + surf.floorThumpHz * 0.45) / Math.sqrt(dieScale.mass)) * (0.92 + Math.random() * 0.16);

      // Filtered noise membrane knock
      const thumpSrc = ctx.createBufferSource();
      thumpSrc.buffer = this.noiseCache;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(thumpFreq * 1.15, t0);
      bp.Q.value = 2.4;
      const tg = ctx.createGain();
      tg.gain.setValueAtTime(0.001, t0);
      tg.gain.linearRampToValueAtTime(thumpAmp * 0.9, t0 + 0.0025);
      tg.gain.exponentialRampToValueAtTime(0.0005, t0 + surf.floorDecaySec * 1.25);
      thumpSrc.connect(bp);
      bp.connect(tg);
      tg.connect(voice);
      thumpSrc.start(t0, Math.random() * 0.35, surf.floorDecaySec * 1.5);

      // Sub-chest physical weight punch (fast pitch-drop sine membrane — adds real AAA heaviness!)
      const subOsc = ctx.createOscillator();
      const subG = ctx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(thumpFreq * 1.25, t0);
      subOsc.frequency.exponentialRampToValueAtTime(Math.max(38, thumpFreq * 0.48), t0 + surf.floorDecaySec);
      subG.gain.setValueAtTime(thumpAmp * 0.52 * mat.bodyWeight, t0);
      subG.gain.exponentialRampToValueAtTime(0.0005, t0 + surf.floorDecaySec * 1.1);
      subOsc.connect(subG);
      subG.connect(voice);
      subOsc.start(t0);
      subOsc.stop(t0 + surf.floorDecaySec * 1.2);
    } else if (kind === 'wall' && this.noiseCache) {
      // Hollow tray rim / wooden wall knock (distinct woody/stone/steel resonance!)
      const rimAmp = gainPeak * surf.wallGain * (0.75 + 0.4 * velNorm);
      const rimSrc = ctx.createBufferSource();
      rimSrc.buffer = this.noiseCache;
      const rimBp = ctx.createBiquadFilter();
      rimBp.type = 'bandpass';
      rimBp.frequency.setValueAtTime(surf.wallKnockHz * (0.92 + Math.random() * 0.16), t0);
      rimBp.Q.value = surf.wallKnockQ;
      const rimG = ctx.createGain();
      rimG.gain.setValueAtTime(0.001, t0);
      rimG.gain.linearRampToValueAtTime(rimAmp * 0.85, t0 + 0.002);
      rimG.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.068);
      rimSrc.connect(rimBp);
      rimBp.connect(rimG);
      rimG.connect(voice);
      rimSrc.start(t0, Math.random() * 0.35, 0.075);

      // Hollow rim fundamental
      const rimOsc = ctx.createOscillator();
      const rimOscG = ctx.createGain();
      rimOsc.type = surf.metallicTable ? 'triangle' : 'sine';
      rimOsc.frequency.setValueAtTime(surf.wallKnockHz * 0.54 * (0.95 + Math.random() * 0.1), t0);
      rimOsc.frequency.exponentialRampToValueAtTime(surf.wallKnockHz * 0.32, t0 + 0.048);
      rimOscG.gain.setValueAtTime(rimAmp * 0.34, t0);
      rimOscG.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.055);
      rimOsc.connect(rimOscG);
      rimOscG.connect(voice);
      rimOsc.start(t0);
      rimOsc.stop(t0 + 0.06);
    }

    // B. MULTI-MODE INHARMONIC PHYSICAL RESONATOR BANK (EXCITED BY SHAPED MICRO-IMPULSE)
    if (this.impulseCache) {
      const useDieModes = kind === 'die-to-die' || kind === 'pickup';
      const modes = useDieModes ? mat.die : mat.tray;
      const surfaceBright =
        kind === 'die-to-die'
          ? 1.25
          : kind === 'wall'
            ? surf.wallBright
            : kind === 'roll-tick'
              ? surf.rollBright
              : surf.floorBright;

      const exciter = ctx.createBufferSource();
      exciter.buffer = this.impulseCache;
      exciter.playbackRate.value = (0.86 + Math.random() * 0.28) * Math.sqrt(dieScale.pitch);

      const velDamp = ctx.createBiquadFilter();
      velDamp.type = 'lowpass';
      const cutoff = Math.min(13500, (1450 + velNorm * 8200) * surfaceBright);
      velDamp.frequency.setValueAtTime(cutoff, t0);
      exciter.connect(velDamp);

      // Direct physical contact crack / snap transient
      const crackBp = ctx.createBiquadFilter();
      crackBp.type = 'bandpass';
      crackBp.frequency.setValueAtTime(Math.min(11500, mat.crackFreq * jitter * (useDieModes ? 1.18 : 1.0)), t0);
      crackBp.Q.value = useDieModes ? 2.2 : 1.7;
      const crackG = ctx.createGain();
      crackG.gain.setValueAtTime(gainPeak * mat.crackGain * (useDieModes ? 0.92 : 0.62), t0);
      velDamp.connect(crackBp);
      crackBp.connect(crackG);
      crackG.connect(voice);

      // Parallel modal resonators (5 bands for realistic 3D polyhedral body modes)
      const bandCount = kind === 'roll-tick' || kind === 'settle' ? 3 : modes.length;
      for (let i = 0; i < bandCount; i++) {
        const m = modes[i];
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        const fJitter = jitter * (0.96 + Math.random() * 0.08);
        bp.frequency.setValueAtTime(Math.min(12800, m.freq * fJitter), t0);
        bp.Q.setValueAtTime(m.q * (0.84 + velNorm * 0.28) * (kind === 'roll-tick' ? 0.72 : 1.0), t0);

        const mGain = ctx.createGain();
        const qComp = Math.sqrt(m.q) * 0.64;
        mGain.gain.setValueAtTime(gainPeak * m.gain * qComp * (useDieModes ? 1.04 : 0.82), t0);
        velDamp.connect(bp);
        bp.connect(mGain);
        mGain.connect(voice);
      }

      exciter.start(t0);

      // C. STONE / OBSIDIAN / BONE MICRO-GRIT SCRAPE BURST
      if (mat.gritGain > 0.12 && this.noiseCache && (kind === 'floor' || kind === 'wall' || kind === 'die-to-die') && velNorm > 0.2) {
        const gritSrc = ctx.createBufferSource();
        gritSrc.buffer = this.noiseCache;
        const gritHp = ctx.createBiquadFilter();
        gritHp.type = 'highpass';
        gritHp.frequency.setValueAtTime(3400, t0);
        const gritG = ctx.createGain();
        gritG.gain.setValueAtTime(gainPeak * mat.gritGain * 0.34, t0);
        gritG.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.022);
        gritSrc.connect(gritHp);
        gritHp.connect(gritG);
        gritG.connect(voice);
        gritSrc.start(t0, Math.random() * 0.35, 0.028);
      }

      // D. FACETED CORNER MICRO-DOUBLE-TAP (makes polyhedral bounces unmistakably real!)
      if (
        (kind === 'floor' || kind === 'die-to-die') &&
        velNorm > 0.18 &&
        velNorm < 0.84 &&
        Math.random() < 0.56
      ) {
        const subDelay = 0.009 + Math.random() * 0.014;
        const subSrc = ctx.createBufferSource();
        subSrc.buffer = this.impulseCache;
        subSrc.playbackRate.value = (1.02 + Math.random() * 0.25) * dieScale.pitch;
        const subBp = ctx.createBiquadFilter();
        subBp.type = 'bandpass';
        subBp.frequency.setValueAtTime(Math.min(11500, modes[1].freq * jitter), t0 + subDelay);
        subBp.Q.value = modes[1].q * 0.78;
        const subG = ctx.createGain();
        subG.gain.setValueAtTime(gainPeak * 0.48, t0 + subDelay);
        subSrc.connect(subBp);
        subBp.connect(subG);
        subG.connect(voice);
        subSrc.start(t0 + subDelay);
      }
    }

    // E. DAMPED MATERIAL MODAL RING PARTIALS (Metal, Crystal, Obsidian, Wood, Clockwork, Arcane)
    if (mat.ringPartials && kind !== 'roll-tick' && (velNorm > 0.16 || kind === 'settle')) {
      const ringScale =
        kind === 'die-to-die' ? 1.28 : kind === 'settle' ? 0.38 : kind === 'wall' ? 0.92 : 0.86;
      for (const p of mat.ringPartials) {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = p.type ?? 'sine';
        const f = Math.min(11000, p.freq * jitter * (0.985 + Math.random() * 0.03));
        osc.frequency.setValueAtTime(f, t0);
        const amp = Math.min(0.18, gainPeak * p.gain * ringScale * (0.55 + velNorm * 0.85));
        const dur = p.decaySec * (0.72 + velNorm * 0.45);
        og.gain.setValueAtTime(0.0005, t0);
        og.gain.linearRampToValueAtTime(amp, t0 + 0.0025);
        og.gain.exponentialRampToValueAtTime(0.0004, t0 + dur);
        osc.connect(og);
        og.connect(voice);
        osc.start(t0);
        osc.stop(t0 + dur + 0.01);
      }
    }

    // Steel anvil metallic table sympathetic ring on floor hits
    if (surf.metallicTable && kind === 'floor' && velNorm > 0.25) {
      const anvilFreqs = [880, 1465, 2510];
      anvilFreqs.forEach((af, i) => {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(af * (0.98 + Math.random() * 0.04), t0);
        const amp = gainPeak * (0.045 / (i + 1)) * velNorm;
        og.gain.setValueAtTime(amp, t0);
        og.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.14 / (i * 0.5 + 1));
        osc.connect(og);
        og.connect(voice);
        osc.start(t0);
        osc.stop(t0 + 0.16);
      });
    }

    // F. MATERIAL SIGNATURE ACCENTS & VOLUMETRIC INTERIOR SIGNATURES
    if (mat.signature === 'clockwork' && velNorm > 0.24 && kind !== 'roll-tick') {
      this.triggerClockworkEscapement(ctx, dry, wet, t0 + 0.01, gainPeak * 0.46, panX);
    } else if (mat.signature === 'arcane' && velNorm > 0.28 && kind !== 'roll-tick') {
      this.triggerArcaneShimmer(ctx, dry, wet, t0 + 0.012, gainPeak * 0.32, panX);
    }

    if (velNorm > 0.28 && kind !== 'roll-tick' && kind !== 'settle') {
      this.triggerInteriorSignature(ctx, dry, wet, t0 + 0.014, interiorMode, gainPeak * 0.42, viscosity, panX);
    }
  }

  private triggerInteriorSignature(
    ctx: AudioContext,
    dry: AudioNode,
    wet: AudioNode,
    t0: number,
    interiorMode: Exclude<InteriorCoreId, 'auto'> | undefined,
    level: number,
    viscosity: number,
    panX: number,
  ) {
    if (!interiorMode || interiorMode === 'solid') return;
    if (interiorMode === 'liquid') {
      this.triggerLiquidSlosh(ctx, dry, wet, t0, level, viscosity, panX);
    } else if (interiorMode === 'clockwork') {
      this.triggerClockworkEscapement(ctx, dry, wet, t0, level * 0.85, panX);
    } else if (interiorMode === 'storm-core') {
      this.triggerElectricCrackle(ctx, dry, wet, t0, level * 0.85, panX);
    } else if (interiorMode === 'dragon-heart' || interiorMode === 'molten-heart' || interiorMode === 'phoenix-plume') {
      this.triggerEmberCrackle(ctx, dry, wet, t0, level * 0.75, panX);
    } else if (
      interiorMode === 'nebula-gas' ||
      interiorMode === 'deep-space' ||
      interiorMode === 'black-hole' ||
      interiorMode === 'constellation' ||
      interiorMode === 'aurora' ||
      interiorMode === 'arcane-core'
    ) {
      this.triggerArcaneShimmer(ctx, dry, wet, t0, level * 0.65, panX);
    }
  }

  private triggerLiquidSlosh(
    ctx: AudioContext,
    dry: AudioNode,
    wet: AudioNode,
    t0: number,
    level: number,
    viscosity: number,
    panX: number,
  ) {
    if (!this.noiseCache) return;
    const voice = this.createPannedVoice(ctx, dry, wet, panX);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseCache;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    const startF = 290 + (1 - viscosity) * 460;
    const endF = 740 + (1 - viscosity) * 1050;
    const dur = 0.08 + viscosity * 0.095;
    filt.frequency.setValueAtTime(startF, t0);
    filt.frequency.exponentialRampToValueAtTime(endF, t0 + dur * 0.68);
    filt.Q.setValueAtTime(4.2, t0);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0006, t0);
    g.gain.linearRampToValueAtTime(Math.min(0.14, level), t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0005, t0 + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(voice);
    src.start(t0, Math.random() * 0.25, dur + 0.02);

    // Subtle rising bubble glug inside the vial
    const bub = ctx.createOscillator();
    const bg = ctx.createGain();
    bub.type = 'sine';
    const bf = 420 + Math.random() * 280;
    bub.frequency.setValueAtTime(bf, t0 + 0.015);
    bub.frequency.exponentialRampToValueAtTime(bf * 1.95, t0 + 0.055);
    bg.gain.setValueAtTime(0.0005, t0 + 0.015);
    bg.gain.linearRampToValueAtTime(Math.min(0.035, level * 0.28), t0 + 0.028);
    bg.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.06);
    bub.connect(bg);
    bg.connect(voice);
    bub.start(t0 + 0.015);
    bub.stop(t0 + 0.065);
  }

  private triggerClockworkEscapement(
    ctx: AudioContext,
    dry: AudioNode,
    wet: AudioNode,
    t0: number,
    level: number,
    panX: number,
  ) {
    if (!this.impulseCache) return;
    const voice = this.createPannedVoice(ctx, dry, wet, panX);
    const ticks = [
      { dt: 0, freq: 4480 },
      { dt: 0.024, freq: 5760 },
      { dt: 0.052, freq: 4920 },
    ];
    for (const tk of ticks) {
      const st = t0 + tk.dt;
      const src = ctx.createBufferSource();
      src.buffer = this.impulseCache;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(tk.freq, st);
      bp.Q.value = 30;
      const g = ctx.createGain();
      g.gain.setValueAtTime(Math.min(0.24, level * 1.15), st);
      src.connect(bp);
      bp.connect(g);
      g.connect(voice);
      src.start(st);
    }
  }

  private triggerElectricCrackle(
    ctx: AudioContext,
    dry: AudioNode,
    wet: AudioNode,
    t0: number,
    level: number,
    panX: number,
  ) {
    if (!this.noiseCache) return;
    const voice = this.createPannedVoice(ctx, dry, wet, panX);
    for (let i = 0; i < 2; i++) {
      const st = t0 + i * 0.018;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseCache;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(4800 + i * 2100, st);
      bp.Q.value = 3.8;
      const g = ctx.createGain();
      g.gain.setValueAtTime(Math.min(0.11, level * 0.52), st);
      g.gain.exponentialRampToValueAtTime(0.0005, st + 0.036);
      src.connect(bp);
      bp.connect(g);
      g.connect(voice);
      src.start(st, Math.random() * 0.25, 0.042);
    }
  }

  private triggerEmberCrackle(
    ctx: AudioContext,
    dry: AudioNode,
    wet: AudioNode,
    t0: number,
    level: number,
    panX: number,
  ) {
    if (!this.noiseCache) return;
    const voice = this.createPannedVoice(ctx, dry, wet, panX);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseCache;
    const lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(1450, t0);
    lp.frequency.exponentialRampToValueAtTime(620, t0 + 0.07);
    lp.Q.value = 2.0;
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.min(0.095, level * 0.45), t0);
    g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.075);
    src.connect(lp);
    lp.connect(g);
    g.connect(voice);
    src.start(t0, Math.random() * 0.25, 0.085);
  }

  private triggerArcaneShimmer(
    ctx: AudioContext,
    dry: AudioNode,
    wet: AudioNode,
    t0: number,
    level: number,
    panX: number,
  ) {
    const voice = this.createPannedVoice(ctx, dry, wet, panX, 1.45);
    const freqs = [1174.66, 1760.0];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * (0.99 + Math.random() * 0.02), t0 + idx * 0.014);
      const amp = Math.min(0.045, level * (0.16 - idx * 0.04));
      g.gain.setValueAtTime(0.0004, t0 + idx * 0.014);
      g.gain.linearRampToValueAtTime(amp, t0 + idx * 0.014 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0004, t0 + idx * 0.014 + 0.26);
      osc.connect(g);
      g.connect(voice);
      osc.start(t0 + idx * 0.014);
      osc.stop(t0 + idx * 0.014 + 0.28);
    });
  }

  /**
   * AAA Cinematic Nat-20 Crit & Nat-1 Fumble Soundscapes across 5 Themes.
   */
  playCritChime(isSuccess: boolean, themeOverride?: CritSfxThemeId) {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, dry, wet } = audio;
    const t0 = ctx.currentTime;
    const activeTheme = themeOverride ?? this.critTheme;

    if (activeTheme === 'minimal') {
      this.playMinimalCrit(ctx, dry, wet, t0, isSuccess);
    } else if (activeTheme === 'arcane') {
      this.playArcaneCrit(ctx, dry, wet, t0, isSuccess);
    } else if (activeTheme === 'tavern') {
      this.playTavernCrit(ctx, dry, wet, t0, isSuccess);
    } else if (activeTheme === 'forged') {
      this.playForgedCrit(ctx, dry, wet, t0, isSuccess);
    } else {
      this.playHeroicCrit(ctx, dry, wet, t0, isSuccess);
    }
  }

  /**
   * VFX-Synchronized Critical Max / Critical Min Soundscape:
   * Layers elemental VFX foley (thunderbolt, dragonfire ignition, crystal shatter,
   * abyssal fracture, void implosion, sakura wind chimes) onto the active Crit Theme.
   */
  playCritVfxSfx(options: {
    isMax: boolean;
    vfxStyle: string;
    theme?: CritSfxThemeId;
    panX?: number;
  }) {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, dry, wet } = audio;
    const t0 = ctx.currentTime;
    const panX = Math.max(-0.85, Math.min(0.85, options.panX ?? 0));

    // Base thematic musical fanfare / fumble sting
    this.playCritChime(options.isMax, options.theme);

    // Elemental VFX foley layer synced to the visual spectacle
    const voice = this.createPannedVoice(ctx, dry, wet, panX, 1.55);
    const style = options.vfxStyle;

    if (style === 'lightning-strike') {
      // Sharp electric arc snap + rolling thunderclap
      if (this.noiseCache) {
        const snap = ctx.createBufferSource();
        snap.buffer = this.noiseCache;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(2200, t0);
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.001, t0);
        sg.gain.linearRampToValueAtTime(0.32, t0 + 0.004);
        sg.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.16);
        snap.connect(hp);
        hp.connect(sg);
        sg.connect(voice);
        snap.start(t0);
        snap.stop(t0 + 0.18);

        const thunder = ctx.createBufferSource();
        thunder.buffer = this.noiseCache;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(520, t0 + 0.03);
        lp.frequency.exponentialRampToValueAtTime(85, t0 + 0.68);
        const tg = ctx.createGain();
        tg.gain.setValueAtTime(0.001, t0 + 0.03);
        tg.gain.linearRampToValueAtTime(0.28, t0 + 0.07);
        tg.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.68);
        thunder.connect(lp);
        lp.connect(tg);
        tg.connect(voice);
        thunder.start(t0 + 0.03);
        thunder.stop(t0 + 0.7);
      }
      // High-voltage plasma crackle
      const zap = ctx.createOscillator();
      const zg = ctx.createGain();
      zap.type = 'sawtooth';
      zap.frequency.setValueAtTime(1650, t0);
      zap.frequency.exponentialRampToValueAtTime(210, t0 + 0.14);
      zg.gain.setValueAtTime(0.075, t0);
      zg.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.15);
      zap.connect(zg);
      zg.connect(voice);
      zap.start(t0);
      zap.stop(t0 + 0.16);
    } else if (style === 'solar-burst' || style === 'crimson-flare') {
      // Roaring solar/dragonfire ignition whoosh
      if (this.noiseCache) {
        const fire = ctx.createBufferSource();
        fire.buffer = this.noiseCache;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 1.6;
        bp.frequency.setValueAtTime(260, t0);
        bp.frequency.exponentialRampToValueAtTime(1450, t0 + 0.18);
        bp.frequency.exponentialRampToValueAtTime(320, t0 + 0.65);
        const fg = ctx.createGain();
        fg.gain.setValueAtTime(0.001, t0);
        fg.gain.linearRampToValueAtTime(0.26, t0 + 0.08);
        fg.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.66);
        fire.connect(bp);
        bp.connect(fg);
        fg.connect(voice);
        fire.start(t0);
        fire.stop(t0 + 0.68);
      }
    } else if (style === 'frost-nova' || style === 'frost-fracture') {
      // Glittering crystalline ice chime burst / shatter splinters
      const freqs = options.isMax
        ? [1760, 2349.32, 3135.96, 4186.01, 5274.04]
        : [1480, 1396.9, 1108.7, 932.3, 622.25];
      freqs.forEach((f, idx) => {
        const st = t0 + idx * (options.isMax ? 0.032 : 0.025);
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, st);
        if (!options.isMax) {
          osc.frequency.exponentialRampToValueAtTime(f * 0.92, st + 0.22);
        }
        g.gain.setValueAtTime(0.0006, st);
        g.gain.linearRampToValueAtTime(0.055, st + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0003, st + (options.isMax ? 0.62 : 0.26));
        osc.connect(g);
        g.connect(voice);
        osc.start(st);
        osc.stop(st + 0.65);
      });
    } else if (style === 'sakura-bloom' || style === 'arcane-nova' || style === 'golden-halo') {
      // Airy celestial shimmer sweep + upper wind-chime glitter
      const shimmerNotes =
        style === 'sakura-bloom'
          ? [1046.5, 1318.51, 1567.98, 2093.0, 2637.02]
          : [1174.66, 1479.98, 1760.0, 2349.32, 2959.96];
      shimmerNotes.forEach((f, idx) => {
        const st = t0 + 0.04 + idx * 0.045;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(0.0004, st);
        g.gain.linearRampToValueAtTime(0.038, st + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0003, st + 0.72);
        osc.connect(g);
        g.connect(voice);
        osc.start(st);
        osc.stop(st + 0.75);
      });
    } else if (style === 'abyssal-crack' || style === 'ember-scorch') {
      // Seismic stone-fracture impacts + crumbling grit bursts
      if (this.noiseCache) {
        for (let k = 0; k < 3; k++) {
          const st = t0 + k * 0.065;
          const crack = ctx.createBufferSource();
          crack.buffer = this.noiseCache;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(420 + k * 240, st);
          bp.Q.value = 2.4;
          const cg = ctx.createGain();
          cg.gain.setValueAtTime(0.001, st);
          cg.gain.linearRampToValueAtTime(0.24 - k * 0.05, st + 0.006);
          cg.gain.exponentialRampToValueAtTime(0.0005, st + 0.22);
          crack.connect(bp);
          bp.connect(cg);
          cg.connect(voice);
          crack.start(st);
          crack.stop(st + 0.24);
        }
      }
    } else if (style === 'void-shatter') {
      // Singularity downward warp + dissonant glass shatter
      const warp = ctx.createOscillator();
      const wg = ctx.createGain();
      warp.type = 'sine';
      warp.frequency.setValueAtTime(420, t0);
      warp.frequency.exponentialRampToValueAtTime(48, t0 + 0.45);
      wg.gain.setValueAtTime(0.001, t0);
      wg.gain.linearRampToValueAtTime(0.14, t0 + 0.04);
      wg.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.48);
      warp.connect(wg);
      wg.connect(voice);
      warp.start(t0);
      warp.stop(t0 + 0.5);
    }
  }

  private playSubBoom(ctx: AudioContext, dry: AudioNode, wet: AudioNode, t0: number, startHz: number, endHz: number, amp: number, dur: number) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, t0);
    osc.frequency.exponentialRampToValueAtTime(endHz, t0 + dur * 0.85);
    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(amp, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0004, t0 + dur);
    osc.connect(g);
    g.connect(dry);
    g.connect(wet);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  private playHeroicCrit(ctx: AudioContext, dry: AudioNode, wet: AudioNode, t0: number, isSuccess: boolean) {
    if (isSuccess) {
      // 1. Deep cinematic impact boom
      this.playSubBoom(ctx, dry, wet, t0, 118, 46, 0.22, 0.55);

      // 2. Warm heroic brass/horn power fifth swell (D4 - A4 - D5)
      const horns = [293.66, 440.0, 587.33];
      horns.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t0 + 0.02);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(420, t0 + 0.02);
        lp.frequency.exponentialRampToValueAtTime(1950, t0 + 0.24);
        lp.frequency.exponentialRampToValueAtTime(780, t0 + 1.05);
        lp.Q.value = 1.6;
        g.gain.setValueAtTime(0.0005, t0 + 0.02);
        g.gain.linearRampToValueAtTime(0.042 - idx * 0.006, t0 + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0004, t0 + 1.15);
        const voice = this.createPannedVoice(ctx, dry, wet, (idx - 1) * 0.35, 1.4);
        osc.connect(lp);
        lp.connect(g);
        g.connect(voice);
        osc.start(t0 + 0.02);
        osc.stop(t0 + 1.18);
      });

      // 3. Shimmering golden celesta & harp triumph cascade (D5 - F#5 - A5 - D6 - F#6)
      const sparkle = [587.33, 739.99, 880.0, 1174.66, 1479.98];
      sparkle.forEach((freq, idx) => {
        const st = t0 + 0.03 + idx * 0.055;
        const osc = ctx.createOscillator();
        const over = ctx.createOscillator();
        const g = ctx.createGain();
        const og = ctx.createGain();
        osc.type = 'sine';
        over.type = 'triangle';
        osc.frequency.setValueAtTime(freq, st);
        over.frequency.setValueAtTime(freq * 2.0, st);
        og.gain.value = 0.22;
        g.gain.setValueAtTime(0.0005, st);
        g.gain.linearRampToValueAtTime(0.068, st + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0004, st + 0.85);
        const voice = this.createPannedVoice(ctx, dry, wet, -0.45 + idx * 0.22, 1.6);
        osc.connect(g);
        over.connect(og);
        og.connect(g);
        g.connect(voice);
        osc.start(st);
        over.start(st);
        osc.stop(st + 0.88);
        over.stop(st + 0.88);
      });
    } else {
      // Nat 1: Ominous war-drum boom + low dark horn tritone descent (D3 -> Ab2)
      this.playSubBoom(ctx, dry, wet, t0, 96, 36, 0.28, 0.72);
      const doomNotes = [146.83, 103.83];
      doomNotes.forEach((freq, idx) => {
        const st = t0 + idx * 0.16;
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, st);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.91, st + 0.56);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(480, st);
        lp.frequency.exponentialRampToValueAtTime(140, st + 0.54);
        g.gain.setValueAtTime(0.0008, st);
        g.gain.linearRampToValueAtTime(0.085, st + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0004, st + 0.62);
        osc.connect(lp);
        lp.connect(g);
        g.connect(dry);
        g.connect(wet);
        osc.start(st);
        osc.stop(st + 0.65);
      });
    }
  }

  private playArcaneCrit(ctx: AudioContext, dry: AudioNode, wet: AudioNode, t0: number, isSuccess: boolean) {
    if (isSuccess) {
      this.playSubBoom(ctx, dry, wet, t0, 140, 58, 0.16, 0.6);
      // Ethereal Lydian shimmer arpeggio (C5 - E5 - G5 - B5 - D6 - F#6)
      const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1479.98];
      notes.forEach((freq, idx) => {
        const st = t0 + idx * 0.045;
        const osc = ctx.createOscillator();
        const detune = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        detune.type = 'sine';
        osc.frequency.setValueAtTime(freq, st);
        detune.frequency.setValueAtTime(freq * 1.004, st);
        g.gain.setValueAtTime(0.0004, st);
        g.gain.linearRampToValueAtTime(0.048, st + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0004, st + 1.05);
        const voice = this.createPannedVoice(ctx, dry, wet, -0.55 + idx * 0.22, 1.9);
        osc.connect(g);
        detune.connect(g);
        g.connect(voice);
        osc.start(st);
        detune.start(st);
        osc.stop(st + 1.1);
        detune.stop(st + 1.1);
      });
    } else {
      // Reality-tear void drop + dissonant dark crystal crack
      this.playSubBoom(ctx, dry, wet, t0, 165, 32, 0.26, 0.68);
      const dissonant = [311.13, 293.66, 207.65];
      dissonant.forEach((freq, idx) => {
        const st = t0 + idx * 0.06;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, st);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.78, st + 0.55);
        g.gain.setValueAtTime(0.052, st);
        g.gain.exponentialRampToValueAtTime(0.0004, st + 0.58);
        const voice = this.createPannedVoice(ctx, dry, wet, (idx - 1) * 0.4, 1.7);
        osc.connect(g);
        g.connect(voice);
        osc.start(st);
        osc.stop(st + 0.6);
      });
    }
  }

  private playTavernCrit(ctx: AudioContext, dry: AudioNode, wet: AudioNode, t0: number, isSuccess: boolean) {
    if (isSuccess) {
      // Plucked tavern harp/lute flourish (G4 - B4 - D5 - G5 - B5)
      const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
      notes.forEach((freq, idx) => {
        const st = t0 + idx * 0.052;
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, st);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(3400, st);
        lp.frequency.exponentialRampToValueAtTime(720, st + 0.45);
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(0.088, st + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0004, st + 0.55);
        const voice = this.createPannedVoice(ctx, dry, wet, -0.35 + idx * 0.18, 1.2);
        osc.connect(lp);
        lp.connect(g);
        g.connect(voice);
        osc.start(st);
        osc.stop(st + 0.58);
      });
    } else {
      // Heavy wooden mug slam + sour descending bass pluck
      this.playSubBoom(ctx, dry, wet, t0, 125, 55, 0.24, 0.22);
      [196.0, 185.0, 146.83].forEach((freq, idx) => {
        const st = t0 + 0.04 + idx * 0.11;
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, st);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(640, st);
        g.gain.setValueAtTime(0.085, st);
        g.gain.exponentialRampToValueAtTime(0.0004, st + 0.28);
        osc.connect(lp);
        lp.connect(g);
        g.connect(dry);
        g.connect(wet);
        osc.start(st);
        osc.stop(st + 0.3);
      });
    }
  }

  private playForgedCrit(ctx: AudioContext, dry: AudioNode, wet: AudioNode, t0: number, isSuccess: boolean) {
    if (isSuccess) {
      // Ringing blacksmith anvil strike + shimmering tempered-steel overtones
      this.playSubBoom(ctx, dry, wet, t0, 145, 52, 0.24, 0.38);
      const anvilPartials = [880, 1492, 2348, 3685, 5210];
      anvilPartials.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        const amp = 0.085 / (1 + idx * 0.55);
        const dur = 0.95 / (1 + idx * 0.35);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(amp, t0 + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0004, t0 + dur);
        const voice = this.createPannedVoice(ctx, dry, wet, (idx % 2 === 0 ? -1 : 1) * 0.22, 1.5);
        osc.connect(g);
        g.connect(voice);
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
      });
    } else {
      // Cracked dull iron clunk + downward metallic groan
      this.playSubBoom(ctx, dry, wet, t0, 110, 40, 0.26, 0.42);
      [285, 412, 624].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t0 + 0.38);
        g.gain.setValueAtTime(0.068 / (idx + 1), t0);
        g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.42);
        osc.connect(g);
        g.connect(dry);
        g.connect(wet);
        osc.start(t0);
        osc.stop(t0 + 0.45);
      });
    }
  }

  private playMinimalCrit(ctx: AudioContext, dry: AudioNode, wet: AudioNode, t0: number, isSuccess: boolean) {
    if (isSuccess) {
      [587.33, 880.0, 1174.66].forEach((freq, idx) => {
        const st = t0 + idx * 0.055;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.0005, st);
        g.gain.linearRampToValueAtTime(0.048, st + 0.009);
        g.gain.exponentialRampToValueAtTime(0.0004, st + 0.55);
        osc.connect(g);
        g.connect(dry);
        g.connect(wet);
        osc.start(st);
        osc.stop(st + 0.58);
      });
    } else {
      this.playSubBoom(ctx, dry, wet, t0, 138, 82, 0.14, 0.28);
    }
  }

  /**
   * Instant Soundboard Audition helper for the SFX Studio UI card.
   */
  playAudition(
    event: AuditionSfxKind,
    soundClass: DieSoundClass,
    throwStyle: ThrowStyleId = 'tray-toss',
    dieType: DieType = 'd20',
    interiorMode?: Exclude<InteriorCoreId, 'auto'>,
    viscosity = 0.4,
  ) {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, dry, wet } = audio;
    const t0 = ctx.currentTime;

    switch (event) {
      case 'throw':
        this.playThrowRattle(4, soundClass, interiorMode, viscosity, throwStyle, dieType);
        break;
      case 'floor':
        this.triggerCollisionAt(ctx, dry, wet, t0, {
          soundClass,
          impactSpeed: 9.8,
          kind: 'floor',
          dieType,
          interiorMode,
          viscosity,
          panX: 0,
        });
        break;
      case 'wall':
        this.triggerCollisionAt(ctx, dry, wet, t0, {
          soundClass,
          impactSpeed: 8.6,
          kind: 'wall',
          dieType,
          interiorMode,
          viscosity,
          panX: -0.45,
        });
        break;
      case 'die-to-die':
        this.triggerCollisionAt(ctx, dry, wet, t0, {
          soundClass,
          impactSpeed: 9.2,
          kind: 'die-to-die',
          dieType,
          interiorMode,
          viscosity,
          panX: 0.2,
        });
        break;
      case 'roll-sequence': {
        // Realistic decelerating roll & settle showcase sequence!
        const steps = [
          { dt: 0.0, spd: 8.8, kind: 'floor' as DiceCollisionKind, pan: -0.4 },
          { dt: 0.11, spd: 6.4, kind: 'wall' as DiceCollisionKind, pan: -0.2 },
          { dt: 0.19, spd: 5.8, kind: 'die-to-die' as DiceCollisionKind, pan: 0.05 },
          { dt: 0.27, spd: 4.1, kind: 'floor' as DiceCollisionKind, pan: 0.18 },
          { dt: 0.34, spd: 3.0, kind: 'roll-tick' as DiceCollisionKind, pan: 0.24 },
          { dt: 0.41, spd: 2.3, kind: 'roll-tick' as DiceCollisionKind, pan: 0.28 },
          { dt: 0.49, spd: 1.7, kind: 'roll-tick' as DiceCollisionKind, pan: 0.31 },
          { dt: 0.59, spd: 1.2, kind: 'settle' as DiceCollisionKind, pan: 0.32 },
        ];
        for (const s of steps) {
          this.triggerCollisionAt(ctx, dry, wet, t0 + s.dt, {
            soundClass,
            impactSpeed: s.spd,
            kind: s.kind,
            dieType,
            interiorMode,
            viscosity,
            panX: s.pan,
          });
        }
        break;
      }
      case 'settle':
        this.triggerCollisionAt(ctx, dry, wet, t0, {
          soundClass,
          impactSpeed: 1.6,
          kind: 'settle',
          dieType,
          panX: 0,
        });
        break;
      case 'pickup':
        this.triggerCollisionAt(ctx, dry, wet, t0, {
          soundClass,
          impactSpeed: 4.5,
          kind: 'pickup',
          dieType,
          panX: 0,
        });
        break;
      case 'crit-20':
        this.playCritChime(true);
        break;
      case 'crit-1':
        this.playCritChime(false);
        break;
    }
  }

  /**
   * Pre-roll velvet dice mat unfold / fold-away foley:
   * Plush suede unfurl sweep + subtle ORC constellation harmonic + crisp nickel snap-button lock clicks.
   */
  playMatUnfold(appearing: boolean) {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, dry, wet } = audio;
    const t0 = ctx.currentTime;

    // 1. Plush velvet & padded leather cloth sweep
    if (this.noiseCache) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseCache;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const g = ctx.createGain();

      if (appearing) {
        bp.frequency.setValueAtTime(240, t0);
        bp.frequency.exponentialRampToValueAtTime(1180, t0 + 0.42);
        bp.frequency.exponentialRampToValueAtTime(420, t0 + 0.72);
        bp.Q.value = 1.35;
        g.gain.setValueAtTime(0.0005, t0);
        g.gain.linearRampToValueAtTime(0.085, t0 + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.76);
        src.start(t0, Math.random() * 0.25, 0.78);
      } else {
        bp.frequency.setValueAtTime(860, t0 + 0.05);
        bp.frequency.exponentialRampToValueAtTime(210, t0 + 0.48);
        bp.Q.value = 1.4;
        g.gain.setValueAtTime(0.0005, t0 + 0.05);
        g.gain.linearRampToValueAtTime(0.068, t0 + 0.12);
        g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.50);
        src.start(t0 + 0.05, Math.random() * 0.25, 0.52);
      }

      src.connect(bp);
      bp.connect(g);
      g.connect(dry);
      g.connect(wet);
    }

    // 2. Crisp metal-on-leather corner snap clicks (6-corner hexagonal pinch snaps)
    const snapDelays = appearing ? [0.50, 0.56, 0.61, 0.66, 0.70, 0.73] : [0.015, 0.055, 0.095];
    snapDelays.forEach((delay, idx) => {
      const st = t0 + delay;
      const pan = ((idx % 2 === 0 ? -1 : 1) * (0.28 + (idx % 3) * 0.14));
      const voice = this.createPannedVoice(ctx, dry, wet, pan, 0.8);

      // Sharp metallic click transient
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const baseHz = appearing ? 2150 + idx * 115 : 1680 - idx * 140;
      osc.frequency.setValueAtTime(baseHz, st);
      osc.frequency.exponentialRampToValueAtTime(baseHz * 0.42, st + 0.022);
      g.gain.setValueAtTime(0.0006, st);
      g.gain.linearRampToValueAtTime(appearing ? 0.052 : 0.036, st + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0004, st + 0.028);
      osc.connect(g);
      g.connect(voice);
      osc.start(st);
      osc.stop(st + 0.032);

      // Muted leather thump under the snap
      const thump = ctx.createOscillator();
      const tg = ctx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(165, st);
      thump.frequency.exponentialRampToValueAtTime(72, st + 0.045);
      tg.gain.setValueAtTime(0.035, st);
      tg.gain.exponentialRampToValueAtTime(0.0004, st + 0.05);
      thump.connect(tg);
      tg.connect(voice);
      thump.start(st);
      thump.stop(st + 0.055);
    });

    // 3. Subtle astral constellation shimmer on unfold lock-in
    if (appearing) {
      [523.25, 783.99, 1046.5].forEach((freq, idx) => {
        const st = t0 + 0.24 + idx * 0.07;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.0004, st);
        g.gain.linearRampToValueAtTime(0.022 / (1 + idx * 0.25), st + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0003, st + 0.55);
        const voice = this.createPannedVoice(ctx, dry, wet, (idx - 1) * 0.24, 1.4);
        osc.connect(g);
        g.connect(voice);
        osc.start(st);
        osc.stop(st + 0.58);
      });
    }
  }

  /**
   * Style-matched appear / disappear audio flourish tailored to each of the 8 dice materialization shaders.
   */
  playDieAppearSfx(effectId: ResolvedDiceAppearEffectId, appearing: boolean) {
    const audio = this.ensureContext();
    if (!audio) return;
    const { ctx, dry, wet } = audio;
    const t0 = ctx.currentTime;

    if (effectId === 'crystal-condense' || effectId === 'prism-shimmer') {
      const notes =
        effectId === 'prism-shimmer'
          ? (appearing ? [659.25, 880, 1174.66, 1567.98] : [1318.5, 987.77, 739.99])
          : (appearing ? [587.33, 880, 1318.5] : [1174.66, 783.99, 523.25]);
      notes.forEach((hz, idx) => {
        const st = t0 + idx * 0.048;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(0.0004, st);
        g.gain.linearRampToValueAtTime(0.036 / (1 + idx * 0.2), st + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0003, st + 0.36);
        const voice = this.createPannedVoice(ctx, dry, wet, (idx - 1.5) * 0.18, 1.35);
        osc.connect(g);
        g.connect(voice);
        osc.start(st);
        osc.stop(st + 0.39);
      });
      return;
    }

    if (effectId === 'ember-forge') {
      if (this.noiseCache) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseCache;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(appearing ? 320 : 1200, t0);
        bp.frequency.exponentialRampToValueAtTime(appearing ? 1480 : 260, t0 + 0.34);
        bp.Q.value = 1.6;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0005, t0);
        g.gain.linearRampToValueAtTime(0.075, t0 + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.38);
        src.connect(bp);
        bp.connect(g);
        g.connect(dry);
        g.connect(wet);
        src.start(t0, Math.random() * 0.3, 0.40);
      }
      this.playSubBoom(ctx, dry, wet, t0, appearing ? 110 : 145, appearing ? 58 : 44, 0.14, 0.24);
      return;
    }

    if (effectId === 'metallic-cast') {
      const partials = appearing ? [440, 880, 1492, 2240] : [1320, 740, 390];
      partials.forEach((hz, idx) => {
        const st = t0 + idx * 0.025;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(hz, st);
        osc.frequency.exponentialRampToValueAtTime(appearing ? hz * 1.01 : hz * 0.88, st + 0.32);
        g.gain.setValueAtTime(0.0005, st);
        g.gain.linearRampToValueAtTime(0.042 / (1 + idx * 0.45), st + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0004, st + 0.38);
        osc.connect(g);
        g.connect(dry);
        g.connect(wet);
        osc.start(st);
        osc.stop(st + 0.41);
      });
      return;
    }

    if (effectId === 'mercury-coalesce') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(appearing ? 240 : 680, t0);
      osc.frequency.exponentialRampToValueAtTime(appearing ? 720 : 190, t0 + 0.32);
      g.gain.setValueAtTime(0.0005, t0);
      g.gain.linearRampToValueAtTime(0.055, t0 + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.38);
      osc.connect(g);
      g.connect(dry);
      g.connect(wet);
      osc.start(t0);
      osc.stop(t0 + 0.40);
      return;
    }

    if (effectId === 'stone-assemble') {
      this.playSubBoom(ctx, dry, wet, t0, appearing ? 128 : 96, 46, 0.18, 0.28);
      if (this.noiseCache) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseCache;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(appearing ? 920 : 640, t0);
        lp.frequency.exponentialRampToValueAtTime(240, t0 + 0.24);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0005, t0);
        g.gain.linearRampToValueAtTime(0.065, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.26);
        src.connect(lp);
        lp.connect(g);
        g.connect(dry);
        g.connect(wet);
        src.start(t0, Math.random() * 0.3, 0.28);
      }
      return;
    }

    if (effectId === 'cyber-scan') {
      const steps = appearing ? [520, 780, 1040, 1560] : [1440, 960, 640, 420];
      steps.forEach((hz, idx) => {
        const st = t0 + idx * 0.036;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(2400, st);
        osc.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(0.0005, st);
        g.gain.linearRampToValueAtTime(0.024, st + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0004, st + 0.085);
        osc.connect(lp);
        lp.connect(g);
        g.connect(dry);
        g.connect(wet);
        osc.start(st);
        osc.stop(st + 0.095);
      });
      return;
    }

    // spectral-mist (ethereal whisper swell)
    if (this.noiseCache) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseCache;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(appearing ? 640 : 1240, t0);
      bp.frequency.exponentialRampToValueAtTime(appearing ? 1460 : 480, t0 + 0.42);
      bp.Q.value = 3.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0005, t0);
      g.gain.linearRampToValueAtTime(0.055, t0 + 0.11);
      g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.45);
      src.connect(bp);
      bp.connect(g);
      g.connect(dry);
      g.connect(wet);
      src.start(t0, Math.random() * 0.3, 0.48);
    }
    const ghost = ctx.createOscillator();
    const gg = ctx.createGain();
    ghost.type = 'sine';
    ghost.frequency.setValueAtTime(appearing ? 392 : 523.25, t0);
    ghost.frequency.exponentialRampToValueAtTime(appearing ? 587.33 : 329.63, t0 + 0.44);
    gg.gain.setValueAtTime(0.0004, t0);
    gg.gain.linearRampToValueAtTime(0.028, t0 + 0.12);
    gg.gain.exponentialRampToValueAtTime(0.0003, t0 + 0.48);
    ghost.connect(gg);
    gg.connect(wet);
    ghost.start(t0);
    ghost.stop(t0 + 0.50);
  }
}

export const diceSoundEngine = new DiceSoundEngine();
