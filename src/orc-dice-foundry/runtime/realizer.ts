/**
 * FoundryDiceRealizer & OrcDiceVisualRenderer — Physics-Agnostic Visual Runtime.
 *
 * Ready for direct registration inside OpenRollClient via:
 *   `orc.dice.registerRealizer('orc-dice-foundry', realizer)`
 *
 * Host applications own physics, roll authority, networking, audio, and UI;
 * this realizer owns ONLY GPU geometry, procedural V-carve atlases, modular
 * WGSL shaders, loaded-die visual alignment, pooling, and draw budgets.
 */

import {
  EDiceQualityTier,
  EDiceRenderBucket,
  type DieMeshData,
  type DieType,
  type ExternalCameraState,
  type ExternalDieVisualPose,
  type GpuBackendKind,
  type IDiceBudgetPolicy,
  type IDiceBudgetSnapshot,
  type IDiceDriverTickInput,
  type IDiceInstance,
  type IDiceRealizer,
  type IDiceSpawnRequest,
  type IDiceUpdatePatch,
  type InstancedBatchCommand,
  type ModelProfileId,
  type ORCShaderPreset,
  type PalettePackOptions,
  type RenderSceneFrame,
  type VisualRendererOptions,
  type DecalStyleId,
  type SymbolPackId,
} from '../contracts/types';
import { PACK_ID, resolveDiceRecipe, resolveShaderPreset } from '../data/catalog';
import { ORC_SHADER_PRESETS } from '../data/presets';
import { buildDieGlbBinary } from '../geometry/glbExporter';
import { bakeNumeralAtlasWasm } from '../geometry/numeralAtlas';
import { createBeveledDieMeshData, createLowPolySwarmDieMeshData } from '../geometry/polyhedra';
import { buildTrayGeometryBundle } from '../geometry/tray';
import { blendLoadedDieRotation, composeVisualMatrix4 } from '../math/orientation';
import { getFoundryWasmKernel, type FoundryWasmKernel } from '../math/wasmKernel';
import { PALETTE_BUFFER_FLOATS } from '../shaders/instancedShaders';
import { packShaderPaletteBuffer, resolveDieVisualAppearance } from '../shaders/palette';
import { DiceVisualBudgetTracker } from './budget';
import { DiceVisualDriver, computeLocalUpVector, seededRange } from './driver';
import {
  createFoundryGpuBackend,
  dieAtlasKey,
  dieMeshKey,
  type FoundryGpuBackend,
} from './gpuBackend';
import { DiceDrawCommandPool } from './pool';

const MAX_HERO_POSES = 256;

export interface FoundryDiceRealizerOptions extends VisualRendererOptions {
  budgetPolicy?: Partial<IDiceBudgetPolicy>;
}

/**
 * Stateful, budget-governed ORC Realizer (`IDiceRealizer`).
 */
export class FoundryDiceRealizer implements IDiceRealizer {
  readonly packId = PACK_ID;
  private gpu: FoundryGpuBackend;
  private wasm: FoundryWasmKernel;
  private cpuMeshCache = new Map<string, DieMeshData>();
  private presetMap = new Map<string, ORCShaderPreset>();
  private presetIndexMap = new Map<string, number>();
  private paletteBuf = new Float32Array(PALETTE_BUFFER_FLOATS);
  private instances = new Map<string, IDiceInstance>();
  private budget: DiceVisualBudgetTracker;
  private pool: DiceDrawCommandPool;
  private driver = new DiceVisualDriver();
  private nextSpawnOrder = 1;
  private nextAutoId = 1;

  private constructor(
    gpu: FoundryGpuBackend,
    wasm: FoundryWasmKernel,
    options: FoundryDiceRealizerOptions = {},
  ) {
    this.gpu = gpu;
    this.wasm = wasm;
    this.budget = new DiceVisualBudgetTracker(options.budgetPolicy);
    const policy = this.budget.getPolicy();
    this.pool = new DiceDrawCommandPool(policy.maxHeroInstances, policy.maxTotalInstances);
    this.setPalette(options.presets ?? ORC_SHADER_PRESETS, options.paletteOptions);
  }

  static async create(
    canvas: HTMLCanvasElement,
    options: FoundryDiceRealizerOptions = {},
  ): Promise<FoundryDiceRealizer> {
    const tray = buildTrayGeometryBundle();
    const [wasm, gpu] = await Promise.all([
      getFoundryWasmKernel(),
      createFoundryGpuBackend(canvas, tray),
    ]);
    return new FoundryDiceRealizer(gpu, wasm, options);
  }

  get backendKind(): GpuBackendKind {
    return this.gpu.kind;
  }

  get zeroToOneDepth(): boolean {
    return this.gpu.zeroToOneDepth;
  }

  hasPendingShaders(): boolean {
    return this.gpu.hasPendingShaders?.() ?? false;
  }

  resize(cssWidth: number, cssHeight: number, dpr = 1): void {
    this.gpu.resize(cssWidth, cssHeight, dpr);
  }

  setPalette(
    presets: readonly ORCShaderPreset[] = ORC_SHADER_PRESETS,
    options?: PalettePackOptions,
  ): void {
    this.presetMap.clear();
    this.presetIndexMap.clear();
    for (let i = 0; i < presets.length; i++) {
      this.presetMap.set(presets[i].id, presets[i]);
      this.presetIndexMap.set(presets[i].id, i);
    }
    packShaderPaletteBuffer(presets, this.paletteBuf, options);
    this.gpu.uploadShaderPalette(this.paletteBuf);
  }

  ensureDieMesh(dieType: DieType, profile: ModelProfileId = 'standard'): string {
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

  ensureLowPolyLodMesh(dieType: DieType): string {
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

  ensureAtlas(
    dieType: DieType,
    profile: ModelProfileId = 'standard',
    decalStyle: DecalStyleId = 'serif',
    symbolPack: SymbolPackId = 'numerals',
    faceOverrides: Record<string, string> = {},
  ): string {
    const overrideEntries = Object.entries(faceOverrides)
      .filter(([, v]) => v && v.trim().length > 0)
      .sort(([a], [b]) => Number(a) - Number(b));
    const sig =
      overrideEntries.length > 0
        ? `${dieType}:${overrideEntries.map(([k, v]) => `${k}=${v}`).join(',')}`
        : '';
    const key = dieAtlasKey(dieType, profile, decalStyle, symbolPack, sig);
    if (!this.gpu.hasAtlas(key)) {
      const atlas = bakeNumeralAtlasWasm(
        this.wasm,
        dieType,
        profile,
        decalStyle,
        symbolPack,
        faceOverrides,
      );
      this.gpu.uploadAtlas(key, atlas);
    }
    return key;
  }

  spawn(request: IDiceSpawnRequest): IDiceInstance | null {
    const recipe = resolveDiceRecipe(request.recipeOrPreset);
    const preset = this.presetMap.get(recipe?.presetId ?? request.recipeOrPreset) ?? resolveShaderPreset(request.recipeOrPreset);
    const cost = recipe?.cost ?? 12;
    const priority = request.priority ?? (recipe?.featured ? 80 : 60);

    const allocation = this.budget.planAllocation(this.instances, cost, priority);
    if (!allocation.allowed) return null;

    if (allocation.evictedId) {
      this.instances.delete(allocation.evictedId);
    }

    const id = request.id ?? `die-${this.nextAutoId++}`;
    const seed = request.seed ?? (this.nextSpawnOrder * 2654435761) >>> 0;
    const localGravity: [number, number, number] = [0, 1, 0];
    computeLocalUpVector(request.quaternion, localGravity);

    const instance: IDiceInstance = {
      id,
      dieType: request.dieType,
      recipeId: recipe?.id ?? `surface.${preset.id}`,
      presetId: preset.id,
      seed,
      position: [request.position[0], request.position[1], request.position[2]],
      quaternion: { ...request.quaternion },
      scale: request.scale ?? 1.0,
      profile: request.profile ?? recipe?.defaultProfile ?? 'soft-blend',
      edgeSoftness: request.edgeSoftness ?? 0.72,
      decalStyle: request.decalStyle ?? recipe?.defaultDecalStyle ?? 'serif',
      inkFinish: request.inkFinish ?? recipe?.defaultInkFinish ?? 'auto',
      symbolPack: request.symbolPack ?? 'numerals',
      faceOverrides: request.faceOverrides ? { ...request.faceOverrides } : {},
      interiorCore: request.interiorCore ?? 'auto',
      glassClarity: request.glassClarity,
      interiorFill: request.interiorFill,
      labelVfx: request.labelVfx ?? 'auto',
      materialOverride: request.materialOverride,
      loadedTargetValue: request.loadedTargetValue,
      loadedBlendAlpha: request.loadedBlendAlpha ?? 0,
      agitation: request.agitation ?? 0.25,
      sloshPhase: seededRange(seed, 0, Math.PI * 2),
      localGravity,
      critStrength: request.critStrength ?? 0,
      critColor: request.critColor ? [...request.critColor] : [1, 0.85, 0.35],
      critMode: request.critMode ?? 0,
      wireframe: request.wireframe ?? false,
      priority,
      cost,
      bucket: allocation.bucket,
      spawnOrder: this.nextSpawnOrder++,
    };

    this.instances.set(id, instance);
    return instance;
  }

  update(id: string, patch: IDiceUpdatePatch): boolean {
    const inst = this.instances.get(id);
    if (!inst) return false;
    if (patch.position) {
      inst.position[0] = patch.position[0];
      inst.position[1] = patch.position[1];
      inst.position[2] = patch.position[2];
    }
    if (patch.quaternion) inst.quaternion = { ...patch.quaternion };
    if (patch.scale !== undefined) inst.scale = patch.scale;
    if (patch.recipeOrPreset !== undefined) {
      const recipe = resolveDiceRecipe(patch.recipeOrPreset);
      const preset = resolveShaderPreset(patch.recipeOrPreset);
      inst.recipeId = recipe?.id ?? `surface.${preset.id}`;
      inst.presetId = preset.id;
      inst.cost = recipe?.cost ?? inst.cost;
    }
    if (patch.profile !== undefined) inst.profile = patch.profile;
    if (patch.edgeSoftness !== undefined) inst.edgeSoftness = patch.edgeSoftness;
    if (patch.decalStyle !== undefined) inst.decalStyle = patch.decalStyle;
    if (patch.inkFinish !== undefined) inst.inkFinish = patch.inkFinish;
    if (patch.symbolPack !== undefined) inst.symbolPack = patch.symbolPack;
    if (patch.faceOverrides !== undefined) inst.faceOverrides = { ...patch.faceOverrides };
    if (patch.interiorCore !== undefined) inst.interiorCore = patch.interiorCore;
    if (patch.glassClarity !== undefined) inst.glassClarity = patch.glassClarity;
    if (patch.interiorFill !== undefined) inst.interiorFill = patch.interiorFill;
    if (patch.labelVfx !== undefined) inst.labelVfx = patch.labelVfx;
    if (patch.materialOverride !== undefined) inst.materialOverride = patch.materialOverride;
    if (patch.loadedTargetValue !== undefined) inst.loadedTargetValue = patch.loadedTargetValue;
    if (patch.loadedBlendAlpha !== undefined) inst.loadedBlendAlpha = patch.loadedBlendAlpha;
    if (patch.agitation !== undefined) inst.agitation = patch.agitation;
    if (patch.sloshPhase !== undefined) inst.sloshPhase = patch.sloshPhase;
    if (patch.localGravity !== undefined) {
      inst.localGravity[0] = patch.localGravity[0];
      inst.localGravity[1] = patch.localGravity[1];
      inst.localGravity[2] = patch.localGravity[2];
    }
    if (patch.critStrength !== undefined) inst.critStrength = patch.critStrength;
    if (patch.critColor !== undefined) inst.critColor = [...patch.critColor];
    if (patch.critMode !== undefined) inst.critMode = patch.critMode;
    if (patch.priority !== undefined) inst.priority = patch.priority;
    if (patch.wireframe !== undefined) inst.wireframe = patch.wireframe;
    return true;
  }

  despawn(id: string): boolean {
    return this.instances.delete(id);
  }

  clearAll(): void {
    this.instances.clear();
    this.pool.clear();
    this.budget.resetStats();
  }

  tick(input: IDiceDriverTickInput): void {
    this.driver.tick(this.instances.values(), input);
  }

  render(camera: ExternalCameraState, extraInstancedBatches?: InstancedBatchCommand[]): void {
    this.pool.beginFrame();
    const instancedByType = new Map<DieType, IDiceInstance[]>();

    for (const inst of this.instances.values()) {
      if (inst.bucket !== EDiceRenderBucket.Hero) {
        let arr = instancedByType.get(inst.dieType);
        if (!arr) {
          arr = [];
          instancedByType.set(inst.dieType, arr);
        }
        arr.push(inst);
        continue;
      }

      const cmd = this.pool.acquireHeroCommand();
      if (!cmd) break;

      const preset = this.presetMap.get(inst.presetId) ?? resolveShaderPreset(inst.presetId);
      const resolved = resolveDieVisualAppearance(preset, {
        materialOverride: inst.materialOverride,
        interiorCoreOverride: inst.interiorCore,
        glassClarityOverride: inst.glassClarity,
        labelVfxOverride: inst.labelVfx,
        inkFinish: inst.inkFinish,
      });

      const finalQuat =
        inst.loadedTargetValue !== undefined && inst.loadedBlendAlpha > 0
          ? blendLoadedDieRotation(inst.dieType, inst.quaternion, inst.loadedTargetValue, inst.loadedBlendAlpha)
          : inst.quaternion;

      cmd.meshKey = this.ensureDieMesh(inst.dieType, inst.profile);
      cmd.atlasKey = this.ensureAtlas(inst.dieType, inst.profile, inst.decalStyle, inst.symbolPack, inst.faceOverrides);
      composeVisualMatrix4(inst.position, finalQuat, inst.scale, cmd.modelMatrix);
      cmd.shadowX = inst.position[0];
      cmd.shadowZ = inst.position[2];
      cmd.shadowScale = inst.scale * 0.96;
      cmd.shadowAlpha = 0.45 * Math.max(0.1, 1 - Math.max(0, inst.position[1] - 0.6) * 0.16);
      cmd.shadowGlow[0] = resolved.glowLinear[0];
      cmd.shadowGlow[1] = resolved.glowLinear[1];
      cmd.shadowGlow[2] = resolved.glowLinear[2];
      cmd.shadowGlowAlpha = resolved.interiorModeId > 0 && resolved.glassClarity > 0.1 ? 0.16 : 0;
      cmd.tint = resolved.tintLinear;
      cmd.accent = resolved.accentLinear;
      cmd.glow = resolved.glowLinear;
      cmd.intensity = resolved.intensity;
      cmd.layerId = resolved.layerId;
      cmd.inkFinish = resolved.inkFinishId;
      cmd.params[0] = resolved.params[0];
      cmd.params[1] = resolved.params[1];
      cmd.params[2] = resolved.params[2];
      cmd.params[3] = inst.edgeSoftness;
      cmd.numColor = resolved.numeralColorLinear;
      cmd.numOutline = resolved.numeralOutlineLinear;
      cmd.numDepth = 0.78;
      cmd.critStrength = inst.critStrength;
      cmd.critColor = inst.critColor;
      cmd.critMode = inst.critMode;
      cmd.metalness = resolved.surface.metalness;
      cmd.roughness = resolved.surface.roughness;
      cmd.clearcoat = resolved.surface.clearcoat;
      cmd.transmission = resolved.surface.transmission;
      cmd.interiorMode = resolved.interiorModeId;
      cmd.glassClarity = resolved.glassClarity;
      cmd.interiorFill = inst.interiorFill ?? resolved.interiorFill;
      cmd.agitation = inst.agitation;
      cmd.localGravity = inst.localGravity;
      cmd.labelVfxMode = resolved.labelVfxId;
      cmd.worldCenter[0] = inst.position[0];
      cmd.worldCenter[1] = inst.position[1];
      cmd.worldCenter[2] = inst.position[2];
      cmd.dieScale = inst.scale;
      cmd.sloshPhase = inst.sloshPhase;
      cmd.viscosity = resolved.viscosity;
      cmd.ior = resolved.ior;
      cmd.dieSeed = (inst.seed % 1000) * 0.013 + 1.0;
      cmd.wireframe = inst.wireframe;
    }

    const batches: InstancedBatchCommand[] = extraInstancedBatches ? [...extraInstancedBatches] : [];
    for (const [dieType, list] of instancedByType.entries()) {
      const start = this.pool.getActiveInstanceCount();
      for (const inst of list) {
        const finalQuat =
          inst.loadedTargetValue !== undefined && inst.loadedBlendAlpha > 0
            ? blendLoadedDieRotation(inst.dieType, inst.quaternion, inst.loadedTargetValue, inst.loadedBlendAlpha)
            : inst.quaternion;
        const paletteIdx = this.presetIndexMap.get(inst.presetId) ?? 0;
        this.pool.pushInstancedSlot(
          inst.position[0],
          inst.position[1],
          inst.position[2],
          inst.scale,
          finalQuat.x,
          finalQuat.y,
          finalQuat.z,
          finalQuat.w,
          paletteIdx,
          inst.edgeSoftness,
          (inst.seed % 1000) * 0.013 + 1.0,
          inst.critStrength,
        );
      }
      const count = this.pool.getActiveInstanceCount() - start;
      if (count > 0) {
        batches.push({
          meshKey: this.ensureLowPolyLodMesh(dieType),
          atlasKey: this.ensureAtlas(dieType, 'standard', 'serif', 'numerals', {}),
          instances: this.pool.instanceBuffer.subarray(start * 12, (start + count) * 12),
          instanceCount: count,
          drawShadows: false,
        });
      }
    }

    const qualityTier: 0 | 1 | 2 =
      camera.qualityTier ??
      (this.driver.getQuality() === EDiceQualityTier.Low
        ? 0
        : this.driver.getQuality() === EDiceQualityTier.Ultra
          ? 2
          : 1);

    const frame: RenderSceneFrame = {
      viewProj: camera.viewProj,
      cameraPos: camera.cameraPos,
      time: camera.time ?? this.driver.getVisualTime(),
      exposure: camera.exposure ?? 1.08,
      showTray: camera.showTray ?? false,
      showShadows: camera.showShadows ?? true,
      qualityTier,
      dice: this.pool.commands,
      diceCount: this.pool.getActiveHeroCount(),
      instancedBatches: batches,
      instancedBatchCount: batches.length,
    };
    this.gpu.render(frame);
  }

  getCost(): number {
    return this.budget.computeSnapshot(this.instances.values()).heroCost;
  }

  getActiveCount(): number {
    return this.instances.size;
  }

  getBudgetSnapshot(): IDiceBudgetSnapshot {
    return this.budget.computeSnapshot(this.instances.values());
  }

  exportDieGlb(
    dieType: DieType,
    profile: ModelProfileId = 'standard',
    recipeOrPreset: string = ORC_SHADER_PRESETS[0].id,
  ): ArrayBuffer {
    const key = dieMeshKey(dieType, profile);
    let mesh = this.cpuMeshCache.get(key);
    if (!mesh) {
      mesh = createBeveledDieMeshData(dieType, profile, 1.0);
      this.cpuMeshCache.set(key, mesh);
    }
    const p = resolveShaderPreset(recipeOrPreset);
    const resolved = resolveDieVisualAppearance(p);
    return buildDieGlbBinary(mesh, {
      baseColorRgb: resolved.tintLinear,
      metallic: resolved.surface.metalness,
      roughness: resolved.surface.roughness,
    });
  }

  dispose(): void {
    this.clearAll();
    this.gpu.dispose();
    this.cpuMeshCache.clear();
  }
}

export function createFoundryDiceRealizer(
  canvas: HTMLCanvasElement,
  options?: FoundryDiceRealizerOptions,
): Promise<FoundryDiceRealizer> {
  return FoundryDiceRealizer.create(canvas, options);
}

/**
 * Stateless push-mode visual renderer facade (`OrcDiceVisualRenderer`) for host
 * engines that submit external poses directly every frame without managed instances.
 */
export class OrcDiceVisualRenderer {
  private gpu: FoundryGpuBackend;
  private wasm: FoundryWasmKernel;
  private cpuMeshCache = new Map<string, DieMeshData>();
  private presetMap = new Map<string, ORCShaderPreset>();
  private paletteBuf = new Float32Array(PALETTE_BUFFER_FLOATS);
  private pool = new DiceDrawCommandPool(MAX_HERO_POSES, 1);

  private constructor(
    gpu: FoundryGpuBackend,
    wasm: FoundryWasmKernel,
    options: VisualRendererOptions = {},
  ) {
    this.gpu = gpu;
    this.wasm = wasm;
    this.setPalette(options.presets ?? ORC_SHADER_PRESETS, options.paletteOptions);
  }

  static async create(
    canvas: HTMLCanvasElement,
    options: VisualRendererOptions = {},
  ): Promise<OrcDiceVisualRenderer> {
    const tray = buildTrayGeometryBundle();
    const [wasm, gpu] = await Promise.all([
      getFoundryWasmKernel(),
      createFoundryGpuBackend(canvas, tray),
    ]);
    return new OrcDiceVisualRenderer(gpu, wasm, options);
  }

  get backendKind(): GpuBackendKind {
    return this.gpu.kind;
  }

  get zeroToOneDepth(): boolean {
    return this.gpu.zeroToOneDepth;
  }

  hasPendingShaders(): boolean {
    return this.gpu.hasPendingShaders?.() ?? false;
  }

  resize(cssWidth: number, cssHeight: number, dpr = 1): void {
    this.gpu.resize(cssWidth, cssHeight, dpr);
  }

  setPalette(
    presets: readonly ORCShaderPreset[] = ORC_SHADER_PRESETS,
    options?: PalettePackOptions,
  ): void {
    this.presetMap.clear();
    for (const p of presets) this.presetMap.set(p.id, p);
    packShaderPaletteBuffer(presets, this.paletteBuf, options);
    this.gpu.uploadShaderPalette(this.paletteBuf);
  }

  ensureDieMesh(dieType: DieType, profile: ModelProfileId = 'standard'): string {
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

  ensureLowPolyLodMesh(dieType: DieType): string {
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

  ensureAtlas(
    dieType: DieType,
    profile: ModelProfileId = 'standard',
    decalStyle: DecalStyleId = 'serif',
    symbolPack: SymbolPackId = 'numerals',
    faceOverrides: Record<string, string> = {},
  ): string {
    const overrideEntries = Object.entries(faceOverrides)
      .filter(([, v]) => v && v.trim().length > 0)
      .sort(([a], [b]) => Number(a) - Number(b));
    const sig =
      overrideEntries.length > 0
        ? `${dieType}:${overrideEntries.map(([k, v]) => `${k}=${v}`).join(',')}`
        : '';
    const key = dieAtlasKey(dieType, profile, decalStyle, symbolPack, sig);
    if (!this.gpu.hasAtlas(key)) {
      const atlas = bakeNumeralAtlasWasm(
        this.wasm,
        dieType,
        profile,
        decalStyle,
        symbolPack,
        faceOverrides,
      );
      this.gpu.uploadAtlas(key, atlas);
    }
    return key;
  }

  renderPoses(
    camera: ExternalCameraState,
    poses: readonly ExternalDieVisualPose[],
    instancedBatches?: InstancedBatchCommand[],
  ): void {
    this.pool.beginFrame();
    const count = Math.min(poses.length, MAX_HERO_POSES);
    for (let i = 0; i < count; i++) {
      const p = poses[i];
      const cmd = this.pool.acquireHeroCommand();
      if (!cmd) break;

      const profile = p.profile ?? 'standard';
      const decalStyle = p.decalStyle ?? 'serif';
      const symbolPack = p.symbolPack ?? 'numerals';
      const preset =
        typeof p.preset === 'string'
          ? (this.presetMap.get(p.preset) ?? resolveShaderPreset(p.preset))
          : (p.preset ?? ORC_SHADER_PRESETS[0]);
      const scale = p.scale ?? 1.0;

      const resolved = resolveDieVisualAppearance(preset, {
        materialOverride: p.materialOverride,
        interiorCoreOverride: p.interiorCore,
        glassClarityOverride: p.glassClarity,
        labelVfxOverride: p.labelVfx,
        inkFinish: p.inkFinish,
      });

      const finalQuat =
        p.loadedTargetValue !== undefined && (p.loadedBlendAlpha ?? 0) > 0
          ? blendLoadedDieRotation(p.dieType, p.quaternion, p.loadedTargetValue, p.loadedBlendAlpha ?? 1)
          : p.quaternion;

      cmd.meshKey = this.ensureDieMesh(p.dieType, profile);
      cmd.atlasKey = this.ensureAtlas(p.dieType, profile, decalStyle, symbolPack, p.faceOverrides ?? {});
      composeVisualMatrix4(p.position, finalQuat, scale, cmd.modelMatrix);
      cmd.shadowX = p.position[0];
      cmd.shadowZ = p.position[2];
      cmd.shadowScale = scale * 0.96;
      cmd.shadowAlpha = 0.45 * Math.max(0.1, 1 - Math.max(0, p.position[1] - 0.6) * 0.16);
      cmd.shadowGlow[0] = resolved.glowLinear[0];
      cmd.shadowGlow[1] = resolved.glowLinear[1];
      cmd.shadowGlow[2] = resolved.glowLinear[2];
      cmd.shadowGlowAlpha = resolved.interiorModeId > 0 && resolved.glassClarity > 0.1 ? 0.16 : 0;
      cmd.tint = resolved.tintLinear;
      cmd.accent = resolved.accentLinear;
      cmd.glow = resolved.glowLinear;
      cmd.intensity = resolved.intensity;
      cmd.layerId = resolved.layerId;
      cmd.inkFinish = resolved.inkFinishId;
      cmd.params[0] = resolved.params[0];
      cmd.params[1] = resolved.params[1];
      cmd.params[2] = resolved.params[2];
      cmd.params[3] = p.edgeSoftness ?? 0;
      cmd.numColor = resolved.numeralColorLinear;
      cmd.numOutline = resolved.numeralOutlineLinear;
      cmd.numDepth = 0.78;
      cmd.critStrength = p.critStrength ?? 0;
      cmd.critColor = p.critColor ?? [1, 0.85, 0.35];
      cmd.critMode = p.critMode ?? 0;
      cmd.metalness = resolved.surface.metalness;
      cmd.roughness = resolved.surface.roughness;
      cmd.clearcoat = resolved.surface.clearcoat;
      cmd.transmission = resolved.surface.transmission;
      cmd.interiorMode = resolved.interiorModeId;
      cmd.glassClarity = resolved.glassClarity;
      cmd.interiorFill = p.interiorFill ?? resolved.interiorFill;
      cmd.agitation = p.agitation ?? 0.16;
      cmd.localGravity = p.localGravity ?? [0, 1, 0];
      cmd.labelVfxMode = resolved.labelVfxId;
      cmd.worldCenter[0] = p.position[0];
      cmd.worldCenter[1] = p.position[1];
      cmd.worldCenter[2] = p.position[2];
      cmd.dieScale = scale;
      cmd.sloshPhase = p.sloshPhase ?? 0;
      cmd.viscosity = resolved.viscosity;
      cmd.ior = resolved.ior;
      cmd.dieSeed = p.dieSeed ?? 1.37 + i * 0.91;
      cmd.wireframe = p.wireframe ?? false;
    }

    const frame: RenderSceneFrame = {
      viewProj: camera.viewProj,
      cameraPos: camera.cameraPos,
      time: camera.time ?? 0,
      exposure: camera.exposure ?? 1.08,
      showTray: camera.showTray ?? false,
      showShadows: camera.showShadows ?? true,
      qualityTier: camera.qualityTier ?? 1,
      dice: this.pool.commands,
      diceCount: this.pool.getActiveHeroCount(),
      instancedBatches,
      instancedBatchCount: instancedBatches?.length ?? 0,
    };
    this.gpu.render(frame);
  }

  exportDieGlb(
    dieType: DieType,
    profile: ModelProfileId = 'standard',
    preset: ORCShaderPreset | string = ORC_SHADER_PRESETS[0],
  ): ArrayBuffer {
    const key = dieMeshKey(dieType, profile);
    let mesh = this.cpuMeshCache.get(key);
    if (!mesh) {
      mesh = createBeveledDieMeshData(dieType, profile, 1.0);
      this.cpuMeshCache.set(key, mesh);
    }
    const p =
      typeof preset === 'string'
        ? (this.presetMap.get(preset) ?? resolveShaderPreset(preset))
        : preset;
    const resolved = resolveDieVisualAppearance(p);
    return buildDieGlbBinary(mesh, {
      baseColorRgb: resolved.tintLinear,
      metallic: resolved.surface.metalness,
      roughness: resolved.surface.roughness,
    });
  }

  dispose(): void {
    this.pool.clear();
    this.gpu.dispose();
    this.cpuMeshCache.clear();
  }
}
