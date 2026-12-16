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
  DecalStyleId,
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
  ThrowStyleId,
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
import { TRAY_INNER_RADIUS, TRAY_SIDES, TRAY_WALL_HEIGHT, buildTrayGeometryBundle } from '../orc-dice-foundry';

export type WorkspaceMode = 'arena' | 'inspect' | 'matrix';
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
  swarmCount: number; // 0 = Matrix Grid (48 full-shader dice), 250..5000 = Hardware-Instanced WASM Swarm
  qualityLod: QualityLodMode;
  perfStressLoop: boolean;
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
  onPerfUpdate?: (stats: PerfStats) => void;
  onInspectMatrixCell?: (cell: MatrixCellSpec) => void;
  onInspectTopFace?: (reading: { faceIndex: number; value: number; label: string }) => void;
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

const MAX_POOL_SLOTS = 256;
const MATRIX_TABLE_BOUND = 44;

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
  };
}

export class DiceStageEngine {
  private canvas: HTMLCanvasElement;
  private config: StageConfig;
  private callbacks: StageCallbacks;

  private gpu!: FoundryGpuBackend;
  private wasm!: FoundryWasmKernel;
  private world!: RAPIER.World;
  private matrixWorld!: RAPIER.World;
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

  // Free 3D Orbit + Pan + Fly Camera state
  private camYaw = 0;
  private camPitch = 0.88;
  private camDist = 13.8;
  private camTargetX = 0;
  private camTargetY = 0.25;
  private camTargetZ = 0;
  private targetYaw = 0;
  private targetPitch = 0.88;
  private targetDist = 13.8;
  private targetCamX = 0;
  private targetCamY = 0.25;
  private targetCamZ = 0;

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
      showShadows: true,
      qualityTier: 1,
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

    const [, wasm, gpu] = await Promise.all([
      RAPIER.init(),
      getFoundryWasmKernel(),
      createFoundryGpuBackend(this.canvas, trayBundle),
    ]);

    if (this.disposed) {
      gpu.dispose();
      return;
    }

    this.wasm = wasm;
    this.gpu = gpu;

    // 1. Arena physics world (octagonal tray)
    this.world = new RAPIER.World({ x: 0, y: -32, z: 0 });
    this.world.timestep = 1 / 60;
    this.buildTrayColliders();

    // 2. Matrix tabletop physics world (wide open table for 48-256 interactive dice)
    this.matrixWorld = new RAPIER.World({ x: 0, y: -30, z: 0 });
    this.matrixWorld.timestep = 1 / 60;
    this.buildMatrixTableColliders();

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

    if (this.config.mode === 'arena') {
      this.placeShowcaseSet();
    } else if (this.config.mode === 'matrix') {
      if (this.config.swarmCount > 0) {
        this.syncSwarmIfNeeded(true);
      } else {
        this.syncMatrixPhysicsDice(true);
      }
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

    const apothem = TRAY_INNER_RADIUS * Math.cos(Math.PI / TRAY_SIDES) - 0.12;
    const wallHalfW = TRAY_INNER_RADIUS * Math.sin(Math.PI / TRAY_SIDES) + 0.65;
    const wallHalfH = TRAY_WALL_HEIGHT * 2.8;
    const wallHalfD = 0.45;

    for (let i = 0; i < TRAY_SIDES; i++) {
      const angle = (i * Math.PI * 2) / TRAY_SIDES;
      const dist = apothem + wallHalfD;
      const rotY = -angle + Math.PI / 2;
      const q = quatFromAxisAngle(0, 1, 0, rotY);
      const colDesc = RAPIER.ColliderDesc.cuboid(wallHalfW, wallHalfH, wallHalfD)
        .setTranslation(Math.cos(angle) * dist, wallHalfH - 0.2, Math.sin(angle) * dist)
        .setRotation(q)
        .setRestitution(0.52)
        .setFriction(0.35);
      this.world.createCollider(colDesc);
    }

    const ceilDesc = RAPIER.ColliderDesc.cuboid(10, 0.5, 10)
      .setTranslation(0, 12.5, 0)
      .setRestitution(0.3);
    this.world.createCollider(ceilDesc);
  }

  private buildMatrixTableColliders() {
    // Wide tabletop slab (top surface at y = 0)
    const floorDesc = RAPIER.ColliderDesc.cuboid(90, 0.5, 90)
      .setTranslation(0, -0.5, 0)
      .setRestitution(0.36)
      .setFriction(0.55);
    this.matrixWorld.createCollider(floorDesc);

    // Outer invisible boundary rails at ±48 so flung dice stay on the workbench
    const B = MATRIX_TABLE_BOUND + 3.0;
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
      this.matrixWorld.createCollider(desc);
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

      if (e.button === 2 || e.button === 1 || (e.button === 0 && e.shiftKey)) {
        if (this.config.mode === 'arena') {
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
        }
        return;
      }

      const dx = e.clientX - this.lastPtrX;
      const dy = e.clientY - this.lastPtrY;
      this.lastPtrX = e.clientX;
      this.lastPtrY = e.clientY;

      if (this.pointerMode === 'drag-die' && (this.draggedMatrixDie || this.swarm.getGrabbedIndex() >= 0)) {
        this.updateDragTargetFromClient(e.clientX, e.clientY);
        this.wakeLoop();
        return;
      }

      if (this.pointerMode === 'pan') {
        const panScale = this.camDist * 0.00145;
        const cosY = Math.cos(this.camYaw);
        const sinY = Math.sin(this.camYaw);
        // Camera right = (cosY, 0, -sinY), camera forward XZ = (-sinY, 0, -cosY)
        const moveX = (-dx * cosY - dy * sinY) * panScale;
        const moveZ = (dx * sinY - dy * cosY) * panScale;
        const limit = this.config.mode === 'matrix'
          ? Math.max(MATRIX_TABLE_BOUND, this.isSwarmMode() ? this.swarm.getArenaBound() : MATRIX_TABLE_BOUND)
          : 9.0;
        this.targetCamX = Math.max(-limit, Math.min(limit, this.targetCamX + moveX));
        this.targetCamZ = Math.max(-limit, Math.min(limit, this.targetCamZ + moveZ));
        this.wakeLoop();
        return;
      }

      // Orbit camera
      this.targetYaw -= dx * 0.0072;
      if (this.config.mode === 'inspect') {
        this.targetPitch = Math.max(-1.25, Math.min(1.25, this.targetPitch + dy * 0.0075));
        this.inspectSloshVx = Math.max(-4.5, Math.min(4.5, this.inspectSloshVx + dx * 0.06));
        this.inspectSloshVz = Math.max(-4.5, Math.min(4.5, this.inspectSloshVz + dy * 0.06));
        this.inspectAgitation = Math.min(1.4, this.inspectAgitation + Math.hypot(dx, dy) * 0.012);
      } else if (this.config.mode === 'matrix') {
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
        }
      }
      this.pointerMode = 'none';
      this.canvas.style.cursor = this.hoveredMatrixDie || this.swarm.getHoveredIndex() >= 0 ? 'grab' : '';
      try {
        this.canvas.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    const onDblClick = (e: MouseEvent) => {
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
      if (this.pointerMode === 'drag-die' && (this.draggedMatrixDie || this.swarm.getGrabbedIndex() >= 0)) {
        this.dragPlaneY = Math.max(0.95, Math.min(12.0, this.dragPlaneY - e.deltaY * 0.004));
        if (this.isSwarmMode()) {
          this.swarm.updateGrabTarget(this.dragTargetX, this.dragPlaneY, this.dragTargetZ);
        }
        this.wakeLoop();
        return;
      }
      const minD = this.config.mode === 'inspect' ? 2.6 : this.config.mode === 'matrix' ? 3.2 : 6.4;
      const maxD =
        this.config.mode === 'inspect'
          ? 7.8
          : this.config.mode === 'matrix'
            ? (this.isSwarmMode() ? 260.0 : 56.0)
            : 24.0;
      this.targetDist = Math.max(minD, Math.min(maxD, this.targetDist * (1 + e.deltaY * 0.0011)));
      this.wakeLoop();
    };

    const MOVE_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'ShiftLeft', 'ShiftRight']);
    const onKeyDown = (e: KeyboardEvent) => {
      if (!MOVE_KEYS.has(e.code)) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (this.config.mode !== 'matrix') return;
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

  private clearActiveDice() {
    for (const d of this.activeDice) {
      this.world.removeRigidBody(d.body);
    }
    this.activeDice = [];
  }

  private placeShowcaseSet() {
    this.clearActiveDice();
    const layout: Array<{ dieType: DieType; x: number; z: number; faceIdx: number; yaw: number }> = [
      { dieType: 'd20', x: 0.0, z: -0.1, faceIdx: 0, yaw: 0.12 },
      { dieType: 'd12', x: -2.05, z: -0.9, faceIdx: 1, yaw: -0.35 },
      { dieType: 'd8', x: 2.05, z: -0.75, faceIdx: 1, yaw: 0.42 },
      { dieType: 'd6', x: -1.35, z: 1.45, faceIdx: 0, yaw: 0.55 },
      { dieType: 'd10', x: 1.5, z: 1.35, faceIdx: 4, yaw: -0.45 },
    ];

    const scale = this.config.throwScale;
    this.activeNotation = '1d20+1d12+1d8+1d6+1d10';
    this.activeModifier = 0;

    for (const item of layout) {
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
      const body = this.world.createRigidBody(rbDesc);
      body.sleep();

      const hull = this.getScaledConvexHull(item.dieType, scale);
      const colDesc = RAPIER.ColliderDesc.convexHull(hull)!
        .setRestitution(0.42)
        .setFriction(0.54)
        .setDensity(2.1);
      const collider = this.world.createCollider(colDesc, body);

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
        seed: dieId * 1.37,
      });
    }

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
    this.clearActiveDice();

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

    const style = this.config.throwStyle;
    const force = this.config.throwForce;
    const spin = this.config.throwSpin;
    const scale = this.config.throwScale;

    expanded.forEach((dieType, idx) => {
      this.ensureMeshUploaded(dieType, this.config.profile);
      this.ensureAtlasUploaded(dieType, this.config.profile, this.config.decalStyle);

      const angleSpread = (idx / Math.max(1, expanded.length)) * Math.PI * 2 + Math.random() * 0.4;
      let px = 0, py = 3.5, pz = 0;
      let vx = 0, vy = 0, vz = 0;

      if (style === 'tower-drop') {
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
      const spinMul = style === 'power-spin' ? 20 : style === 'gentle' ? 7 : 13;
      const wx = (Math.random() - 0.5) * spinMul * spin;
      const wy = (Math.random() - 0.5) * spinMul * spin;
      const wz = (Math.random() - 0.5) * spinMul * spin;

      const rbDesc = RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(px, py, pz)
        .setRotation(q)
        .setLinvel(vx, vy, vz)
        .setAngvel({ x: wx, y: wy, z: wz })
        .setLinearDamping(0.36)
        .setAngularDamping(0.42)
        .setCcdEnabled(true);
      const body = this.world.createRigidBody(rbDesc);

      const hull = this.getScaledConvexHull(dieType, scale);
      const colDesc = RAPIER.ColliderDesc.convexHull(hull)!
        .setRestitution(0.40)
        .setFriction(0.56)
        .setDensity(2.1);
      const collider = this.world.createCollider(colDesc, body);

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
      });
    });

    const activeInterior = this.resolveActiveInterior();
    diceSoundEngine.playThrowRattle(
      expanded.length,
      this.config.sound,
      activeInterior.modeName,
      activeInterior.viscosity,
      this.config.throwStyle,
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
    } else {
      this.targetYaw = 0;
      this.targetPitch = 0.88;
      this.targetDist = 13.8;
      this.targetCamX = 0;
      this.targetCamY = 0.25;
      this.targetCamZ = 0;
    }
    this.wakeLoop();
  }

  public updateConfig(next: StageConfig) {
    const prev = this.config;
    this.config = { ...next };
    this.syncLinearColors();
    this.matrixGridCache = null;

    if (!this.ready) return;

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

    if (modeChanged) {
      this.heldKeys.clear();
      this.pointerMode = 'none';
      this.draggedMatrixDie = null;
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
      } else if (next.mode === 'matrix') {
        if (next.swarmCount > 0) {
          this.syncSwarmIfNeeded(true);
        } else {
          this.syncMatrixPhysicsDice(true);
        }
      } else {
        this.targetYaw = 0;
        this.targetPitch = 0.88;
        this.targetDist = 13.8;
        this.targetCamX = 0;
        this.targetCamY = 0.25;
        this.targetCamZ = 0;
        if (this.activeDice.length === 0) {
          this.placeShowcaseSet();
        }
      }
      if (next.mode !== 'matrix' || !next.matrixShowLabels || next.swarmCount > 0) {
        this.lastMatrixOverlaySig = '';
        this.callbacks.onMatrixLayout?.(null);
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
    }

    if (inspectDieChanged) {
      this.inspectFocusedFaceIdx = 0;
      this.inspectQuat = this.computeInspectFaceQuat(next.inspectDieType, 0, next.inspectAlignMode);
      this.inspectTargetQuat = null;
      this.lastInspectTopFaceSig = '';
      this.emitInspectTopFaceIfChanged();
    } else if (prev.inspectAlignMode !== next.inspectAlignMode && next.mode === 'inspect') {
      this.focusInspectFace(this.inspectFocusedFaceIdx, next.inspectAlignMode);
    }

    if (scaleChanged) {
      for (const d of this.activeDice) {
        d.scale = next.throwScale;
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
    } else if (next.mode === 'arena' && (profileChanged || decalChanged || modeChanged)) {
      for (const d of this.activeDice) {
        this.ensureMeshUploaded(d.dieType, next.profile);
        this.ensureAtlasUploaded(d.dieType, next.profile, next.decalStyle);
      }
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
      ds.qualityTier = String(this.lastQualityTier);
      ds.camYaw = this.camYaw.toFixed(3);
      ds.camPitch = this.camPitch.toFixed(3);
      ds.camDist = this.camDist.toFixed(2);
      ds.camTargetX = this.camTargetX.toFixed(2);
      ds.camTargetZ = this.camTargetZ.toFixed(2);
      ds.pickedDie = pickedId;
    }
  }

  private needsContinuousLoop(): boolean {
    if (this.pointerMode !== 'none') return true;
    if (this.heldKeys.size > 0) return true;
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

    if (this.gpu?.hasPendingShaders?.()) {
      return true;
    }

    // On CPU software WebGL fallback (SwiftShader/llvmpipe), stay responsive by sleeping once settled
    if (this.gpu?.isSoftware) {
      if (this.config.mode === 'inspect') {
        return this.config.turntable || this.inspectTargetQuat !== null;
      }
      if (this.config.mode === 'matrix') {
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

    // 1. Free-fly keyboard movement (WASD + QE + Shift boost in Matrix mode)
    if (this.config.mode === 'matrix' && this.heldKeys.size > 0) {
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

    // 3. Step Rapier3D WASM physics
    const physStart = performance.now();
    const activeInterior = this.resolveActiveInterior();
    const visc = activeInterior.viscosity;
    const springK = 42.0 - visc * 30.0;
    const dampC = 2.0 + visc * 6.5;
    const maxTilt = 0.54 - visc * 0.28;
    const impulseGain = 1.0 - visc * 0.65;
    const agDecay = 1.35 - visc * 0.55;

    if (this.config.mode === 'arena') {
      this.stepArenaPhysics(dt, activeInterior.modeName, visc, springK, dampC, maxTilt, impulseGain, agDecay);
    } else if (this.config.mode === 'matrix') {
      this.stepMatrixPhysics(dt);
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
      this.rollElapsed += dt;
      this.physicsAccumulator += dt;
      const fixedStep = 1 / 60;
      let substeps = 0;
      while (this.physicsAccumulator >= fixedStep && substeps < 7) {
        this.world.step();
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
          // Accurately classify die-to-die vs tray rim wall vs tray floor!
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
          const radial = Math.hypot(t.x, t.z);
          const horizDv = Math.hypot(dvx, dvz);
          const hitWall = radial > TRAY_INNER_RADIUS - d.scale * 1.48 && horizDv > Math.abs(dvy) * 0.72;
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
          d.agitation = Math.min(1.45, d.agitation + dv * 0.11 * impulseGain);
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

        if (speed < 0.22 && spinSpeed < 0.34 && t.y < 2.2) {
          d.settleTimer += dt;
        } else {
          d.settleTimer = 0;
          d.agitation = Math.min(1.45, Math.max(d.agitation, (speed + spinSpeed) * 0.065 * impulseGain));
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

        if (d.settleTimer >= 0.28 || this.rollElapsed >= 3.6) {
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
      d.sloshPhase += dt * (2.6 + d.agitation * 3.8) * (1.18 - visc * 0.85);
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
      d.agitation = Math.max(0.18, Math.min(1.4, d.agitation * Math.exp(-1.1 * dt) + dv * 0.08 * impulseGain));
      d.sloshPhase += dt * (2.4 + d.agitation * 3.5) * (1.15 - visc * 0.8);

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
    this.inspectSloshPhase += dt * (2.2 + this.inspectAgitation * 3.4) * (1.18 - visc * 0.85);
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
    // Auto tier: Inspect = Ultra(2), Matrix (>=12 visible dice) or software adapter = Fast(0), else Balanced(1)
    if (this.gpu.isSoftware) return this.config.mode === 'inspect' ? 1 : 0;
    let tier = 1;
    if (this.config.mode === 'inspect') {
      tier = 2;
    } else if (this.config.mode === 'matrix' && visibleCount >= 12) {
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
        rotateWorldToLocalInto(d.sloshX, 1.0, d.sloshZ, renderQuat, cmd.localGravity);
        cmd.labelVfxMode = cellLabelVfx;
        cmd.worldCenter[0] = d.posX;
        cmd.worldCenter[1] = d.posY;
        cmd.worldCenter[2] = d.posZ;
        cmd.dieScale = d.scale;
        cmd.sloshPhase = d.sloshPhase + this.elapsedTime * 0.9;
        cmd.viscosity = d.autoInt.viscosity;
        cmd.ior = d.autoInt.ior;
        cmd.dieSeed = d.seed;
        cmd.wireframe = this.config.wireframe;

        this.activeDrawList[visibleCount] = cmd;
        visibleCount++;
      }

      // Push matrix screen overlay coordinates (throttled lightly while orbiting/tumbling)
      this.maybePushMatrixOverlay(grid);
    } else if (this.config.mode === 'inspect') {
      totalCount = 1;
      const mKey = this.ensureMeshUploaded(this.config.inspectDieType, this.config.profile);
      const aKey = this.ensureAtlasUploaded(this.config.inspectDieType, this.config.profile, this.config.decalStyle);
      const inspectScale = 0.96;
      const inspectY = 1.88;
      this.wasm.writeModelMatrix(
        0, inspectY, 0,
        this.inspectQuat.x, this.inspectQuat.y, this.inspectQuat.z, this.inspectQuat.w,
        inspectScale,
        this.inspectModelMatrix,
      );
      const cmd = this.drawCommandPool[0];
      cmd.meshKey = mKey;
      cmd.atlasKey = aKey;
      cmd.modelMatrix = this.inspectModelMatrix;
      cmd.shadowX = 0;
      cmd.shadowZ = 0;
      cmd.shadowScale = 1.38;
      cmd.shadowAlpha = 0.30;
      cmd.shadowGlow[0] = this.shadowGlowScratch[0];
      cmd.shadowGlow[1] = this.shadowGlowScratch[1];
      cmd.shadowGlow[2] = this.shadowGlowScratch[2];
      cmd.shadowGlowAlpha = glowBaseStrength * 0.85;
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
      rotateWorldToLocalInto(this.inspectSloshX, 1.0, this.inspectSloshZ, this.inspectQuat, cmd.localGravity);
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

      this.activeDrawList[0] = cmd;
      visibleCount = 1;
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
        rotateWorldToLocalInto(d.sloshX, 1.0, d.sloshZ, d.renderQuat, cmd.localGravity);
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
    frame.showTray = this.config.mode !== 'matrix';
    frame.showShadows = true;
    frame.qualityTier = qualityTier;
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

  public dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.softwareTimer) clearTimeout(this.softwareTimer);
    this.cleanupListeners();
    this.resizeObserver?.disconnect();
    if (this.world) {
      this.world.free();
    }
    if (this.matrixWorld) {
      this.matrixWorld.free();
    }
    this.gpu?.dispose();
  }
}
