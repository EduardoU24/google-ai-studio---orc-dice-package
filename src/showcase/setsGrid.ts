/**
 * Serialized Gigantic Dice Sets Grid Data Model, Roll Entropy Planner & JSON Codec.
 *
 * Represents all 48 crafted ORC dice shaders as complete 7-piece polyhedral sets
 * (d4, d6, d8, d10, d100, d12, d20 = 336 live 3D dice simultaneously) arranged on a
 * gigantic tabletop showcase grid, each equipped with its own physical 3D Tumble button.
 *
 * Excluded from the @orc/dice-foundry runtime package export (host/showcase layer).
 */

import {
  DIE_TYPES,
  MODEL_PROFILES,
  ORC_SHADER_PRESETS,
  type DecalStyleId,
  type DieSoundClass,
  type DieType,
  type ModelProfileId,
  type ORCShaderPreset,
  type Quat,
  type SymbolPackId,
  getPolyhedronBlueprint,
  quaternionForFaceUp,
} from '../orc-dice-foundry';
import { getMatrixShadersForGroup, type MatrixFilterGroup } from './matrixGrid';

export const SETS_GRID_SCHEMA_VERSION = '1.0.0';
export const SETS_GRID_ID = 'orc-dice-sets-grid';
export const SETS_GRID_STORAGE_KEY = 'orc-dice-sets-grid-v1';

/** All 7 standard polyhedral dice shapes included in every set pod. */
export const FULL_SET_DIE_TYPES: readonly DieType[] = DIE_TYPES;

export interface SetsGridPodGeometry {
  podSpacingX: number;
  podSpacingZ: number;
  podHalfX: number;
  podHalfZ: number;
  dieScale: number;
  buttonOffsetZ: number;
  buttonRadius: number;
  buttonHeight: number;
}

export const DEFAULT_SETS_POD_GEOM: SetsGridPodGeometry = {
  podSpacingX: 7.0,
  podSpacingZ: 5.8,
  podHalfX: 2.95,
  podHalfZ: 1.95,
  dieScale: 0.56,
  buttonOffsetZ: 2.08,
  buttonRadius: 0.50,
  buttonHeight: 0.24,
};

/** Relative (dx, dz) tabletop slot offsets for all 7 polyhedral shapes inside one pod. */
export const POD_DIE_OFFSETS: ReadonlyArray<{ dieType: DieType; dx: number; dz: number }> = [
  // Back row (3 dice): d4, d6, d8
  { dieType: 'd4', dx: -1.62, dz: -1.06 },
  { dieType: 'd6', dx: 0.0, dz: -1.06 },
  { dieType: 'd8', dx: 1.62, dz: -1.06 },
  // Front row (4 dice): d10, d100, d12, d20
  { dieType: 'd10', dx: -2.16, dz: 0.62 },
  { dieType: 'd100', dx: -0.72, dz: 0.62 },
  { dieType: 'd12', dx: 0.72, dz: 0.62 },
  { dieType: 'd20', dx: 2.16, dz: 0.62 },
];

export interface SerializedSetDie {
  dieId: string;
  dieType: DieType;
  homePos: [number, number, number];
  pos: [number, number, number];
  quat: [number, number, number, number];
  faceIdx: number;
  value: number;
  label: string;
}

export interface SerializedDiceSet {
  serialId: string;
  setIndex: number;
  rowIdx: number;
  colIdx: number;
  shaderId: string;
  shaderName: string;
  recipeId: string;
  entryId: string;
  sound: DieSoundClass;
  profile: ModelProfileId;
  edgeSoftness: number;
  centerX: number;
  centerZ: number;
  buttonPos: [number, number, number];
  rollCount: number;
  rollSeed: number;
  rollTotal: number;
  settled: boolean;
  dice: SerializedSetDie[];
}

export interface SetsGridLayoutMeta {
  cols: number;
  rows: number;
  totalSets: number;
  totalDice: number;
  filterGroup: MatrixFilterGroup;
  profile: ModelProfileId;
  edgeSoftness: number;
  decalStyle: DecalStyleId;
  symbolPack: SymbolPackId;
  podSpacingX: number;
  podSpacingZ: number;
  dieScale: number;
}

export interface SetsGridSnapshot {
  schemaVersion: string;
  gridId: string;
  serializedAt: string;
  totalRolls: number;
  layout: SetsGridLayoutMeta;
  sets: SerializedDiceSet[];
}

export interface SetsGridDieRollPlan {
  dieType: DieType;
  startPos: [number, number, number];
  startQuat: Quat;
  linVel: [number, number, number];
  angVel: [number, number, number];
  sloshVx: number;
  sloshVz: number;
}

export interface SetsGridRollPlan {
  setIndex: number;
  serialId: string;
  seed: number;
  delaySec: number;
  dice: SetsGridDieRollPlan[];
}

export function formatSetSerialId(setIndex: number): string {
  return `SET-${String(setIndex + 1).padStart(2, '0')}`;
}

export function chooseSetsGridCols(setCount: number): number {
  if (setCount <= 4) return Math.max(1, setCount);
  if (setCount <= 12) return 4;
  if (setCount <= 28) return 7;
  return 6; // 48 sets -> crisp 6 columns x 8 rows
}

/** Fast, deterministic 32-bit PRNG (Mulberry32) used solely per unique roll seed. */
export function createRollPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Combine set index, monotonic roll counter, and high-entropy randomness into a non-repeating 32-bit seed. */
export function mixUniqueRollSeed(setIndex: number, rollNonce: number, entropyBits: number, previousSeed = 0): number {
  let h = (entropyBits >>> 0) ^ Math.imul((setIndex + 1) >>> 0, 0x9e3779b1);
  h ^= Math.imul((rollNonce + 1) >>> 0, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  h = (h ^ (h >>> 16)) >>> 0;
  if (h === 0 || h === (previousSeed >>> 0)) {
    h = ((h + 0x9e3779b9) >>> 0) || 1;
  }
  return h;
}

/** Uniform random unit quaternion on SO(3) via Shoemake's subgroup algorithm. */
export function randomUnitQuat(rng: () => number): Quat {
  const u1 = rng();
  const u2 = rng() * Math.PI * 2;
  const u3 = rng() * Math.PI * 2;
  const s1 = Math.sqrt(Math.max(0, 1 - u1));
  const s2 = Math.sqrt(Math.max(0, u1));
  const x = s1 * Math.sin(u2);
  const y = s1 * Math.cos(u2);
  const z = s2 * Math.sin(u3);
  const w = s2 * Math.cos(u3);
  const len = Math.hypot(x, y, z, w) || 1;
  return { x: x / len, y: y / len, z: z / len, w: w / len };
}

export function getHostEntropyUint32(): number {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] >>> 0;
  }
  return ((Math.random() * 0xffffffff) >>> 0) ^ ((Date.now() & 0xffffffff) >>> 0);
}

/**
 * Generate a genuinely unique physics roll plan for a 7-die set inside its tabletop pod.
 * Every invocation with a fresh nonce/entropy guarantees distinct starting SO(3) orientations,
 * launch arcs, and angular velocities so consecutive tumbles never repeat.
 */
export function generateUniqueSetRollPlan(options: {
  setIndex: number;
  serialId: string;
  centerX: number;
  centerZ: number;
  diceHomes: ReadonlyArray<{ dieType: DieType; homeX: number; homeY: number; homeZ: number }>;
  rollNonce: number;
  entropyBits: number;
  previousSeed?: number;
  forceScale?: number;
  spinScale?: number;
  delaySec?: number;
}): SetsGridRollPlan {
  const seed = mixUniqueRollSeed(
    options.setIndex,
    options.rollNonce,
    options.entropyBits,
    options.previousSeed ?? 0,
  );
  const rng = createRollPrng(seed);
  const force = Math.max(0.5, Math.min(1.8, options.forceScale ?? 1.0));
  const spin = Math.max(0.5, Math.min(1.8, options.spinScale ?? 1.0));

  // Pick a unique throw sweep direction across the pod so dice collide differently each roll
  const sweepAngle = rng() * Math.PI * 2;
  const sweepCos = Math.cos(sweepAngle);
  const sweepSin = Math.sin(sweepAngle);

  const dice: SetsGridDieRollPlan[] = options.diceHomes.map((d) => {
    const startQuat = randomUnitQuat(rng);
    // Start slightly elevated over home slot with gentle jitter
    const startX = d.homeX + (rng() - 0.5) * 0.24;
    const startY = Math.max(d.homeY + 0.65, 1.05 + rng() * 0.95);
    const startZ = d.homeZ + (rng() - 0.5) * 0.24;

    // Aim inward toward pod center + randomized lateral swirl so all 7 dice clack together inside their pod
    const toCenterX = (options.centerX - startX) * (1.25 + rng() * 0.85);
    const toCenterZ = (options.centerZ - startZ) * (1.25 + rng() * 0.85);
    const swirl = (rng() - 0.5) * 2.8;
    const vx = (toCenterX + sweepCos * (0.9 + rng() * 1.4) + swirl * 0.65) * force;
    const vy = (5.4 + rng() * 4.4) * force;
    const vz = (toCenterZ + sweepSin * (0.9 + rng() * 1.4) - swirl * 0.65) * force;

    const angSpeed = (11.5 + rng() * 13.5) * spin;
    const ax = rng() - 0.5;
    const ay = rng() - 0.5;
    const az = rng() - 0.5;
    const aLen = Math.hypot(ax, ay, az) || 1;

    return {
      dieType: d.dieType,
      startPos: [startX, startY, startZ],
      startQuat,
      linVel: [vx, vy, vz],
      angVel: [(ax / aLen) * angSpeed, (ay / aLen) * angSpeed, (az / aLen) * angSpeed],
      sloshVx: (rng() - 0.5) * 3.0,
      sloshVz: (rng() - 0.5) * 3.0,
    };
  });

  return {
    setIndex: options.setIndex,
    serialId: options.serialId,
    seed,
    delaySec: Math.max(0, options.delaySec ?? 0),
    dice,
  };
}

export function computeSetRollTotal(dice: ReadonlyArray<{ dieType: DieType; value: number }>): number {
  let total = 0;
  for (let i = 0; i < dice.length; i++) {
    const d = dice[i];
    // For display sum across the 7-piece set, treat d100 '00' as 100 when standalone
    total += d.dieType === 'd100' && d.value === 0 ? 100 : d.value;
  }
  return total;
}

export function buildSetsGridSnapshot(options: {
  filterGroup: MatrixFilterGroup;
  profile: ModelProfileId;
  edgeSoftness: number;
  decalStyle: DecalStyleId;
  symbolPack: SymbolPackId;
  podGeom?: SetsGridPodGeometry;
  serializedAt?: string;
}): SetsGridSnapshot {
  const geom = options.podGeom ?? DEFAULT_SETS_POD_GEOM;
  const shaders: ORCShaderPreset[] = getMatrixShadersForGroup(options.filterGroup);
  const cols = chooseSetsGridCols(shaders.length);
  const rows = Math.max(1, Math.ceil(shaders.length / cols));
  const x0 = -((cols - 1) * geom.podSpacingX) * 0.5;
  const z0 = -((rows - 1) * geom.podSpacingZ) * 0.5;

  const sets: SerializedDiceSet[] = shaders.map((shader, setIndex) => {
    const rowIdx = Math.floor(setIndex / cols);
    const colIdx = setIndex % cols;
    const centerX = Number((x0 + colIdx * geom.podSpacingX).toFixed(4));
    const centerZ = Number((z0 + rowIdx * geom.podSpacingZ).toFixed(4));
    const serialId = formatSetSerialId(setIndex);

    const dice: SerializedSetDie[] = POD_DIE_OFFSETS.map((slot) => {
      const bp = getPolyhedronBlueprint(slot.dieType, 1.0);
      // Pick highest face upright at initial pristine display rest
      let topIdx = 0;
      let bestVal = -1;
      for (let f = 0; f < bp.faces.length; f++) {
        const fv = slot.dieType === 'd100' && bp.faces[f].value === 0 ? 100 : bp.faces[f].value;
        if (fv > bestVal) {
          bestVal = fv;
          topIdx = f;
        }
      }
      const face = bp.faces[topIdx];
      const q = quaternionForFaceUp(slot.dieType, topIdx);
      const wx = Number((centerX + slot.dx).toFixed(4));
      const wy = Number((bp.radius * geom.dieScale * 0.78).toFixed(4));
      const wz = Number((centerZ + slot.dz).toFixed(4));

      return {
        dieId: `${serialId}-${slot.dieType}`,
        dieType: slot.dieType,
        homePos: [wx, wy, wz],
        pos: [wx, wy, wz],
        quat: [
          Number(q.x.toFixed(5)),
          Number(q.y.toFixed(5)),
          Number(q.z.toFixed(5)),
          Number(q.w.toFixed(5)),
        ],
        faceIdx: topIdx,
        value: face.value,
        label: face.label,
      };
    });

    return {
      serialId,
      setIndex,
      rowIdx,
      colIdx,
      shaderId: shader.id,
      shaderName: shader.name,
      recipeId: `surface.${shader.id}`,
      entryId: `dice.surface.${shader.id}`,
      sound: shader.sound,
      profile: options.profile,
      edgeSoftness: Number(options.edgeSoftness.toFixed(3)),
      centerX,
      centerZ,
      buttonPos: [
        centerX,
        Number((geom.buttonHeight * 0.5).toFixed(4)),
        Number((centerZ + geom.buttonOffsetZ).toFixed(4)),
      ],
      rollCount: 0,
      rollSeed: 0,
      rollTotal: computeSetRollTotal(dice),
      settled: true,
      dice,
    };
  });

  return {
    schemaVersion: SETS_GRID_SCHEMA_VERSION,
    gridId: SETS_GRID_ID,
    serializedAt: options.serializedAt ?? new Date().toISOString(),
    totalRolls: 0,
    layout: {
      cols,
      rows,
      totalSets: sets.length,
      totalDice: sets.length * POD_DIE_OFFSETS.length,
      filterGroup: options.filterGroup,
      profile: options.profile,
      edgeSoftness: Number(options.edgeSoftness.toFixed(3)),
      decalStyle: options.decalStyle,
      symbolPack: options.symbolPack,
      podSpacingX: geom.podSpacingX,
      podSpacingZ: geom.podSpacingZ,
      dieScale: geom.dieScale,
    },
    sets,
  };
}

/** Serialize the full Gigantic Dice Sets Grid (layout + all 48 sets + 336 die poses & roll outcomes) to JSON. */
export function serializeSetsGrid(snapshot: SetsGridSnapshot, pretty = true): string {
  return JSON.stringify(snapshot, null, pretty ? 2 : undefined);
}

const VALID_DIE_TYPE_SET = new Set<string>(DIE_TYPES);
const VALID_PROFILE_SET = new Set<string>(MODEL_PROFILES.map((p) => p.id));
const VALID_SHADER_SET = new Set<string>(ORC_SHADER_PRESETS.map((s) => s.id));
const VALID_FILTER_GROUPS = new Set<string>(['all', 'reworked', 'glass-cores', 'craft-matte']);

function isFiniteTuple3(v: unknown): v is [number, number, number] {
  return (
    Array.isArray(v) &&
    v.length === 3 &&
    typeof v[0] === 'number' &&
    Number.isFinite(v[0]) &&
    typeof v[1] === 'number' &&
    Number.isFinite(v[1]) &&
    typeof v[2] === 'number' &&
    Number.isFinite(v[2])
  );
}

function isFiniteTuple4(v: unknown): v is [number, number, number, number] {
  return (
    Array.isArray(v) &&
    v.length === 4 &&
    typeof v[0] === 'number' &&
    Number.isFinite(v[0]) &&
    typeof v[1] === 'number' &&
    Number.isFinite(v[1]) &&
    typeof v[2] === 'number' &&
    Number.isFinite(v[2]) &&
    typeof v[3] === 'number' &&
    Number.isFinite(v[3])
  );
}

/**
 * Validate and deserialize a serialized Gigantic Dice Sets Grid JSON payload.
 * Returns null if the JSON is malformed, wrong schema, or contains invalid poses/types.
 */
export function deserializeSetsGrid(rawJson: string): SetsGridSnapshot | null {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Record<string, unknown>;
    if (obj.schemaVersion !== SETS_GRID_SCHEMA_VERSION || obj.gridId !== SETS_GRID_ID) {
      return null;
    }
    if (!obj.layout || typeof obj.layout !== 'object' || !Array.isArray(obj.sets) || obj.sets.length === 0) {
      return null;
    }
    const layoutObj = obj.layout as Record<string, unknown>;
    const filterGroup = String(layoutObj.filterGroup ?? 'all');
    const profile = String(layoutObj.profile ?? 'soft-blend');
    if (!VALID_FILTER_GROUPS.has(filterGroup) || !VALID_PROFILE_SET.has(profile)) {
      return null;
    }

    const validatedSets: SerializedDiceSet[] = [];
    for (let i = 0; i < obj.sets.length; i++) {
      const rawSet = obj.sets[i];
      if (!rawSet || typeof rawSet !== 'object') return null;
      const s = rawSet as Record<string, unknown>;
      const shaderId = String(s.shaderId ?? '');
      if (!VALID_SHADER_SET.has(shaderId)) return null;
      if (!Array.isArray(s.dice) || s.dice.length !== FULL_SET_DIE_TYPES.length) return null;
      if (!isFiniteTuple3(s.buttonPos)) return null;

      const dice: SerializedSetDie[] = [];
      for (let j = 0; j < s.dice.length; j++) {
        const rawDie = s.dice[j];
        if (!rawDie || typeof rawDie !== 'object') return null;
        const d = rawDie as Record<string, unknown>;
        const dt = String(d.dieType ?? '');
        if (!VALID_DIE_TYPE_SET.has(dt)) return null;
        if (!isFiniteTuple3(d.homePos) || !isFiniteTuple3(d.pos) || !isFiniteTuple4(d.quat)) {
          return null;
        }
        const qLen = Math.hypot(d.quat[0], d.quat[1], d.quat[2], d.quat[3]);
        if (qLen < 1e-4) return null;
        const normQuat: [number, number, number, number] = [
          d.quat[0] / qLen,
          d.quat[1] / qLen,
          d.quat[2] / qLen,
          d.quat[3] / qLen,
        ];
        dice.push({
          dieId: typeof d.dieId === 'string' ? d.dieId : `${formatSetSerialId(i)}-${dt}`,
          dieType: dt as DieType,
          homePos: [d.homePos[0], d.homePos[1], d.homePos[2]],
          pos: [d.pos[0], d.pos[1], d.pos[2]],
          quat: normQuat,
          faceIdx: typeof d.faceIdx === 'number' && Number.isFinite(d.faceIdx) ? Math.max(0, Math.floor(d.faceIdx)) : 0,
          value: typeof d.value === 'number' && Number.isFinite(d.value) ? Math.floor(d.value) : 1,
          label: typeof d.label === 'string' ? d.label : String(d.value ?? 1),
        });
      }

      const shader = ORC_SHADER_PRESETS.find((p) => p.id === shaderId) ?? ORC_SHADER_PRESETS[0];
      validatedSets.push({
        serialId: typeof s.serialId === 'string' ? s.serialId : formatSetSerialId(i),
        setIndex: i,
        rowIdx: typeof s.rowIdx === 'number' && Number.isFinite(s.rowIdx) ? Math.floor(s.rowIdx) : 0,
        colIdx: typeof s.colIdx === 'number' && Number.isFinite(s.colIdx) ? Math.floor(s.colIdx) : i,
        shaderId,
        shaderName: typeof s.shaderName === 'string' ? s.shaderName : shader.name,
        recipeId: typeof s.recipeId === 'string' ? s.recipeId : `surface.${shaderId}`,
        entryId: typeof s.entryId === 'string' ? s.entryId : `dice.surface.${shaderId}`,
        sound: shader.sound,
        profile: VALID_PROFILE_SET.has(String(s.profile ?? ''))
          ? (String(s.profile) as ModelProfileId)
          : (profile as ModelProfileId),
        edgeSoftness:
          typeof s.edgeSoftness === 'number' && Number.isFinite(s.edgeSoftness)
            ? Math.max(0, Math.min(1, s.edgeSoftness))
            : 0.72,
        centerX: typeof s.centerX === 'number' && Number.isFinite(s.centerX) ? s.centerX : 0,
        centerZ: typeof s.centerZ === 'number' && Number.isFinite(s.centerZ) ? s.centerZ : 0,
        buttonPos: [s.buttonPos[0], s.buttonPos[1], s.buttonPos[2]],
        rollCount: typeof s.rollCount === 'number' && Number.isFinite(s.rollCount) ? Math.max(0, Math.floor(s.rollCount)) : 0,
        rollSeed: typeof s.rollSeed === 'number' && Number.isFinite(s.rollSeed) ? (s.rollSeed >>> 0) : 0,
        rollTotal: computeSetRollTotal(dice),
        settled: Boolean(s.settled ?? true),
        dice,
      });
    }

    const totalRolls =
      typeof obj.totalRolls === 'number' && Number.isFinite(obj.totalRolls)
        ? Math.max(0, Math.floor(obj.totalRolls))
        : validatedSets.reduce((acc, s) => acc + s.rollCount, 0);

    return {
      schemaVersion: SETS_GRID_SCHEMA_VERSION,
      gridId: SETS_GRID_ID,
      serializedAt: typeof obj.serializedAt === 'string' ? obj.serializedAt : new Date().toISOString(),
      totalRolls,
      layout: {
        cols: typeof layoutObj.cols === 'number' && layoutObj.cols >= 1 ? Math.floor(layoutObj.cols) : chooseSetsGridCols(validatedSets.length),
        rows: typeof layoutObj.rows === 'number' && layoutObj.rows >= 1 ? Math.floor(layoutObj.rows) : Math.ceil(validatedSets.length / 6),
        totalSets: validatedSets.length,
        totalDice: validatedSets.length * FULL_SET_DIE_TYPES.length,
        filterGroup: filterGroup as MatrixFilterGroup,
        profile: profile as ModelProfileId,
        edgeSoftness:
          typeof layoutObj.edgeSoftness === 'number' && Number.isFinite(layoutObj.edgeSoftness)
            ? Math.max(0, Math.min(1, layoutObj.edgeSoftness))
            : 0.72,
        decalStyle: (typeof layoutObj.decalStyle === 'string' ? layoutObj.decalStyle : 'serif') as DecalStyleId,
        symbolPack: (typeof layoutObj.symbolPack === 'string' ? layoutObj.symbolPack : 'numerals') as SymbolPackId,
        podSpacingX:
          typeof layoutObj.podSpacingX === 'number' && Number.isFinite(layoutObj.podSpacingX)
            ? layoutObj.podSpacingX
            : DEFAULT_SETS_POD_GEOM.podSpacingX,
        podSpacingZ:
          typeof layoutObj.podSpacingZ === 'number' && Number.isFinite(layoutObj.podSpacingZ)
            ? layoutObj.podSpacingZ
            : DEFAULT_SETS_POD_GEOM.podSpacingZ,
        dieScale:
          typeof layoutObj.dieScale === 'number' && Number.isFinite(layoutObj.dieScale)
            ? layoutObj.dieScale
            : DEFAULT_SETS_POD_GEOM.dieScale,
      },
      sets: validatedSets,
    };
  } catch {
    return null;
  }
}
