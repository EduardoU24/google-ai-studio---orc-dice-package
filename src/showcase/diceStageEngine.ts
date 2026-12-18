/**
 * Bare-Metal WASM + Direct WebGPU Dice Stage Engine.
 *
 * Zero Three.js, zero cannon-es, zero React:
 *  - Physics:  @dimforge/rapier3d-compat (Rust -> WebAssembly 3D convex-hull rigid body physics)
 *              Dedicated Arena tray world + wide Matrix tabletop world (up to 256 live physics dice)
 *  - Compute:  foundryKernel.wasm (Custom WASM 1.0 linear-memory matrix math, face readout & V-carve Sobel baking)
 *  - Graphics: Direct WebGPU (modular WGSL pipelines, adaptive MSAA, 256-byte dynamic UBOs, hardware instancing)
 *  - Perf:     Zero-allocation 256-slot draw command pool, 6-plane frustum culling,
 *              pipeline-sorted draw batching, dynamic FPS/DPR governor, & idle sleep
 */

import RAPIER from '@dimforge/rapier3d-compat';
import {
  CinematicOrbitState,
  createCinematicOrbitState,
  stepCinematicOrbit,
} from './cinematicCamera';
import {
  DieDrawCommand,
  FoundryGpuBackend,
  GpuBackendKind,
  InstancedBatchCommand,
  RenderSceneFrame,
  createFoundryGpuBackend,
  dieAtlasKey,
  dieMeshKey,
  } from '../orc-dice-foundry';
import { PALETTE_BUFFER_FLOATS } from '../orc-dice-foundry';
import {
  INK_FINISH_INDEX_MAP,
  INTERIOR_MODE_INDEX_MAP,
  LABEL_VFX_INDEX_MAP,
  LAYER_INDEX_MAP,
  } from '../orc-dice-foundry';
import { packShaderPaletteBuffer } from '../orc-dice-foundry';
import {
  Quat,
  extractFrustumPlanes,
  hexToLinearRgb,
  isSphereInFrustum,
  mat4Invert,
  mat4LookAt,
  mat4Multiply,
  mat4Perspective,
  quatDotAbs,
  quatFromAxisAngle,
  quatFromEulerXYZ,
  quatMultiply,
  quatSlerp,
  rayPlaneYIntersect,
  raySphereIntersect,
  unprojectScreenRay,
  } from '../orc-dice-foundry/math/mat4';
import { FoundryWasmKernel,
  getFoundryWasmKernel } from '../orc-dice-foundry';
import { buildDieGlbBinary } from '../orc-dice-foundry';
import { bakeNumeralAtlasWasm } from '../orc-dice-foundry';
import {
  APPEAR_EFFECT_INDEX_MAP,
  DecalStyleId,
  DiceAppearEffectId,
  DieSoundClass,
  DieType,
  INTERIOR_CORES,
  InkFinishId,
  InteriorCoreId,
  LabelVfxId,
  ModelProfileId,
  ORC_SHADER_PRESETS,
  ORCCritHighlight,
  ORCMaterialPreset,
  ORCShaderPreset,
  ParsedDiceTerm,
  SymbolPackId,
  TOWER_DIMS,
  ThrowStyleId,
  TowerThemeId,
  TrayMorphWeights,
  buildTowerGeometryBundle,
  getDiceAppearEffectSpec,
  parseDiceNotation,
  resolveFaceDisplaySymbol,
  resolveShaderInterior,
  resolveShaderLabelVfx,
} from '../orc-dice-foundry';
import {
  MatrixCellSpec,
  MatrixColAxis,
  MatrixFilterGroup,
  MatrixGridLayout,
  MatrixRowAxis,
  buildMatrixGrid,
} from './matrixGrid';
import {
  DieMeshData,
  blendLoadedDieRotation,
  createBeveledDieMeshData,
  createLowPolySwarmDieMeshData,
  getPolyhedronBlueprint,
  getTopFaceFromQuaternion,
  quaternionForFaceUp,
} from '../orc-dice-foundry';
import {
  InspectAlignMode,
  LoadedLandingMode,
  computeLoadedBlendAlpha,
  resolveLoadedTargetValue,
} from './loadedLanding';
import { DiceCollisionKind, diceSoundEngine } from './soundEngine';
import { DiceSwarmEngine } from './swarmEngine';
import {
  DEFAULT_SETS_POD_GEOM,
  FULL_SET_DIE_TYPES,
  SETS_GRID_ID,
  SETS_GRID_SCHEMA_VERSION,
  SerializedDiceSet,
  SerializedSetDie,
  SetsGridRollPlan,
  SetsGridSnapshot,
  buildSetsGridSnapshot,
  computeSetRollTotal,
  generateUniqueSetRollPlan,
  getHostEntropyUint32,
} from './setsGrid';
import { createTumbleButton3DMesh, createTumbleButtonAtlas } from './setsGrid3dButton';
import {
  TRAY_INNER_RADIUS,
  TRAY_SIDES,
  TRAY_WALL_ANGLE_OFFSET,
  TRAY_WALL_HEIGHT,
  buildTrayGeometryBundle,
} from '../orc-dice-foundry';

export type WorkspaceMode = 'arena' | 'tower' | 'inspect' | 'matrix' | 'sets-grid';
export type QualityLodMode = 'auto' | 'fast' | 'balanced' | 'ultra';

export interface PerfStats {
  fps: number;
  frameMs: number;
  physicsMs: number;
  visibleDice: number;
  totalDice: number;
  drawCalls: number;
  isSwarm: boolean;
  qualityTier: number;
  backend: GpuBackendKind;
  pickedShaderName: string | null;
}

export interface MatrixScreenPoint {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface MatrixScreenCell {
  cell: MatrixCellSpec;
  x: number;
  y: number;
  radiusPx: number;
  visible: boolean;
  picked: boolean;
}

export interface MatrixScreenLayout {
  grid: MatrixGridLayout;
  rows: MatrixScreenPoint[];
  cols: MatrixScreenPoint[];
  cells: MatrixScreenCell[];
  camDist: number;
}

export interface SetsGridScreenSet {
  serialId: string;
  setIndex: number;
  shaderId: string;
  shaderName: string;
  rollCount: number;
  rollTotal: number;
  settled: boolean;
  diceSummary: string;
  x: number;
  y: number;
  btnX: number;
  btnY: number;
  radiusPx: number;
  visible: boolean;
  btnVisible: boolean;
  btnHovered: boolean;
  btnPressed: boolean;
}

export interface SetsGridScreenLayout {
  totalSets: number;
  totalDice: number;
  totalRolls: number;
  sets: SetsGridScreenSet[];
  hoveredButtonSetIndex: number;
  camDist: number;
}

export interface StageConfig {
  mode: WorkspaceMode;
  inspectDieType: DieType;
  profile: ModelProfileId;
  edgeSoftness: number;
  decalStyle: DecalStyleId;
  inkFinish: InkFinishId;
  interiorCore: InteriorCoreId;
  glassClarity: number;
  interiorFill: number;
  labelVfx: LabelVfxId;
  symbolPack: SymbolPackId;
  faceOverrides: Record<string, string>;
  shader: ORCShaderPreset;
  materialOverride: ORCMaterialPreset;
  tint: string;
  accent: string;
  glow: string;
  intensity: number;
  params: number[];
  numeralColor: string;
  numeralOutline: string;
  numeralDepth: number;
  critSuccessHighlight: ORCCritHighlight;
  critFailureHighlight: ORCCritHighlight;
  throwStyle: ThrowStyleId;
  throwScale: number;
  throwForce: number;
  throwSpin: number;
  loadedLandingMode: LoadedLandingMode;
  loadedCustomValue: number;
  inspectAlignMode: InspectAlignMode;
  sound: DieSoundClass;
  wireframe: boolean;
  turntable: boolean;
  matrixRowAxis: MatrixRowAxis;
  matrixColAxis: MatrixColAxis;
  matrixFilterGroup: MatrixFilterGroup;
  matrixPage: number;
  matrixSpin: boolean;
  matrixShowAll: boolean;
  matrixShowLabels: boolean;
  setsGridFilterGroup: MatrixFilterGroup;
  setsGridShowLabels: boolean;
  setsGridSpin: boolean;
  swarmCount: number; // 0 = Matrix Grid (48 full-shader dice), 250..5000 = Hardware-Instanced WASM Swarm
  appearEffect: DiceAppearEffectId;
  towerTheme: TowerThemeId;
  qualityLod: QualityLodMode;
  perfStressLoop: boolean;
  cinematicOrbit: boolean;
}

export interface RolledDieResult {
  id: number;
  dieType: DieType;
  value: number;
  label: string;
  displaySymbol: string;
  isCritSuccess: boolean;
  isCritFailure: boolean;
}

export interface RollSummary {
  notation: string;
  total: number;
  modifier: number;
  dice: RolledDieResult[];
  settled: boolean;
}

export interface StageCallbacks {
  onRollUpdate: (summary: RollSummary) => void;
  onEngineReady?: (info: { backend: GpuBackendKind; wasmMemoryMB: number }) => void;
  onMatrixLayout?: (layout: MatrixScreenLayout | null) => void;
  onSetsGridLayout?: (layout: SetsGridScreenLayout | null) => void;
  onSetsGridSnapshot?: (snapshot: SetsGridSnapshot) => void;
  onPerfUpdate?: (stats: PerfStats) => void;
  onInspectMatrixCell?: (cell: MatrixCellSpec) => void;
  onInspectSet?: (shaderId: string, dieType: DieType) => void;
  onInspectTopFace?: (reading: { faceIndex: number; value: number; label: string }) => void;
  onCinematicOrbitChange?: (active: boolean) => void;
}

interface InspectOutgoingDie {
  meshKey: string;
  atlasKey: string;
  quat: Quat;
  modelMatrix: Float32Array;
  tint: [number, number, number];
  accent: [number, number, number];
  glow: [number, number, number];
  intensity: number;
  layerId: number;
  inkFinish: number;
  params: [number, number, number, number];
  numColor: [number, number, number];
  numOutline: [number, number, number];
  numDepth: number;
  metalness: number;
  roughness: number;
  clearcoat: number;
  transmission: number;
  interiorMode: number;
  glassClarity: number;
  interiorFill: number;
  agitation: number;
  sloshX: number;
  sloshZ: number;
  sloshPhase: number;
  viscosity: number;
  ior: number;
  labelVfxMode: number;
  appear: number;
  appearMode: number;
  vanishDur: number;
  seed: number;
}

interface ActiveDie {
  id: number;
  dieType: DieType;
  body: RAPIER.RigidBody;
  collider: RAPIER.Collider;
  modelMatrix: Float32Array;
  posX: number;
  posY: number;
  posZ: number;
  quat: Quat;
  renderQuat: Quat;
  loadedTargetValue?: number;
  loadedBlendAlpha: number;
  prevVx: number;
  prevVy: number;
  prevVz: number;
  settled: boolean;
  settleTimer: number;
  value: number;
  label: string;
  displaySymbol: string;
  isCritSuccess: boolean;
  isCritFailure: boolean;
  critGlowStrength: number;
  scale: number;
  sloshX: number;
  sloshZ: number;
  sloshVx: number;
  sloshVz: number;
  sloshPhase: number;
  agitation: number;
  seed: number;
  rollTickAccum: number;
  stallTimer: number;
  appear: number;
  appearTarget: number;
  appearDelay: number;
  appearDir: number;
}

interface MatrixPhysicsDie {
  index: number;
  cell: MatrixCellSpec;
  body: RAPIER.RigidBody;
  collider: RAPIER.Collider;
  homeX: number;
  homeY: number;
  homeZ: number;
  homeQuat: Quat;
  posX: number;
  posY: number;
  posZ: number;
  quat: Quat;
  modelMatrix: Float32Array;
  scale: number;
  radius: number;
  prevVx: number;
  prevVy: number;
  prevVz: number;
  rollTickAccum: number;
  sloshX: number;
  sloshZ: number;
  sloshVx: number;
  sloshVz: number;
  sloshPhase: number;
  agitation: number;
  seed: number;
  meshKey: string;
  atlasKey: string;
  shader: ORCShaderPreset;
  layerId: number;
  autoInt: ReturnType<typeof resolveShaderInterior>;
  autoIntModeId: number;
  autoLabelVfxId: number;
  tint: [number, number, number];
  accent: [number, number, number];
  glow: [number, number, number];
  numColor: [number, number, number];
  numOutline: [number, number, number];
  p0: number;
  p1: number;
  p2: number;
  isDisplaced: boolean;
}

interface RuntimeSetDie {
  dieId: string;
  setIndex: number;
  dieType: DieType;
  body: RAPIER.RigidBody;
  collider: RAPIER.Collider;
  homeX: number;
  homeY: number;
  homeZ: number;
  homeQuat: Quat;
  posX: number;
  posY: number;
  posZ: number;
  quat: Quat;
  modelMatrix: Float32Array;
  scale: number;
  radius: number;
  prevVx: number;
  prevVy: number;
  prevVz: number;
  rollTickAccum: number;
  sloshX: number;
  sloshZ: number;
  sloshVx: number;
  sloshVz: number;
  sloshPhase: number;
  agitation: number;
  seed: number;
  meshKey: string;
  atlasKey: string;
  faceIdx: number;
  value: number;
  label: string;
  isDisplaced: boolean;
}

interface RuntimeDiceSet {
  serialId: string;
  setIndex: number;
  rowIdx: number;
  colIdx: number;
  shader: ORCShaderPreset;
  recipeId: string;
  entryId: string;
  profile: ModelProfileId;
  edgeSoftness: number;
  layerId: number;
  autoInt: ReturnType<typeof resolveShaderInterior>;
  autoIntModeId: number;
  autoLabelVfxId: number;
  tint: [number, number, number];
  accent: [number, number, number];
  glow: [number, number, number];
  numColor: [number, number, number];
  numOutline: [number, number, number];
  p0: number;
  p1: number;
  p2: number;
  centerX: number;
  centerZ: number;
  btnX: number;
  btnBaseY: number;
  btnZ: number;
  btnRadius: number;
  btnPressDepth: number;
  btnPulse: number;
  btnModelMatrix: Float32Array;
  rollCount: number;
  rollSeed: number;
  rollTotal: number;
  settled: boolean;
  dice: RuntimeSetDie[];
}

const MAX_POOL_SLOTS = 512;
const MATRIX_TABLE_BOUND = 44;
const TUMBLE_BTN_MESH_KEY = 'ui-3d-tumble-button';
const TUMBLE_BTN_ATLAS_KEY = 'ui-3d-tumble-button-atlas';
const TUMBLE_BTN_TINT: [number, number, number] = [0.22, 0.16, 0.08];
const TUMBLE_BTN_ACCENT: [number, number, number] = [0.95, 0.78, 0.34];
const TUMBLE_BTN_GLOW: [number, number, number] = [0.98, 0.80, 0.30];
const TUMBLE_BTN_INK: [number, number, number] = [1.0, 0.90, 0.52];
const TUMBLE_BTN_OUTLINE: [number, number, number] = [0.07, 0.05, 0.02];

function rotateWorldToLocalInto(
  vx: number,
  vy: number,
  vz: number,
  q: Quat,
  out: [number, number, number],
): void {
  const qx = -q.x;
  const qy = -q.y;
  const qz = -q.z;
  const qw = q.w;
  const tx = 2 * (qy * vz - qz * vy);
  const ty = 2 * (qz * vx - qx * vz);
  const tz = 2 * (qx * vy - qy * vx);
  const rx = vx + qw * tx + (qy * tz - qz * ty);
  const ry = vy + qw * ty + (qz * tx - qx * tz);
  const rz = vz + qw * tz + (qx * ty - qy * tx);
  const len = Math.hypot(rx, ry, rz) || 1;
  out[0] = rx / len;
  out[1] = ry / len;
  out[2] = rz / len;
}

function createEmptyDrawCommand(): DieDrawCommand {
  return {
    meshKey: '',
    atlasKey: '',
    modelMatrix: new Float32Array(16),
    shadowX: 0,
    shadowZ: 0,
    shadowScale: 0,
    shadowAlpha: 0,
    shadowGlow: [0, 0, 0],
    shadowGlowAlpha: 0,
    tint: [1, 1, 1],
    accent: [0, 0, 0],
    glow: [0, 0, 0],
    intensity: 1,
    layerId: 0,
    inkFinish: 0,
    params: [3, 0.4, 0, 0],
    numColor: [1, 1, 1],
    numOutline: [0, 0, 0],
    numDepth: 0.78,
    critStrength: 0,
    critColor: [1, 0.85, 0.35],
    critMode: 0,
    metalness: 0,
    roughness: 0.5,
    clearcoat: 0,
    transmission: 0,
    interiorMode: 0,
    glassClarity: 0,
    interiorFill: 0,
    agitation: 0.16,
    localGravity: [0, 1, 0],
    labelVfxMode: 0,
    worldCenter: [0, 0, 0],
    dieScale: 1,
    sloshPhase: 0,
    viscosity: 0.5,
    ior: 1.5,
    dieSeed: 1,
    wireframe: false,
    appear: 1,
    appearMode: 0,
    appearDir: 1,
  };
}

export class DiceStageEngine {
  private canvas: HTMLCanvasElement;
  private config: StageConfig;
  private callbacks: StageCallbacks;

  private gpu!: FoundryGpuBackend;
  private wasm!: FoundryWasmKernel;
  private world!: RAPIER.World;
  private towerWorld!: RAPIER.World;
  private activePhysicsWorld: RAPIER.World | null = null;
  private matrixWorld!: RAPIER.World;
  private setsWorld!: RAPIER.World;
  private ready = false;
  private disposed = false;

  // CPU mesh & convex hull caches
  private cpuMeshCache = new Map<string, DieMeshData>();
  private hullCache = new Map<string, Float32Array>();

  // Active physics dice in Arena mode
  private activeDice: ActiveDie[] = [];
  private nextDieId = 1;
  private activeNotation = '1d20+1d12+1d8+1d6+1d10';
  private activeModifier = 0;
  private rollFinalized = false;

  // Interactive Matrix physics dice
  private matrixDice: MatrixPhysicsDie[] = [];
  private matrixPhysicsSig = '';
  private matrixGridCache: MatrixGridLayout | null = null;
  private matrixLayoutGeom = { dx: 2.35, dz: 2.45, x0: 0, z0: 0, scale: 0.72 };
  private matrixSpinAngle = 0.0;
  private matrixPhysicsAccumulator = 0;
  private matrixBodiesAwake = false;
  private draggedMatrixDie: MatrixPhysicsDie | null = null;
  private hoveredMatrixDie: MatrixPhysicsDie | null = null;
  private dragPlaneY = 1.9;
  private dragOffsetX = 0;
  private dragOffsetZ = 0;
  private dragTargetX = 0;
  private dragTargetZ = 0;
  private lastMatrixOverlayPushMs = 0;
  private lastMatrixOverlaySig = '';

  // Gigantic Dice Sets Grid state (48 complete 7-piece sets = 336 dice + 48 3D interactive buttons)
  private setsGridSets: RuntimeDiceSet[] = [];
  private setsGridFlatDice: RuntimeSetDie[] = [];
  private setsGridSig = '';
  private setsGridCols = 6;
  private setsGridRows = 8;
  private setsGridTotalRolls = 0;
  private setsGridRollNonce = 1;
  private setsGridSpinAngle = 0;
  private setsGridPhysicsAccumulator = 0;
  private setsGridBodiesAwake = false;
  private setsGridPendingLaunches: Array<{ plan: SetsGridRollPlan; remainingSec: number }> = [];
  private hoveredSetsButtonIdx = -1;
  private hoveredSetsDie: RuntimeSetDie | null = null;
  private draggedSetsDie: RuntimeSetDie | null = null;
  private pendingRestoreSetsSnapshot: SetsGridSnapshot | null = null;
  private lastSetsOverlayPushMs = 0;
  private lastSetsOverlaySig = '';

  // Multi-thousand hardware-instanced WASM swarm state
  private swarm = new DiceSwarmEngine();
  private swarmPopulatedSig = '';
  private paletteBuf = new Float32Array(PALETTE_BUFFER_FLOATS);
  private instancedBatchScratch: InstancedBatchCommand[] = [
    { meshKey: '', atlasKey: '', instances: new Float32Array(0), instanceCount: 0, drawShadows: false },
    { meshKey: '', atlasKey: '', instances: new Float32Array(0), instanceCount: 0, drawShadows: false },
  ];
  private swarmPickPosScratch: [number, number, number] = [0, 0, 0];
  private lastDrawCalls = 0;

  // Inspect single-die state + interactive liquid slosh pendulum
  private inspectQuat: Quat = { x: 0, y: 0, z: 0, w: 1 };
  private inspectTargetQuat: Quat | null = null;
  private inspectFocusedFaceIdx = 0;
  private lastInspectTopFaceSig = '';
  private inspectModelMatrix = new Float32Array(16);
  private inspectSloshX = 0;
  private inspectSloshZ = 0;
  private inspectSloshVx = 0;
  private inspectSloshVz = 0;
  private inspectSloshPhase = 0;
  private inspectAgitation = 0.18;

  // Pre-Roll Velvet Mat Unfold, Blend-Shape Morphing & Style-Matched Dice Appear/Disappear Animation State
  private trayReveal = 0.0;
  private trayTargetReveal = 1.0;
  private trayFlash = 0.0;
  private trayLockFlashTriggered = false;
  private trayMorphCur: [number, number, number, number] = [0, 0, 0, 0];
  private trayMorphTarget: [number, number, number, number] = [0, 0, 0, 0];
  private placeMatPhase = -1;
  private placeMatFlashTriggered = false;
  private pendingPreRollThrow: {
    terms: ParsedDiceTerm[];
    modifier: number;
    notationLabel?: string;
  } | null = null;
  private diceVisibleTarget = true;
  private inspectAppear = 0.0;
  private inspectAppearTarget = 1.0;
  private inspectAppearDir = 1.0;
  private inspectAppearDelay = 0.0;
  private inspectIncomingSfxPending = false;
  private inspectOutgoing: InspectOutgoingDie | null = null;
  private gridAppear = 0.0;
  private gridAppearTarget = 1.0;
  private gridAppearDir = 1.0;

  // Free 3D Orbit + Pan + Fly + Cinematic Orbit Camera state
  private camYaw = 0;
  private camPitch = 0.86;
  private camDist = 16.2;
  private camTargetX = 0;
  private camTargetY = 0.15;
  private camTargetZ = 0;
  private targetYaw = 0;
  private targetPitch = 0.86;
  private targetDist = 16.2;
  private targetCamX = 0;
  private targetCamY = 0.15;
  private targetCamZ = 0;
  private cinematicOrbitState: CinematicOrbitState = createCinematicOrbitState(0.86, 16.2);

  // Pointer & Keyboard input state
  private pointerMode: 'none' | 'orbit' | 'pan' | 'drag-die' = 'none';
  private lastPtrX = 0;
  private lastPtrY = 0;
  private heldKeys = new Set<string>();

  // Scratch math & zero-allocation draw command pool
  private projMat = new Float32Array(16);
  private viewMat = new Float32Array(16);
  private viewProjMat = new Float32Array(16);
  private invViewProjMat = new Float32Array(16);
  private frustumPlanes = new Float32Array(24);
  private rayOrigin = new Float32Array(3);
  private rayDir = new Float32Array(3);
  private rayHit = new Float32Array(3);
  private drawCommandPool: DieDrawCommand[] = Array.from({ length: MAX_POOL_SLOTS }, createEmptyDrawCommand);
  private activeDrawList: DieDrawCommand[] = new Array(MAX_POOL_SLOTS);
  private cameraPosScratch: [number, number, number] = [0, 10, 10];
  private shadowGlowScratch: [number, number, number] = [1, 0.6, 0.2];
  private spinQuatScratch: Quat = { x: 0, y: 0, z: 0, w: 1 };
  private renderFrameScratch: RenderSceneFrame;

  // Shader & color caches
  private shaderMap = new Map<string, ORCShaderPreset>(ORC_SHADER_PRESETS.map((s) => [s.id, s]));
  private linearColorCache = new Map<string, [number, number, number]>();
  private linTint: [number, number, number] = [1, 1, 1];
  private linAccent: [number, number, number] = [0.2, 0.2, 0.2];
  private linGlow: [number, number, number] = [1, 0.5, 0.2];
  private linNumColor: [number, number, number] = [1, 1, 1];
  private linNumOutline: [number, number, number] = [0, 0, 0];
  private linCritSucc: [number, number, number] = [1, 0.85, 0.35];
  private linCritFail: [number, number, number] = [0.9, 0.2, 0.2];

  // Loop, cached viewport size & adaptive performance governor
  private rafId = 0;
  private softwareTimer = 0;
  private lastFrameMs = 0;
  private elapsedTime = 0;
  private rollElapsed = 0;
  private physicsAccumulator = 0;
  private loopActive = false;
  private resizeObserver: ResizeObserver | null = null;
  private canvasCssW = 1280;
  private canvasCssH = 720;
  private adaptiveDprScale = 1.0;
  private adaptiveQualityPenalty = 0;
  private slowFrameStreak = 0;
  private fastFrameStreak = 0;
  private emaFps = 60;
  private emaFrameMs = 4.0;
  private emaPhysicsMs = 0.0;
  private lastPerfEmitMs = 0;
  private lastVisibleDice = 0;
  private lastTotalDice = 0;
  private lastQualityTier = 1;

  constructor(canvas: HTMLCanvasElement, initialConfig: StageConfig, callbacks: StageCallbacks) {
    this.canvas = canvas;
    this.config = { ...initialConfig };
    this.callbacks = callbacks;
    this.syncLinearColors();
    this.inspectQuat = this.computeInspectFaceQuat(initialConfig.inspectDieType, 0);

    for (let i = 0; i < MAX_POOL_SLOTS; i++) {
      this.activeDrawList[i] = this.drawCommandPool[i];
    }

    this.renderFrameScratch = {
      viewProj: this.viewProjMat,
      cameraPos: this.cameraPosScratch,
      time: 0,
      exposure: 1.08,
      showTray: true,
      showTower: false,
      towerTheme: initialConfig.towerTheme,
      showShadows: true,
      qualityTier: 1,
      trayReveal: 1.0,
      trayFlash: 0.0,
      trayMorph: this.trayMorphCur,
      swarmAppear: 1.0,
      swarmAppearMode: -1,
      dice: this.activeDrawList,
      diceCount: 0,
    };

    if (initialConfig.mode === 'matrix') {
      const framing = this.computeMatrixCameraFraming(this.getMatrixGrid());
      this.camYaw = framing.yaw;
      this.camPitch = framing.pitch;
      this.camDist = framing.dist;
      this.camTargetX = framing.tx;
      this.camTargetY = framing.ty;
      this.camTargetZ = framing.tz;
      this.targetYaw = framing.yaw;
      this.targetPitch = framing.pitch;
      this.targetDist = framing.dist;
      this.targetCamX = framing.tx;
      this.targetCamY = framing.ty;
      this.targetCamZ = framing.tz;
    } else if (initialConfig.mode === 'sets-grid') {
      const framing = this.computeSetsGridCameraFraming(6, 8);
      this.camYaw = framing.yaw;
      this.camPitch = framing.pitch;
      this.camDist = framing.dist;
      this.camTargetX = framing.tx;
      this.camTargetY = framing.ty;
      this.camTargetZ = framing.tz;
      this.targetYaw = framing.yaw;
      this.targetPitch = framing.pitch;
      this.targetDist = framing.dist;
      this.targetCamX = framing.tx;
      this.targetCamY = framing.ty;
      this.targetCamZ = framing.tz;
    } else if (initialConfig.mode === 'tower') {
      this.camYaw = 0.36;
      this.camPitch = 0.44;
      this.camDist = 20.6;
      this.camTargetX = 0.0;
      this.camTargetY = 2.85;
      this.camTargetZ = 0.45;
      this.targetYaw = 0.36;
      this.targetPitch = 0.44;
      this.targetDist = 20.6;
      this.targetCamX = 0.0;
      this.targetCamY = 2.85;
      this.targetCamZ = 0.45;
    } else if (initialConfig.mode === 'inspect') {
      this.camYaw = 0.14;
      this.camPitch = 0.46;
      this.camDist = 5.15;
      this.camTargetX = 0;
      this.camTargetY = 1.42;
      this.camTargetZ = 0;
      this.targetYaw = 0.14;
      this.targetPitch = 0.46;
      this.targetDist = 5.15;
      this.targetCamX = 0;
      this.targetCamY = 1.42;
      this.targetCamZ = 0;
    }
  }

  private computeInspectFaceQuat(
    dieType: DieType,
    faceIndex: number,
    alignMode: InspectAlignMode = this.config.inspectAlignMode,
  ): Quat {
    const upQ = quaternionForFaceUp(dieType, faceIndex);
    if (alignMode === 'up') {
      return upQ;
    }
    const tiltToCam = quatFromAxisAngle(1, 0, 0, 0.84);
    return quatMultiply(tiltToCam, upQ);
  }

  private emitInspectTopFaceIfChanged() {
    if (!this.callbacks.onInspectTopFace) return;
    const reading = getTopFaceFromQuaternion(this.config.inspectDieType, this.inspectQuat);
    const sig = `${this.config.inspectDieType}:${reading.faceIndex}`;
    if (sig !== this.lastInspectTopFaceSig) {
      this.lastInspectTopFaceSig = sig;
      this.callbacks.onInspectTopFace({
        faceIndex: reading.faceIndex,
        value: reading.value,
        label: reading.label,
      });
    }
  }

  private computeMatrixLayoutParams(grid: MatrixGridLayout) {
    const numCols = Math.max(1, grid.gridCols);
    const numRows = Math.max(1, grid.gridRows);
    const count = grid.cells.length;
    const dx = numCols <= 4 ? 2.85 : numCols <= 6 ? 2.48 : 2.24;
    const dz = numRows <= 4 ? 2.65 : numRows <= 6 ? 2.48 : 2.28;
    const scale = count > 80 ? 0.62 : count > 24 ? 0.70 : 0.78;
    const x0 = -((numCols - 1) * dx) * 0.5;
    const z0 = -((numRows - 1) * dz) * 0.5;
    return { dx, dz, x0, z0, scale, numCols, numRows };
  }

  private computeMatrixCameraFraming(grid: MatrixGridLayout) {
    const { dx, dz, numCols, numRows } = this.computeMatrixLayoutParams(grid);
    const halfSpanX = (numCols - 1) * dx * 0.5 + 1.35;
    const halfSpanZ = (numRows - 1) * dz * 0.5 + 1.45;
    const rect = this.canvas?.getBoundingClientRect();
    const aspect = rect && rect.height > 10 ? rect.width / rect.height : 1.6;
    const fov = (40 * Math.PI) / 180;
    const tanHalfY = Math.tan(fov * 0.5);
    const tanHalfX = tanHalfY * Math.max(1.0, aspect);

    const pitch = numRows > 10 ? 0.94 : grid.isGallery ? 0.92 : 0.94;
    // Account for perspective foreshortening of the front row (closer to camera by halfSpanZ * cos(pitch))
    const distForFrontX = (halfSpanX * 1.12) / tanHalfX + halfSpanZ * Math.cos(pitch);
    const distForZ = (halfSpanZ * Math.sin(pitch) * 1.36) / tanHalfY;
    const dist = Math.max(11.0, Math.min(46.0, Math.max(distForFrontX, distForZ)));

    return {
      yaw: 0.0,
      pitch,
      dist,
      tx: grid.isGallery ? 0.0 : -0.45,
      ty: 0.2,
      tz: grid.isGallery ? 0.45 : 0.35,
    };
  }

  async init(): Promise<void> {
    const trayBundle = buildTrayGeometryBundle();
    const towerBundle = buildTowerGeometryBundle({
      feltTexture: trayBundle.feltTexture,
      woodTexture: trayBundle.woodTexture,
    });

    const [, wasm, gpu] = await Promise.all([
      RAPIER.init(),
      getFoundryWasmKernel(),
      createFoundryGpuBackend(this.canvas, trayBundle, towerBundle),
    ]);

    if (this.disposed) {
      gpu.dispose();
      return;
    }

    this.wasm = wasm;
    this.gpu = gpu;

    // 1. Arena physics world (hexagonal velvet tray)
    this.world = new RAPIER.World({ x: 0, y: -32, z: 0 });
    this.world.timestep = 1 / 60;
    this.buildTrayColliders();

    // 1b. Gothic Royal Velvet Dice Tower physics world (3 staggered baffles + catch tray)
    this.towerWorld = new RAPIER.World({ x: 0, y: -32, z: 0 });
    this.towerWorld.timestep = 1 / 60;
    this.buildTowerColliders();

    // 2. Matrix tabletop physics world (wide open table for 48-256 interactive dice)
    this.matrixWorld = new RAPIER.World({ x: 0, y: -30, z: 0 });
    this.matrixWorld.timestep = 1 / 60;
    this.buildMatrixTableColliders(this.matrixWorld);

    // 3. Gigantic Dice Sets Grid physics world (48 sets x 7 shapes = 336 live dice)
    this.setsWorld = new RAPIER.World({ x: 0, y: -30, z: 0 });
    this.setsWorld.timestep = 1 / 60;
    this.buildMatrixTableColliders(this.setsWorld);

    this.setupInputListeners();
    this.handleResize();

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.canvas);

    this.ready = true;
    this.syncShaderPalette();
    this.callbacks.onEngineReady?.({
      backend: gpu.kind,
      wasmMemoryMB: Number((wasm.memoryBytes / (1024 * 1024)).toFixed(1)),
    });

    if (this.config.mode === 'arena' || this.config.mode === 'tower') {
      this.trayReveal = 0.0;
      this.trayTargetReveal = 1.0;
      this.trayFlash = 0.0;
      this.trayLockFlashTriggered = false;
      this.placeShowcaseSet(true);
    } else if (this.config.mode === 'inspect') {
      this.trayReveal = 1.0;
      this.trayTargetReveal = 1.0;
      this.inspectAppear = 0.0;
      this.inspectAppearTarget = 1.0;
      this.inspectAppearDir = 1.0;
    } else if (this.config.mode === 'matrix') {
      this.gridAppear = 0.0;
      this.gridAppearTarget = 1.0;
      this.gridAppearDir = 1.0;
      if (this.config.swarmCount > 0) {
        this.syncSwarmIfNeeded(true);
      } else {
        this.syncMatrixPhysicsDice(true);
      }
    } else if (this.config.mode === 'sets-grid') {
      this.gridAppear = 0.0;
      this.gridAppearTarget = 1.0;
      this.gridAppearDir = 1.0;
      this.syncSetsGridDice(true);
    }

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!this.disposed && this.ready) {
          this.rebakeVisibleAtlases();
          this.renderOnce();
        }
      });
    }

    this.renderOnce();
    this.emitPerfNow();
    if (this.needsContinuousLoop()) {
      this.wakeLoop();
    }
  }

  getBackendKind(): GpuBackendKind {
    return this.gpu?.kind ?? 'WebGPU';
  }

  private buildTrayColliders() {
    const floorDesc = RAPIER.ColliderDesc.cuboid(12, 0.5, 12)
      .setTranslation(0, -0.5, 0)
      .setRestitution(0.38)
      .setFriction(0.58);
    this.world.createCollider(floorDesc);

    const apothem = TRAY_INNER_RADIUS * Math.cos(Math.PI / TRAY_SIDES) - 0.08;
    const wallHalfW = TRAY_INNER_RADIUS * Math.sin(Math.PI / TRAY_SIDES) + 0.72;
    const wallHalfH = TRAY_WALL_HEIGHT * 2.8;
    const wallHalfD = 0.45;

    for (let i = 0; i < TRAY_SIDES; i++) {
      const angle = (i * Math.PI * 2) / TRAY_SIDES + TRAY_WALL_ANGLE_OFFSET;
      const dist = apothem + wallHalfD;
      const rotY = -angle + Math.PI / 2;
      const q = quatFromAxisAngle(0, 1, 0, rotY);
      const colDesc = RAPIER.ColliderDesc.cuboid(wallHalfW, wallHalfH, wallHalfD)
        .setTranslation(Math.cos(angle) * dist, wallHalfH - 0.2, Math.sin(angle) * dist)
        .setRotation(q)
        .setRestitution(0.46)
        .setFriction(0.42);
      this.world.createCollider(colDesc);
    }

    const ceilDesc = RAPIER.ColliderDesc.cuboid(10, 0.5, 10)
      .setTranslation(0, 12.5, 0)
      .setRestitution(0.3);
    this.world.createCollider(ceilDesc);
  }

  private buildTowerColliders() {
    const D = TOWER_DIMS;
    const tw = this.towerWorld;
    const addBox = (
      x: number, y: number, z: number,
      hx: number, hy: number, hz: number,
      restitution = 0.42,
      friction = 0.36,
      rot?: Quat,
    ) => {
      const desc = RAPIER.ColliderDesc.cuboid(hx, hy, hz)
        .setTranslation(x, y, z)
        .setRestitution(restitution)
        .setFriction(friction);
      if (rot) desc.setRotation(rot);
      tw.createCollider(desc);
    };

    // 1. Floor slab beneath both tower shaft and catch tray (top surface at y = 0)
    addBox(0, -0.5, 0, 14, 0.5, 14, 0.34, 0.56);

    // 2. Tower Shaft Containment Walls (exact match to TOWER_DIMS interior)
    const wHalf = 0.32;
    const shaftMidZ = (D.shaftZBack + D.shaftZFront) * 0.5;
    const shaftHalfZ = (D.shaftZFront - D.shaftZBack) * 0.5;
    const shaftFullH = 11.5; // covers y = 0..23 (matching wider/taller jam-free tower + drop funnel)
    // Back shaft wall
    addBox(0, shaftFullH, D.shaftZBack - wHalf, D.shaftHalfW + 0.6, shaftFullH, wHalf, 0.44, 0.26);
    // Left & right shaft walls
    addBox(-(D.shaftHalfW + wHalf), shaftFullH, shaftMidZ, wHalf, shaftFullH, shaftHalfZ + 0.35, 0.44, 0.26);
    addBox(D.shaftHalfW + wHalf, shaftFullH, shaftMidZ, wHalf, shaftFullH, shaftHalfZ + 0.35, 0.44, 0.26);
    // Front shaft wall ABOVE exit archway (open beneath y = exitArchHeight + 0.06 so dice shoot out!)
    const frontWallBotY = D.exitArchHeight + 0.06;
    const frontWallTopY = 23.0;
    const frontWallHalfH = (frontWallTopY - frontWallBotY) * 0.5;
    addBox(
      0,
      frontWallBotY + frontWallHalfH,
      D.shaftZFront + wHalf,
      D.shaftHalfW + 0.4,
      frontWallHalfH,
      wHalf,
      0.44,
      0.26,
    );

    // 3. Three Staggered Interior Baffles (exact match to TOWER_DIMS.baffles)
    for (const b of D.baffles) {
      const dz = b.z1 - b.z0;
      const dy = b.y1 - b.y0;
      const len = Math.hypot(dz, dy);
      const signZ = dz >= 0 ? 1 : -1;
      const nY = Math.abs(dz) / len;
      const nZ = (-dy * signZ) / len;
      const theta = Math.atan2(nZ, nY);
      const rot = quatFromAxisAngle(1, 0, 0, theta);
      const halfT = b.thickness * 0.5;
      const midY = (b.y0 + b.y1) * 0.5 - nY * halfT;
      const midZ = (b.z0 + b.z1) * 0.5 - nZ * halfT;
      addBox(0, midY, midZ, D.shaftHalfW + 0.12, halfT, len * 0.5 + 0.04, 0.45, 0.22, rot);
    }

    // 4. Catch Tray Containment Walls (keeping ejected dice cleanly on the purple velvet bed)
    const cWallHalfH = 2.6;
    const cMidZ = (D.catchZBack + D.catchZFront) * 0.5;
    const cHalfZ = (D.catchZFront - D.catchZBack) * 0.5;
    // Left & right catch walls
    addBox(-(D.catchHalfW + wHalf), cWallHalfH - 0.1, cMidZ, wHalf, cWallHalfH, cHalfZ + 0.35, 0.46, 0.40);
    addBox(D.catchHalfW + wHalf, cWallHalfH - 0.1, cMidZ, wHalf, cWallHalfH, cHalfZ + 0.35, 0.46, 0.40);
    // Front catch wall
    addBox(0, cWallHalfH - 0.1, D.catchZFront + wHalf, D.catchHalfW + 0.4, cWallHalfH, wHalf, 0.46, 0.40);
    // Back-left & back-right shoulders flanking the tower archway
    const shoulderW = (D.catchHalfW - D.shaftHalfW) * 0.5 + 0.15;
    const shoulderX = D.shaftHalfW + shoulderW;
    addBox(-shoulderX, cWallHalfH - 0.1, D.catchZBack - wHalf, shoulderW, cWallHalfH, wHalf, 0.46, 0.40);
    addBox(shoulderX, cWallHalfH - 0.1, D.catchZBack - wHalf, shoulderW, cWallHalfH, wHalf, 0.46, 0.40);

    // Front-left & front-right 45-degree chamfer walls matching the octagonal-front catch tray
    const chamMidX = D.catchHalfW - D.catchChamfer * 0.5 + wHalf * 0.707;
    const chamMidZ = D.catchZFront - D.catchChamfer * 0.5 + wHalf * 0.707;
    const chamHalfLen = D.catchChamfer * 0.78;
    addBox(
      chamMidX, cWallHalfH - 0.1, chamMidZ,
      chamHalfLen, cWallHalfH, wHalf,
      0.46, 0.40,
      quatFromAxisAngle(0, 1, 0, Math.PI / 4),
    );
    addBox(
      -chamMidX, cWallHalfH - 0.1, chamMidZ,
      chamHalfLen, cWallHalfH, wHalf,
      0.46, 0.40,
      quatFromAxisAngle(0, 1, 0, -Math.PI / 4),
    );
  }

  private buildMatrixTableColliders(targetWorld: RAPIER.World) {
    // Wide tabletop slab (top surface at y = 0)
    const floorDesc = RAPIER.ColliderDesc.cuboid(96, 0.5, 96)
      .setTranslation(0, -0.5, 0)
      .setRestitution(0.36)
      .setFriction(0.55);
    targetWorld.createCollider(floorDesc);

    // Outer invisible boundary rails at ±48 so flung dice stay on the workbench
    const B = MATRIX_TABLE_BOUND + 4.0;
    const walls: Array<[number, number, number, number, number, number]> = [
      [B, 10, 0, 1, 12, B],
      [-B, 10, 0, 1, 12, B],
      [0, 10, B, B, 12, 1],
      [0, 10, -B, B, 12, 1],
      [0, 26, 0, B, 0.5, B],
    ];
    for (const [x, y, z, hx, hy, hz] of walls) {
      const desc = RAPIER.ColliderDesc.cuboid(hx, hy, hz)
        .setTranslation(x, y, z)
        .setRestitution(0.42)
        .setFriction(0.3);
      targetWorld.createCollider(desc);
    }
  }

  private syncLinearColors() {
    this.linTint = hexToLinearRgb(this.config.tint);
    this.linAccent = hexToLinearRgb(this.config.accent);
    this.linGlow = hexToLinearRgb(this.config.glow);
    this.linNumColor = hexToLinearRgb(this.config.numeralColor);
    this.linNumOutline = hexToLinearRgb(this.config.numeralOutline);
    this.linCritSucc = hexToLinearRgb(this.config.critSuccessHighlight.color);
    this.linCritFail = hexToLinearRgb(this.config.critFailureHighlight.color);
  }

  private ensureMeshUploaded(dieType: DieType, profile: ModelProfileId): string {
    const key = dieMeshKey(dieType, profile);
    if (!this.gpu.hasMesh(key)) {
      let mesh = this.cpuMeshCache.get(key);
      if (!mesh) {
        mesh = createBeveledDieMeshData(dieType, profile, 1.0);
        this.cpuMeshCache.set(key, mesh);
      }
      this.gpu.uploadDieMesh(key, mesh);
    }
    return key;
  }

  private ensureSwarmLodMeshUploaded(dieType: DieType): string {
    const key = `${dieType}:swarm-lod`;
    if (!this.gpu.hasMesh(key)) {
      let mesh = this.cpuMeshCache.get(key);
      if (!mesh) {
        mesh = createLowPolySwarmDieMeshData(dieType, 1.0);
        this.cpuMeshCache.set(key, mesh);
      }
      this.gpu.uploadDieMesh(key, mesh);
    }
    return key;
  }

  private syncShaderPalette() {
    if (!this.ready) return;
    packShaderPaletteBuffer(ORC_SHADER_PRESETS, this.paletteBuf, {
      materialOverride: this.config.materialOverride,
      interiorCoreOverride: this.config.interiorCore,
      glassClarityOverride: this.config.glassClarity,
      labelVfxOverride: this.config.labelVfx,
      inkFinish: this.config.inkFinish,
    });
    this.gpu.uploadShaderPalette(this.paletteBuf);
  }

  private isSwarmMode(): boolean {
    return this.config.mode === 'matrix' && this.config.swarmCount > 0;
  }

  private computeSwarmCameraFraming() {
    const bound = this.swarm.getArenaBound();
    const halfSpan = Math.max(12, bound - 2.0);
    const rect = this.canvas?.getBoundingClientRect();
    const aspect = rect && rect.height > 10 ? rect.width / rect.height : 1.6;
    const fov = (40 * Math.PI) / 180;
    const tanHalfY = Math.tan(fov * 0.5);
    const tanHalfX = tanHalfY * Math.max(1.0, aspect);
    const pitch = 0.88;
    const distX = (halfSpan * 0.96) / tanHalfX + halfSpan * Math.cos(pitch) * 0.55;
    const distZ = (halfSpan * Math.sin(pitch) * 1.18) / tanHalfY;
    const dist = Math.max(18.0, Math.min(220.0, Math.max(distX, distZ)));
    return { yaw: 0.0, pitch, dist, tx: 0.0, ty: 0.3, tz: 0.0 };
  }

  private syncSwarmIfNeeded(reframeCamera = false) {
    if (!this.ready || this.config.swarmCount <= 0) return;
    const dieType = this.config.inspectDieType;
    const sig = `${this.config.swarmCount}|${dieType}`;
    this.ensureMeshUploaded(dieType, this.config.profile);
    this.ensureSwarmLodMeshUploaded(dieType);
    this.ensureAtlasUploaded(dieType, this.config.profile, this.config.decalStyle);

    if (sig !== this.swarmPopulatedSig || this.swarm.getCount() !== this.config.swarmCount) {
      this.swarmPopulatedSig = sig;
      this.swarm.populate(this.wasm, this.config.swarmCount, dieType);
      reframeCamera = true;
    }

    if (reframeCamera) {
      const framing = this.computeSwarmCameraFraming();
      this.targetYaw = framing.yaw;
      this.targetPitch = framing.pitch;
      this.targetDist = framing.dist;
      this.targetCamX = framing.tx;
      this.targetCamY = framing.ty;
      this.targetCamZ = framing.tz;
      this.camYaw = framing.yaw;
      this.camPitch = framing.pitch;
      this.camDist = framing.dist;
      this.camTargetX = framing.tx;
      this.camTargetY = framing.ty;
      this.camTargetZ = framing.tz;
    }
  }

  private getOverridesSignature(dieType: DieType): string {
    const entries = Object.entries(this.config.faceOverrides)
      .filter(([, v]) => v && v.trim().length > 0)
      .sort(([a], [b]) => Number(a) - Number(b));
    if (entries.length === 0) return '';
    return `${dieType}:${entries.map(([k, v]) => `${k}=${v}`).join(',')}`;
  }

  private ensureAtlasUploaded(dieType: DieType, profile: ModelProfileId, decalStyle: DecalStyleId, forceRebake = false): string {
    const sig = this.getOverridesSignature(dieType);
    const key = dieAtlasKey(dieType, profile, decalStyle, this.config.symbolPack, sig);
    if (forceRebake || !this.gpu.hasAtlas(key)) {
      const atlas = bakeNumeralAtlasWasm(
        this.wasm,
        dieType,
        profile,
        decalStyle,
        this.config.symbolPack,
        this.config.faceOverrides,
      );
      this.gpu.uploadAtlas(key, atlas);
    }
    return key;
  }

  private resolveActiveInterior(): {
    modeId: number;
    modeName: Exclude<InteriorCoreId, 'auto'>;
    clarity: number;
    fill: number;
    ior: number;
    viscosity: number;
  } {
    const preset = resolveShaderInterior(this.config.shader.layer);
    if (this.config.interiorCore === 'auto') {
      return {
        modeId: INTERIOR_MODE_INDEX_MAP[preset.mode] ?? 0,
        modeName: preset.mode,
        clarity: preset.mode === 'solid' ? 0 : this.config.glassClarity,
        fill: this.config.interiorFill,
        ior: preset.ior,
        viscosity: preset.viscosity,
      };
    }
    const spec = INTERIOR_CORES.find((c) => c.id === this.config.interiorCore);
    const modeName = this.config.interiorCore;
    return {
      modeId: INTERIOR_MODE_INDEX_MAP[modeName] ?? 0,
      modeName,
      clarity: modeName === 'solid' ? 0 : this.config.glassClarity,
      fill: this.config.interiorFill,
      ior: spec?.defaultIor ?? 1.52,
      viscosity: modeName === 'liquid' ? preset.viscosity : 0.45,
    };
  }

  private resolveActiveLabelVfxId(): number {
    const vfx =
      this.config.labelVfx === 'auto'
        ? resolveShaderLabelVfx(this.config.shader.layer)
        : this.config.labelVfx;
    return LABEL_VFX_INDEX_MAP[vfx] ?? 0;
  }

  private getLinearRgbCached(hex: string): [number, number, number] {
    let c = this.linearColorCache.get(hex);
    if (!c) {
      c = hexToLinearRgb(hex);
      this.linearColorCache.set(hex, c);
    }
    return c;
  }

  private getMatrixGrid(): MatrixGridLayout {
    if (!this.matrixGridCache) {
      this.matrixGridCache = buildMatrixGrid({
        rowAxis: this.config.matrixRowAxis,
        colAxis: this.config.matrixColAxis,
        filterGroup: this.config.matrixFilterGroup,
        page: this.config.matrixPage,
        rowsPerPage: 4,
        showAll: this.config.matrixShowAll,
        activeShaderId: this.config.shader.id,
        activeProfile: this.config.profile,
        activeDieType: this.config.inspectDieType,
        activeIntensity: this.config.intensity,
        activeEdgeSoftness: this.config.edgeSoftness,
      });
    }
    return this.matrixGridCache;
  }

  private clearMatrixPhysicsDice() {
    this.draggedMatrixDie = null;
    this.hoveredMatrixDie = null;
    for (const d of this.matrixDice) {
      this.matrixWorld.removeRigidBody(d.body);
    }
    this.matrixDice = [];
    this.matrixBodiesAwake = false;
  }

  private syncMatrixPhysicsDice(reframeCamera = false) {
    if (!this.ready || !this.matrixWorld) return;
    const grid = this.getMatrixGrid();
    const sig = `${grid.cells.map((c) => c.cellKey).join(';')}|${this.config.decalStyle}|${this.config.symbolPack}|${this.getOverridesSignature(this.config.inspectDieType)}`;
    if (sig === this.matrixPhysicsSig && this.matrixDice.length === Math.min(grid.cells.length, MAX_POOL_SLOTS)) {
      return;
    }

    this.matrixPhysicsSig = sig;
    this.clearMatrixPhysicsDice();

    const params = this.computeMatrixLayoutParams(grid);
    this.matrixLayoutGeom = {
      dx: params.dx,
      dz: params.dz,
      x0: params.x0,
      z0: params.z0,
      scale: params.scale,
    };

    const count = Math.min(grid.cells.length, MAX_POOL_SLOTS);
    for (let i = 0; i < count; i++) {
      const cell = grid.cells[i];
      const mKey = this.ensureMeshUploaded(cell.dieType, cell.profile);
      const aKey = this.ensureAtlasUploaded(cell.dieType, cell.profile, this.config.decalStyle);

      const bp = getPolyhedronBlueprint(cell.dieType, 1.0);
      const wx = params.x0 + cell.colIdx * params.dx;
      const wz = params.z0 + cell.rowIdx * params.dz;
      const restY = bp.radius * params.scale * 0.78;
      const q = quaternionForFaceUp(cell.dieType, 0);

      const rbDesc = RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(wx, restY, wz)
        .setRotation(q)
        .setLinearDamping(0.40)
        .setAngularDamping(0.46)
        .setCcdEnabled(true);
      const body = this.matrixWorld.createRigidBody(rbDesc);
      body.sleep();

      const hull = this.getScaledConvexHull(cell.dieType, params.scale);
      const colDesc = RAPIER.ColliderDesc.convexHull(hull)!
        .setRestitution(0.38)
        .setFriction(0.56)
        .setDensity(2.0);
      const collider = this.matrixWorld.createCollider(colDesc, body);

      const mat = new Float32Array(16);
      this.wasm.writeModelMatrix(wx, restY, wz, q.x, q.y, q.z, q.w, params.scale, mat);

      const shader = this.shaderMap.get(cell.shaderId) ?? this.config.shader;
      const autoInt = resolveShaderInterior(shader.layer);

      this.matrixDice.push({
        index: i,
        cell,
        body,
        collider,
        homeX: wx,
        homeY: restY,
        homeZ: wz,
        homeQuat: q,
        posX: wx,
        posY: restY,
        posZ: wz,
        quat: { ...q },
        modelMatrix: mat,
        scale: params.scale,
        radius: bp.radius * params.scale,
        prevVx: 0,
        prevVy: 0,
        prevVz: 0,
        rollTickAccum: 0,
        sloshX: 0,
        sloshZ: 0,
        sloshVx: 0,
        sloshVz: 0,
        sloshPhase: i * 0.73,
        agitation: 0.18,
        seed: 1.37 + i * 0.91,
        meshKey: mKey,
        atlasKey: aKey,
        shader,
        layerId: LAYER_INDEX_MAP[shader.layer] ?? 0,
        autoInt,
        autoIntModeId: INTERIOR_MODE_INDEX_MAP[autoInt.mode] ?? 0,
        autoLabelVfxId: LABEL_VFX_INDEX_MAP[resolveShaderLabelVfx(shader.layer)] ?? 0,
        tint: this.getLinearRgbCached(shader.tint),
        accent: this.getLinearRgbCached(shader.accent),
        glow: this.getLinearRgbCached(shader.glow),
        numColor: this.getLinearRgbCached(shader.numeralColor),
        numOutline: this.getLinearRgbCached(shader.numeralOutline),
        p0: shader.params[0] ?? 3.0,
        p1: shader.params[1] ?? 0.4,
        p2: shader.params[2] ?? 0.0,
        isDisplaced: false,
      });
    }

    if (reframeCamera) {
      const framing = this.computeMatrixCameraFraming(grid);
      this.targetYaw = framing.yaw;
      this.targetPitch = framing.pitch;
      this.targetDist = framing.dist;
      this.targetCamX = framing.tx;
      this.targetCamY = framing.ty;
      this.targetCamZ = framing.tz;
      this.camYaw = framing.yaw;
      this.camPitch = framing.pitch;
      this.camDist = framing.dist;
      this.camTargetX = framing.tx;
      this.camTargetY = framing.ty;
      this.camTargetZ = framing.tz;
    }

    this.lastMatrixOverlaySig = '';
  }

  public tumbleMatrixDice() {
    if (!this.ready || this.config.mode !== 'matrix') return;
    if (this.isSwarmMode()) {
      this.syncSwarmIfNeeded(false);
      this.swarm.tumbleAll(this.wasm);
      diceSoundEngine.playThrowRattle(12, this.config.sound, 'liquid', 0.45, this.config.throwStyle, this.config.inspectDieType);
      this.wakeLoop();
      return;
    }
    if (this.matrixDice.length === 0) this.syncMatrixPhysicsDice(false);

    for (const d of this.matrixDice) {
      d.body.wakeUp();
      d.isDisplaced = true;
      const vx = (Math.random() - 0.5) * 5.2;
      const vy = 6.2 + Math.random() * 5.8;
      const vz = (Math.random() - 0.5) * 5.2;
      d.body.setLinvel({ x: vx, y: vy, z: vz }, true);
      d.body.setAngvel(
        {
          x: (Math.random() - 0.5) * 14,
          y: (Math.random() - 0.5) * 14,
          z: (Math.random() - 0.5) * 14,
        },
        true,
      );
      d.prevVx = vx;
      d.prevVy = vy;
      d.prevVz = vz;
      d.rollTickAccum = 0;
      d.agitation = 1.25;
      d.sloshVx = (Math.random() - 0.5) * 2.6;
      d.sloshVz = (Math.random() - 0.5) * 2.6;
    }

    this.matrixBodiesAwake = true;
    diceSoundEngine.playThrowRattle(
      Math.min(12, this.matrixDice.length),
      this.config.sound,
      'liquid',
      0.45,
      this.config.throwStyle,
      this.config.inspectDieType,
    );
    this.wakeLoop();
  }

  public regridMatrixDice() {
    if (!this.ready || this.config.mode !== 'matrix') return;
    if (this.isSwarmMode()) {
      this.swarm.regridAll(this.wasm);
      this.renderOnce();
      this.emitPerfNow();
      return;
    }
    this.draggedMatrixDie = null;
    for (const d of this.matrixDice) {
      d.body.setTranslation({ x: d.homeX, y: d.homeY, z: d.homeZ }, false);
      d.body.setRotation(d.homeQuat, false);
      d.body.setLinvel({ x: 0, y: 0, z: 0 }, false);
      d.body.setAngvel({ x: 0, y: 0, z: 0 }, false);
      d.body.sleep();
      d.posX = d.homeX;
      d.posY = d.homeY;
      d.posZ = d.homeZ;
      d.quat = { ...d.homeQuat };
      d.prevVx = 0;
      d.prevVy = 0;
      d.prevVz = 0;
      d.sloshX = 0;
      d.sloshZ = 0;
      d.sloshVx = 0;
      d.sloshVz = 0;
      d.agitation = 0.18;
      d.isDisplaced = false;
      this.wasm.writeModelMatrix(
        d.posX, d.posY, d.posZ,
        d.quat.x, d.quat.y, d.quat.z, d.quat.w,
        d.scale,
        d.modelMatrix,
      );
    }
    this.matrixBodiesAwake = false;
    this.lastMatrixOverlaySig = '';
    this.renderOnce();
    this.emitPerfNow();
  }

  // ============================================================================
  // GIGANTIC DICE SETS GRID (48 Complete 7-Piece Sets = 336 Live Dice + 48 3D Buttons)
  // ============================================================================

  private computeSetsGridCameraFraming(cols: number, rows: number) {
    const geom = DEFAULT_SETS_POD_GEOM;
    const halfSpanX = (Math.max(1, cols) - 1) * geom.podSpacingX * 0.5 + geom.podHalfX + 0.8;
    const halfSpanZ = (Math.max(1, rows) - 1) * geom.podSpacingZ * 0.5 + geom.podHalfZ + 1.4;
    const rect = this.canvas?.getBoundingClientRect();
    const aspect = rect && rect.height > 10 ? rect.width / rect.height : 1.6;
    const fov = (40 * Math.PI) / 180;
    const tanHalfY = Math.tan(fov * 0.5);
    const tanHalfX = tanHalfY * Math.max(1.0, aspect);
    const pitch = 0.86;
    const distX = (halfSpanX * 1.12) / tanHalfX + halfSpanZ * Math.cos(pitch);
    const distZ = (halfSpanZ * Math.sin(pitch) * 1.32) / tanHalfY;
    const dist = Math.max(18.0, Math.min(78.0, Math.max(distX, distZ)));
    return { yaw: 0, pitch, dist, tx: 0, ty: 0.2, tz: 0.6 };
  }

  private ensureTumbleButton3DUploaded() {
    if (!this.gpu.hasMesh(TUMBLE_BTN_MESH_KEY)) {
      const mesh = createTumbleButton3DMesh();
      this.gpu.uploadDieMesh(TUMBLE_BTN_MESH_KEY, mesh);
    }
    if (!this.gpu.hasAtlas(TUMBLE_BTN_ATLAS_KEY)) {
      const atlas = createTumbleButtonAtlas(this.wasm);
      this.gpu.uploadAtlas(TUMBLE_BTN_ATLAS_KEY, atlas);
    }
  }

  private clearSetsGridDice() {
    this.draggedSetsDie = null;
    this.hoveredSetsDie = null;
    this.hoveredSetsButtonIdx = -1;
    this.setsGridPendingLaunches = [];
    for (const d of this.setsGridFlatDice) {
      this.setsWorld.removeRigidBody(d.body);
    }
    this.setsGridSets = [];
    this.setsGridFlatDice = [];
    this.setsGridBodiesAwake = false;
  }

  private syncSetsGridDice(reframeCamera = false, restoreFrom?: SetsGridSnapshot | null) {
    if (!this.ready || !this.setsWorld) return;
    this.ensureTumbleButton3DUploaded();

    const sig = `${this.config.setsGridFilterGroup}|${this.config.profile}|${this.config.edgeSoftness.toFixed(2)}|${this.config.decalStyle}|${this.config.symbolPack}|${this.getOverridesSignature(this.config.inspectDieType)}`;
    const snapshotToUse = restoreFrom ?? this.pendingRestoreSetsSnapshot;
    if (!snapshotToUse && sig === this.setsGridSig && this.setsGridSets.length > 0) {
      return;
    }

    this.pendingRestoreSetsSnapshot = null;
    this.setsGridSig = sig;
    this.clearSetsGridDice();

    // Ensure all 7 polyhedra meshes & atlases are uploaded once
    for (const dt of FULL_SET_DIE_TYPES) {
      this.ensureMeshUploaded(dt, this.config.profile);
      this.ensureAtlasUploaded(dt, this.config.profile, this.config.decalStyle);
    }

    const baseSnap =
      snapshotToUse && snapshotToUse.layout.filterGroup === this.config.setsGridFilterGroup
        ? snapshotToUse
        : buildSetsGridSnapshot({
            filterGroup: this.config.setsGridFilterGroup,
            profile: this.config.profile,
            edgeSoftness: this.config.edgeSoftness,
            decalStyle: this.config.decalStyle,
            symbolPack: this.config.symbolPack,
          });

    this.setsGridCols = baseSnap.layout.cols;
    this.setsGridRows = baseSnap.layout.rows;
    this.setsGridTotalRolls = baseSnap.totalRolls;

    const geom = DEFAULT_SETS_POD_GEOM;
    const scale = baseSnap.layout.dieScale || geom.dieScale;

    for (let sIdx = 0; sIdx < baseSnap.sets.length; sIdx++) {
      const sData = baseSnap.sets[sIdx];
      const shader = this.shaderMap.get(sData.shaderId) ?? this.config.shader;
      const autoInt = resolveShaderInterior(shader.layer);
      const btnBaseY = sData.buttonPos[1];
      const btnMat = new Float32Array(16);
      this.wasm.writeModelMatrix(
        sData.buttonPos[0],
        btnBaseY,
        sData.buttonPos[2],
        0,
        0,
        0,
        1,
        geom.buttonRadius,
        btnMat,
      );

      const runtimeDice: RuntimeSetDie[] = [];
      for (let dIdx = 0; dIdx < sData.dice.length; dIdx++) {
        const dData = sData.dice[dIdx];
        const mKey = this.ensureMeshUploaded(dData.dieType, this.config.profile);
        const aKey = this.ensureAtlasUploaded(dData.dieType, this.config.profile, this.config.decalStyle);
        const bp = getPolyhedronBlueprint(dData.dieType, 1.0);
        const q: Quat = {
          x: dData.quat[0],
          y: dData.quat[1],
          z: dData.quat[2],
          w: dData.quat[3],
        };
        const homeQ = quaternionForFaceUp(dData.dieType, dData.faceIdx);
        const rbDesc = RAPIER.RigidBodyDesc.dynamic()
          .setTranslation(dData.pos[0], dData.pos[1], dData.pos[2])
          .setRotation(q)
          .setLinearDamping(0.42)
          .setAngularDamping(0.48)
          .setCcdEnabled(true);
        const body = this.setsWorld.createRigidBody(rbDesc);
        body.sleep();

        const hull = this.getScaledConvexHull(dData.dieType, scale);
        const colDesc = RAPIER.ColliderDesc.convexHull(hull)!
          .setRestitution(0.38)
          .setFriction(0.56)
          .setDensity(2.0);
        const collider = this.setsWorld.createCollider(colDesc, body);

        const mat = new Float32Array(16);
        this.wasm.writeModelMatrix(dData.pos[0], dData.pos[1], dData.pos[2], q.x, q.y, q.z, q.w, scale, mat);

        const runtimeDie: RuntimeSetDie = {
          dieId: dData.dieId,
          setIndex: sIdx,
          dieType: dData.dieType,
          body,
          collider,
          homeX: dData.homePos[0],
          homeY: dData.homePos[1],
          homeZ: dData.homePos[2],
          homeQuat: homeQ,
          posX: dData.pos[0],
          posY: dData.pos[1],
          posZ: dData.pos[2],
          quat: { ...q },
          modelMatrix: mat,
          scale,
          radius: bp.radius * scale,
          prevVx: 0,
          prevVy: 0,
          prevVz: 0,
          rollTickAccum: 0,
          sloshX: 0,
          sloshZ: 0,
          sloshVx: 0,
          sloshVz: 0,
          sloshPhase: (sIdx * 7 + dIdx) * 0.61,
          agitation: 0.16,
          seed: 2.17 + sIdx * 1.13 + dIdx * 0.37,
          meshKey: mKey,
          atlasKey: aKey,
          faceIdx: dData.faceIdx,
          value: dData.value,
          label: dData.label,
          isDisplaced: sData.rollCount > 0,
        };
        runtimeDice.push(runtimeDie);
        this.setsGridFlatDice.push(runtimeDie);
      }

      this.setsGridSets.push({
        serialId: sData.serialId,
        setIndex: sIdx,
        rowIdx: sData.rowIdx,
        colIdx: sData.colIdx,
        shader,
        recipeId: sData.recipeId,
        entryId: sData.entryId,
        profile: this.config.profile,
        edgeSoftness: this.config.edgeSoftness,
        layerId: LAYER_INDEX_MAP[shader.layer] ?? 0,
        autoInt,
        autoIntModeId: INTERIOR_MODE_INDEX_MAP[autoInt.mode] ?? 0,
        autoLabelVfxId: LABEL_VFX_INDEX_MAP[resolveShaderLabelVfx(shader.layer)] ?? 0,
        tint: this.getLinearRgbCached(shader.tint),
        accent: this.getLinearRgbCached(shader.accent),
        glow: this.getLinearRgbCached(shader.glow),
        numColor: this.getLinearRgbCached(shader.numeralColor),
        numOutline: this.getLinearRgbCached(shader.numeralOutline),
        p0: shader.params[0] ?? 3.0,
        p1: shader.params[1] ?? 0.4,
        p2: shader.params[2] ?? 0.0,
        centerX: sData.centerX,
        centerZ: sData.centerZ,
        btnX: sData.buttonPos[0],
        btnBaseY,
        btnZ: sData.buttonPos[2],
        btnRadius: geom.buttonRadius,
        btnPressDepth: 0,
        btnPulse: 0,
        btnModelMatrix: btnMat,
        rollCount: sData.rollCount,
        rollSeed: sData.rollSeed,
        rollTotal: computeSetRollTotal(runtimeDice),
        settled: true,
        dice: runtimeDice,
      });
    }

    if (reframeCamera) {
      const framing = this.computeSetsGridCameraFraming(this.setsGridCols, this.setsGridRows);
      this.targetYaw = framing.yaw;
      this.targetPitch = framing.pitch;
      this.targetDist = framing.dist;
      this.targetCamX = framing.tx;
      this.targetCamY = framing.ty;
      this.targetCamZ = framing.tz;
      this.camYaw = framing.yaw;
      this.camPitch = framing.pitch;
      this.camDist = framing.dist;
      this.camTargetX = framing.tx;
      this.camTargetY = framing.ty;
      this.camTargetZ = framing.tz;
    }

    this.lastSetsOverlaySig = '';
    this.emitSetsGridSnapshotNow();
  }

  private executeSetRollPlan(plan: SetsGridRollPlan, playAudio: boolean) {
    const set = this.setsGridSets[plan.setIndex];
    if (!set) return;

    // Physically depress the 3D push-button & light up its brass rim
    set.btnPressDepth = 0.14;
    set.btnPulse = 1.0;
    set.rollCount += 1;
    set.rollSeed = plan.seed;
    set.settled = false;
    this.setsGridTotalRolls += 1;

    for (let i = 0; i < set.dice.length && i < plan.dice.length; i++) {
      const d = set.dice[i];
      const dp = plan.dice[i];
      d.body.wakeUp();
      d.isDisplaced = true;
      d.body.setTranslation({ x: dp.startPos[0], y: dp.startPos[1], z: dp.startPos[2] }, true);
      d.body.setRotation(dp.startQuat, true);
      d.body.setLinvel({ x: dp.linVel[0], y: dp.linVel[1], z: dp.linVel[2] }, true);
      d.body.setAngvel({ x: dp.angVel[0], y: dp.angVel[1], z: dp.angVel[2] }, true);
      d.posX = dp.startPos[0];
      d.posY = dp.startPos[1];
      d.posZ = dp.startPos[2];
      d.quat = { ...dp.startQuat };
      d.prevVx = dp.linVel[0];
      d.prevVy = dp.linVel[1];
      d.prevVz = dp.linVel[2];
      d.rollTickAccum = 0;
      d.agitation = 1.25;
      d.sloshVx = dp.sloshVx;
      d.sloshVz = dp.sloshVz;
      this.wasm.writeModelMatrix(
        d.posX,
        d.posY,
        d.posZ,
        d.quat.x,
        d.quat.y,
        d.quat.z,
        d.quat.w,
        d.scale,
        d.modelMatrix,
      );
    }

    this.setsGridBodiesAwake = true;

    if (playAudio) {
      const panX = Math.max(-0.85, Math.min(0.85, (set.centerX - this.camTargetX) / 18.0));
      // Tactile brass 3D button press click + set-material throw rattle
      diceSoundEngine.playCollision({
        soundClass: 'clockwork',
        impactSpeed: 5.4,
        kind: 'pickup',
        dieType: 'd6',
        panX,
      });
      diceSoundEngine.playThrowRattle(
        set.dice.length,
        set.shader.sound,
        set.autoInt.mode,
        set.autoInt.viscosity,
        this.config.throwStyle,
        'd20',
      );
    }
  }

  public tumbleSingleSet(setIndex: number) {
    if (!this.ready) return;
    if (this.setsGridSets.length === 0) this.syncSetsGridDice(false);
    const set = this.setsGridSets[setIndex];
    if (!set) return;

    const plan = generateUniqueSetRollPlan({
      setIndex: set.setIndex,
      serialId: set.serialId,
      centerX: set.centerX,
      centerZ: set.centerZ,
      diceHomes: set.dice.map((d) => ({
        dieType: d.dieType,
        homeX: d.homeX,
        homeY: d.homeY,
        homeZ: d.homeZ,
      })),
      rollNonce: ++this.setsGridRollNonce,
      entropyBits: getHostEntropyUint32(),
      previousSeed: set.rollSeed,
      forceScale: this.config.throwForce,
      spinScale: this.config.throwSpin,
      delaySec: 0,
    });
    this.executeSetRollPlan(plan, true);
    this.lastSetsOverlaySig = '';
    this.emitSetsGridSnapshotNow();
    this.wakeLoop();
  }

  public tumbleAllSets() {
    if (!this.ready) return;
    if (this.setsGridSets.length === 0) this.syncSetsGridDice(false);
    if (this.setsGridSets.length === 0) return;

    this.setsGridPendingLaunches = [];
    const baseEntropy = getHostEntropyUint32();

    for (let i = 0; i < this.setsGridSets.length; i++) {
      const set = this.setsGridSets[i];
      const delaySec = set.rowIdx * 0.032 + set.colIdx * 0.022;
      const plan = generateUniqueSetRollPlan({
        setIndex: set.setIndex,
        serialId: set.serialId,
        centerX: set.centerX,
        centerZ: set.centerZ,
        diceHomes: set.dice.map((d) => ({
          dieType: d.dieType,
          homeX: d.homeX,
          homeY: d.homeY,
          homeZ: d.homeZ,
        })),
        rollNonce: ++this.setsGridRollNonce,
        entropyBits: (baseEntropy ^ getHostEntropyUint32()) >>> 0,
        previousSeed: set.rollSeed,
        forceScale: this.config.throwForce,
        spinScale: this.config.throwSpin,
        delaySec,
      });

      if (delaySec <= 0.001) {
        this.executeSetRollPlan(plan, false);
      } else {
        this.setsGridPendingLaunches.push({ plan, remainingSec: delaySec });
      }
    }

    this.setsGridBodiesAwake = true;
    diceSoundEngine.playThrowRattle(
      14,
      this.config.sound,
      'liquid',
      0.42,
      this.config.throwStyle,
      'd20',
    );
    this.lastSetsOverlaySig = '';
    this.emitSetsGridSnapshotNow();
    this.wakeLoop();
  }

  public regridAllSets() {
    if (!this.ready || this.setsGridSets.length === 0) return;
    this.draggedSetsDie = null;
    this.setsGridPendingLaunches = [];

    for (const set of this.setsGridSets) {
      set.btnPressDepth = 0;
      set.btnPulse = 0;
      set.settled = true;
      for (const d of set.dice) {
        const bp = getPolyhedronBlueprint(d.dieType, 1.0);
        let topIdx = 0;
        let bestVal = -1;
        for (let f = 0; f < bp.faces.length; f++) {
          const fv = d.dieType === 'd100' && bp.faces[f].value === 0 ? 100 : bp.faces[f].value;
          if (fv > bestVal) {
            bestVal = fv;
            topIdx = f;
          }
        }
        const q = quaternionForFaceUp(d.dieType, topIdx);
        d.homeQuat = q;
        d.body.setTranslation({ x: d.homeX, y: d.homeY, z: d.homeZ }, false);
        d.body.setRotation(q, false);
        d.body.setLinvel({ x: 0, y: 0, z: 0 }, false);
        d.body.setAngvel({ x: 0, y: 0, z: 0 }, false);
        d.body.sleep();
        d.posX = d.homeX;
        d.posY = d.homeY;
        d.posZ = d.homeZ;
        d.quat = { ...q };
        d.faceIdx = topIdx;
        d.value = bp.faces[topIdx].value;
        d.label = bp.faces[topIdx].label;
        d.prevVx = 0;
        d.prevVy = 0;
        d.prevVz = 0;
        d.sloshX = 0;
        d.sloshZ = 0;
        d.sloshVx = 0;
        d.sloshVz = 0;
        d.agitation = 0.16;
        d.isDisplaced = false;
        this.wasm.writeModelMatrix(
          d.posX,
          d.posY,
          d.posZ,
          d.quat.x,
          d.quat.y,
          d.quat.z,
          d.quat.w,
          d.scale,
          d.modelMatrix,
        );
      }
      set.rollTotal = computeSetRollTotal(set.dice);
    }

    this.setsGridBodiesAwake = false;
    this.lastSetsOverlaySig = '';
    this.emitSetsGridSnapshotNow();
    this.renderOnce();
    this.emitPerfNow();
  }

  public focusCameraOnSet(setIndex: number) {
    const set = this.setsGridSets[setIndex];
    if (!set) return;
    this.targetYaw = 0;
    this.targetPitch = 0.78;
    this.targetDist = 8.4;
    this.targetCamX = set.centerX;
    this.targetCamY = 0.25;
    this.targetCamZ = set.centerZ + 0.35;
    set.btnPulse = 0.75;
    this.wakeLoop();
  }

  public exportSetsGridSnapshot(): SetsGridSnapshot {
    if (this.setsGridSets.length === 0) {
      return buildSetsGridSnapshot({
        filterGroup: this.config.setsGridFilterGroup,
        profile: this.config.profile,
        edgeSoftness: this.config.edgeSoftness,
        decalStyle: this.config.decalStyle,
        symbolPack: this.config.symbolPack,
      });
    }
    const geom = DEFAULT_SETS_POD_GEOM;
    const sets: SerializedDiceSet[] = this.setsGridSets.map((s) => {
      const dice: SerializedSetDie[] = s.dice.map((d) => ({
        dieId: d.dieId,
        dieType: d.dieType,
        homePos: [Number(d.homeX.toFixed(4)), Number(d.homeY.toFixed(4)), Number(d.homeZ.toFixed(4))],
        pos: [Number(d.posX.toFixed(4)), Number(d.posY.toFixed(4)), Number(d.posZ.toFixed(4))],
        quat: [
          Number(d.quat.x.toFixed(5)),
          Number(d.quat.y.toFixed(5)),
          Number(d.quat.z.toFixed(5)),
          Number(d.quat.w.toFixed(5)),
        ],
        faceIdx: d.faceIdx,
        value: d.value,
        label: d.label,
      }));
      return {
        serialId: s.serialId,
        setIndex: s.setIndex,
        rowIdx: s.rowIdx,
        colIdx: s.colIdx,
        shaderId: s.shader.id,
        shaderName: s.shader.name,
        recipeId: s.recipeId,
        entryId: s.entryId,
        sound: s.shader.sound,
        profile: s.profile,
        edgeSoftness: Number(s.edgeSoftness.toFixed(3)),
        centerX: Number(s.centerX.toFixed(4)),
        centerZ: Number(s.centerZ.toFixed(4)),
        buttonPos: [
          Number(s.btnX.toFixed(4)),
          Number(s.btnBaseY.toFixed(4)),
          Number(s.btnZ.toFixed(4)),
        ],
        rollCount: s.rollCount,
        rollSeed: s.rollSeed,
        rollTotal: s.rollTotal,
        settled: s.settled,
        dice,
      };
    });

    return {
      schemaVersion: SETS_GRID_SCHEMA_VERSION,
      gridId: SETS_GRID_ID,
      serializedAt: new Date().toISOString(),
      totalRolls: this.setsGridTotalRolls,
      layout: {
        cols: this.setsGridCols,
        rows: this.setsGridRows,
        totalSets: sets.length,
        totalDice: sets.length * FULL_SET_DIE_TYPES.length,
        filterGroup: this.config.setsGridFilterGroup,
        profile: this.config.profile,
        edgeSoftness: Number(this.config.edgeSoftness.toFixed(3)),
        decalStyle: this.config.decalStyle,
        symbolPack: this.config.symbolPack,
        podSpacingX: geom.podSpacingX,
        podSpacingZ: geom.podSpacingZ,
        dieScale: geom.dieScale,
      },
      sets,
    };
  }

  public restoreSetsGridSnapshot(snapshot: SetsGridSnapshot): boolean {
    if (!this.ready) {
      this.pendingRestoreSetsSnapshot = snapshot;
      return true;
    }
    this.syncSetsGridDice(false, snapshot);
    this.renderOnce();
    this.emitPerfNow();
    return true;
  }

  private emitSetsGridSnapshotNow() {
    if (!this.callbacks.onSetsGridSnapshot) return;
    this.callbacks.onSetsGridSnapshot(this.exportSetsGridSnapshot());
  }

  private pickSetsGridButtonAtClient(clientX: number, clientY: number): number {
    if (this.setsGridSets.length === 0) return -1;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 1 || rect.height <= 1) return -1;
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = 1 - ((clientY - rect.top) / rect.height) * 2;
    if (!mat4Invert(this.invViewProjMat, this.viewProjMat)) return -1;

    unprojectScreenRay(
      this.invViewProjMat,
      ndcX,
      ndcY,
      this.gpu.zeroToOneDepth,
      this.rayOrigin,
      this.rayDir,
    );

    const ox = this.rayOrigin[0];
    const oy = this.rayOrigin[1];
    const oz = this.rayOrigin[2];
    const dx = this.rayDir[0];
    const dy = this.rayDir[1];
    const dz = this.rayDir[2];

    let bestIdx = -1;
    let bestT = Infinity;
    for (let i = 0; i < this.setsGridSets.length; i++) {
      const s = this.setsGridSets[i];
      const by = s.btnBaseY - s.btnPressDepth;
      const t = raySphereIntersect(ox, oy, oz, dx, dy, dz, s.btnX, by + 0.06, s.btnZ, s.btnRadius * 1.45);
      if (t > 0 && t < bestT) {
        bestT = t;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  private pickSetsGridDieAtClient(clientX: number, clientY: number): RuntimeSetDie | null {
    if (this.setsGridFlatDice.length === 0) return null;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 1 || rect.height <= 1) return null;
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = 1 - ((clientY - rect.top) / rect.height) * 2;
    if (!mat4Invert(this.invViewProjMat, this.viewProjMat)) return null;

    unprojectScreenRay(
      this.invViewProjMat,
      ndcX,
      ndcY,
      this.gpu.zeroToOneDepth,
      this.rayOrigin,
      this.rayDir,
    );

    const ox = this.rayOrigin[0];
    const oy = this.rayOrigin[1];
    const oz = this.rayOrigin[2];
    const dx = this.rayDir[0];
    const dy = this.rayDir[1];
    const dz = this.rayDir[2];

    let closest: RuntimeSetDie | null = null;
    let bestT = Infinity;
    for (let i = 0; i < this.setsGridFlatDice.length; i++) {
      const d = this.setsGridFlatDice[i];
      const t = raySphereIntersect(ox, oy, oz, dx, dy, dz, d.posX, d.posY, d.posZ, d.radius * 1.24);
      if (t > 0 && t < bestT) {
        bestT = t;
        closest = d;
      }
    }
    return closest;
  }

  private projectWorldPoint(
    wx: number,
    wy: number,
    wz: number,
    cssW: number,
    cssH: number,
  ): { x: number; y: number; inFront: boolean } {
    const m = this.viewProjMat;
    const cx = m[0] * wx + m[4] * wy + m[8] * wz + m[12];
    const cy = m[1] * wx + m[5] * wy + m[9] * wz + m[13];
    const cw = m[3] * wx + m[7] * wy + m[11] * wz + m[15];
    const inFront = cw > 0.08;
    const invW = Math.abs(cw) > 1e-5 ? 1 / cw : 1;
    const ndcX = cx * invW;
    const ndcY = cy * invW;
    return {
      x: (ndcX * 0.5 + 0.5) * cssW,
      y: (0.5 - ndcY * 0.5) * cssH,
      inFront,
    };
  }

  private pickMatrixDieAtClient(clientX: number, clientY: number): MatrixPhysicsDie | null {
    if (this.matrixDice.length === 0) return null;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 1 || rect.height <= 1) return null;
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = 1 - ((clientY - rect.top) / rect.height) * 2;
    if (!mat4Invert(this.invViewProjMat, this.viewProjMat)) return null;

    unprojectScreenRay(
      this.invViewProjMat,
      ndcX,
      ndcY,
      this.gpu.zeroToOneDepth,
      this.rayOrigin,
      this.rayDir,
    );

    const ox = this.rayOrigin[0];
    const oy = this.rayOrigin[1];
    const oz = this.rayOrigin[2];
    const dx = this.rayDir[0];
    const dy = this.rayDir[1];
    const dz = this.rayDir[2];

    let closest: MatrixPhysicsDie | null = null;
    let bestT = Infinity;

    for (let i = 0; i < this.matrixDice.length; i++) {
      const d = this.matrixDice[i];
      const t = raySphereIntersect(ox, oy, oz, dx, dy, dz, d.posX, d.posY, d.posZ, d.radius * 1.24);
      if (t > 0 && t < bestT) {
        bestT = t;
        closest = d;
      }
    }
    return closest;
  }

  private pickSwarmDieAtClient(clientX: number, clientY: number): number {
    if (this.swarm.getCount() <= 0) return -1;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 1 || rect.height <= 1) return -1;
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = 1 - ((clientY - rect.top) / rect.height) * 2;
    if (!mat4Invert(this.invViewProjMat, this.viewProjMat)) return -1;
    unprojectScreenRay(
      this.invViewProjMat,
      ndcX,
      ndcY,
      this.gpu.zeroToOneDepth,
      this.rayOrigin,
      this.rayDir,
    );
    return this.swarm.pickAtRay(
      this.wasm,
      this.rayOrigin[0],
      this.rayOrigin[1],
      this.rayOrigin[2],
      this.rayDir[0],
      this.rayDir[1],
      this.rayDir[2],
    );
  }

  private updateDragTargetFromClient(clientX: number, clientY: number) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 1 || rect.height <= 1) return;
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = 1 - ((clientY - rect.top) / rect.height) * 2;
    if (!mat4Invert(this.invViewProjMat, this.viewProjMat)) return;
    unprojectScreenRay(
      this.invViewProjMat,
      ndcX,
      ndcY,
      this.gpu.zeroToOneDepth,
      this.rayOrigin,
      this.rayDir,
    );
    if (
      rayPlaneYIntersect(
        this.rayOrigin[0],
        this.rayOrigin[1],
        this.rayOrigin[2],
        this.rayDir[0],
        this.rayDir[1],
        this.rayDir[2],
        this.dragPlaneY,
        this.rayHit,
      )
    ) {
      const lim = this.isSwarmMode() ? Math.max(MATRIX_TABLE_BOUND, this.swarm.getArenaBound()) : MATRIX_TABLE_BOUND;
      this.dragTargetX = Math.max(-lim, Math.min(lim, this.rayHit[0] + this.dragOffsetX));
      this.dragTargetZ = Math.max(-lim, Math.min(lim, this.rayHit[2] + this.dragOffsetZ));
      if (this.isSwarmMode()) {
        this.swarm.updateGrabTarget(this.dragTargetX, this.dragPlaneY, this.dragTargetZ);
      }
    }
  }

  private rebakeVisibleAtlases() {
    if (!this.ready) return;
    if (this.config.mode === 'inspect') {
      this.ensureAtlasUploaded(this.config.inspectDieType, this.config.profile, this.config.decalStyle, true);
    } else if (this.config.mode === 'matrix') {
      const grid = this.getMatrixGrid();
      const seen = new Set<string>();
      for (const cell of grid.cells) {
        const k = `${cell.dieType}:${cell.profile}`;
        if (!seen.has(k)) {
          seen.add(k);
          this.ensureAtlasUploaded(cell.dieType, cell.profile, this.config.decalStyle, true);
        }
      }
    } else if (this.config.mode === 'sets-grid') {
      for (const dt of FULL_SET_DIE_TYPES) {
        this.ensureAtlasUploaded(dt, this.config.profile, this.config.decalStyle, true);
      }
    } else {
      const seen = new Set<DieType>();
      for (const d of this.activeDice) {
        if (!seen.has(d.dieType)) {
          seen.add(d.dieType);
          this.ensureAtlasUploaded(d.dieType, this.config.profile, this.config.decalStyle, true);
        }
      }
    }
  }

  private getScaledConvexHull(dieType: DieType, scale: number): Float32Array {
    const key = `${dieType}:${scale.toFixed(2)}`;
    const cached = this.hullCache.get(key);
    if (cached) return cached;
    const base = getPolyhedronBlueprint(dieType, 1.0).convexHullVertices;
    const scaled = new Float32Array(base.length);
    for (let i = 0; i < base.length; i++) scaled[i] = base[i] * scale;
    this.hullCache.set(key, scaled);
    return scaled;
  }

  private setupInputListeners() {
    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const onPointerDown = (e: PointerEvent) => {
      this.lastPtrX = e.clientX;
      this.lastPtrY = e.clientY;

      if (this.config.mode === 'matrix') {
        // Right-click, Middle-click, or Shift+Left -> Pan camera across tabletop
        if (e.button === 2 || e.button === 1 || (e.button === 0 && e.shiftKey)) {
          this.pointerMode = 'pan';
          this.canvas.style.cursor = 'move';
          this.canvas.setPointerCapture(e.pointerId);
          this.wakeLoop();
          return;
        }
        if (e.button !== 0) return;

        // Left-click: try picking a live physics die first (Swarm or Matrix)!
        if (this.isSwarmMode()) {
          const swarmIdx = this.pickSwarmDieAtClient(e.clientX, e.clientY);
          if (swarmIdx >= 0 && this.swarm.getDiePosition(this.wasm, swarmIdx, this.swarmPickPosScratch)) {
            this.pointerMode = 'drag-die';
            this.dragPlaneY = Math.max(1.85, this.swarmPickPosScratch[1] + 1.15);
            this.dragOffsetX = 0;
            this.dragOffsetZ = 0;
            this.dragTargetX = this.swarmPickPosScratch[0];
            this.dragTargetZ = this.swarmPickPosScratch[2];
            this.swarm.beginGrab(this.wasm, swarmIdx, this.dragPlaneY);
            this.canvas.style.cursor = 'grabbing';
            this.canvas.setPointerCapture(e.pointerId);
            const preset = ORC_SHADER_PRESETS[this.swarm.getPresetIndex(swarmIdx)] ?? this.config.shader;
            diceSoundEngine.playCollision({
              soundClass: preset.sound,
              impactSpeed: 4.4,
              kind: 'pickup',
              dieType: this.config.inspectDieType,
              interiorMode: 'solid',
              viscosity: 0.45,
              panX: 0,
            });
            this.emitPerfNow();
            this.wakeLoop();
            return;
          }
          this.pointerMode = 'orbit';
          this.canvas.style.cursor = 'grabbing';
          this.canvas.setPointerCapture(e.pointerId);
          this.wakeLoop();
          return;
        }

        const hit = this.pickMatrixDieAtClient(e.clientX, e.clientY);
        if (hit) {
          this.pointerMode = 'drag-die';
          this.draggedMatrixDie = hit;
          this.hoveredMatrixDie = hit;
          hit.body.wakeUp();
          hit.isDisplaced = true;
          this.matrixBodiesAwake = true;
          this.dragPlaneY = Math.max(1.85, hit.posY + 1.15);

          // Compute grab offset on drag plane so die lifts smoothly without teleport jump
          const rect = this.canvas.getBoundingClientRect();
          const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ndcY = 1 - ((e.clientY - rect.top) / rect.height) * 2;
          if (mat4Invert(this.invViewProjMat, this.viewProjMat)) {
            unprojectScreenRay(
              this.invViewProjMat,
              ndcX,
              ndcY,
              this.gpu.zeroToOneDepth,
              this.rayOrigin,
              this.rayDir,
            );
            if (
              rayPlaneYIntersect(
                this.rayOrigin[0],
                this.rayOrigin[1],
                this.rayOrigin[2],
                this.rayDir[0],
                this.rayDir[1],
                this.rayDir[2],
                this.dragPlaneY,
                this.rayHit,
              )
            ) {
              this.dragOffsetX = hit.posX - this.rayHit[0];
              this.dragOffsetZ = hit.posZ - this.rayHit[2];
            } else {
              this.dragOffsetX = 0;
              this.dragOffsetZ = 0;
            }
          }
          this.dragTargetX = hit.posX;
          this.dragTargetZ = hit.posZ;
          this.canvas.style.cursor = 'grabbing';
          this.canvas.setPointerCapture(e.pointerId);
          diceSoundEngine.playCollision({
            soundClass: hit.shader.sound,
            impactSpeed: 4.6,
            kind: 'pickup',
            dieType: hit.cell.dieType,
            interiorMode: hit.autoInt.mode,
            viscosity: hit.autoInt.viscosity,
            panX: Math.max(-0.85, Math.min(0.85, (hit.posX - this.camTargetX) / 14.0)),
          });
          this.emitPerfNow();
          this.wakeLoop();
          return;
        }

        // Empty tabletop drag -> Free 3D Orbit
        this.pointerMode = 'orbit';
        this.canvas.style.cursor = 'grabbing';
        this.canvas.setPointerCapture(e.pointerId);
        this.wakeLoop();
        return;
      }

      if (this.config.mode === 'sets-grid') {
        if (e.button === 2 || e.button === 1 || (e.button === 0 && e.shiftKey)) {
          this.pointerMode = 'pan';
          this.canvas.style.cursor = 'move';
          this.canvas.setPointerCapture(e.pointerId);
          this.wakeLoop();
          return;
        }
        if (e.button !== 0) return;

        // 1. First test all 48 physical 3D Tumble buttons!
        const btnIdx = this.pickSetsGridButtonAtClient(e.clientX, e.clientY);
        if (btnIdx >= 0) {
          this.hoveredSetsButtonIdx = btnIdx;
          this.tumbleSingleSet(btnIdx);
          return;
        }

        // 2. Next allow grabbing & flinging any individual die out of the 336 live dice
        const hitDie = this.pickSetsGridDieAtClient(e.clientX, e.clientY);
        if (hitDie) {
          this.pointerMode = 'drag-die';
          this.draggedSetsDie = hitDie;
          this.hoveredSetsDie = hitDie;
          hitDie.body.wakeUp();
          hitDie.isDisplaced = true;
          this.setsGridBodiesAwake = true;
          this.dragPlaneY = Math.max(1.85, hitDie.posY + 1.15);

          const rect = this.canvas.getBoundingClientRect();
          const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ndcY = 1 - ((e.clientY - rect.top) / rect.height) * 2;
          if (mat4Invert(this.invViewProjMat, this.viewProjMat)) {
            unprojectScreenRay(
              this.invViewProjMat,
              ndcX,
              ndcY,
              this.gpu.zeroToOneDepth,
              this.rayOrigin,
              this.rayDir,
            );
            if (
              rayPlaneYIntersect(
                this.rayOrigin[0],
                this.rayOrigin[1],
                this.rayOrigin[2],
                this.rayDir[0],
                this.rayDir[1],
                this.rayDir[2],
                this.dragPlaneY,
                this.rayHit,
              )
            ) {
              this.dragOffsetX = hitDie.posX - this.rayHit[0];
              this.dragOffsetZ = hitDie.posZ - this.rayHit[2];
            } else {
              this.dragOffsetX = 0;
              this.dragOffsetZ = 0;
            }
          }
          this.dragTargetX = hitDie.posX;
          this.dragTargetZ = hitDie.posZ;
          this.canvas.style.cursor = 'grabbing';
          this.canvas.setPointerCapture(e.pointerId);
          const ownerSet = this.setsGridSets[hitDie.setIndex];
          if (ownerSet) {
            ownerSet.settled = false;
            diceSoundEngine.playCollision({
              soundClass: ownerSet.shader.sound,
              impactSpeed: 4.6,
              kind: 'pickup',
              dieType: hitDie.dieType,
              interiorMode: ownerSet.autoInt.mode,
              viscosity: ownerSet.autoInt.viscosity,
              panX: Math.max(-0.85, Math.min(0.85, (hitDie.posX - this.camTargetX) / 16.0)),
            });
          }
          this.emitPerfNow();
          this.wakeLoop();
          return;
        }

        // 3. Empty tabletop drag -> Free 3D Orbit
        this.pointerMode = 'orbit';
        this.canvas.style.cursor = 'grabbing';
        this.canvas.setPointerCapture(e.pointerId);
        this.wakeLoop();
        return;
      }

      if (e.button === 2 || e.button === 1 || (e.button === 0 && e.shiftKey)) {
        if (this.config.mode === 'arena' || this.config.mode === 'tower') {
          this.pointerMode = 'pan';
          this.canvas.style.cursor = 'move';
          this.canvas.setPointerCapture(e.pointerId);
          this.wakeLoop();
          return;
        }
      }
      if (e.button !== 0) return;
      this.pointerMode = 'orbit';
      this.canvas.setPointerCapture(e.pointerId);
      this.wakeLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (this.pointerMode === 'none') {
        if (this.config.mode === 'matrix') {
          if (this.isSwarmMode()) {
            const idx = this.pickSwarmDieAtClient(e.clientX, e.clientY);
            if (this.swarm.setHovered(idx)) {
              this.canvas.style.cursor = idx >= 0 ? 'grab' : '';
              this.emitPerfNow();
              if (!this.loopActive) this.renderOnce();
            }
            return;
          }
          const hovered = this.pickMatrixDieAtClient(e.clientX, e.clientY);
          if (hovered !== this.hoveredMatrixDie) {
            this.hoveredMatrixDie = hovered;
            this.canvas.style.cursor = hovered ? 'grab' : '';
            this.emitPerfNow();
          }
        } else if (this.config.mode === 'sets-grid') {
          const btnIdx = this.pickSetsGridButtonAtClient(e.clientX, e.clientY);
          if (btnIdx !== this.hoveredSetsButtonIdx) {
            this.hoveredSetsButtonIdx = btnIdx;
            this.lastSetsOverlaySig = '';
            if (!this.loopActive) this.renderOnce();
            this.emitPerfNow();
          }
          if (btnIdx >= 0) {
            this.hoveredSetsDie = null;
            this.canvas.style.cursor = 'pointer';
          } else {
            const hovered = this.pickSetsGridDieAtClient(e.clientX, e.clientY);
            if (hovered !== this.hoveredSetsDie) {
              this.hoveredSetsDie = hovered;
              this.emitPerfNow();
            }
            this.canvas.style.cursor = hovered ? 'grab' : '';
          }
        }
        return;
      }

      const dx = e.clientX - this.lastPtrX;
      const dy = e.clientY - this.lastPtrY;
      this.lastPtrX = e.clientX;
      this.lastPtrY = e.clientY;

      if (
        this.pointerMode === 'drag-die' &&
        (this.draggedMatrixDie || this.draggedSetsDie || this.swarm.getGrabbedIndex() >= 0)
      ) {
        this.updateDragTargetFromClient(e.clientX, e.clientY);
        this.wakeLoop();
        return;
      }

      if (this.pointerMode === 'pan') {
        if (this.config.cinematicOrbit) {
          this.config.cinematicOrbit = false;
          this.callbacks.onCinematicOrbitChange?.(false);
        }
        const panScale = this.camDist * 0.00145;
        const cosY = Math.cos(this.camYaw);
        const sinY = Math.sin(this.camYaw);
        // Camera right = (cosY, 0, -sinY), camera forward XZ = (-sinY, 0, -cosY)
        const moveX = (-dx * cosY - dy * sinY) * panScale;
        const moveZ = (dx * sinY - dy * cosY) * panScale;
        const limit =
          this.config.mode === 'matrix' || this.config.mode === 'sets-grid'
            ? Math.max(MATRIX_TABLE_BOUND, this.isSwarmMode() ? this.swarm.getArenaBound() : MATRIX_TABLE_BOUND)
            : 9.0;
        this.targetCamX = Math.max(-limit, Math.min(limit, this.targetCamX + moveX));
        this.targetCamZ = Math.max(-limit, Math.min(limit, this.targetCamZ + moveZ));
        this.wakeLoop();
        return;
      }

      // Orbit camera — gracefully hand over control if Cinematic Orbit was active
      if (this.config.cinematicOrbit) {
        this.config.cinematicOrbit = false;
        this.callbacks.onCinematicOrbitChange?.(false);
      }
      this.targetYaw -= dx * 0.0072;
      if (this.config.mode === 'inspect') {
        this.targetPitch = Math.max(-1.25, Math.min(1.25, this.targetPitch + dy * 0.0075));
        this.inspectSloshVx = Math.max(-4.5, Math.min(4.5, this.inspectSloshVx + dx * 0.06));
        this.inspectSloshVz = Math.max(-4.5, Math.min(4.5, this.inspectSloshVz + dy * 0.06));
        this.inspectAgitation = Math.min(1.0, this.inspectAgitation + Math.hypot(dx, dy) * 0.009);
      } else if (this.config.mode === 'matrix' || this.config.mode === 'sets-grid') {
        this.targetPitch = Math.max(0.14, Math.min(1.48, this.targetPitch + dy * 0.0068));
      } else {
        this.targetPitch = Math.max(0.28, Math.min(1.42, this.targetPitch + dy * 0.0065));
      }
      this.wakeLoop();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (this.pointerMode === 'drag-die') {
        if (this.swarm.getGrabbedIndex() >= 0) {
          this.swarm.endGrab(this.wasm);
          this.emitPerfNow();
        } else if (this.draggedMatrixDie) {
          const lv = this.draggedMatrixDie.body.linvel();
          const spd = Math.hypot(lv.x, lv.y, lv.z);
          if (spd > 24) {
            const k = 24 / spd;
            this.draggedMatrixDie.body.setLinvel({ x: lv.x * k, y: lv.y * k, z: lv.z * k }, true);
          }
          this.draggedMatrixDie = null;
          this.matrixBodiesAwake = true;
          this.emitPerfNow();
        } else if (this.draggedSetsDie) {
          const lv = this.draggedSetsDie.body.linvel();
          const spd = Math.hypot(lv.x, lv.y, lv.z);
          if (spd > 22) {
            const k = 22 / spd;
            this.draggedSetsDie.body.setLinvel({ x: lv.x * k, y: lv.y * k, z: lv.z * k }, true);
          }
          this.draggedSetsDie = null;
          this.setsGridBodiesAwake = true;
          this.emitPerfNow();
        }
      }
      this.pointerMode = 'none';
      this.canvas.style.cursor =
        this.hoveredSetsButtonIdx >= 0
          ? 'pointer'
          : this.hoveredMatrixDie || this.hoveredSetsDie || this.swarm.getHoveredIndex() >= 0
            ? 'grab'
            : '';
      try {
        this.canvas.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    const onDblClick = (e: MouseEvent) => {
      if (this.config.mode === 'sets-grid') {
        if (this.pickSetsGridButtonAtClient(e.clientX, e.clientY) >= 0) return;
        const hit = this.pickSetsGridDieAtClient(e.clientX, e.clientY);
        if (hit && this.callbacks.onInspectSet) {
          const ownerSet = this.setsGridSets[hit.setIndex];
          if (ownerSet) this.callbacks.onInspectSet(ownerSet.shader.id, hit.dieType);
        }
        return;
      }
      if (this.config.mode !== 'matrix') return;
      if (this.isSwarmMode()) {
        const idx = this.pickSwarmDieAtClient(e.clientX, e.clientY);
        if (idx >= 0 && this.callbacks.onInspectMatrixCell) {
          const sh = ORC_SHADER_PRESETS[this.swarm.getPresetIndex(idx)] ?? this.config.shader;
          this.callbacks.onInspectMatrixCell({
            cellKey: `swarm:${sh.id}:${this.config.profile}:${this.config.inspectDieType}`,
            rowIdx: 0,
            colIdx: 0,
            shaderId: sh.id,
            shaderName: sh.name,
            profile: this.config.profile,
            profileName: this.config.profile,
            dieType: this.config.inspectDieType,
            intensity: sh.intensity,
            edgeSoftness: this.config.edgeSoftness,
          });
        }
        return;
      }
      const hit = this.pickMatrixDieAtClient(e.clientX, e.clientY);
      if (hit && this.callbacks.onInspectMatrixCell) {
        this.callbacks.onInspectMatrixCell(hit.cell);
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (
        this.pointerMode === 'drag-die' &&
        (this.draggedMatrixDie || this.draggedSetsDie || this.swarm.getGrabbedIndex() >= 0)
      ) {
        this.dragPlaneY = Math.max(0.95, Math.min(12.0, this.dragPlaneY - e.deltaY * 0.004));
        if (this.isSwarmMode()) {
          this.swarm.updateGrabTarget(this.dragTargetX, this.dragPlaneY, this.dragTargetZ);
        }
        this.wakeLoop();
        return;
      }
      const minD =
        this.config.mode === 'inspect'
          ? 2.6
          : this.config.mode === 'matrix' || this.config.mode === 'sets-grid'
            ? 3.2
            : 6.4;
      const maxD =
        this.config.mode === 'inspect'
          ? 7.8
          : this.config.mode === 'sets-grid'
            ? 96.0
            : this.config.mode === 'matrix'
              ? (this.isSwarmMode() ? 260.0 : 56.0)
              : 24.0;
      this.targetDist = Math.max(minD, Math.min(maxD, this.targetDist * (1 + e.deltaY * 0.0011)));
      if (this.config.cinematicOrbit) {
        this.cinematicOrbitState.baseDist = this.targetDist;
      }
      this.wakeLoop();
    };

    const MOVE_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'ShiftLeft', 'ShiftRight']);
    const onKeyDown = (e: KeyboardEvent) => {
      if (!MOVE_KEYS.has(e.code)) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (this.config.mode !== 'matrix' && this.config.mode !== 'sets-grid') return;
      this.heldKeys.add(e.code);
      this.wakeLoop();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      this.heldKeys.delete(e.code);
    };
    const onBlur = () => {
      this.heldKeys.clear();
    };

    this.canvas.addEventListener('contextmenu', onContextMenu);
    this.canvas.addEventListener('pointerdown', onPointerDown);
    this.canvas.addEventListener('pointermove', onPointerMove);
    this.canvas.addEventListener('pointerup', onPointerUp);
    this.canvas.addEventListener('pointercancel', onPointerUp);
    this.canvas.addEventListener('dblclick', onDblClick);
    this.canvas.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    this.cleanupListeners = () => {
      this.canvas.removeEventListener('contextmenu', onContextMenu);
      this.canvas.removeEventListener('pointerdown', onPointerDown);
      this.canvas.removeEventListener('pointermove', onPointerMove);
      this.canvas.removeEventListener('pointerup', onPointerUp);
      this.canvas.removeEventListener('pointercancel', onPointerUp);
      this.canvas.removeEventListener('dblclick', onDblClick);
      this.canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }

  private cleanupListeners: () => void = () => {};

  private applyEffectiveResize() {
    if (!this.gpu) return;
    const baseDpr = window.devicePixelRatio || 1;
    const effDpr = Math.max(0.75, baseDpr * this.adaptiveDprScale);
    this.gpu.resize(this.canvasCssW, this.canvasCssH, effDpr);
  }

  private handleResize() {
    if (!this.gpu) return;
    const rect = this.canvas.getBoundingClientRect();
    this.canvasCssW = Math.max(1, rect.width || window.innerWidth);
    this.canvasCssH = Math.max(1, rect.height || window.innerHeight);
    this.applyEffectiveResize();
    if (this.ready) this.renderOnce();
  }

  private isRollMode(mode: WorkspaceMode = this.config.mode): boolean {
    return mode === 'arena' || mode === 'tower';
  }

  private getRollWorld(): RAPIER.World {
    return this.config.mode === 'tower' ? this.towerWorld : this.world;
  }

  private clearActiveDice() {
    const ownerWorld = this.activePhysicsWorld ?? this.world;
    for (const d of this.activeDice) {
      ownerWorld.removeRigidBody(d.body);
    }
    this.activeDice = [];
    this.activePhysicsWorld = null;
  }

  private resolveAppearSpecForLayer(layer: string) {
    return getDiceAppearEffectSpec(this.config.appearEffect, layer);
  }

  public isTrayVisible(): boolean {
    return this.trayTargetReveal > 0.5;
  }

  public setTrayVisible(visible: boolean) {
    if (!this.ready) return;
    this.trayTargetReveal = visible ? 1.0 : 0.0;
    if (visible) {
      if (this.config.mode === 'tower') {
        this.trayLockFlashTriggered = false;
        if (this.trayReveal >= 0.98) {
          this.trayReveal = 0.0;
        }
      } else {
        this.playPlaceMatAnimation();
        return;
      }
    } else {
      this.placeMatPhase = -1;
      this.pendingPreRollThrow = null;
      if (this.config.mode !== 'tower') {
        // Gently open flat as the mat folds away — stays 100% opaque
        this.trayMorphTarget = [0.85, 0.25, 0.35, 0.4];
      }
    }
    diceSoundEngine.playMatUnfold(visible);
    this.wakeLoop();
  }

  public replayTrayUnfold() {
    if (!this.ready) return;
    if (this.config.mode !== 'tower') {
      this.playPlaceMatAnimation();
      return;
    }
    this.trayReveal = 0.0;
    this.trayTargetReveal = 1.0;
    this.trayFlash = 0.0;
    this.trayLockFlashTriggered = false;
    diceSoundEngine.playMatUnfold(true);
    this.wakeLoop();
  }

  /**
   * Physical blend-shape "Place Mat" choreography:
   * Drapes down from above in open-flat pose, settles smoothly onto the table,
   * then snaps all 6 hexagonal velvet walls upright with an ORC constellation shimmer.
   */
  public playPlaceMatAnimation() {
    if (!this.ready) return;
    this.trayReveal = 1.0;
    this.trayTargetReveal = 1.0;
    this.trayFlash = 0.0;
    this.trayLockFlashTriggered = true;
    this.placeMatPhase = 0.0;
    this.placeMatFlashTriggered = false;
    this.trayMorphCur = [1.0, 0.48, 1.0, 0.25];
    this.trayMorphTarget = [0.0, 0.0, 0.0, 0.0];
    diceSoundEngine.playMatUnfold(true);
    this.wakeLoop();
  }

  public setTrayMorph(partial: Partial<TrayMorphWeights>) {
    this.placeMatPhase = -1;
    this.trayReveal = 1.0;
    this.trayTargetReveal = 1.0;
    if (typeof partial.openFlat === 'number') {
      this.trayMorphTarget[0] = Math.max(0, Math.min(1, partial.openFlat));
    }
    if (typeof partial.bendCurl === 'number') {
      this.trayMorphTarget[1] = Math.max(-1, Math.min(1, partial.bendCurl));
    }
    if (typeof partial.placeLift === 'number') {
      this.trayMorphTarget[2] = Math.max(0, Math.min(1, partial.placeLift));
    }
    if (typeof partial.cornerRelax === 'number') {
      this.trayMorphTarget[3] = Math.max(0, Math.min(1, partial.cornerRelax));
    }
    this.wakeLoop();
  }

  public setMatPosePreset(pose: 'snapped' | 'open-flat' | 'bend-flex' | 'relaxed') {
    this.placeMatPhase = -1;
    this.trayReveal = 1.0;
    this.trayTargetReveal = 1.0;
    if (pose === 'snapped') {
      this.trayMorphTarget = [0.0, 0.0, 0.0, 0.0];
    } else if (pose === 'open-flat') {
      this.trayMorphTarget = [1.0, 0.0, 0.0, 0.0];
    } else if (pose === 'bend-flex') {
      this.trayMorphTarget = [0.86, 0.72, 0.12, 0.36];
    } else {
      this.trayMorphTarget = [0.28, 0.0, 0.0, 1.0];
    }
    this.wakeLoop();
  }

  public getTrayMorph(): TrayMorphWeights {
    return {
      openFlat: this.trayMorphTarget[0],
      bendCurl: this.trayMorphTarget[1],
      placeLift: this.trayMorphTarget[2],
      cornerRelax: this.trayMorphTarget[3],
    };
  }

  public areDiceVisible(): boolean {
    return this.diceVisibleTarget;
  }

  public setDiceVisible(visible: boolean) {
    if (!this.ready) return;
    this.diceVisibleTarget = visible;
    const dir = visible ? 1.0 : -1.0;

    if (this.isRollMode()) {
      if (visible && this.activeDice.length === 0) {
        this.placeShowcaseSet(true);
      } else {
        for (let i = 0; i < this.activeDice.length; i++) {
          const d = this.activeDice[i];
          d.appearTarget = visible ? 1.0 : 0.0;
          d.appearDir = dir;
          d.appearDelay = i * 0.055;
          if (visible && d.appear >= 0.98) d.appear = 0.0;
          if (!visible && d.appear <= 0.02) d.appear = 1.0;
        }
      }
    } else if (this.config.mode === 'inspect') {
      this.inspectOutgoing = null;
      this.inspectAppearDelay = 0;
      this.inspectIncomingSfxPending = false;
      this.inspectAppearTarget = visible ? 1.0 : 0.0;
      this.inspectAppearDir = dir;
      if (visible && this.inspectAppear >= 0.98) this.inspectAppear = 0.0;
      if (!visible && this.inspectAppear <= 0.02) this.inspectAppear = 1.0;
    } else {
      this.gridAppearTarget = visible ? 1.0 : 0.0;
      this.gridAppearDir = dir;
      if (visible && this.gridAppear >= 0.98) this.gridAppear = 0.0;
      if (!visible && this.gridAppear <= 0.02) this.gridAppear = 1.0;
    }

    const spec = this.resolveAppearSpecForLayer(this.config.shader.layer);
    diceSoundEngine.playDieAppearSfx(spec.id, visible);
    this.emitPerfNow();
    this.wakeLoop();
  }

  public replayDiceAppear() {
    if (!this.ready) return;
    this.diceVisibleTarget = true;
    if (this.isRollMode()) {
      if (this.activeDice.length === 0) {
        this.placeShowcaseSet(true);
      } else {
        for (let i = 0; i < this.activeDice.length; i++) {
          const d = this.activeDice[i];
          d.appear = 0.0;
          d.appearTarget = 1.0;
          d.appearDir = 1.0;
          d.appearDelay = i * 0.065;
        }
      }
    } else if (this.config.mode === 'inspect') {
      this.inspectOutgoing = null;
      this.inspectAppearDelay = 0;
      this.inspectIncomingSfxPending = false;
      this.inspectAppear = 0.0;
      this.inspectAppearTarget = 1.0;
      this.inspectAppearDir = 1.0;
    } else {
      this.gridAppear = 0.0;
      this.gridAppearTarget = 1.0;
      this.gridAppearDir = 1.0;
    }

    const spec = this.resolveAppearSpecForLayer(this.config.shader.layer);
    diceSoundEngine.playDieAppearSfx(spec.id, true);
    this.emitPerfNow();
    this.wakeLoop();
  }

  /**
   * Full pre-roll preparation sequence:
   * Unfolds the hexagonal royal purple velvet mat from the ORC constellation center,
   * snaps up its 6 pinched leather corners, then materializes and rolls the current dice notation!
   */
  public triggerPreRollSequence(expression?: string) {
    if (!this.ready) return;
    const notation = expression || this.activeNotation || '1d20+1d12+1d8+1d6+1d10';
    const parsed = parseDiceNotation(notation);
    this.clearActiveDice();
    this.diceVisibleTarget = true;
    if (parsed.terms.length > 0) {
      this.pendingPreRollThrow = {
        terms: parsed.terms,
        modifier: parsed.modifier,
        notationLabel: parsed.normalized,
      };
    }
    if (this.config.mode === 'tower') {
      this.trayReveal = 0.0;
      this.trayTargetReveal = 1.0;
      this.trayFlash = 0.0;
      this.trayLockFlashTriggered = false;
      diceSoundEngine.playMatUnfold(true);
    } else {
      this.playPlaceMatAnimation();
    }
    this.emitRollSummary(false);
    this.wakeLoop();
  }

  private placeShowcaseSet(animateAppear = false) {
    this.clearActiveDice();
    const simWorld = this.getRollWorld();
    this.activePhysicsWorld = simWorld;
    const isTower = this.config.mode === 'tower';
    const zOff = isTower ? 1.85 : 0.0;
    const xMul = isTower ? 0.85 : 1.0;

    const layout: Array<{ dieType: DieType; x: number; z: number; faceIdx: number; yaw: number }> = [
      { dieType: 'd20', x: 0.0, z: -0.1 + zOff, faceIdx: 0, yaw: 0.12 },
      { dieType: 'd12', x: -2.05 * xMul, z: -0.75 + zOff, faceIdx: 1, yaw: -0.35 },
      { dieType: 'd8', x: 2.05 * xMul, z: -0.65 + zOff, faceIdx: 1, yaw: 0.42 },
      { dieType: 'd6', x: -1.35 * xMul, z: 1.35 + zOff, faceIdx: 0, yaw: 0.55 },
      { dieType: 'd10', x: 1.5 * xMul, z: 1.25 + zOff, faceIdx: 4, yaw: -0.45 },
    ];

    const scale = this.config.throwScale;
    this.activeNotation = '1d20+1d12+1d8+1d6+1d10';
    this.activeModifier = 0;

    layout.forEach((item, idx) => {
      this.ensureMeshUploaded(item.dieType, this.config.profile);
      this.ensureAtlasUploaded(item.dieType, this.config.profile, this.config.decalStyle);

      const bp = getPolyhedronBlueprint(item.dieType, 1.0);
      const qFace = quaternionForFaceUp(item.dieType, item.faceIdx);
      const qYaw = quatFromAxisAngle(0, 1, 0, item.yaw);
      const q = quatMultiply(qYaw, qFace);
      const restY = bp.radius * scale * 0.78;

      const rbDesc = RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(item.x, restY, item.z)
        .setRotation(q)
        .setLinearDamping(0.32)
        .setAngularDamping(0.36)
        .setCcdEnabled(true);
      const body = simWorld.createRigidBody(rbDesc);
      body.sleep();

      const hull = this.getScaledConvexHull(item.dieType, scale);
      const colDesc = RAPIER.ColliderDesc.convexHull(hull)!
        .setRestitution(0.42)
        .setFriction(0.54)
        .setDensity(2.1);
      const collider = simWorld.createCollider(colDesc, body);

      const face = bp.faces[item.faceIdx];
      const maxVal = item.dieType === 'd100' ? 0 : Math.max(...bp.faces.map((f) => f.value));
      const disp = resolveFaceDisplaySymbol(
        item.dieType,
        item.faceIdx,
        face.value,
        face.label,
        maxVal,
        this.config.symbolPack,
        this.config.faceOverrides,
      );
      const isCritSuccess = item.dieType === 'd20' && face.value === 20;
      const isCritFailure = item.dieType === 'd20' && face.value === 1;
      const mat = new Float32Array(16);
      this.wasm.writeModelMatrix(item.x, restY, item.z, q.x, q.y, q.z, q.w, scale, mat);

      const dieId = this.nextDieId++;
      this.activeDice.push({
        id: dieId,
        dieType: item.dieType,
        body,
        collider,
        modelMatrix: mat,
        posX: item.x,
        posY: restY,
        posZ: item.z,
        quat: q,
        renderQuat: { ...q },
        loadedBlendAlpha: 0,
        prevVx: 0,
        prevVy: 0,
        prevVz: 0,
        settled: true,
        settleTimer: 1.0,
        value: face.value,
        label: face.label,
        displaySymbol: disp.symbol,
        isCritSuccess,
        isCritFailure,
        critGlowStrength: isCritSuccess || isCritFailure ? 1.0 : 0.0,
        scale,
        sloshX: Math.sin(dieId * 1.7) * 0.05,
        sloshZ: Math.cos(dieId * 2.1) * 0.04,
        sloshVx: 0,
        sloshVz: 0,
        sloshPhase: dieId * 1.13,
        agitation: 0.16,
        rollTickAccum: 0,
        stallTimer: 0,
        seed: dieId * 1.37,
        appear: animateAppear ? 0.0 : 1.0,
        appearTarget: 1.0,
        appearDelay: animateAppear ? 0.36 + idx * 0.085 : 0.0,
        appearDir: 1.0,
      });
    });

    this.diceVisibleTarget = true;
    this.rollFinalized = true;
    this.emitRollSummary(true);
  }

  public throwNotation(expression: string) {
    if (!this.ready) return;
    const parsed = parseDiceNotation(expression);
    if (parsed.terms.length === 0) return;
    this.throwTerms(parsed.terms, parsed.modifier, parsed.normalized);
  }

  public throwTerms(terms: ParsedDiceTerm[], modifier = 0, notationLabel?: string) {
    if (!this.ready) return;

    // Pre-roll preparation: if the hexagonal velvet mat or Gothic tower is hidden/folding in,
    // unfold/materialize it FIRST, then drop/roll the dice!
    if (this.isRollMode() && this.trayReveal < 0.72) {
      this.pendingPreRollThrow = { terms, modifier, notationLabel };
      if (this.trayTargetReveal < 0.5) {
        this.trayTargetReveal = 1.0;
        this.trayLockFlashTriggered = false;
        diceSoundEngine.playMatUnfold(true);
      }
      this.wakeLoop();
      return;
    }

    this.launchThrowTermsNow(terms, modifier, notationLabel);
  }

  private launchThrowTermsNow(terms: ParsedDiceTerm[], modifier = 0, notationLabel?: string) {
    this.clearActiveDice();
    const simWorld = this.getRollWorld();
    this.activePhysicsWorld = simWorld;
    const isTower = this.config.mode === 'tower';
    this.diceVisibleTarget = true;

    const expanded: DieType[] = [];
    for (const term of terms) {
      for (let i = 0; i < term.count; i++) {
        if (expanded.length < 24) expanded.push(term.type);
      }
    }

    this.activeNotation = notationLabel || terms.map((t) => `${t.count}${t.type}`).join('+');
    this.activeModifier = modifier;
    this.rollFinalized = false;
    this.rollElapsed = 0;
    this.physicsAccumulator = 0;

    const style = isTower ? 'tower-drop' : this.config.throwStyle;
    const force = this.config.throwForce;
    const spin = this.config.throwSpin;
    const scale = isTower ? Math.min(1.06, this.config.throwScale) : this.config.throwScale;

    expanded.forEach((dieType, idx) => {
      this.ensureMeshUploaded(dieType, this.config.profile);
      this.ensureAtlasUploaded(dieType, this.config.profile, this.config.decalStyle);

      const angleSpread = (idx / Math.max(1, expanded.length)) * Math.PI * 2 + Math.random() * 0.4;
      let px = 0, py = 3.5, pz = 0;
      let vx = 0, vy = 0, vz = 0;

      if (isTower) {
        // Drop cleanly into the wide top hopper of the jam-free 3D Dice Tower (4.90 x 4.20 shaft)
        const col = (idx % 3) - 1;
        const row = Math.floor(idx / 3) % 2;
        px = col * 0.96 + (Math.random() - 0.5) * 0.42;
        pz = TOWER_DIMS.dropCenterZ + (row - 0.5) * 0.85 + (Math.random() - 0.5) * 0.34;
        py = TOWER_DIMS.dropStartY + idx * 1.05;
        vx = (Math.random() - 0.5) * 2.1 * force;
        vy = (-2.6 - Math.random() * 1.4) * force;
        vz = (0.85 + (Math.random() - 0.5) * 1.6) * force;
      } else if (style === 'tower-drop') {
        const r = 0.35 + (idx % 3) * 0.55;
        px = Math.cos(angleSpread) * r;
        pz = Math.sin(angleSpread) * r;
        py = 5.4 + idx * 0.85;
        vx = (Math.random() - 0.5) * 2.4 * force;
        vy = -2.0 * force;
        vz = (Math.random() - 0.5) * 2.4 * force;
      } else if (style === 'power-spin') {
        const edgeA = -Math.PI * 0.65 + (idx - expanded.length * 0.5) * 0.25;
        px = Math.cos(edgeA) * 3.4;
        pz = Math.sin(edgeA) * 3.4;
        py = 2.6 + (idx % 3) * 0.65;
        vx = (-px * 2.6 + (Math.random() - 0.5) * 3.0) * force;
        vy = (1.6 + Math.random() * 1.4) * force;
        vz = (-pz * 2.6 + (Math.random() - 0.5) * 3.0) * force;
      } else if (style === 'gentle') {
        px = (Math.random() - 0.5) * 2.4;
        pz = 1.9 + Math.random() * 1.2;
        py = 2.0 + idx * 0.35;
        vx = (Math.random() - 0.5) * 2.0 * force;
        vy = -0.8;
        vz = (-3.2 - Math.random() * 1.5) * force;
      } else {
        const lane = (idx - (expanded.length - 1) * 0.5) * 0.95;
        px = Math.max(-2.8, Math.min(2.8, lane + (Math.random() - 0.5) * 0.5));
        pz = 3.1 + Math.random() * 0.7;
        py = 2.8 + (idx % 4) * 0.55;
        vx = (-px * 0.65 + (Math.random() - 0.5) * 3.6) * force;
        vy = (1.8 + Math.random() * 1.6) * force;
        vz = (-7.8 - Math.random() * 2.8) * force;
      }

      const q = quatFromEulerXYZ(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
      );
      const spinMul = isTower ? 11 : style === 'power-spin' ? 20 : style === 'gentle' ? 7 : 13;
      const wx = (Math.random() - 0.5) * spinMul * spin;
      const wy = (Math.random() - 0.5) * spinMul * spin;
      const wz = (Math.random() - 0.5) * spinMul * spin;

      const rbDesc = RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(px, py, pz)
        .setRotation(q)
        .setLinvel(vx, vy, vz)
        .setAngvel({ x: wx, y: wy, z: wz })
        .setLinearDamping(isTower ? 0.24 : 0.36)
        .setAngularDamping(isTower ? 0.30 : 0.42)
        .setCcdEnabled(true);
      const body = simWorld.createRigidBody(rbDesc);

      const hull = this.getScaledConvexHull(dieType, scale);
      const colDesc = RAPIER.ColliderDesc.convexHull(hull)!
        .setRestitution(isTower ? 0.44 : 0.40)
        .setFriction(isTower ? 0.44 : 0.56)
        .setDensity(2.1);
      const collider = simWorld.createCollider(colDesc, body);

      const mat = new Float32Array(16);
      this.wasm.writeModelMatrix(px, py, pz, q.x, q.y, q.z, q.w, scale, mat);

      const loadedTargetValue = resolveLoadedTargetValue(
        dieType,
        this.config.loadedLandingMode,
        this.config.loadedCustomValue,
      );

      const dieId = this.nextDieId++;
      this.activeDice.push({
        id: dieId,
        dieType,
        body,
        collider,
        modelMatrix: mat,
        posX: px,
        posY: py,
        posZ: pz,
        quat: q,
        renderQuat: { ...q },
        loadedTargetValue,
        loadedBlendAlpha: 0,
        prevVx: vx,
        prevVy: vy,
        prevVz: vz,
        settled: false,
        settleTimer: 0,
        value: 0,
        label: '?',
        displaySymbol: '?',
        isCritSuccess: false,
        isCritFailure: false,
        critGlowStrength: 0,
        scale,
        sloshX: 0,
        sloshZ: 0,
        sloshVx: (Math.random() - 0.5) * 2.4,
        sloshVz: (Math.random() - 0.5) * 2.4,
        sloshPhase: dieId * 1.13,
        agitation: 1.25,
        seed: dieId * 1.37,
        rollTickAccum: 0,
        stallTimer: 0,
        appear: 0.05,
        appearTarget: 1.0,
        appearDelay: idx * 0.032,
        appearDir: 1.0,
      });
    });

    const activeInterior = this.resolveActiveInterior();
    const appearSpec = this.resolveAppearSpecForLayer(this.config.shader.layer);
    diceSoundEngine.playDieAppearSfx(appearSpec.id, true);
    diceSoundEngine.playThrowRattle(
      expanded.length,
      this.config.sound,
      activeInterior.modeName,
      activeInterior.viscosity,
      isTower ? 'tower-drop' : this.config.throwStyle,
      expanded[0] ?? this.config.inspectDieType,
    );
    this.emitRollSummary(false);
    this.wakeLoop();
  }

  public clearTray() {
    if (!this.ready) return;
    this.clearActiveDice();
    this.rollFinalized = true;
    this.emitRollSummary(true);
    this.renderOnce();
  }

  public focusInspectFace(faceIndex: number, alignMode?: InspectAlignMode) {
    this.inspectFocusedFaceIdx = faceIndex;
    const mode = alignMode ?? this.config.inspectAlignMode;
    this.inspectTargetQuat = this.computeInspectFaceQuat(this.config.inspectDieType, faceIndex, mode);
    this.targetYaw = 0.0;
    this.targetPitch = mode === 'up' ? 0.76 : 0.46;
    this.inspectSloshVx += 2.2;
    this.inspectSloshVz -= 1.6;
    this.inspectAgitation = Math.min(1.3, this.inspectAgitation + 0.65);
    this.wakeLoop();
  }

  public resetCamera() {
    if (this.config.mode === 'inspect') {
      this.targetYaw = 0.14;
      this.targetPitch = 0.46;
      this.targetDist = 5.15;
      this.targetCamX = 0;
      this.targetCamY = 1.42;
      this.targetCamZ = 0;
    } else if (this.config.mode === 'tower') {
      this.targetYaw = 0.36;
      this.targetPitch = 0.44;
      this.targetDist = 20.6;
      this.targetCamX = 0.0;
      this.targetCamY = 2.85;
      this.targetCamZ = 0.45;
    } else if (this.config.mode === 'matrix') {
      const framing = this.isSwarmMode()
        ? this.computeSwarmCameraFraming()
        : this.computeMatrixCameraFraming(this.getMatrixGrid());
      this.targetYaw = framing.yaw;
      this.targetPitch = framing.pitch;
      this.targetDist = framing.dist;
      this.targetCamX = framing.tx;
      this.targetCamY = framing.ty;
      this.targetCamZ = framing.tz;
      this.matrixSpinAngle = 0.0;
    } else if (this.config.mode === 'sets-grid') {
      const framing = this.computeSetsGridCameraFraming(this.setsGridCols, this.setsGridRows);
      this.targetYaw = framing.yaw;
      this.targetPitch = framing.pitch;
      this.targetDist = framing.dist;
      this.targetCamX = framing.tx;
      this.targetCamY = framing.ty;
      this.targetCamZ = framing.tz;
      this.setsGridSpinAngle = 0.0;
    } else {
      this.targetYaw = 0;
      this.targetPitch = 0.86;
      this.targetDist = 16.2;
      this.targetCamX = 0;
      this.targetCamY = 0.15;
      this.targetCamZ = 0;
    }
    this.wakeLoop();
  }

  private captureInspectOutgoingSnapshot(prev: StageConfig): InspectOutgoingDie {
    const prevSurf = prev.materialOverride.surface ?? prev.shader.surface;
    const prevInterior = this.resolveActiveInterior();
    const prevLabelVfx = this.resolveActiveLabelVfxId();
    const prevLayerId = LAYER_INDEX_MAP[prev.shader.layer] ?? 0;
    const prevInkFinish = INK_FINISH_INDEX_MAP[prev.inkFinish] ?? 0;
    const prevAppearSpec = this.resolveAppearSpecForLayer(prev.shader.layer);
    const prevMeshKey = this.ensureMeshUploaded(prev.inspectDieType, prev.profile);
    const prevAtlasKey = this.ensureAtlasUploaded(prev.inspectDieType, prev.profile, prev.decalStyle);
    const vanishDur = Math.max(0.30, Math.min(0.56, prevAppearSpec.disappearDurationSec));

    return {
      meshKey: prevMeshKey,
      atlasKey: prevAtlasKey,
      quat: { ...this.inspectQuat },
      modelMatrix: new Float32Array(this.inspectModelMatrix),
      tint: [this.linTint[0], this.linTint[1], this.linTint[2]],
      accent: [this.linAccent[0], this.linAccent[1], this.linAccent[2]],
      glow: [this.linGlow[0], this.linGlow[1], this.linGlow[2]],
      intensity: prev.intensity,
      layerId: prevLayerId,
      inkFinish: prevInkFinish,
      params: [prev.params[0] ?? 0, prev.params[1] ?? 0, prev.params[2] ?? 0, prev.edgeSoftness],
      numColor: [this.linNumColor[0], this.linNumColor[1], this.linNumColor[2]],
      numOutline: [this.linNumOutline[0], this.linNumOutline[1], this.linNumOutline[2]],
      numDepth: prev.numeralDepth,
      metalness: prevSurf.metalness,
      roughness: prevSurf.roughness,
      clearcoat: prevSurf.clearcoat,
      transmission: prevSurf.transmission,
      interiorMode: prevInterior.modeId,
      glassClarity: prevInterior.clarity,
      interiorFill: prevInterior.fill,
      agitation: this.inspectAgitation,
      sloshX: this.inspectSloshX,
      sloshZ: this.inspectSloshZ,
      sloshPhase: this.inspectSloshPhase,
      viscosity: prevInterior.viscosity,
      ior: prevInterior.ior,
      labelVfxMode: prevLabelVfx,
      appear: Math.max(0.18, Math.min(1.0, this.inspectAppear)),
      appearMode: prevAppearSpec.shaderMode,
      vanishDur,
      seed: 1.73,
    };
  }

  public updateConfig(next: StageConfig) {
    const prev = this.config;
    const modeChangedEarly = prev.mode !== next.mode;
    const inspectSwitchTriggered =
      this.ready &&
      !modeChangedEarly &&
      next.mode === 'inspect' &&
      this.diceVisibleTarget &&
      (prev.shader.id !== next.shader.id || prev.inspectDieType !== next.inspectDieType);

    if (inspectSwitchTriggered) {
      if (this.inspectAppear > 0.16) {
        this.inspectOutgoing = this.captureInspectOutgoingSnapshot(prev);
        const prevSpec = this.resolveAppearSpecForLayer(prev.shader.layer);
        diceSoundEngine.playDieAppearSfx(prevSpec.id, false);
      }
    }

    this.config = { ...next };
    this.syncLinearColors();
    this.matrixGridCache = null;

    if (!this.ready) return;

    if (!prev.cinematicOrbit && next.cinematicOrbit) {
      this.cinematicOrbitState = createCinematicOrbitState(this.targetPitch, this.targetDist);
    }

    const paletteDirty =
      prev.materialOverride.id !== next.materialOverride.id ||
      prev.interiorCore !== next.interiorCore ||
      prev.glassClarity !== next.glassClarity ||
      prev.labelVfx !== next.labelVfx ||
      prev.inkFinish !== next.inkFinish;
    if (paletteDirty) {
      this.syncShaderPalette();
    }

    const modeChanged = prev.mode !== next.mode;
    const inspectDieChanged = prev.inspectDieType !== next.inspectDieType;
    const profileChanged = prev.profile !== next.profile;
    const swarmChanged = prev.swarmCount !== next.swarmCount;
    const labelsChanged = prev.matrixShowLabels !== next.matrixShowLabels;
    const setsLabelsChanged = prev.setsGridShowLabels !== next.setsGridShowLabels;
    const decalChanged =
      prev.decalStyle !== next.decalStyle ||
      prev.symbolPack !== next.symbolPack ||
      prev.faceOverrides !== next.faceOverrides;
    const scaleChanged = Math.abs(prev.throwScale - next.throwScale) > 0.005;
    const matrixGridChanged =
      prev.matrixRowAxis !== next.matrixRowAxis ||
      prev.matrixColAxis !== next.matrixColAxis ||
      prev.matrixFilterGroup !== next.matrixFilterGroup ||
      prev.matrixPage !== next.matrixPage ||
      prev.matrixShowAll !== next.matrixShowAll ||
      (next.mode === 'matrix' &&
        (prev.inspectDieType !== next.inspectDieType ||
          prev.profile !== next.profile ||
          prev.edgeSoftness !== next.edgeSoftness ||
          prev.shader.id !== next.shader.id ||
          decalChanged));
    const setsGridChanged =
      prev.setsGridFilterGroup !== next.setsGridFilterGroup ||
      (next.mode === 'sets-grid' &&
        (prev.profile !== next.profile ||
          prev.edgeSoftness !== next.edgeSoftness ||
          decalChanged));

    if (modeChanged) {
      this.heldKeys.clear();
      this.pointerMode = 'none';
      this.draggedMatrixDie = null;
      this.draggedSetsDie = null;
      this.inspectOutgoing = null;
      this.inspectAppearDelay = 0;
      this.inspectIncomingSfxPending = false;
      if (next.mode === 'inspect') {
        this.targetYaw = 0.14;
        this.targetPitch = 0.46;
        this.targetDist = 5.15;
        this.targetCamX = 0;
        this.targetCamY = 1.42;
        this.targetCamZ = 0;
        this.camYaw = this.targetYaw;
        this.camPitch = this.targetPitch;
        this.camDist = this.targetDist;
        this.camTargetX = 0;
        this.camTargetY = this.targetCamY;
        this.camTargetZ = 0;
        this.trayReveal = 1.0;
        this.trayTargetReveal = 1.0;
        this.diceVisibleTarget = true;
        this.inspectAppear = 0.0;
        this.inspectAppearTarget = 1.0;
        this.inspectAppearDir = 1.0;
      } else if (next.mode === 'matrix') {
        this.diceVisibleTarget = true;
        this.gridAppear = 0.0;
        this.gridAppearTarget = 1.0;
        this.gridAppearDir = 1.0;
        if (next.swarmCount > 0) {
          this.syncSwarmIfNeeded(true);
        } else {
          this.syncMatrixPhysicsDice(true);
        }
      } else if (next.mode === 'sets-grid') {
        this.diceVisibleTarget = true;
        this.gridAppear = 0.0;
        this.gridAppearTarget = 1.0;
        this.gridAppearDir = 1.0;
        this.syncSetsGridDice(true);
      } else if (next.mode === 'tower') {
        this.targetYaw = 0.36;
        this.targetPitch = 0.44;
        this.targetDist = 20.6;
        this.targetCamX = 0.0;
        this.targetCamY = 2.85;
        this.targetCamZ = 0.45;
        this.trayReveal = 0.0;
        this.trayTargetReveal = 1.0;
        this.trayFlash = 0.0;
        this.trayLockFlashTriggered = false;
        diceSoundEngine.playMatUnfold(true);
        // Spawn dice into the dedicated tower physics world (or showcase resting set on catch tray)
        this.placeShowcaseSet(true);
      } else {
        this.targetYaw = 0;
        this.targetPitch = 0.88;
        this.targetDist = 13.8;
        this.targetCamX = 0;
        this.targetCamY = 0.25;
        this.targetCamZ = 0;
        this.playPlaceMatAnimation();
        if (this.activeDice.length === 0 || this.activePhysicsWorld !== this.world) {
          this.placeShowcaseSet(true);
        } else {
          this.diceVisibleTarget = true;
          for (let i = 0; i < this.activeDice.length; i++) {
            this.activeDice[i].appear = 0.0;
            this.activeDice[i].appearTarget = 1.0;
            this.activeDice[i].appearDir = 1.0;
            this.activeDice[i].appearDelay = 0.52 + i * 0.075;
          }
        }
      }
      if (next.mode !== 'matrix' || !next.matrixShowLabels || next.swarmCount > 0) {
        this.lastMatrixOverlaySig = '';
        this.callbacks.onMatrixLayout?.(null);
      }
      if (next.mode !== 'sets-grid') {
        this.lastSetsOverlaySig = '';
        this.callbacks.onSetsGridLayout?.(null);
      }
    } else if (next.mode === 'matrix') {
      if (next.swarmCount > 0) {
        if (swarmChanged || inspectDieChanged || profileChanged || decalChanged) {
          this.syncSwarmIfNeeded(swarmChanged);
        }
        if (swarmChanged) {
          this.lastMatrixOverlaySig = '';
          this.callbacks.onMatrixLayout?.(null);
        }
      } else {
        if (swarmChanged) {
          this.syncMatrixPhysicsDice(true);
        } else if (matrixGridChanged) {
          const structuralChange =
            prev.matrixRowAxis !== next.matrixRowAxis ||
            prev.matrixColAxis !== next.matrixColAxis ||
            prev.matrixFilterGroup !== next.matrixFilterGroup ||
            prev.matrixShowAll !== next.matrixShowAll;
          this.syncMatrixPhysicsDice(structuralChange);
        }
        if (labelsChanged) {
          this.lastMatrixOverlaySig = '';
          if (!next.matrixShowLabels) {
            this.callbacks.onMatrixLayout?.(null);
          }
        }
      }
    } else if (next.mode === 'sets-grid') {
      if (setsGridChanged) {
        const filterChanged = prev.setsGridFilterGroup !== next.setsGridFilterGroup;
        this.syncSetsGridDice(filterChanged);
      }
      if (setsLabelsChanged) {
        this.lastSetsOverlaySig = '';
      }
    }

    if (modeChanged && next.cinematicOrbit) {
      this.cinematicOrbitState = createCinematicOrbitState(this.targetPitch, this.targetDist);
    }

    if (inspectDieChanged) {
      this.inspectFocusedFaceIdx = 0;
      this.inspectQuat = this.computeInspectFaceQuat(next.inspectDieType, 0, next.inspectAlignMode);
      this.inspectTargetQuat = null;
      this.lastInspectTopFaceSig = '';
      this.emitInspectTopFaceIfChanged();
      if (next.mode === 'inspect' && this.diceVisibleTarget) {
        this.inspectAppear = 0.0;
        this.inspectAppearTarget = 1.0;
        this.inspectAppearDir = 1.0;
        this.inspectAppearDelay = this.inspectOutgoing
          ? Math.min(0.28, this.inspectOutgoing.vanishDur * 0.56)
          : 0;
        this.inspectIncomingSfxPending = this.inspectAppearDelay > 0;
      }
    } else if (prev.inspectAlignMode !== next.inspectAlignMode && next.mode === 'inspect') {
      this.focusInspectFace(this.inspectFocusedFaceIdx, next.inspectAlignMode);
    }

    // Play previous die's hide animation, then materialize the incoming die with its style-matched appear shader
    // (In Arena & Dice Tower modes, we deliberately REUSE live models & preserve physics without re-dissolving!)
    if (!modeChanged && next.mode === 'inspect' && prev.shader.id !== next.shader.id && this.diceVisibleTarget) {
      this.inspectAppear = 0.0;
      this.inspectAppearTarget = 1.0;
      this.inspectAppearDir = 1.0;
      this.inspectAppearDelay = this.inspectOutgoing
        ? Math.min(0.28, this.inspectOutgoing.vanishDur * 0.56)
        : 0;
      this.inspectIncomingSfxPending = this.inspectAppearDelay > 0;
    }

    if (scaleChanged) {
      for (const d of this.activeDice) {
        d.scale = next.mode === 'tower' ? Math.min(1.06, next.throwScale) : next.throwScale;
        this.wasm.writeModelMatrix(
          d.posX, d.posY, d.posZ,
          d.renderQuat.x, d.renderQuat.y, d.renderQuat.z, d.renderQuat.w,
          d.scale,
          d.modelMatrix,
        );
      }
    }

    if (next.mode === 'inspect') {
      this.ensureMeshUploaded(next.inspectDieType, next.profile);
      this.ensureAtlasUploaded(next.inspectDieType, next.profile, next.decalStyle);
    } else if ((next.mode === 'arena' || next.mode === 'tower') && (profileChanged || decalChanged || modeChanged)) {
      for (const d of this.activeDice) {
        this.ensureMeshUploaded(d.dieType, next.profile);
        this.ensureAtlasUploaded(d.dieType, next.profile, next.decalStyle);
      }
    }

    if (prev.towerTheme !== next.towerTheme && (next.mode === 'tower' || next.mode === 'arena')) {
      this.trayFlash = Math.max(this.trayFlash, 0.88);
    }

    this.renderOnce();
    this.emitPerfNow();
    if (this.needsContinuousLoop()) {
      this.wakeLoop();
    }
  }

  public exportCurrentDieGlb(): ArrayBuffer {
    const key = dieMeshKey(this.config.inspectDieType, this.config.profile);
    let mesh = this.cpuMeshCache.get(key);
    if (!mesh) {
      mesh = createBeveledDieMeshData(this.config.inspectDieType, this.config.profile, 1.0);
      this.cpuMeshCache.set(key, mesh);
    }
    const surf = this.config.materialOverride.surface ?? this.config.shader.surface;
    return buildDieGlbBinary(mesh, {
      baseColorRgb: this.linTint,
      metallic: surf.metalness,
      roughness: surf.roughness,
    });
  }

  private emitRollSummary(settled: boolean) {
    const dice: RolledDieResult[] = this.activeDice.map((d) => ({
      id: d.id,
      dieType: d.dieType,
      value: d.value,
      label: d.label,
      displaySymbol: d.displaySymbol,
      isCritSuccess: d.isCritSuccess,
      isCritFailure: d.isCritFailure,
    }));
    const sum = dice.reduce((acc, d) => acc + d.value, 0);
    this.callbacks.onRollUpdate({
      notation: this.activeNotation,
      total: settled ? sum + this.activeModifier : 0,
      modifier: this.activeModifier,
      dice,
      settled,
    });
  }

  private emitPerfNow() {
    if (!this.ready) return;
    let pickedName: string | null = null;
    let pickedId = '';
    if (this.isSwarmMode()) {
      const sIdx = this.swarm.getGrabbedIndex() >= 0 ? this.swarm.getGrabbedIndex() : this.swarm.getHoveredIndex();
      if (sIdx >= 0) {
        const sh = ORC_SHADER_PRESETS[this.swarm.getPresetIndex(sIdx)];
        if (sh) {
          pickedName = sh.name;
          pickedId = sh.id;
        }
      }
    } else if (this.config.mode === 'sets-grid') {
      if (this.hoveredSetsButtonIdx >= 0 && this.setsGridSets[this.hoveredSetsButtonIdx]) {
        const s = this.setsGridSets[this.hoveredSetsButtonIdx];
        pickedName = `▶ Tumble ${s.serialId} ${s.shader.name}`;
        pickedId = s.serialId;
      } else {
        const picked = this.draggedSetsDie ?? this.hoveredSetsDie;
        if (picked && this.setsGridSets[picked.setIndex]) {
          const s = this.setsGridSets[picked.setIndex];
          pickedName = `${s.serialId} ${s.shader.name} · ${picked.dieType.toUpperCase()}`;
          pickedId = picked.dieId;
        }
      }
    } else {
      const picked = this.draggedMatrixDie ?? this.hoveredMatrixDie;
      if (picked) {
        pickedName = picked.cell.shaderName;
        pickedId = picked.cell.shaderId;
      }
    }

    const stats: PerfStats = {
      fps: Math.round(this.emaFps),
      frameMs: Number(this.emaFrameMs.toFixed(1)),
      physicsMs: Number(this.emaPhysicsMs.toFixed(2)),
      visibleDice: this.lastVisibleDice,
      totalDice: this.lastTotalDice,
      drawCalls: this.lastDrawCalls,
      isSwarm: this.isSwarmMode(),
      qualityTier: this.lastQualityTier,
      backend: this.gpu.kind,
      pickedShaderName: pickedName,
    };
    this.callbacks.onPerfUpdate?.(stats);

    if (typeof document !== 'undefined') {
      const ds = document.body.dataset;
      ds.visibleDice = String(this.lastVisibleDice);
      ds.totalDice = String(this.lastTotalDice);
      ds.drawCalls = String(this.lastDrawCalls);
      ds.swarmCount = String(this.config.swarmCount);
      ds.matrixLabels = this.config.matrixShowLabels ? 'on' : 'off';
      ds.setsGridLabels = this.config.setsGridShowLabels ? 'on' : 'off';
      ds.qualityTier = String(this.lastQualityTier);
      ds.camYaw = this.camYaw.toFixed(3);
      ds.camPitch = this.camPitch.toFixed(3);
      ds.camDist = this.camDist.toFixed(2);
      ds.camTargetX = this.camTargetX.toFixed(2);
      ds.camTargetZ = this.camTargetZ.toFixed(2);
      ds.pickedDie = pickedId;
      ds.trayReveal = this.trayReveal.toFixed(2);
      ds.trayMorph = `${this.trayMorphCur[0].toFixed(2)},${this.trayMorphCur[1].toFixed(2)},${this.trayMorphCur[2].toFixed(2)},${this.trayMorphCur[3].toFixed(2)}`;
      ds.diceVisible = this.diceVisibleTarget ? 'on' : 'off';
      ds.appearEffect = this.config.appearEffect;
      ds.activeDice = String(this.activeDice.length);
      ds.activeShader = this.config.shader.id;
      ds.cinematicOrbit = this.config.cinematicOrbit ? 'on' : 'off';
      ds.inspectOutgoing = this.inspectOutgoing ? 'active' : 'none';
      ds.inspectAppear = this.inspectAppear.toFixed(2);
    }
  }

  private needsContinuousLoop(): boolean {
    if (this.pointerMode !== 'none') return true;
    if (this.heldKeys.size > 0) return true;
    if (this.config.cinematicOrbit) return true;
    const camMoving =
      Math.abs(this.camYaw - this.targetYaw) > 0.0008 ||
      Math.abs(this.camPitch - this.targetPitch) > 0.0008 ||
      Math.abs(this.camDist - this.targetDist) > 0.002 ||
      Math.abs(this.camTargetX - this.targetCamX) > 0.002 ||
      Math.abs(this.camTargetY - this.targetCamY) > 0.002 ||
      Math.abs(this.camTargetZ - this.targetCamZ) > 0.002;
    if (camMoving) return true;

    if (this.isSwarmMode() && (this.swarm.isAwake() || this.swarm.getGrabbedIndex() >= 0)) {
      return true;
    }

    if (this.config.mode === 'matrix' && (this.matrixBodiesAwake || this.draggedMatrixDie !== null)) {
      return true;
    }

    if (this.config.mode === 'sets-grid') {
      if (this.setsGridBodiesAwake || this.draggedSetsDie !== null || this.setsGridPendingLaunches.length > 0) {
        return true;
      }
      for (let i = 0; i < this.setsGridSets.length; i++) {
        if (this.setsGridSets[i].btnPressDepth > 0.001 || this.setsGridSets[i].btnPulse > 0.01) {
          return true;
        }
      }
    }

    if (this.gpu?.hasPendingShaders?.()) {
      return true;
    }

    const morphMoving =
      this.placeMatPhase >= 0 ||
      Math.abs(this.trayMorphCur[0] - this.trayMorphTarget[0]) > 0.002 ||
      Math.abs(this.trayMorphCur[1] - this.trayMorphTarget[1]) > 0.002 ||
      Math.abs(this.trayMorphCur[2] - this.trayMorphTarget[2]) > 0.002 ||
      Math.abs(this.trayMorphCur[3] - this.trayMorphTarget[3]) > 0.002;
    if (
      morphMoving ||
      Math.abs(this.trayReveal - this.trayTargetReveal) > 0.002 ||
      this.trayFlash > 0.005 ||
      this.pendingPreRollThrow !== null
    ) {
      return true;
    }

    if (this.isRollMode()) {
      for (let i = 0; i < this.activeDice.length; i++) {
        const d = this.activeDice[i];
        if (d.appearDelay > 0 || Math.abs(d.appear - d.appearTarget) > 0.002) {
          return true;
        }
      }
    } else if (this.config.mode === 'inspect') {
      if (
        this.inspectOutgoing !== null ||
        this.inspectAppearDelay > 0 ||
        Math.abs(this.inspectAppear - this.inspectAppearTarget) > 0.002
      ) {
        return true;
      }
    } else {
      if (Math.abs(this.gridAppear - this.gridAppearTarget) > 0.002) {
        return true;
      }
    }

    // On CPU software WebGL fallback (SwiftShader/llvmpipe), stay responsive by sleeping once settled
    if (this.gpu?.isSoftware) {
      if (this.config.mode === 'inspect') {
        return this.config.turntable || this.inspectTargetQuat !== null;
      }
      if (this.config.mode === 'matrix' || this.config.mode === 'sets-grid') {
        return false;
      }
      return !this.rollFinalized && this.activeDice.length > 0;
    }

    if (this.config.perfStressLoop) return true;

    const interior = this.resolveActiveInterior();
    const hasAnimatedVol = interior.modeId > 0 && interior.clarity > 0.02;
    const hasLabelVfx = this.resolveActiveLabelVfxId() > 0;

    if (this.config.mode === 'matrix') {
      return this.config.matrixSpin;
    }
    if (this.config.mode === 'sets-grid') {
      return this.config.setsGridSpin;
    }

    if (this.config.mode === 'inspect') {
      return (
        this.config.turntable ||
        this.inspectTargetQuat !== null ||
        this.config.shader.animated ||
        hasAnimatedVol ||
        hasLabelVfx ||
        Math.hypot(this.inspectSloshX, this.inspectSloshZ, this.inspectSloshVx, this.inspectSloshVz) > 0.01
      );
    }

    if (!this.rollFinalized && this.activeDice.length > 0) return true;
    if ((this.config.shader.animated || hasAnimatedVol || hasLabelVfx) && this.activeDice.length > 0) return true;
    if (this.activeDice.some((d) => d.critGlowStrength > 0.01)) return true;
    return false;
  }

  private scheduleNextTick() {
    if (this.disposed) return;
    if (this.gpu?.isSoftware) {
      this.softwareTimer = window.setTimeout(() => {
        this.softwareTimer = 0;
        if (!this.disposed) {
          this.rafId = requestAnimationFrame(this.tick);
        }
      }, 95);
    } else {
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  private wakeLoop() {
    if (this.disposed || !this.ready || this.loopActive) return;
    this.loopActive = true;
    this.lastFrameMs = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  private tick = (nowMs: number) => {
    if (this.disposed) return;
    this.rafId = 0;

    // GPU queue backpressure: wait for in-flight WebGPU submission so frames never pile up
    if (this.gpu?.isFramePending?.()) {
      this.scheduleNextTick();
      return;
    }

    const workStart = performance.now();
    const rawDt = Math.max(0.001, (nowMs - this.lastFrameMs) / 1000);
    const dt = Math.min(0.1, rawDt);
    this.lastFrameMs = nowMs;
    this.elapsedTime += dt;

    // Track instantaneous FPS (EMA) and adapt resolution/LOD in 'auto' mode if GPU-bound
    const instFps = Math.min(240, 1 / rawDt);
    this.emaFps = this.emaFps * 0.88 + instFps * 0.12;
    this.updateAdaptiveGovernor(rawDt * 1000);

    // 1. Free-fly keyboard movement (WASD + QE + Shift boost in Matrix & Sets Grid modes)
    if ((this.config.mode === 'matrix' || this.config.mode === 'sets-grid') && this.heldKeys.size > 0) {
      const boost = this.heldKeys.has('ShiftLeft') || this.heldKeys.has('ShiftRight') ? 2.1 : 1.0;
      const moveSpeed = (this.camDist * 0.65 + 4.2) * boost * dt;
      const sinY = Math.sin(this.camYaw);
      const cosY = Math.cos(this.camYaw);
      let fwd = 0;
      let right = 0;
      let up = 0;
      if (this.heldKeys.has('KeyW')) fwd += 1;
      if (this.heldKeys.has('KeyS')) fwd -= 1;
      if (this.heldKeys.has('KeyD')) right += 1;
      if (this.heldKeys.has('KeyA')) right -= 1;
      if (this.heldKeys.has('KeyE')) up += 1;
      if (this.heldKeys.has('KeyQ')) up -= 1;

      if (fwd !== 0 || right !== 0) {
        const len = Math.hypot(fwd, right) || 1;
        fwd /= len;
        right /= len;
        const limit = this.isSwarmMode()
          ? Math.max(MATRIX_TABLE_BOUND, this.swarm.getArenaBound())
          : MATRIX_TABLE_BOUND;
        // Forward XZ = (-sinY, -cosY), Right XZ = (cosY, -sinY)
        this.targetCamX = Math.max(
          -limit,
          Math.min(limit, this.targetCamX + (-sinY * fwd + cosY * right) * moveSpeed),
        );
        this.targetCamZ = Math.max(
          -limit,
          Math.min(limit, this.targetCamZ + (-cosY * fwd - sinY * right) * moveSpeed),
        );
      }
      if (up !== 0) {
        this.targetCamY = Math.max(0.0, Math.min(28.0, this.targetCamY + up * moveSpeed * 0.65));
      }
    }

    // 1.5 Cinematic Orbit Camera sweep (smooth ease-in continuous orbital crane shot)
    if (this.config.cinematicOrbit && this.pointerMode === 'none' && this.heldKeys.size === 0) {
      const orbitStep = stepCinematicOrbit(
        this.cinematicOrbitState,
        this.config.mode,
        this.targetYaw,
        dt,
      );
      this.cinematicOrbitState = orbitStep.state;
      this.targetYaw = orbitStep.targetYaw;
      this.targetPitch = orbitStep.targetPitch;
      this.targetDist = orbitStep.targetDist;
    }

    // 2. Frame-rate-independent exponential camera damping (faster snap on software adapters)
    const camDt = this.gpu?.isSoftware ? Math.min(0.45, Math.max(dt, rawDt)) : dt;
    const damp = this.gpu?.isSoftware ? Math.min(1, 1 - Math.exp(-16.0 * camDt)) : 1 - Math.exp(-11.0 * dt);
    this.camYaw += (this.targetYaw - this.camYaw) * damp;
    this.camPitch += (this.targetPitch - this.camPitch) * damp;
    this.camDist += (this.targetDist - this.camDist) * damp;
    this.camTargetX += (this.targetCamX - this.camTargetX) * damp;
    this.camTargetY += (this.targetCamY - this.camTargetY) * damp;
    this.camTargetZ += (this.targetCamZ - this.camTargetZ) * damp;

    const epsAngle = this.gpu?.isSoftware ? 0.004 : 0.0006;
    const epsPos = this.gpu?.isSoftware ? 0.015 : 0.0015;
    if (Math.abs(this.camYaw - this.targetYaw) < epsAngle) this.camYaw = this.targetYaw;
    if (Math.abs(this.camPitch - this.targetPitch) < epsAngle) this.camPitch = this.targetPitch;
    if (Math.abs(this.camDist - this.targetDist) < epsPos) this.camDist = this.targetDist;
    if (Math.abs(this.camTargetX - this.targetCamX) < epsPos) this.camTargetX = this.targetCamX;
    if (Math.abs(this.camTargetY - this.targetCamY) < epsPos) this.camTargetY = this.targetCamY;
    if (Math.abs(this.camTargetZ - this.targetCamZ) < epsPos) this.camTargetZ = this.targetCamZ;

    // 2.5 Step Pre-Roll Velvet Mat Unfold & Style-Matched Dice Appear/Disappear transitions
    this.stepTransitions(dt);

    // 3. Step Rapier3D WASM physics
    const physStart = performance.now();
    const activeInterior = this.resolveActiveInterior();
    const visc = activeInterior.viscosity;
    const springK = 42.0 - visc * 30.0;
    const dampC = 2.0 + visc * 6.5;
    const maxTilt = 0.54 - visc * 0.28;
    const impulseGain = 1.0 - visc * 0.65;
    const agDecay = 1.35 - visc * 0.55;

    if (this.isRollMode()) {
      this.stepArenaPhysics(dt, activeInterior.modeName, visc, springK, dampC, maxTilt, impulseGain, agDecay);
    } else if (this.config.mode === 'matrix') {
      this.stepMatrixPhysics(dt);
    } else if (this.config.mode === 'sets-grid') {
      this.stepSetsGridPhysics(dt);
    } else {
      this.stepInspectMode(dt, springK, dampC, maxTilt, impulseGain, agDecay, visc);
    }
    const physMs = performance.now() - physStart;
    this.emaPhysicsMs = this.emaPhysicsMs * 0.85 + physMs * 0.15;

    this.renderOnce();

    const cpuMs = performance.now() - workStart;
    this.emaFrameMs = this.emaFrameMs * 0.86 + cpuMs * 0.14;

    if (nowMs - this.lastPerfEmitMs >= 180) {
      this.lastPerfEmitMs = nowMs;
      this.emitPerfNow();
    }

    if (this.needsContinuousLoop()) {
      this.scheduleNextTick();
    } else {
      this.loopActive = false;
      this.emitPerfNow();
    }
  };

  private stepTransitions(dt: number) {
    // 1. Hexagonal Velvet Mat Blend-Shape Place/Fold Choreography + Gothic Tower Reveal
    if (this.placeMatPhase >= 0) {
      this.placeMatPhase = Math.min(1.0, this.placeMatPhase + dt / 1.35);
      const p = this.placeMatPhase;
      if (p < 0.42) {
        // Phase A: Mat drapes down from elevated bent fabric pose onto the table flat
        const u = p / 0.42;
        const easeOut = 1.0 - (1.0 - u) * (1.0 - u) * (1.0 - u);
        this.trayMorphCur[0] = 1.0;
        this.trayMorphCur[1] = 0.48 * (1.0 - easeOut);
        this.trayMorphCur[2] = 1.0 - easeOut;
        this.trayMorphCur[3] = 0.25 * (1.0 - easeOut);
      } else if (p < 0.56) {
        // Phase B: Crisp beat resting completely flat on the tabletop
        this.trayMorphCur[0] = 1.0;
        this.trayMorphCur[1] = 0.0;
        this.trayMorphCur[2] = 0.0;
        this.trayMorphCur[3] = 0.0;
      } else {
        // Phase C: All 6 velvet & leather walls fold up smoothly into the snapped hexagon tray
        const u = Math.min(1.0, (p - 0.56) / 0.44);
        const c1 = 1.35;
        const c3 = c1 + 1.0;
        const back = 1.0 + c3 * Math.pow(u - 1.0, 3) + c1 * Math.pow(u - 1.0, 2);
        this.trayMorphCur[0] = Math.max(0.0, 1.0 - Math.min(1.04, back));
        this.trayMorphCur[1] = 0.0;
        this.trayMorphCur[2] = 0.0;
        this.trayMorphCur[3] = Math.max(0.0, (1.0 - u) * 0.12);
      }
      if (!this.placeMatFlashTriggered && p >= 0.84) {
        this.placeMatFlashTriggered = true;
        this.trayFlash = 1.0;
        if (this.pendingPreRollThrow) {
          const pending = this.pendingPreRollThrow;
          this.pendingPreRollThrow = null;
          this.launchThrowTermsNow(pending.terms, pending.modifier, pending.notationLabel);
        }
      }
      if (p >= 1.0) {
        this.placeMatPhase = -1;
        this.trayMorphCur[0] = this.trayMorphTarget[0];
        this.trayMorphCur[1] = this.trayMorphTarget[1];
        this.trayMorphCur[2] = this.trayMorphTarget[2];
        this.trayMorphCur[3] = this.trayMorphTarget[3];
      }
    } else {
      const mDamp = 1.0 - Math.exp(-14.0 * dt);
      for (let i = 0; i < 4; i++) {
        const diff = this.trayMorphTarget[i] - this.trayMorphCur[i];
        this.trayMorphCur[i] = Math.abs(diff) < 0.0015 ? this.trayMorphTarget[i] : this.trayMorphCur[i] + diff * mDamp;
      }
    }

    if (this.trayReveal < this.trayTargetReveal) {
      this.trayReveal = Math.min(this.trayTargetReveal, this.trayReveal + dt / 0.98);
      if (!this.trayLockFlashTriggered && this.trayReveal >= 0.86) {
        this.trayLockFlashTriggered = true;
        this.trayFlash = 1.0;
        if (this.pendingPreRollThrow) {
          const pending = this.pendingPreRollThrow;
          this.pendingPreRollThrow = null;
          this.launchThrowTermsNow(pending.terms, pending.modifier, pending.notationLabel);
        }
      }
    } else if (this.trayReveal > this.trayTargetReveal) {
      this.trayReveal = Math.max(this.trayTargetReveal, this.trayReveal - dt / 0.62);
    }

    if (this.trayFlash > 0) {
      this.trayFlash = Math.max(0, this.trayFlash - dt * 1.65);
    }

    // 2. Style-matched per-die appear / disappear progress
    const activeSpec = this.resolveAppearSpecForLayer(this.config.shader.layer);
    const appearDur = Math.max(0.32, activeSpec.appearDurationSec);
    const vanishDur = Math.max(0.28, activeSpec.disappearDurationSec);

    if (this.isRollMode()) {
      for (let i = 0; i < this.activeDice.length; i++) {
        const d = this.activeDice[i];
        if (d.appearDelay > 0) {
          d.appearDelay = Math.max(0, d.appearDelay - dt);
          continue;
        }
        if (d.appear < d.appearTarget) {
          d.appear = Math.min(d.appearTarget, d.appear + dt / appearDur);
        } else if (d.appear > d.appearTarget) {
          d.appear = Math.max(d.appearTarget, d.appear - dt / vanishDur);
        }
      }
    } else if (this.config.mode === 'inspect') {
      // Animate outgoing previous die playing its style-matched hide/disappear shader
      if (this.inspectOutgoing) {
        const out = this.inspectOutgoing;
        out.appear = Math.max(0.0, out.appear - dt / out.vanishDur);
        const exitStep = quatFromAxisAngle(0, 1, 0, dt * 0.65);
        out.quat = quatMultiply(exitStep, out.quat);
        if (out.appear <= 0.002) {
          this.inspectOutgoing = null;
        }
      }

      if (this.inspectAppearDelay > 0) {
        this.inspectAppearDelay = Math.max(0, this.inspectAppearDelay - dt);
        if (this.inspectAppearDelay <= 0 && this.inspectIncomingSfxPending) {
          this.inspectIncomingSfxPending = false;
          const inSpec = this.resolveAppearSpecForLayer(this.config.shader.layer);
          diceSoundEngine.playDieAppearSfx(inSpec.id, true);
        }
      } else if (this.inspectAppear < this.inspectAppearTarget) {
        this.inspectAppear = Math.min(this.inspectAppearTarget, this.inspectAppear + dt / appearDur);
      } else if (this.inspectAppear > this.inspectAppearTarget) {
        this.inspectAppear = Math.max(this.inspectAppearTarget, this.inspectAppear - dt / vanishDur);
      }
    } else {
      // Matrix / Sets Grid / Swarm wave transition (~1.15s total across staggered cells)
      const gridDur = this.gridAppearTarget > 0.5 ? 1.12 : 0.84;
      if (this.gridAppear < this.gridAppearTarget) {
        this.gridAppear = Math.min(this.gridAppearTarget, this.gridAppear + dt / gridDur);
      } else if (this.gridAppear > this.gridAppearTarget) {
        this.gridAppear = Math.max(this.gridAppearTarget, this.gridAppear - dt / gridDur);
      }
    }
  }

  private stepArenaPhysics(
    dt: number,
    interiorModeName: Exclude<InteriorCoreId, 'auto'>,
    visc: number,
    springK: number,
    dampC: number,
    maxTilt: number,
    impulseGain: number,
    agDecay: number,
  ) {
    if (!this.rollFinalized && this.activeDice.length > 0) {
      const simWorld = this.activePhysicsWorld ?? this.getRollWorld();
      const isTower = this.config.mode === 'tower';
      this.rollElapsed += dt;
      this.physicsAccumulator += dt;
      const fixedStep = 1 / 60;
      let substeps = 0;
      while (this.physicsAccumulator >= fixedStep && substeps < 7) {
        simWorld.step();
        this.physicsAccumulator -= fixedStep;
        substeps++;
      }

      let allSettled = true;
      for (const d of this.activeDice) {
        const t = d.body.translation();
        const r = d.body.rotation();
        const lv = d.body.linvel();
        const av = d.body.angvel();

        const dvx = lv.x - d.prevVx;
        const dvy = lv.y - d.prevVy;
        const dvz = lv.z - d.prevVz;
        const dv = Math.hypot(dvx, dvy, dvz);
        const panX = Math.max(-0.85, Math.min(0.85, t.x / 4.2));
        if (dv > 0.85) {
          let nearOtherDie = false;
          for (let j = 0; j < this.activeDice.length; j++) {
            const other = this.activeDice[j];
            if (other === d) continue;
            const ddx = t.x - other.posX;
            const ddy = t.y - other.posY;
            const ddz = t.z - other.posZ;
            const reach = (d.scale + other.scale) * 1.55;
            if (ddx * ddx + ddy * ddy + ddz * ddz < reach * reach) {
              nearOtherDie = true;
              break;
            }
          }
          const inTowerShaft = isTower && t.z < TOWER_DIMS.shaftZFront + 0.35 && t.y > 0.65;
          const radial = Math.hypot(t.x, t.z);
          const horizDv = Math.hypot(dvx, dvz);
          const trayApothem = TRAY_INNER_RADIUS * Math.cos(Math.PI / TRAY_SIDES);
          const hitWall = isTower
            ? inTowerShaft || Math.abs(t.x) > TOWER_DIMS.catchHalfW - d.scale * 1.1 || t.z > TOWER_DIMS.catchZFront - d.scale * 1.1
            : radial > trayApothem - d.scale * 1.18 && horizDv > Math.abs(dvy) * 0.72;
          const kind: DiceCollisionKind = nearOtherDie
            ? 'die-to-die'
            : hitWall
              ? 'wall'
              : t.y > d.scale * 1.65
                ? 'die-to-die'
                : 'floor';

          diceSoundEngine.playCollision({
            soundClass: this.config.sound,
            impactSpeed: dv,
            kind,
            dieType: d.dieType,
            interiorMode: interiorModeName,
            viscosity: visc,
            panX,
          });
          d.agitation = Math.min(1.0, d.agitation + dv * 0.085 * impulseGain);
        }
        const kickX = Math.max(-1.8, Math.min(1.8, (-dvx * 0.20 + av.z * 0.035) * impulseGain));
        const kickZ = Math.max(-1.8, Math.min(1.8, (-dvz * 0.20 - av.x * 0.035) * impulseGain));
        d.sloshVx = Math.max(-4.2, Math.min(4.2, d.sloshVx + kickX));
        d.sloshVz = Math.max(-4.2, Math.min(4.2, d.sloshVz + kickZ));
        d.prevVx = lv.x;
        d.prevVy = lv.y;
        d.prevVz = lv.z;

        d.posX = t.x;
        d.posY = t.y;
        d.posZ = t.z;
        d.quat = { x: r.x, y: r.y, z: r.z, w: r.w };

        const speed = Math.hypot(lv.x, lv.y, lv.z);
        const spinSpeed = Math.hypot(av.x, av.y, av.z);

        // Anti-jam guard inside the Dice Tower shaft so zero dice ever stall on a baffle lip
        if (isTower && t.z < TOWER_DIMS.shaftZFront + 0.15 && t.y > 0.75) {
          if (speed < 0.72) {
            d.stallTimer += dt;
            if (d.stallTimer > 0.30) {
              d.body.wakeUp();
              const nudgeZ = t.y > 4.6 ? 2.4 : t.y > 2.8 ? -2.2 : 3.2;
              d.body.setLinvel({ x: lv.x + (Math.random() - 0.5) * 1.4, y: Math.min(lv.y, -1.6), z: lv.z + nudgeZ }, true);
              d.body.setAngvel({ x: av.x + 3.5, y: av.y + 2.0, z: av.z - 2.5 }, true);
              d.stallTimer = 0;
            }
          } else {
            d.stallTimer = 0;
          }
        } else {
          d.stallTimer = 0;
        }

        // Angular-velocity-driven rolling facet chatter along the tray floor
        if (dv <= 0.85 && t.y < d.scale * 1.45 && spinSpeed > 2.2) {
          d.rollTickAccum += spinSpeed * dt;
          if (d.rollTickAccum >= 0.88) {
            d.rollTickAccum -= 0.88;
            diceSoundEngine.playCollision({
              soundClass: this.config.sound,
              impactSpeed: Math.min(4.8, spinSpeed * 0.44),
              kind: 'roll-tick',
              dieType: d.dieType,
              panX,
            });
          }
        }

        const inCatchBed = !isTower || t.z > TOWER_DIMS.shaftZFront - 0.35;
        if (speed < 0.22 && spinSpeed < 0.34 && t.y < 2.2 && inCatchBed) {
          d.settleTimer += dt;
        } else {
          d.settleTimer = 0;
          d.agitation = Math.min(1.0, Math.max(d.agitation, (speed + spinSpeed) * 0.048 * impulseGain));
        }

        if (d.loadedTargetValue !== undefined) {
          const nextAlpha = computeLoadedBlendAlpha(speed, spinSpeed, d.settleTimer, this.rollElapsed);
          d.loadedBlendAlpha = Math.max(d.loadedBlendAlpha, nextAlpha);
          d.renderQuat =
            d.loadedBlendAlpha > 0.001
              ? blendLoadedDieRotation(d.dieType, d.quat, d.loadedTargetValue, d.loadedBlendAlpha)
              : d.quat;
        } else {
          d.renderQuat = d.quat;
        }

        this.wasm.writeModelMatrix(
          d.posX, d.posY, d.posZ,
          d.renderQuat.x, d.renderQuat.y, d.renderQuat.z, d.renderQuat.w,
          d.scale,
          d.modelMatrix,
        );

        const maxRollSec = isTower ? 5.8 : 3.6;
        if (d.settleTimer >= 0.28 || this.rollElapsed >= maxRollSec) {
          if (!d.settled) {
            diceSoundEngine.playCollision({
              soundClass: this.config.sound,
              impactSpeed: 1.5,
              kind: 'settle',
              dieType: d.dieType,
              panX,
            });
          }
          d.settled = true;
        } else {
          allSettled = false;
        }
      }

      if (allSettled) {
        this.finalizeRoll();
      }
    }

    for (const d of this.activeDice) {
      const ax = -springK * d.sloshX - dampC * d.sloshVx;
      const az = -springK * d.sloshZ - dampC * d.sloshVz;
      d.sloshVx += ax * dt;
      d.sloshVz += az * dt;
      d.sloshX = Math.max(-maxTilt, Math.min(maxTilt, d.sloshX + d.sloshVx * dt));
      d.sloshZ = Math.max(-maxTilt, Math.min(maxTilt, d.sloshZ + d.sloshVz * dt));
      d.agitation = Math.max(0.14, d.agitation * Math.exp(-agDecay * dt));
      d.sloshPhase += dt * (1.35 + Math.min(d.agitation, 1.0) * 1.05) * (1.12 - visc * 0.72);
    }
  }

  private stepMatrixPhysics(dt: number) {
    if (this.config.matrixSpin && this.pointerMode !== 'drag-die') {
      this.matrixSpinAngle += dt * 0.45;
    }

    if (this.isSwarmMode()) {
      this.swarm.step(this.wasm, dt);
      return;
    }

    if (!this.matrixBodiesAwake && !this.draggedMatrixDie) {
      return;
    }

    // Apply spring-velocity pull to the currently grabbed die (so it knocks into neighbors naturally!)
    if (this.draggedMatrixDie) {
      const d = this.draggedMatrixDie;
      d.body.wakeUp();
      const t = d.body.translation();
      const ex = this.dragTargetX - t.x;
      const ey = this.dragPlaneY - t.y;
      const ez = this.dragTargetZ - t.z;
      const vx = Math.max(-26, Math.min(26, ex * 16.0));
      const vy = Math.max(-18, Math.min(18, ey * 15.0));
      const vz = Math.max(-26, Math.min(26, ez * 16.0));
      d.body.setLinvel({ x: vx, y: vy, z: vz }, true);
      // Gentle responsive tilt spin while carrying the die
      d.body.setAngvel(
        {
          x: Math.max(-6, Math.min(6, vz * 0.35)),
          y: 0.9,
          z: Math.max(-6, Math.min(6, -vx * 0.35)),
        },
        true,
      );
    }

    this.matrixPhysicsAccumulator += dt;
    const fixedStep = 1 / 60;
    let substeps = 0;
    while (this.matrixPhysicsAccumulator >= fixedStep && substeps < 5) {
      this.matrixWorld.step();
      this.matrixPhysicsAccumulator -= fixedStep;
      substeps++;
    }

    let anyAwake = this.draggedMatrixDie !== null;
    let soundsPlayedThisFrame = 0;

    for (let i = 0; i < this.matrixDice.length; i++) {
      const d = this.matrixDice[i];
      if (d.body.isSleeping() && d !== this.draggedMatrixDie) {
        continue;
      }

      const t = d.body.translation();
      const r = d.body.rotation();
      const lv = d.body.linvel();
      const av = d.body.angvel();

      const dvx = lv.x - d.prevVx;
      const dvy = lv.y - d.prevVy;
      const dvz = lv.z - d.prevVz;
      const dv = Math.hypot(dvx, dvy, dvz);

      const panX = Math.max(-0.85, Math.min(0.85, (t.x - this.camTargetX) / 14.0));
      if (dv > 1.25 && soundsPlayedThisFrame < 3) {
        const isDieHit = t.y > d.radius * 1.45 || Math.hypot(dvx, dvz) > Math.abs(dvy) * 1.35;
        diceSoundEngine.playCollision({
          soundClass: d.shader.sound,
          impactSpeed: dv,
          kind: isDieHit ? 'die-to-die' : 'floor',
          dieType: d.cell.dieType,
          interiorMode: d.autoInt.mode,
          viscosity: d.autoInt.viscosity,
          panX,
        });
        soundsPlayedThisFrame++;
      } else if (soundsPlayedThisFrame < 2 && t.y < d.radius * 1.45) {
        const spin = Math.hypot(av.x, av.y, av.z);
        if (spin > 3.0) {
          d.rollTickAccum += spin * dt;
          if (d.rollTickAccum >= 1.15) {
            d.rollTickAccum -= 1.15;
            diceSoundEngine.playCollision({
              soundClass: d.shader.sound,
              impactSpeed: Math.min(4.2, spin * 0.36),
              kind: 'roll-tick',
              dieType: d.cell.dieType,
              panX,
            });
            soundsPlayedThisFrame++;
          }
        }
      }

      const visc = d.autoInt.viscosity;
      const impulseGain = 1.0 - visc * 0.65;
      const kickX = Math.max(-1.8, Math.min(1.8, (-dvx * 0.18 + av.z * 0.03) * impulseGain));
      const kickZ = Math.max(-1.8, Math.min(1.8, (-dvz * 0.18 - av.x * 0.03) * impulseGain));
      d.sloshVx = Math.max(-4.0, Math.min(4.0, d.sloshVx + kickX));
      d.sloshVz = Math.max(-4.0, Math.min(4.0, d.sloshVz + kickZ));
      d.prevVx = lv.x;
      d.prevVy = lv.y;
      d.prevVz = lv.z;

      const springK = 36.0 - visc * 24.0;
      const dampC = 2.4 + visc * 6.0;
      const maxTilt = 0.50 - visc * 0.24;
      d.sloshVx += (-springK * d.sloshX - dampC * d.sloshVx) * dt;
      d.sloshVz += (-springK * d.sloshZ - dampC * d.sloshVz) * dt;
      d.sloshX = Math.max(-maxTilt, Math.min(maxTilt, d.sloshX + d.sloshVx * dt));
      d.sloshZ = Math.max(-maxTilt, Math.min(maxTilt, d.sloshZ + d.sloshVz * dt));
      d.agitation = Math.max(0.16, Math.min(1.0, d.agitation * Math.exp(-1.1 * dt) + dv * 0.06 * impulseGain));
      d.sloshPhase += dt * (1.30 + Math.min(d.agitation, 1.0) * 1.0) * (1.12 - visc * 0.72);

      d.posX = t.x;
      d.posY = t.y;
      d.posZ = t.z;
      d.quat.x = r.x;
      d.quat.y = r.y;
      d.quat.z = r.z;
      d.quat.w = r.w;

      this.wasm.writeModelMatrix(
        d.posX, d.posY, d.posZ,
        d.quat.x, d.quat.y, d.quat.z, d.quat.w,
        d.scale,
        d.modelMatrix,
      );

      const speed = Math.hypot(lv.x, lv.y, lv.z);
      const spin = Math.hypot(av.x, av.y, av.z);
      if (d !== this.draggedMatrixDie && speed < 0.12 && spin < 0.18 && t.y < d.radius * 1.45) {
        d.body.sleep();
      } else {
        anyAwake = true;
      }
    }

    this.matrixBodiesAwake = anyAwake;
  }

  private stepSetsGridPhysics(dt: number) {
    if (this.config.setsGridSpin) {
      this.setsGridSpinAngle += dt * 0.52;
    }

    // 1. Trigger staggered Tumble All wave launches
    if (this.setsGridPendingLaunches.length > 0) {
      let writeIdx = 0;
      for (let i = 0; i < this.setsGridPendingLaunches.length; i++) {
        const entry = this.setsGridPendingLaunches[i];
        entry.remainingSec -= dt;
        if (entry.remainingSec <= 0) {
          this.executeSetRollPlan(entry.plan, false);
        } else {
          this.setsGridPendingLaunches[writeIdx++] = entry;
        }
      }
      this.setsGridPendingLaunches.length = writeIdx;
    }

    // 2. Smoothly rebound 3D Tumble buttons & decay hover/trigger pulse glow
    const reboundDecay = Math.exp(-10.5 * dt);
    const pulseDecay = Math.exp(-3.4 * dt);
    for (let i = 0; i < this.setsGridSets.length; i++) {
      const s = this.setsGridSets[i];
      let dirtyBtn = false;
      if (s.btnPressDepth > 0.0005) {
        s.btnPressDepth *= reboundDecay;
        if (s.btnPressDepth < 0.001) s.btnPressDepth = 0;
        dirtyBtn = true;
      }
      if (s.btnPulse > 0.005) {
        s.btnPulse *= pulseDecay;
        if (s.btnPulse < 0.008) s.btnPulse = 0;
      }
      if (dirtyBtn) {
        this.wasm.writeModelMatrix(
          s.btnX,
          s.btnBaseY - s.btnPressDepth,
          s.btnZ,
          0,
          0,
          0,
          1,
          s.btnRadius,
          s.btnModelMatrix,
        );
      }
    }

    if (!this.setsGridBodiesAwake && !this.draggedSetsDie) {
      return;
    }

    if (this.draggedSetsDie) {
      const d = this.draggedSetsDie;
      d.body.wakeUp();
      const t = d.body.translation();
      const vx = Math.max(-28, Math.min(28, (this.dragTargetX - t.x) * 18));
      const vy = Math.max(-24, Math.min(24, (this.dragPlaneY - t.y) * 18));
      const vz = Math.max(-28, Math.min(28, (this.dragTargetZ - t.z) * 18));
      d.body.setLinvel({ x: vx, y: vy, z: vz }, true);
      d.body.setAngvel(
        {
          x: Math.max(-6, Math.min(6, vz * 0.35)),
          y: 0.9,
          z: Math.max(-6, Math.min(6, -vx * 0.35)),
        },
        true,
      );
    }

    this.setsGridPhysicsAccumulator += dt;
    const fixedStep = 1 / 60;
    let substeps = 0;
    while (this.setsGridPhysicsAccumulator >= fixedStep && substeps < 5) {
      this.setsWorld.step();
      this.setsGridPhysicsAccumulator -= fixedStep;
      substeps++;
    }

    const geom = DEFAULT_SETS_POD_GEOM;
    let anyAwake = this.draggedSetsDie !== null || this.setsGridPendingLaunches.length > 0;
    let soundsPlayedThisFrame = 0;
    let anySetNewlySettled = false;

    for (let sIdx = 0; sIdx < this.setsGridSets.length; sIdx++) {
      const set = this.setsGridSets[sIdx];
      let setHasMovingDie = false;

      for (let j = 0; j < set.dice.length; j++) {
        const d = set.dice[j];
        if (d.body.isSleeping() && d !== this.draggedSetsDie) {
          continue;
        }

        const t = d.body.translation();
        const r = d.body.rotation();
        const lv = d.body.linvel();
        const av = d.body.angvel();

        // Soft pod-containment bounce so all 7 dice stay neatly grouped inside their own set pod
        let px = t.x;
        let py = t.y;
        let pz = t.z;
        let lvx = lv.x;
        let lvy = lv.y;
        let lvz = lv.z;
        if (d !== this.draggedSetsDie) {
          const minX = set.centerX - geom.podHalfX;
          const maxX = set.centerX + geom.podHalfX;
          const minZ = set.centerZ - geom.podHalfZ;
          const maxZ = set.centerZ + geom.podHalfZ - 0.32;
          let clamped = false;
          if (px < minX) {
            px = minX;
            if (lvx < 0) lvx = -lvx * 0.56;
            clamped = true;
          } else if (px > maxX) {
            px = maxX;
            if (lvx > 0) lvx = -lvx * 0.56;
            clamped = true;
          }
          if (pz < minZ) {
            pz = minZ;
            if (lvz < 0) lvz = -lvz * 0.56;
            clamped = true;
          } else if (pz > maxZ) {
            pz = maxZ;
            if (lvz > 0) lvz = -lvz * 0.56;
            clamped = true;
          }
          if (clamped) {
            d.body.setTranslation({ x: px, y: py, z: pz }, true);
            d.body.setLinvel({ x: lvx, y: lvy, z: lvz }, true);
          }
        }

        const dvx = lvx - d.prevVx;
        const dvy = lvy - d.prevVy;
        const dvz = lvz - d.prevVz;
        const dv = Math.hypot(dvx, dvy, dvz);
        const panX = Math.max(-0.85, Math.min(0.85, (px - this.camTargetX) / 18.0));

        if (dv > 1.3 && soundsPlayedThisFrame < 3) {
          const isDieHit = py > d.radius * 1.45 || Math.hypot(dvx, dvz) > Math.abs(dvy) * 1.35;
          diceSoundEngine.playCollision({
            soundClass: set.shader.sound,
            impactSpeed: dv,
            kind: isDieHit ? 'die-to-die' : 'floor',
            dieType: d.dieType,
            interiorMode: set.autoInt.mode,
            viscosity: set.autoInt.viscosity,
            panX,
          });
          soundsPlayedThisFrame++;
        } else if (soundsPlayedThisFrame < 2 && py < d.radius * 1.45) {
          const spin = Math.hypot(av.x, av.y, av.z);
          if (spin > 3.2) {
            d.rollTickAccum += spin * dt;
            if (d.rollTickAccum >= 1.2) {
              d.rollTickAccum -= 1.2;
              diceSoundEngine.playCollision({
                soundClass: set.shader.sound,
                impactSpeed: Math.min(4.0, spin * 0.34),
                kind: 'roll-tick',
                dieType: d.dieType,
                panX,
              });
              soundsPlayedThisFrame++;
            }
          }
        }

        const visc = set.autoInt.viscosity;
        const impulseGain = 1.0 - visc * 0.65;
        const kickX = Math.max(-1.8, Math.min(1.8, (-dvx * 0.18 + av.z * 0.03) * impulseGain));
        const kickZ = Math.max(-1.8, Math.min(1.8, (-dvz * 0.18 - av.x * 0.03) * impulseGain));
        d.sloshVx = Math.max(-4.0, Math.min(4.0, d.sloshVx + kickX));
        d.sloshVz = Math.max(-4.0, Math.min(4.0, d.sloshVz + kickZ));
        d.prevVx = lvx;
        d.prevVy = lvy;
        d.prevVz = lvz;

        const springK = 36.0 - visc * 24.0;
        const dampC = 2.4 + visc * 6.0;
        const maxTilt = 0.50 - visc * 0.24;
        d.sloshVx += (-springK * d.sloshX - dampC * d.sloshVx) * dt;
        d.sloshVz += (-springK * d.sloshZ - dampC * d.sloshVz) * dt;
        d.sloshX = Math.max(-maxTilt, Math.min(maxTilt, d.sloshX + d.sloshVx * dt));
        d.sloshZ = Math.max(-maxTilt, Math.min(maxTilt, d.sloshZ + d.sloshVz * dt));
        d.agitation = Math.max(0.16, Math.min(1.0, d.agitation * Math.exp(-1.15 * dt) + dv * 0.06 * impulseGain));
        d.sloshPhase += dt * (1.30 + Math.min(d.agitation, 1.0) * 1.0) * (1.12 - visc * 0.72);

        d.posX = px;
        d.posY = py;
        d.posZ = pz;
        d.quat.x = r.x;
        d.quat.y = r.y;
        d.quat.z = r.z;
        d.quat.w = r.w;

        this.wasm.writeModelMatrix(
          d.posX,
          d.posY,
          d.posZ,
          d.quat.x,
          d.quat.y,
          d.quat.z,
          d.quat.w,
          d.scale,
          d.modelMatrix,
        );

        const speed = Math.hypot(lvx, lvy, lvz);
        const spin = Math.hypot(av.x, av.y, av.z);
        if (d !== this.draggedSetsDie && speed < 0.14 && spin < 0.20 && py < d.radius * 1.48) {
          d.body.sleep();
          const reading = getTopFaceFromQuaternion(d.dieType, d.quat);
          d.faceIdx = reading.faceIndex;
          d.value = reading.value;
          d.label = reading.label;
        } else {
          setHasMovingDie = true;
          anyAwake = true;
        }
      }

      if (!set.settled && !setHasMovingDie) {
        set.settled = true;
        for (let j = 0; j < set.dice.length; j++) {
          const d = set.dice[j];
          const reading = getTopFaceFromQuaternion(d.dieType, d.quat);
          d.faceIdx = reading.faceIndex;
          d.value = reading.value;
          d.label = reading.label;
        }
        set.rollTotal = computeSetRollTotal(set.dice);
        anySetNewlySettled = true;
      }
    }

    this.setsGridBodiesAwake = anyAwake;
    if (anySetNewlySettled) {
      this.lastSetsOverlaySig = '';
      this.emitSetsGridSnapshotNow();
    }
  }

  private stepInspectMode(
    dt: number,
    springK: number,
    dampC: number,
    maxTilt: number,
    impulseGain: number,
    agDecay: number,
    visc: number,
  ) {
    if (this.inspectTargetQuat) {
      const s = 1 - Math.exp(-8.5 * dt);
      this.inspectQuat = quatSlerp(this.inspectQuat, this.inspectTargetQuat, s);
      if (quatDotAbs(this.inspectQuat, this.inspectTargetQuat) > 0.9994) {
        this.inspectQuat = { ...this.inspectTargetQuat };
        this.inspectTargetQuat = null;
      }
    } else if (this.config.turntable) {
      const stepQ = quatFromAxisAngle(0, 1, 0, dt * 0.55);
      this.inspectQuat = quatMultiply(stepQ, this.inspectQuat);
      this.inspectSloshVx += Math.sin(this.elapsedTime * 1.4) * 0.28 * impulseGain * dt;
    }

    const iax = -springK * 0.85 * this.inspectSloshX - dampC * this.inspectSloshVx;
    const iaz = -springK * 0.85 * this.inspectSloshZ - dampC * this.inspectSloshVz;
    this.inspectSloshVx += iax * dt;
    this.inspectSloshVz += iaz * dt;
    this.inspectSloshX = Math.max(-maxTilt, Math.min(maxTilt, this.inspectSloshX + this.inspectSloshVx * dt));
    this.inspectSloshZ = Math.max(-maxTilt, Math.min(maxTilt, this.inspectSloshZ + this.inspectSloshVz * dt));
    this.inspectAgitation = Math.max(0.16, this.inspectAgitation * Math.exp(-agDecay * dt));
    this.inspectSloshPhase += dt * (1.30 + Math.min(this.inspectAgitation, 1.0) * 0.95) * (1.12 - visc * 0.72);
    this.emitInspectTopFaceIfChanged();
  }

  private finalizeRoll() {
    this.rollFinalized = true;
    let hasCritSuccess = false;
    let hasCritFailure = false;

    for (const d of this.activeDice) {
      d.settled = true;
      d.body.sleep();
      if (d.loadedTargetValue !== undefined) {
        d.loadedBlendAlpha = 1.0;
        d.renderQuat = blendLoadedDieRotation(d.dieType, d.quat, d.loadedTargetValue, 1.0);
        this.wasm.writeModelMatrix(
          d.posX, d.posY, d.posZ,
          d.renderQuat.x, d.renderQuat.y, d.renderQuat.z, d.renderQuat.w,
          d.scale,
          d.modelMatrix,
        );
      } else {
        d.renderQuat = d.quat;
      }
      const bp = getPolyhedronBlueprint(d.dieType);
      const faceIdx = this.wasm.findBestFaceIndex(
        bp.packedFaceNormals,
        bp.faces.length,
        d.renderQuat.x,
        d.renderQuat.y,
        d.renderQuat.z,
        d.renderQuat.w,
        bp.readMode === 'apex-up',
      );
      const face = bp.faces[faceIdx] ?? bp.faces[0];
      const maxVal = d.dieType === 'd100' ? 0 : Math.max(...bp.faces.map((f) => f.value));
      const disp = resolveFaceDisplaySymbol(
        d.dieType,
        faceIdx,
        face.value,
        face.label,
        maxVal,
        this.config.symbolPack,
        this.config.faceOverrides,
      );
      d.value = face.value;
      d.label = face.label;
      d.displaySymbol = disp.symbol;
      d.isCritSuccess = d.dieType === 'd20' && face.value === 20;
      d.isCritFailure = d.dieType === 'd20' && face.value === 1;
      if (d.isCritSuccess) {
        d.critGlowStrength = 1.0;
        hasCritSuccess = true;
      } else if (d.isCritFailure) {
        d.critGlowStrength = 1.0;
        hasCritFailure = true;
      } else {
        d.critGlowStrength = 0.0;
      }
    }

    if (hasCritSuccess) diceSoundEngine.playCritChime(true);
    else if (hasCritFailure) diceSoundEngine.playCritChime(false);

    this.emitRollSummary(true);
  }

  private updateAdaptiveGovernor(rawFrameMs: number) {
    // Only govern during steady interactive frames (ignore tab-switch spikes > 180ms)
    if (this.config.qualityLod !== 'auto' || this.gpu?.isSoftware || rawFrameMs > 180) {
      if (this.config.qualityLod !== 'auto' && (this.adaptiveDprScale !== 1.0 || this.adaptiveQualityPenalty !== 0)) {
        this.adaptiveDprScale = 1.0;
        this.adaptiveQualityPenalty = 0;
        this.applyEffectiveResize();
      }
      return;
    }

    if (rawFrameMs > 21.5) {
      this.slowFrameStreak++;
      this.fastFrameStreak = 0;
      if (this.slowFrameStreak >= 18) {
        this.slowFrameStreak = 0;
        if (this.adaptiveQualityPenalty < 1) {
          this.adaptiveQualityPenalty = 1;
        } else if (this.adaptiveDprScale > 0.68) {
          this.adaptiveDprScale = Math.max(0.65, Number((this.adaptiveDprScale - 0.175).toFixed(3)));
          this.applyEffectiveResize();
        }
      }
    } else if (rawFrameMs < 13.5) {
      this.fastFrameStreak++;
      this.slowFrameStreak = 0;
      if (this.fastFrameStreak >= 50) {
        this.fastFrameStreak = 0;
        if (this.adaptiveDprScale < 1.0) {
          this.adaptiveDprScale = Math.min(1.0, Number((this.adaptiveDprScale + 0.175).toFixed(3)));
          this.applyEffectiveResize();
        } else if (this.adaptiveQualityPenalty > 0) {
          this.adaptiveQualityPenalty = 0;
        }
      }
    } else {
      this.slowFrameStreak = Math.max(0, this.slowFrameStreak - 1);
      this.fastFrameStreak = Math.max(0, this.fastFrameStreak - 1);
    }
  }

  private resolveQualityTier(visibleCount: number): number {
    if (this.config.qualityLod === 'fast') return 0;
    if (this.config.qualityLod === 'balanced') return 1;
    if (this.config.qualityLod === 'ultra') return 2;
      // Auto tier: Inspect = Ultra(2), Matrix / Sets Grid (>=12 visible dice) or software adapter = Fast(0), else Balanced(1)
    if (this.gpu.isSoftware) return this.config.mode === 'inspect' ? 1 : 0;
    let tier = 1;
    if (this.config.mode === 'inspect') {
      tier = 2;
    } else if ((this.config.mode === 'matrix' || this.config.mode === 'sets-grid') && visibleCount >= 12) {
      tier = 0;
    }
    return Math.max(0, tier - this.adaptiveQualityPenalty);
  }

  private renderOnce() {
    if (!this.ready || this.disposed) return;

    const w = Math.max(1, this.canvas.width);
    const h = Math.max(1, this.canvas.height);
    const aspect = w / h;

    const fov =
      this.config.mode === 'inspect'
        ? (36 * Math.PI) / 180
        : (40 * Math.PI) / 180;
    mat4Perspective(this.projMat, fov, aspect, 0.15, 480.0, this.gpu.zeroToOneDepth);

    const cosP = Math.cos(this.camPitch);
    const camX = this.camTargetX + Math.sin(this.camYaw) * cosP * this.camDist;
    const camY = this.camTargetY + Math.sin(this.camPitch) * this.camDist;
    const camZ = this.camTargetZ + Math.cos(this.camYaw) * cosP * this.camDist;

    mat4LookAt(
      this.viewMat,
      camX, camY, camZ,
      this.camTargetX, this.camTargetY, this.camTargetZ,
      0, 1, 0,
    );
    mat4Multiply(this.viewProjMat, this.projMat, this.viewMat);
    extractFrustumPlanes(this.viewProjMat, this.gpu.zeroToOneDepth, this.frustumPlanes);

    const surf = this.config.materialOverride.surface ?? this.config.shader.surface;
    const layerId = LAYER_INDEX_MAP[this.config.shader.layer] ?? 0;
    const inkFinish = INK_FINISH_INDEX_MAP[this.config.inkFinish] ?? 0;
    const interior = this.resolveActiveInterior();
    const labelVfxMode = this.resolveActiveLabelVfxId();
    const p0 = this.config.params[0] ?? 3.0;
    const p1 = this.config.params[1] ?? 0.4;
    const p2 = this.config.params[2] ?? 0.0;
    const p3 = this.config.edgeSoftness;

    const hasCausticGlow =
      (interior.modeId > 0 && interior.clarity > 0.08 && interior.modeName !== 'clockwork') ||
      this.config.shader.animated ||
      surf.emissiveStrength > 0.35;
    const glowBaseStrength = hasCausticGlow
      ? Math.min(0.38, (0.12 + this.config.intensity * 0.15) * (interior.modeId > 0 ? 1.15 : 0.8))
      : 0.0;

    if (interior.modeName === 'liquid' || interior.modeName === 'glacial-prism') {
      this.shadowGlowScratch[0] = this.linGlow[0] * 0.72 + this.linTint[0] * 0.28;
      this.shadowGlowScratch[1] = this.linGlow[1] * 0.72 + this.linTint[1] * 0.28;
      this.shadowGlowScratch[2] = this.linGlow[2] * 0.72 + this.linTint[2] * 0.28;
    } else {
      this.shadowGlowScratch[0] = this.linGlow[0];
      this.shadowGlowScratch[1] = this.linGlow[1];
      this.shadowGlowScratch[2] = this.linGlow[2];
    }

    let visibleCount = 0;
    let totalCount = 0;
    let instancedBatchCount = 0;
    let drawCalls = 0;

    if (this.isSwarmMode()) {
      this.syncSwarmIfNeeded(false);
      const dieType = this.config.inspectDieType;
      const nearMeshKey = this.ensureMeshUploaded(dieType, this.config.profile);
      const farMeshKey = this.ensureSwarmLodMeshUploaded(dieType);
      const atlasKey = this.ensureAtlasUploaded(dieType, this.config.profile, this.config.decalStyle);
      const nearLodDist = this.gpu.isSoftware ? 0 : this.config.swarmCount > 1500 ? 11.5 : 15.5;
      const pack = this.swarm.packVisibleInstances(
        this.wasm,
        this.frustumPlanes,
        camX,
        camY,
        camZ,
        nearLodDist,
        this.config.edgeSoftness,
        this.config.matrixSpin ? this.matrixSpinAngle : 0,
      );

      visibleCount = pack.totalVisible;
      totalCount = pack.totalDice;
      const enableSwarmShadows = !this.gpu.isSoftware && pack.totalVisible <= 900;

      if (pack.nearCount > 0) {
        const b = this.instancedBatchScratch[instancedBatchCount++];
        b.meshKey = nearMeshKey;
        b.atlasKey = atlasKey;
        b.instances = pack.nearInstances;
        b.instanceCount = pack.nearCount;
        b.drawShadows = enableSwarmShadows;
      }
      if (pack.farCount > 0) {
        const b = this.instancedBatchScratch[instancedBatchCount++];
        b.meshKey = farMeshKey;
        b.atlasKey = atlasKey;
        b.instances = pack.farInstances;
        b.instanceCount = pack.farCount;
        b.drawShadows = enableSwarmShadows;
      }
      drawCalls = instancedBatchCount;
    } else if (this.config.mode === 'matrix') {
      const grid = this.getMatrixGrid();
      if (this.matrixDice.length !== Math.min(grid.cells.length, MAX_POOL_SLOTS)) {
        this.syncMatrixPhysicsDice(false);
      }

      totalCount = this.matrixDice.length;
      const spinActive = this.config.matrixSpin && Math.abs(this.matrixSpinAngle) > 1e-4;
      const spinHalf = spinActive ? this.matrixSpinAngle * 0.5 : 0;
      const spinSy = spinActive ? Math.sin(spinHalf) : 0;
      const spinCy = spinActive ? Math.cos(spinHalf) : 1;
      const forceCore = this.config.interiorCore !== 'auto';
      const forcedCoreModeName = forceCore
        ? (this.config.interiorCore as Exclude<InteriorCoreId, 'auto'>)
        : 'solid';
      const forcedCoreModeId = forceCore ? (INTERIOR_MODE_INDEX_MAP[forcedCoreModeName] ?? 0) : 0;
      const forceLabelVfx = this.config.labelVfx !== 'auto';
      const forcedLabelVfxId =
        this.config.labelVfx !== 'auto' ? (LABEL_VFX_INDEX_MAP[this.config.labelVfx] ?? 0) : 0;

      for (let i = 0; i < this.matrixDice.length && visibleCount < MAX_POOL_SLOTS; i++) {
        const d = this.matrixDice[i];
        // 6-plane frustum cull: skip dice completely outside the camera view!
        if (!isSphereInFrustum(this.frustumPlanes, d.posX, d.posY, d.posZ, d.radius * 1.2)) {
          continue;
        }

        let renderQuat = d.quat;
        if (spinActive && !d.isDisplaced && d !== this.draggedMatrixDie && d.body.isSleeping()) {
          // Zero-allocation Y-axis spin: qSpinY * d.homeQuat
          const hq = d.homeQuat;
          const sq = this.spinQuatScratch;
          sq.x = spinCy * hq.x + spinSy * hq.z;
          sq.y = spinCy * hq.y + spinSy * hq.w;
          sq.z = spinCy * hq.z - spinSy * hq.x;
          sq.w = spinCy * hq.w - spinSy * hq.y;
          renderQuat = sq;
          this.wasm.writeModelMatrix(
            d.posX, d.posY, d.posZ,
            sq.x, sq.y, sq.z, sq.w,
            d.scale,
            d.modelMatrix,
          );
        }

        const cmd = this.drawCommandPool[visibleCount];
        const cellSurf = this.config.materialOverride.surface ?? d.shader.surface;
        const cellIntModeId = forceCore ? forcedCoreModeId : d.autoIntModeId;
        const cellClarity = cellIntModeId === 0 ? 0 : (forceCore ? this.config.glassClarity : d.autoInt.clarity);
        const cellFill = forceCore ? this.config.interiorFill : d.autoInt.fill;
        const cellLabelVfx = forceLabelVfx ? forcedLabelVfxId : d.autoLabelVfxId;

        const isPicked = d === this.draggedMatrixDie;
        const heightFade = Math.max(0.10, 1.0 - Math.max(0, d.posY - d.homeY) * 0.22);

        cmd.meshKey = d.meshKey;
        cmd.atlasKey = d.atlasKey;
        cmd.modelMatrix = d.modelMatrix;
        cmd.shadowX = d.posX;
        cmd.shadowZ = d.posZ;
        cmd.shadowScale = d.scale * (0.95 + Math.max(0, d.posY - d.homeY) * 0.16);
        cmd.shadowAlpha = 0.46 * heightFade;
        cmd.shadowGlow[0] = d.glow[0];
        cmd.shadowGlow[1] = d.glow[1];
        cmd.shadowGlow[2] = d.glow[2];
        cmd.shadowGlowAlpha =
          (isPicked ? 0.34 : cellIntModeId > 0 && cellClarity > 0.1 ? 0.14 : 0.0) * heightFade;
        cmd.tint = d.tint;
        cmd.accent = d.accent;
        cmd.glow = d.glow;
        cmd.intensity = d.cell.intensity;
        cmd.layerId = d.layerId;
        cmd.inkFinish = inkFinish;
        cmd.params[0] = d.p0;
        cmd.params[1] = d.p1;
        cmd.params[2] = d.p2;
        cmd.params[3] = d.cell.edgeSoftness;
        cmd.numColor = d.numColor;
        cmd.numOutline = d.numOutline;
        cmd.numDepth = this.config.numeralDepth;
        cmd.critStrength = isPicked ? 0.55 : 0;
        cmd.critColor = this.linCritSucc;
        cmd.critMode = isPicked ? 1 : 0;
        cmd.metalness = cellSurf.metalness;
        cmd.roughness = cellSurf.roughness;
        cmd.clearcoat = cellSurf.clearcoat;
        cmd.transmission = cellSurf.transmission;
        cmd.interiorMode = cellIntModeId;
        cmd.glassClarity = cellClarity;
        cmd.interiorFill = cellFill;
        cmd.agitation = d.agitation;
        if (cellIntModeId === 1) {
          rotateWorldToLocalInto(d.sloshX, 1.0, d.sloshZ, renderQuat, cmd.localGravity);
        } else {
          rotateWorldToLocalInto(0.0, 1.0, 0.0, renderQuat, cmd.localGravity);
        }
        cmd.labelVfxMode = cellLabelVfx;
        cmd.worldCenter[0] = d.posX;
        cmd.worldCenter[1] = d.posY;
        cmd.worldCenter[2] = d.posZ;
        cmd.dieScale = d.scale;
        cmd.sloshPhase = d.sloshPhase;
        cmd.viscosity = d.autoInt.viscosity;
        cmd.ior = d.autoInt.ior;
        cmd.dieSeed = d.seed;
        cmd.wireframe = this.config.wireframe;
        const cellAppearSpec = this.resolveAppearSpecForLayer(d.shader.layer);
        const cellDelay = ((d.cell.rowIdx * 0.045 + d.cell.colIdx * 0.032) % 0.36);
        const cellAppear = Math.max(0, Math.min(1, (this.gridAppear - cellDelay * 0.65) / (1.0 - 0.36 * 0.65)));
        cmd.appear = cellAppear;
        cmd.appearMode = cellAppearSpec.shaderMode;
        cmd.appearDir = this.gridAppearDir;

        this.activeDrawList[visibleCount] = cmd;
        visibleCount++;
      }

      // Push matrix screen overlay coordinates (throttled lightly while orbiting/tumbling)
      this.maybePushMatrixOverlay(grid);
    } else if (this.config.mode === 'sets-grid') {
      if (this.setsGridSets.length === 0) {
        this.syncSetsGridDice(false);
      }
      totalCount = this.setsGridFlatDice.length;
      const spinActive = this.config.setsGridSpin && Math.abs(this.setsGridSpinAngle) > 1e-4;
      const spinHalf = spinActive ? this.setsGridSpinAngle * 0.5 : 0;
      const spinSy = spinActive ? Math.sin(spinHalf) : 0;
      const spinCy = spinActive ? Math.cos(spinHalf) : 1;
      const forceCore = this.config.interiorCore !== 'auto';
      const forcedCoreModeName = forceCore
        ? (this.config.interiorCore as Exclude<InteriorCoreId, 'auto'>)
        : 'solid';
      const forcedCoreModeId = forceCore ? (INTERIOR_MODE_INDEX_MAP[forcedCoreModeName] ?? 0) : 0;
      const forceLabelVfx = this.config.labelVfx !== 'auto';
      const forcedLabelVfxId =
        this.config.labelVfx !== 'auto' ? (LABEL_VFX_INDEX_MAP[this.config.labelVfx] ?? 0) : 0;

      for (let sIdx = 0; sIdx < this.setsGridSets.length && visibleCount < MAX_POOL_SLOTS; sIdx++) {
        const set = this.setsGridSets[sIdx];
        const cellSurf = this.config.materialOverride.surface ?? set.shader.surface;
        const cellIntModeId = forceCore ? forcedCoreModeId : set.autoIntModeId;
        const cellClarity = cellIntModeId === 0 ? 0 : (forceCore ? this.config.glassClarity : set.autoInt.clarity);
        const cellFill = forceCore ? this.config.interiorFill : set.autoInt.fill;
        const cellLabelVfx = forceLabelVfx ? forcedLabelVfxId : set.autoLabelVfxId;

        // 1. Pack all 7 dice in this set (d4, d6, d8, d10, d100, d12, d20)
        for (let j = 0; j < set.dice.length && visibleCount < MAX_POOL_SLOTS; j++) {
          const d = set.dice[j];
          if (!isSphereInFrustum(this.frustumPlanes, d.posX, d.posY, d.posZ, d.radius * 1.25)) {
            continue;
          }

          let renderQuat = d.quat;
          if (spinActive && !d.isDisplaced && d !== this.draggedSetsDie && d.body.isSleeping()) {
            const hq = d.homeQuat;
            const sq = this.spinQuatScratch;
            sq.x = spinCy * hq.x + spinSy * hq.z;
            sq.y = spinCy * hq.y + spinSy * hq.w;
            sq.z = spinCy * hq.z - spinSy * hq.x;
            sq.w = spinCy * hq.w - spinSy * hq.y;
            renderQuat = sq;
            this.wasm.writeModelMatrix(
              d.posX,
              d.posY,
              d.posZ,
              sq.x,
              sq.y,
              sq.z,
              sq.w,
              d.scale,
              d.modelMatrix,
            );
          }

          const cmd = this.drawCommandPool[visibleCount];
          const isPicked = d === this.draggedSetsDie;
          const heightFade = Math.max(0.10, 1.0 - Math.max(0, d.posY - d.homeY) * 0.22);

          cmd.meshKey = d.meshKey;
          cmd.atlasKey = d.atlasKey;
          cmd.modelMatrix = d.modelMatrix;
          cmd.shadowX = d.posX;
          cmd.shadowZ = d.posZ;
          cmd.shadowScale = d.scale * (0.95 + Math.max(0, d.posY - d.homeY) * 0.16);
          cmd.shadowAlpha = 0.44 * heightFade;
          cmd.shadowGlow[0] = set.glow[0];
          cmd.shadowGlow[1] = set.glow[1];
          cmd.shadowGlow[2] = set.glow[2];
          cmd.shadowGlowAlpha =
            (isPicked ? 0.34 : cellIntModeId > 0 && cellClarity > 0.1 ? 0.12 : 0.0) * heightFade;
          cmd.tint = set.tint;
          cmd.accent = set.accent;
          cmd.glow = set.glow;
          cmd.intensity = set.shader.intensity;
          cmd.layerId = set.layerId;
          cmd.inkFinish = inkFinish;
          cmd.params[0] = set.p0;
          cmd.params[1] = set.p1;
          cmd.params[2] = set.p2;
          cmd.params[3] = set.edgeSoftness;
          cmd.numColor = set.numColor;
          cmd.numOutline = set.numOutline;
          cmd.numDepth = this.config.numeralDepth;
          cmd.critStrength = isPicked ? 0.55 : 0;
          cmd.critColor = this.linCritSucc;
          cmd.critMode = isPicked ? 1 : 0;
          cmd.metalness = cellSurf.metalness;
          cmd.roughness = cellSurf.roughness;
          cmd.clearcoat = cellSurf.clearcoat;
          cmd.transmission = cellSurf.transmission;
          cmd.interiorMode = cellIntModeId;
          cmd.glassClarity = cellClarity;
          cmd.interiorFill = cellFill;
          cmd.agitation = d.agitation;
          if (cellIntModeId === 1) {
            rotateWorldToLocalInto(d.sloshX, 1.0, d.sloshZ, renderQuat, cmd.localGravity);
          } else {
            rotateWorldToLocalInto(0.0, 1.0, 0.0, renderQuat, cmd.localGravity);
          }
          cmd.labelVfxMode = cellLabelVfx;
          cmd.worldCenter[0] = d.posX;
          cmd.worldCenter[1] = d.posY;
          cmd.worldCenter[2] = d.posZ;
          cmd.dieScale = d.scale;
          cmd.sloshPhase = d.sloshPhase;
          cmd.viscosity = set.autoInt.viscosity;
          cmd.ior = set.autoInt.ior;
          cmd.dieSeed = d.seed;
          cmd.wireframe = this.config.wireframe;
          const setAppearSpec = this.resolveAppearSpecForLayer(set.shader.layer);
          const setDelay = ((set.rowIdx * 0.038 + set.colIdx * 0.03 + j * 0.018) % 0.38);
          const setAppear = Math.max(0, Math.min(1, (this.gridAppear - setDelay * 0.62) / (1.0 - 0.38 * 0.62)));
          cmd.appear = setAppear;
          cmd.appearMode = setAppearSpec.shaderMode;
          cmd.appearDir = this.gridAppearDir;

          this.activeDrawList[visibleCount] = cmd;
          visibleCount++;
        }

        // 2. Pack this set's tactile 3D interactive Tumble Push-Button right in front of its pod!
        if (
          visibleCount < MAX_POOL_SLOTS &&
          isSphereInFrustum(this.frustumPlanes, set.btnX, set.btnBaseY, set.btnZ, set.btnRadius * 1.4)
        ) {
          const cmd = this.drawCommandPool[visibleCount];
          const isHovered = this.hoveredSetsButtonIdx === sIdx;
          const glowAmt = Math.max(isHovered ? 0.65 : 0.14, set.btnPulse);
          cmd.meshKey = TUMBLE_BTN_MESH_KEY;
          cmd.atlasKey = TUMBLE_BTN_ATLAS_KEY;
          cmd.modelMatrix = set.btnModelMatrix;
          cmd.shadowX = set.btnX;
          cmd.shadowZ = set.btnZ;
          cmd.shadowScale = set.btnRadius * 1.18;
          cmd.shadowAlpha = 0.52;
          cmd.shadowGlow[0] = TUMBLE_BTN_GLOW[0];
          cmd.shadowGlow[1] = TUMBLE_BTN_GLOW[1];
          cmd.shadowGlow[2] = TUMBLE_BTN_GLOW[2];
          cmd.shadowGlowAlpha = isHovered || set.btnPulse > 0.05 ? 0.32 : 0.08;
          cmd.tint = TUMBLE_BTN_TINT;
          cmd.accent = TUMBLE_BTN_ACCENT;
          cmd.glow = TUMBLE_BTN_GLOW;
          cmd.intensity = isHovered ? 1.45 : 1.05;
          cmd.layerId = 0;
          cmd.inkFinish = 1; // metallic gold inlay
          cmd.params[0] = 2.0;
          cmd.params[1] = 0.4;
          cmd.params[2] = 0.0;
          cmd.params[3] = 0.35;
          cmd.numColor = TUMBLE_BTN_INK;
          cmd.numOutline = TUMBLE_BTN_OUTLINE;
          cmd.numDepth = 0.95;
          cmd.critStrength = glowAmt;
          cmd.critColor = TUMBLE_BTN_GLOW;
          cmd.critMode = 1;
          cmd.metalness = 0.88;
          cmd.roughness = 0.24;
          cmd.clearcoat = 0.55;
          cmd.transmission = 0.0;
          cmd.interiorMode = 0;
          cmd.glassClarity = 0.0;
          cmd.interiorFill = 0.0;
          cmd.agitation = 0.12;
          cmd.localGravity[0] = 0;
          cmd.localGravity[1] = 1;
          cmd.localGravity[2] = 0;
          cmd.labelVfxMode = 0;
          cmd.worldCenter[0] = set.btnX;
          cmd.worldCenter[1] = set.btnBaseY - set.btnPressDepth;
          cmd.worldCenter[2] = set.btnZ;
          cmd.dieScale = set.btnRadius;
          cmd.sloshPhase = 0;
          cmd.viscosity = 0.5;
          cmd.ior = 1.5;
          cmd.dieSeed = 100.0 + sIdx;
          cmd.wireframe = this.config.wireframe;
          cmd.appear = 1.0;
          cmd.appearMode = 2;
          cmd.appearDir = 1.0;

          this.activeDrawList[visibleCount] = cmd;
          visibleCount++;
        }
      }

      this.maybePushSetsGridOverlay();
    } else if (this.config.mode === 'inspect') {
      totalCount = 1;
      const inspectScale = 0.96;
      const inspectY = 1.88;

      // 1. Outgoing previous die playing its style-matched hide/disappear shader
      if (this.inspectOutgoing && this.inspectOutgoing.appear > 0.002) {
        const out = this.inspectOutgoing;
        this.wasm.writeModelMatrix(
          0, inspectY, 0,
          out.quat.x, out.quat.y, out.quat.z, out.quat.w,
          inspectScale,
          out.modelMatrix,
        );
        const outCmd = this.drawCommandPool[visibleCount];
        outCmd.meshKey = out.meshKey;
        outCmd.atlasKey = out.atlasKey;
        outCmd.modelMatrix = out.modelMatrix;
        outCmd.shadowX = 0;
        outCmd.shadowZ = 0;
        outCmd.shadowScale = 1.38;
        outCmd.shadowAlpha = 0.28 * out.appear;
        outCmd.shadowGlow[0] = out.glow[0];
        outCmd.shadowGlow[1] = out.glow[1];
        outCmd.shadowGlow[2] = out.glow[2];
        outCmd.shadowGlowAlpha = 0.22 * out.appear;
        outCmd.tint = out.tint;
        outCmd.accent = out.accent;
        outCmd.glow = out.glow;
        outCmd.intensity = out.intensity;
        outCmd.layerId = out.layerId;
        outCmd.inkFinish = out.inkFinish;
        outCmd.params[0] = out.params[0];
        outCmd.params[1] = out.params[1];
        outCmd.params[2] = out.params[2];
        outCmd.params[3] = out.params[3];
        outCmd.numColor = out.numColor;
        outCmd.numOutline = out.numOutline;
        outCmd.numDepth = out.numDepth;
        outCmd.critStrength = 0;
        outCmd.critColor = this.linCritSucc;
        outCmd.critMode = 0;
        outCmd.metalness = out.metalness;
        outCmd.roughness = out.roughness;
        outCmd.clearcoat = out.clearcoat;
        outCmd.transmission = out.transmission;
        outCmd.interiorMode = out.interiorMode;
        outCmd.glassClarity = out.glassClarity;
        outCmd.interiorFill = out.interiorFill;
        outCmd.agitation = out.agitation;
        if (out.interiorMode === 1) {
          rotateWorldToLocalInto(out.sloshX, 1.0, out.sloshZ, out.quat, outCmd.localGravity);
        } else {
          rotateWorldToLocalInto(0.0, 1.0, 0.0, out.quat, outCmd.localGravity);
        }
        outCmd.labelVfxMode = out.labelVfxMode;
        outCmd.worldCenter[0] = 0;
        outCmd.worldCenter[1] = inspectY;
        outCmd.worldCenter[2] = 0;
        outCmd.dieScale = inspectScale;
        outCmd.sloshPhase = out.sloshPhase;
        outCmd.viscosity = out.viscosity;
        outCmd.ior = out.ior;
        outCmd.dieSeed = out.seed;
        outCmd.wireframe = this.config.wireframe;
        outCmd.appear = out.appear;
        outCmd.appearMode = out.appearMode;
        outCmd.appearDir = -1.0;

        this.activeDrawList[visibleCount] = outCmd;
        visibleCount++;
      }

      // 2. Current active Inspect die (materializes after brief choreography beat while previous die hides)
      const mKey = this.ensureMeshUploaded(this.config.inspectDieType, this.config.profile);
      const aKey = this.ensureAtlasUploaded(this.config.inspectDieType, this.config.profile, this.config.decalStyle);
      if (this.inspectAppearDelay <= 0 && this.inspectAppear > 0.002) {
        this.wasm.writeModelMatrix(
          0, inspectY, 0,
          this.inspectQuat.x, this.inspectQuat.y, this.inspectQuat.z, this.inspectQuat.w,
          inspectScale,
          this.inspectModelMatrix,
        );
        const cmd = this.drawCommandPool[visibleCount];
        cmd.meshKey = mKey;
        cmd.atlasKey = aKey;
        cmd.modelMatrix = this.inspectModelMatrix;
        cmd.shadowX = 0;
        cmd.shadowZ = 0;
        cmd.shadowScale = 1.38;
        cmd.shadowAlpha = 0.30 * this.inspectAppear;
        cmd.shadowGlow[0] = this.shadowGlowScratch[0];
        cmd.shadowGlow[1] = this.shadowGlowScratch[1];
        cmd.shadowGlow[2] = this.shadowGlowScratch[2];
        cmd.shadowGlowAlpha = glowBaseStrength * 0.85 * this.inspectAppear;
        cmd.tint = this.linTint;
        cmd.accent = this.linAccent;
        cmd.glow = this.linGlow;
        cmd.intensity = this.config.intensity;
        cmd.layerId = layerId;
        cmd.inkFinish = inkFinish;
        cmd.params[0] = p0;
        cmd.params[1] = p1;
        cmd.params[2] = p2;
        cmd.params[3] = p3;
        cmd.numColor = this.linNumColor;
        cmd.numOutline = this.linNumOutline;
        cmd.numDepth = this.config.numeralDepth;
        cmd.critStrength = 0;
        cmd.critColor = this.linCritSucc;
        cmd.critMode = 0;
        cmd.metalness = surf.metalness;
        cmd.roughness = surf.roughness;
        cmd.clearcoat = surf.clearcoat;
        cmd.transmission = surf.transmission;
        cmd.interiorMode = interior.modeId;
        cmd.glassClarity = interior.clarity;
        cmd.interiorFill = interior.fill;
        cmd.agitation = this.inspectAgitation;
        if (interior.modeId === 1) {
          rotateWorldToLocalInto(this.inspectSloshX, 1.0, this.inspectSloshZ, this.inspectQuat, cmd.localGravity);
        } else {
          rotateWorldToLocalInto(0.0, 1.0, 0.0, this.inspectQuat, cmd.localGravity);
        }
        cmd.labelVfxMode = labelVfxMode;
        cmd.worldCenter[0] = 0;
        cmd.worldCenter[1] = inspectY;
        cmd.worldCenter[2] = 0;
        cmd.dieScale = inspectScale;
        cmd.sloshPhase = this.inspectSloshPhase;
        cmd.viscosity = interior.viscosity;
        cmd.ior = interior.ior;
        cmd.dieSeed = 1.73;
        cmd.wireframe = this.config.wireframe;
        const inspectAppearSpec = this.resolveAppearSpecForLayer(this.config.shader.layer);
        cmd.appear = this.inspectAppear;
        cmd.appearMode = inspectAppearSpec.shaderMode;
        cmd.appearDir = this.inspectAppearDir;

        this.activeDrawList[visibleCount] = cmd;
        visibleCount++;
      }
    } else {
      totalCount = this.activeDice.length;
      for (let i = 0; i < this.activeDice.length && visibleCount < MAX_POOL_SLOTS; i++) {
        const d = this.activeDice[i];
        const mKey = this.ensureMeshUploaded(d.dieType, this.config.profile);
        const aKey = this.ensureAtlasUploaded(d.dieType, this.config.profile, this.config.decalStyle);
        const isCrit = d.isCritSuccess || d.isCritFailure;
        const critH = d.isCritFailure ? this.config.critFailureHighlight : this.config.critSuccessHighlight;
        const critCol = d.isCritFailure ? this.linCritFail : this.linCritSucc;
        const heightFade = Math.max(0.08, 1.0 - Math.max(0, d.posY - 0.6) * 0.16);

        const cmd = this.drawCommandPool[visibleCount];
        cmd.meshKey = mKey;
        cmd.atlasKey = aKey;
        cmd.modelMatrix = d.modelMatrix;
        cmd.shadowX = d.posX;
        cmd.shadowZ = d.posZ;
        cmd.shadowScale = d.scale * (0.96 + Math.max(0, d.posY - 0.6) * 0.12);
        cmd.shadowAlpha = 0.54 * heightFade;
        const sg = isCrit ? critCol : this.shadowGlowScratch;
        cmd.shadowGlow[0] = sg[0];
        cmd.shadowGlow[1] = sg[1];
        cmd.shadowGlow[2] = sg[2];
        cmd.shadowGlowAlpha = (isCrit ? Math.max(glowBaseStrength, 0.34) : glowBaseStrength) * heightFade;
        cmd.tint = this.linTint;
        cmd.accent = this.linAccent;
        cmd.glow = this.linGlow;
        cmd.intensity = this.config.intensity;
        cmd.layerId = layerId;
        cmd.inkFinish = inkFinish;
        cmd.params[0] = p0;
        cmd.params[1] = p1;
        cmd.params[2] = p2;
        cmd.params[3] = p3;
        cmd.numColor = this.linNumColor;
        cmd.numOutline = this.linNumOutline;
        cmd.numDepth = this.config.numeralDepth;
        cmd.critStrength = isCrit ? d.critGlowStrength * critH.intensity : 0;
        cmd.critColor = critCol;
        cmd.critMode = critH.fx === 'rim-pulse' ? 1 : 0;
        cmd.metalness = surf.metalness;
        cmd.roughness = surf.roughness;
        cmd.clearcoat = surf.clearcoat;
        cmd.transmission = surf.transmission;
        cmd.interiorMode = interior.modeId;
        cmd.glassClarity = interior.clarity;
        cmd.interiorFill = interior.fill;
        cmd.agitation = d.agitation;
        if (interior.modeId === 1) {
          rotateWorldToLocalInto(d.sloshX, 1.0, d.sloshZ, d.renderQuat, cmd.localGravity);
        } else {
          rotateWorldToLocalInto(0.0, 1.0, 0.0, d.renderQuat, cmd.localGravity);
        }
        cmd.labelVfxMode = labelVfxMode;
        cmd.worldCenter[0] = d.posX;
        cmd.worldCenter[1] = d.posY;
        cmd.worldCenter[2] = d.posZ;
        cmd.dieScale = d.scale;
        cmd.sloshPhase = d.sloshPhase;
        cmd.viscosity = interior.viscosity;
        cmd.ior = interior.ior;
        cmd.dieSeed = d.seed;
        cmd.wireframe = this.config.wireframe;
        const arenaAppearSpec = this.resolveAppearSpecForLayer(this.config.shader.layer);
        cmd.appear = d.appear;
        cmd.appearMode = arenaAppearSpec.shaderMode;
        cmd.appearDir = d.appearDir;

        this.activeDrawList[visibleCount] = cmd;
        visibleCount++;
      }
    }

    const qualityTier = this.resolveQualityTier(visibleCount);
    this.lastVisibleDice = visibleCount;
    this.lastTotalDice = totalCount;
    this.lastDrawCalls = instancedBatchCount > 0 ? drawCalls : visibleCount;
    this.lastQualityTier = qualityTier;

    this.cameraPosScratch[0] = camX;
    this.cameraPosScratch[1] = camY;
    this.cameraPosScratch[2] = camZ;

    const frame = this.renderFrameScratch;
    frame.time = this.elapsedTime;
    frame.exposure = 1.08;
    frame.showTower = this.config.mode === 'tower';
    frame.showTray = this.config.mode === 'arena' || this.config.mode === 'inspect';
    frame.towerTheme = this.config.towerTheme;
    frame.showShadows = true;
    frame.qualityTier = qualityTier;
    frame.trayReveal = this.isRollMode() ? this.trayReveal : 1.0;
    frame.trayFlash = this.isRollMode() ? this.trayFlash : 0.0;
    frame.trayMorph = this.config.mode === 'tower' ? [0, 0, 0, 0] : this.trayMorphCur;
    frame.swarmAppear = this.gridAppear;
    frame.swarmAppearMode =
      this.config.appearEffect === 'auto'
        ? -1
        : (APPEAR_EFFECT_INDEX_MAP[this.config.appearEffect] ?? -1);
    frame.diceCount = instancedBatchCount > 0 ? 0 : visibleCount;
    frame.instancedBatches = this.instancedBatchScratch;
    frame.instancedBatchCount = instancedBatchCount;

    this.gpu.render(frame);
  }

  private maybePushMatrixOverlay(grid: MatrixGridLayout) {
    if (!this.callbacks.onMatrixLayout) return;
    if (!this.config.matrixShowLabels || this.config.swarmCount > 0) {
      if (this.lastMatrixOverlaySig !== 'hidden') {
        this.lastMatrixOverlaySig = 'hidden';
        this.callbacks.onMatrixLayout(null);
      }
      return;
    }
    const now = performance.now();
    const cssW = this.canvasCssW;
    const cssH = this.canvasCssH;

    const sig = `${grid.page}|${grid.showAll}|${grid.isGallery}|${this.matrixPhysicsSig}|${Math.round(cssW)}x${Math.round(cssH)}|${this.camYaw.toFixed(3)}|${this.camPitch.toFixed(3)}|${this.camDist.toFixed(2)}|${this.camTargetX.toFixed(2)}|${this.camTargetY.toFixed(2)}|${this.camTargetZ.toFixed(2)}|${this.matrixBodiesAwake ? Math.floor(now / 32) : 0}|${this.draggedMatrixDie?.index ?? -1}`;
    if (sig === this.lastMatrixOverlaySig) return;
    if (this.matrixBodiesAwake && now - this.lastMatrixOverlayPushMs < 28) return;

    this.lastMatrixOverlaySig = sig;
    this.lastMatrixOverlayPushMs = now;

    const cells: MatrixScreenCell[] = new Array(this.matrixDice.length);
    for (let i = 0; i < this.matrixDice.length; i++) {
      const d = this.matrixDice[i];
      const pt = this.projectWorldPoint(d.posX, d.posY, d.posZ, cssW, cssH);
      const ptEdge = this.projectWorldPoint(d.posX + d.radius, d.posY, d.posZ, cssW, cssH);
      const radiusPx = Math.max(16, Math.min(120, Math.abs(ptEdge.x - pt.x)));
      const visible =
        pt.inFront &&
        pt.x > -60 &&
        pt.x < cssW + 60 &&
        pt.y > 46 &&
        pt.y < cssH - 42;
      cells[i] = {
        cell: d.cell,
        x: pt.x,
        y: pt.y,
        radiusPx,
        visible,
        picked: d === this.draggedMatrixDie,
      };
    }

    const { dx, dz, x0, z0 } = this.matrixLayoutGeom;
    const screenRows: MatrixScreenPoint[] = grid.isGallery
      ? []
      : grid.rows.map((row, r) => {
          const p = this.projectWorldPoint(x0 - dx * 0.72, 0.35, z0 + r * dz, cssW, cssH);
          return {
            id: row.id,
            label: row.label,
            sublabel: row.sublabel,
            x: p.x,
            y: p.y,
            visible: p.inFront && p.y > 54 && p.y < cssH - 58 && p.x > -140 && p.x < cssW + 80,
          };
        });

    const screenCols: MatrixScreenPoint[] = grid.isGallery
      ? []
      : grid.cols.map((col, c) => {
          const p = this.projectWorldPoint(x0 + c * dx, 0.35, z0 - dz * 0.75, cssW, cssH);
          return {
            id: col.id,
            label: col.label,
            sublabel: col.sublabel,
            x: p.x,
            y: p.y,
            visible: p.inFront && p.x > 20 && p.x < cssW - 20 && p.y > 50 && p.y < cssH - 90,
          };
        });

    this.callbacks.onMatrixLayout({
      grid,
      rows: screenRows,
      cols: screenCols,
      cells,
      camDist: this.camDist,
    });
  }

  private maybePushSetsGridOverlay() {
    if (!this.callbacks.onSetsGridLayout) return;
    if (!this.config.setsGridShowLabels && this.hoveredSetsButtonIdx < 0) {
      if (this.lastSetsOverlaySig !== 'hidden') {
        this.lastSetsOverlaySig = 'hidden';
        this.callbacks.onSetsGridLayout(null);
      }
      return;
    }

    const now = performance.now();
    const cssW = this.canvasCssW;
    const cssH = this.canvasCssH;
    const sig = `${this.setsGridSig}|${this.setsGridTotalRolls}|${this.config.setsGridShowLabels}|${this.hoveredSetsButtonIdx}|${Math.round(cssW)}x${Math.round(cssH)}|${this.camYaw.toFixed(3)}|${this.camPitch.toFixed(3)}|${this.camDist.toFixed(2)}|${this.camTargetX.toFixed(2)}|${this.camTargetY.toFixed(2)}|${this.camTargetZ.toFixed(2)}|${this.setsGridBodiesAwake ? Math.floor(now / 48) : 0}`;
    if (sig === this.lastSetsOverlaySig) return;
    if (this.setsGridBodiesAwake && now - this.lastSetsOverlayPushMs < 40) return;

    this.lastSetsOverlaySig = sig;
    this.lastSetsOverlayPushMs = now;

    const screenSets: SetsGridScreenSet[] = new Array(this.setsGridSets.length);
    for (let i = 0; i < this.setsGridSets.length; i++) {
      const s = this.setsGridSets[i];
      const pt = this.projectWorldPoint(s.centerX, 0.3, s.centerZ - 1.95, cssW, cssH);
      const ptEdge = this.projectWorldPoint(s.centerX + 1.8, 0.3, s.centerZ - 1.95, cssW, cssH);
      const btnPt = this.projectWorldPoint(s.btnX, s.btnBaseY + 0.16, s.btnZ, cssW, cssH);
      const radiusPx = Math.max(18, Math.min(180, Math.abs(ptEdge.x - pt.x)));
      const visible =
        pt.inFront && pt.x > -80 && pt.x < cssW + 80 && pt.y > 46 && pt.y < cssH - 48;
      const btnVisible =
        btnPt.inFront && btnPt.x > -40 && btnPt.x < cssW + 40 && btnPt.y > 46 && btnPt.y < cssH - 48;
      const diceSummary = s.dice.map((d) => `${d.dieType}:${d.label}`).join(' ');
      screenSets[i] = {
        serialId: s.serialId,
        setIndex: s.setIndex,
        shaderId: s.shader.id,
        shaderName: s.shader.name,
        rollCount: s.rollCount,
        rollTotal: s.rollTotal,
        settled: s.settled,
        diceSummary,
        x: pt.x,
        y: pt.y,
        btnX: btnPt.x,
        btnY: btnPt.y,
        radiusPx,
        visible,
        btnVisible,
        btnHovered: this.hoveredSetsButtonIdx === i,
        btnPressed: s.btnPressDepth > 0.015,
      };
    }

    this.callbacks.onSetsGridLayout({
      totalSets: this.setsGridSets.length,
      totalDice: this.setsGridFlatDice.length,
      totalRolls: this.setsGridTotalRolls,
      sets: screenSets,
      hoveredButtonSetIndex: this.hoveredSetsButtonIdx,
      camDist: this.camDist,
    });
  }

  public dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.softwareTimer) clearTimeout(this.softwareTimer);
    this.cleanupListeners();
    this.resizeObserver?.disconnect();
    if (this.world) {
      this.world.free();
    }
    if (this.towerWorld) {
      this.towerWorld.free();
    }
    if (this.matrixWorld) {
      this.matrixWorld.free();
    }
    if (this.setsWorld) {
      this.setsWorld.free();
    }
    this.gpu?.dispose();
  }
}
