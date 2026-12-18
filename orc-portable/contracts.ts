/**
 * OpenRollClient (ORC) Portable Architecture Contracts.
 * Exact GPU attribute names, serializable theme schemas, playback frames,
 * discrete impact events, and IVfxRealizer seams for Three.js 0.186+ TSL.
 */

import type * as THREE from 'three/webgpu';

// ---------------------------------------------------------------------------
// 1. Exact Per-Die GPU Instanced Attributes
// ---------------------------------------------------------------------------

/** vec4: x = opacity (alpha-hashed), y = glyphGlow, z = bodyDim, w = rimStrength */
export const DIE_STATE_ATTRIBUTE = 'aDieState' as const;

/** vec4: rgb = glowColor, w = projectedNumeralAngle */
export const DIE_GLOW_ATTRIBUTE = 'aDieGlow' as const;

/** vec4: xyz = die-local read axis (top face normal, or apex dir for d4), w = readMode (0 = top face, 1 = d4 apex) + 2 * numeralCell */
export const DIE_READ_ATTRIBUTE = 'aDieRead' as const;

// ---------------------------------------------------------------------------
// 2. Chamfered Procedural Geometry Attributes
// ---------------------------------------------------------------------------

export const FACE_UV_ATTRIBUTE = 'aFaceUv' as const;
export const FACE_INDEX_ATTRIBUTE = 'aFaceIndex' as const;
export const BEVEL_ATTRIBUTE = 'aBevel' as const;
export const TANGENT_ATTRIBUTE = 'tangent' as const;
export const BITANGENT_ATTRIBUTE = 'bitangent' as const;

// ---------------------------------------------------------------------------
// 3. Instanced VFX GPU Attributes (DiceFxInstances pattern)
// ---------------------------------------------------------------------------

/** vec4: xyz = world position, w = uniform billboard/ring size */
export const FX_PLACE_ATTRIBUTE = 'aFxPlace' as const;

/** vec4: rgba = premultiplied/additive tint & alpha */
export const FX_TINT_ATTRIBUTE = 'aFxTint' as const;

/** float: optional numeral/sprite atlas cell index */
export const FX_CELL_ATTRIBUTE = 'aFxCell' as const;

// ---------------------------------------------------------------------------
// 4. Data-Driven Surface Themes (Serializable for Network & Dice Paint Studio)
// ---------------------------------------------------------------------------

export interface IDiceSurface {
  metalness: number;
  roughness: number;
  transmission: number;
  ior: number;
  clearcoat: number;
  emissiveStrength: number;
}

export interface IDiceSurfaceTheme {
  id: string;
  name: string;
  /** Shader layer kind in the view's surface layer registry; '' = base pack art. */
  layer: string;
  /** Main body hex color (#rrggbb). */
  tint: string;
  /** Secondary veins/speckles/core hex color (#rrggbb). */
  accent: string;
  /** Emissive layer + settled result glyph hex color (#rrggbb). */
  glow: string;
  intensity: number;
  surface: IDiceSurface;
  /** Layer-specific numeric knobs in order; unused slots are 0. */
  params: number[];
}

export type OrcPolyhedronKind = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' | 'd100' | 'coin';

export const ORC_POLYHEDRA: readonly OrcPolyhedronKind[] = [
  'd4',
  'd6',
  'd8',
  'd10',
  'd12',
  'd20',
  'd100',
  'coin',
] as const;

export type OrcGeometryMode = 'chamfered' | 'standard-uv';

// ---------------------------------------------------------------------------
// 5. Event-Driven Playback & Discrete Impact Events (Decoupled from Physics)
// ---------------------------------------------------------------------------

export type TDiceImpactSurface = 'ground' | 'wall' | 'die';

export interface IDiceSimFrame {
  /** World position [x, y, z] */
  p: [number, number, number];
  /** Quaternion [x, y, z, w] */
  q: [number, number, number, number];
}

export interface IDiceImpact {
  timeSeconds: number;
  /** Approach speed along contact normal (world units/s) — drives VFX scale & intensity. */
  strength: number;
  surface: TDiceImpactSurface;
}

export enum EDiceStinger {
  None = 0,
  Crit = 1,
  Fumble = 2,
}

export interface IDicePlaybackTrack {
  /** Die shape kind for read-axis and floating numeral selection. */
  kind: OrcPolyhedronKind;
  /** Pre-solved 60 Hz trajectory frames (dt_sim = 1/120, gravity = -22, groundY = 0). */
  frames: IDiceSimFrame[];
  /** Playback frame rate in Hz (default 60). */
  frameRateHz?: number;
  /** Discrete impact contacts recorded during the headless solve. */
  impacts: IDiceImpact[];
  /** Timestamp (seconds) when the die settles on its winning face. */
  settleSeconds: number;
  /** Winning face index (0..sides-1) in the die's face table. */
  resultFaceIndex: number;
  /** Winning numeral/symbol label to display on floating halo. */
  resultLabel: string;
  /** Numerical cell index in the shared numbers-mask atlas. */
  resultCell: number;
  /** Die-local read axis (top face normal, or apex dir for d4). */
  readAxis: [number, number, number];
  /** 0 = top-face dot product, 1 = d4 apex dot product. */
  readMode: 0 | 1;
  /** Crit / Fumble celebration stinger. */
  stinger: EDiceStinger;
  /** Uniform scale multiplier for the die (default 1.0). */
  scale?: number;
  /** Optional custom result glow hex override; defaults to theme.glow (or crit/fumble gold/crimson). */
  glowColor?: string;
}

export interface IDicePlaybackOptions {
  tracks: IDicePlaybackTrack[];
  seed: number;
  timescale: number;
  reducedMotion: boolean;
  /** Seconds after settle before roll fade-out starts (default 4.5; Infinity disables auto-fade). */
  fadeStartAfterSettle?: number;
  /** Duration of alpha-hashed roll fade-out in seconds (default 0.85). */
  fadeDuration?: number;
}

export interface IDicePlaybackSample {
  position: [number, number, number];
  quaternion: [number, number, number, number];
  scale: number;
  settled: boolean;
  timeSinceSettle: number;
  /** 1 = fully visible, 0 = fully alpha-hashed faded out. */
  rollFade: number;
  /** Instantaneous world linear speed (units/s) derived purely from adjacent frames. */
  speed: number;
  stinger: EDiceStinger;
}

// ---------------------------------------------------------------------------
// 6. IVfxRealizer-Compatible Adapter Contract
// ---------------------------------------------------------------------------

export type OrcVfxBurstKind = 'impact-ground' | 'impact-wall' | 'impact-die' | 'settle' | 'crit' | 'fumble' | 'elemental';

export interface IVfxSpawnRequest {
  id?: string;
  kind: OrcVfxBurstKind;
  position: [number, number, number];
  color: string;
  secondaryColor?: string;
  strength: number;
  seed: number;
  reducedMotion?: boolean;
  numeralCell?: number;
}

export interface IVfxRealizer {
  readonly pack: string;
  spawn(request: IVfxSpawnRequest): string;
  update(dtSeconds: number, timescale?: number): void;
  despawn(handleId: string): void;
  cost(): number;
  dispose(): void;
}

// ---------------------------------------------------------------------------
// 7. Zero-Branching Uniform Handle Surface Contract
// ---------------------------------------------------------------------------

export interface IUniformHandle<T> {
  value: T;
}

export interface IOrcDieMaterialUniforms {
  time: IUniformHandle<number>;
  tint: IUniformHandle<THREE.Color>;
  accent: IUniformHandle<THREE.Color>;
  glow: IUniformHandle<THREE.Color>;
  intensity: IUniformHandle<number>;
  params0: IUniformHandle<number>;
  params1: IUniformHandle<number>;
  params2: IUniformHandle<number>;
  params3: IUniformHandle<number>;
  metalness: IUniformHandle<number>;
  roughness: IUniformHandle<number>;
  clearcoat: IUniformHandle<number>;
  emissiveStrength: IUniformHandle<number>;
  engrave: IUniformHandle<number>;
  relief: IUniformHandle<number>;
  bodyOpacity: IUniformHandle<number>;
  topCosine: IUniformHandle<number>;
  apexCosine: IUniformHandle<number>;
  feather: IUniformHandle<number>;
  useFaceUv: IUniformHandle<number>;
  reducedMotion: IUniformHandle<number>;
  atlasCols: IUniformHandle<number>;
  atlasRows: IUniformHandle<number>;
  numeralTint: IUniformHandle<THREE.Color>;
}
