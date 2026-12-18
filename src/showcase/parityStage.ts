/**
 * Live Three.js 0.187 + TSL ORC Parity Stage (`OrcParityStage`).
 *
 * Hosts the portable ORC renderer (`WebGPURenderer` with automatic WebGL2 fallback),
 * `RoomEnvironment` IBL, tabletop board (`renderOrder = 0`), instanced die bucket
 * (`OrcDicePlaybackAdapter`), and instanced VFX pools (`OrcDiceFxInstances` + `OrcDiceVfxRealizer`).
 */

import * as THREE from 'three/webgpu';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  EDiceStinger,
  ORC_SURFACE_THEMES,
  OrcDiceFxInstances,
  OrcDicePlaybackAdapter,
  OrcDiceVfxRealizer,
  buildOrcDiceGeometry,
  createDeterministicThrowTrack,
  createNumbersMaskTexture,
  createOrcDieMaterial,
  getOrcSurfaceTheme,
  getRecommendedBodyOpacity,
  isTranslucentTheme,
  type IDiceSurfaceTheme,
  type OrcDiceGeometryBundle,
  type OrcDieMaterialHandle,
  type OrcGeometryMode,
  type OrcPolyhedronKind,
  type TDiceImpactSurface,
} from '../../orc-portable';

export interface OrcParityStageState {
  polyhedron: OrcPolyhedronKind;
  geometryMode: OrcGeometryMode;
  themeId: string;
  translucent: boolean;
  bodyOpacity: number;
  engrave: number;
  relief: number;
  playing: boolean;
  progress: number;
  timescale: number;
  reducedMotion: boolean;
  impactStrength: number;
  stinger: EDiceStinger;
  rollFade: number;
  resultLabel: string;
  backend: 'webgpu' | 'webgl2' | 'initializing' | 'error';
  activeVfxCost: number;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Mesa|Software|Basic Render/i.test(renderer);
  } catch {
    return false;
  }
}

function createTabletopTexture(): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size * 0.5, size * 0.5, 16, size * 0.5, size * 0.5, size * 0.5);
  grad.addColorStop(0, '#1c202c');
  grad.addColorStop(0.42, '#13161f');
  grad.addColorStop(0.82, '#0d0f15');
  grad.addColorStop(1, '#0d0f15');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle geometric tabletop grid rings so ground shockwaves and translucent dice depth read clearly
  ctx.strokeStyle = 'rgba(242, 201, 107, 0.065)';
  ctx.lineWidth = 1.25;
  for (const r of [64, 122, 182]) {
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.5, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export class OrcParityStage {
  private readonly canvas: HTMLCanvasElement;
  private readonly onStateChange: (state: OrcParityStageState) => void;
  private readonly isSoftwareGl: boolean;

  private renderer: THREE.WebGPURenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private pmremTarget: THREE.RenderTarget | null = null;

  private geomBundle: OrcDiceGeometryBundle | null = null;
  private maskTexture: THREE.Texture | null = null;
  private matHandle: OrcDieMaterialHandle | null = null;
  private fxInstances: OrcDiceFxInstances | null = null;
  private vfxRealizer: OrcDiceVfxRealizer | null = null;
  private adapter: OrcDicePlaybackAdapter | null = null;

  private visible = false;
  private initialized = false;
  private initializing = false;
  private disposed = false;
  private rafId: number | null = null;
  private lastTickMs = 0;
  private lastSoftwareDrawMs = 0;
  private dirty = true;
  private seedCounter = 4207;

  // Orbit camera state
  private orbitYaw = 0.42;
  private orbitPitch = 0.64;
  private orbitDist = 5.2;
  private dragging = false;
  private lastPtrX = 0;
  private lastPtrY = 0;

  private state: OrcParityStageState;
  private resizeObserver: ResizeObserver | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    initialThemeId: string,
    onStateChange: (state: OrcParityStageState) => void,
  ) {
    this.canvas = canvas;
    this.onStateChange = onStateChange;
    this.isSoftwareGl = detectSoftwareWebGL();

    const theme = getOrcSurfaceTheme(initialThemeId);
    const translucent = isTranslucentTheme(theme);

    this.state = {
      polyhedron: 'd20',
      geometryMode: 'chamfered',
      themeId: theme.id,
      translucent,
      bodyOpacity: getRecommendedBodyOpacity(theme),
      engrave: 0.94,
      relief: 0.62,
      playing: true,
      progress: 0,
      timescale: 1.0,
      reducedMotion: false,
      impactStrength: 1.45,
      stinger: EDiceStinger.None,
      rollFade: 1.0,
      resultLabel: '20',
      backend: 'initializing',
      activeVfxCost: 0,
    };

    this.bindPointerControls();
  }

  getState(): OrcParityStageState {
    return { ...this.state };
  }

  getCurrentTheme(): IDiceSurfaceTheme {
    return getOrcSurfaceTheme(this.state.themeId);
  }

  async ensureInitialized(): Promise<void> {
    if (this.initialized || this.initializing || this.disposed) return;
    this.initializing = true;

    try {
      const renderer = new THREE.WebGPURenderer({
        canvas: this.canvas,
        antialias: !this.isSoftwareGl,
        powerPreference: 'high-performance',
      });
      await renderer.init();
      if (this.disposed) {
        renderer.dispose();
        return;
      }

      renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.88;
      this.renderer = renderer;

      const backendObj = renderer.backend as { isWebGPUBackend?: boolean } | undefined;
      this.state.backend = backendObj?.isWebGPUBackend ? 'webgpu' : 'webgl2';

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#0d0f15');
      this.scene = scene;

      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
      this.camera = camera;
      this.updateCameraTransform();

      // Studio IBL via RoomEnvironment — calibrated for rich dark jewel/metal contrast
      const pmrem = new THREE.PMREMGenerator(renderer);
      this.pmremTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = this.pmremTarget.texture;
      scene.environmentIntensity = 0.52;
      pmrem.dispose();

      // 3-Point Tabletop Lighting
      const hemi = new THREE.HemisphereLight('#c4d6ff', '#12141c', 0.38);
      const key = new THREE.DirectionalLight('#fff2dd', 1.45);
      key.position.set(4.5, 8.0, 5.2);
      const rim = new THREE.DirectionalLight('#7eaef8', 0.85);
      rim.position.set(-5.0, 4.5, -4.8);
      const warmAccent = new THREE.PointLight('#f2c96b', 1.8, 14, 1.8);
      warmAccent.position.set(2.8, 2.5, 2.2);
      scene.add(hemi, key, rim, warmAccent);

      // Tabletop board plane (renderOrder = 0 — translucent dice render cleanly at renderOrder = 11)
      const tableTex = createTabletopTexture();
      const tableGeom = new THREE.CircleGeometry(14.5, 64);
      const tableMat = new THREE.MeshStandardMaterial({
        map: tableTex,
        roughness: 0.86,
        metalness: 0.04,
      });
      const tableMesh = new THREE.Mesh(tableGeom, tableMat);
      tableMesh.rotation.x = -Math.PI * 0.5;
      tableMesh.position.y = 0;
      tableMesh.renderOrder = 0;
      scene.add(tableMesh);

      // Build initial polyhedron, shared numbers-mask, TSL die material, instanced VFX & playback adapter
      const theme = getOrcSurfaceTheme(this.state.themeId);
      this.geomBundle = buildOrcDiceGeometry(this.state.polyhedron, this.state.geometryMode, 0.85);
      this.maskTexture = createNumbersMaskTexture(this.state.polyhedron);
      this.matHandle = createOrcDieMaterial({
        theme,
        numbersMaskTexture: this.maskTexture,
        atlasCols: this.geomBundle.spec.atlasCols,
        atlasRows: this.geomBundle.spec.atlasRows,
        geometryMode: this.state.geometryMode,
        translucent: this.state.translucent,
        bodyOpacity: this.state.bodyOpacity,
        engrave: this.state.engrave,
        relief: this.state.relief,
      });

      this.fxInstances = new OrcDiceFxInstances({
        numbersMaskTexture: this.maskTexture,
        atlasCols: this.geomBundle.spec.atlasCols,
        atlasRows: this.geomBundle.spec.atlasRows,
      });
      this.vfxRealizer = new OrcDiceVfxRealizer(this.fxInstances);
      this.adapter = new OrcDicePlaybackAdapter({
        geometry: this.geomBundle.geometry,
        material: this.matHandle.material,
        maxDice: 8,
        fxInstances: this.fxInstances,
        vfxRealizer: this.vfxRealizer,
        theme,
      });
      this.adapter.setMaterial(this.matHandle.material);

      scene.add(this.adapter.mesh);
      scene.add(this.fxInstances.group);

      // Load initial deterministic throw and jump partway to settled hero frame so user immediately sees crisp die
      this.loadFreshTrack(this.state.stinger, true);

      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.canvas);
      this.resize();

      this.initialized = true;
      this.syncDataset();
      this.emitState();
      this.drawFrameNow();

      if (this.visible) {
        this.startLoop();
      }
    } catch (err) {
      this.state.backend = 'error';
      this.syncDataset();
      this.emitState();
      console.error('Failed to initialize ORC Parity TSL Stage:', err);
    } finally {
      this.initializing = false;
    }
  }

  setVisible(visible: boolean): void {
    this.visible = visible;
    if (visible) {
      void this.ensureInitialized().then(() => {
        if (this.visible && this.initialized) {
          this.resize();
          this.dirty = true;
          this.drawFrameNow();
          this.startLoop();
        }
      });
    } else {
      this.stopLoop();
    }
  }

  resize(): void {
    if (!this.renderer || !this.camera) return;
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  setPolyhedron(kind: OrcPolyhedronKind): void {
    if (this.state.polyhedron === kind) return;
    this.state.polyhedron = kind;
    if (this.initialized && this.adapter && this.matHandle && this.fxInstances) {
      this.rebuildGeometryAndMask();
      this.loadFreshTrack(this.state.stinger, false);
    }
    this.syncDataset();
    this.emitState();
    this.drawFrameNow();
  }

  setGeometryMode(mode: OrcGeometryMode): void {
    if (this.state.geometryMode === mode) return;
    this.state.geometryMode = mode;
    if (this.initialized && this.adapter && this.matHandle && this.geomBundle) {
      this.geomBundle.geometry.dispose();
      this.geomBundle = buildOrcDiceGeometry(this.state.polyhedron, mode, 0.85);
      this.adapter.setGeometry(this.geomBundle.geometry);
      this.matHandle.setGeometryMode(mode, this.geomBundle.spec.atlasCols, this.geomBundle.spec.atlasRows);
    }
    this.syncDataset();
    this.emitState();
    this.drawFrameNow();
  }

  setTheme(themeId: string): void {
    const theme = getOrcSurfaceTheme(themeId);
    this.state.themeId = theme.id;
    const recTrans = isTranslucentTheme(theme);
    this.state.translucent = recTrans;
    this.state.bodyOpacity = getRecommendedBodyOpacity(theme);

    if (this.initialized && this.adapter && this.matHandle && this.geomBundle && this.maskTexture) {
      if (this.matHandle.layer === theme.layer) {
        // Same shader layer: instant uniform swap (zero GPU recompile!)
        this.matHandle.applyTheme(theme);
        this.matHandle.setTranslucent(this.state.translucent, this.state.bodyOpacity);
      } else {
        // Different layer archetype: build specialized TSL node graph & dispose previous cleanly
        const prev = this.matHandle;
        this.matHandle = createOrcDieMaterial({
          theme,
          numbersMaskTexture: this.maskTexture,
          atlasCols: this.geomBundle.spec.atlasCols,
          atlasRows: this.geomBundle.spec.atlasRows,
          geometryMode: this.state.geometryMode,
          translucent: this.state.translucent,
          bodyOpacity: this.state.bodyOpacity,
          engrave: this.state.engrave,
          relief: this.state.relief,
        });
        this.matHandle.uniforms.reducedMotion.value = this.state.reducedMotion ? 1.0 : 0.0;
        this.adapter.setMaterial(this.matHandle.material);
        prev.dispose();
      }
      this.adapter.setTheme(theme);
    }

    this.syncDataset();
    this.emitState();
    this.drawFrameNow();
  }

  cycleTheme(delta: number): void {
    const idx = ORC_SURFACE_THEMES.findIndex((t) => t.id === this.state.themeId);
    const next = ((idx >= 0 ? idx : 0) + delta + ORC_SURFACE_THEMES.length) % ORC_SURFACE_THEMES.length;
    this.setTheme(ORC_SURFACE_THEMES[next].id);
  }

  setTranslucent(enabled: boolean): void {
    this.state.translucent = enabled;
    const theme = this.getCurrentTheme();
    this.state.bodyOpacity = enabled ? Math.min(0.84, getRecommendedBodyOpacity(theme)) : 1.0;
    if (this.matHandle && this.adapter) {
      this.matHandle.setTranslucent(enabled, this.state.bodyOpacity);
      this.adapter.setMaterial(this.matHandle.material);
    }
    this.syncDataset();
    this.emitState();
    this.drawFrameNow();
  }

  setEngrave(val: number): void {
    this.state.engrave = Math.max(0, Math.min(1, val));
    if (this.matHandle) {
      this.matHandle.uniforms.engrave.value = this.state.engrave;
    }
    this.emitState();
    this.drawFrameNow();
  }

  setRelief(val: number): void {
    this.state.relief = Math.max(0, Math.min(1, val));
    if (this.matHandle) {
      this.matHandle.uniforms.relief.value = this.state.relief;
    }
    this.emitState();
    this.drawFrameNow();
  }

  setRollFade(opacity: number): void {
    this.state.rollFade = Math.max(0, Math.min(1, opacity));
    this.adapter?.setManualFade(this.state.rollFade >= 0.995 ? null : this.state.rollFade);
    this.emitState();
    this.drawFrameNow();
  }

  setPlaying(playing: boolean): void {
    this.state.playing = playing;
    this.adapter?.setPlaying(playing);
    this.emitState();
  }

  setProgress(progress01: number): void {
    const p = Math.max(0, Math.min(1, progress01));
    this.state.progress = p;
    this.state.playing = false;
    this.adapter?.setPlaying(false);
    this.adapter?.setProgress(p);
    this.syncDataset();
    this.emitState();
    this.drawFrameNow();
  }

  setTimescale(scale: number): void {
    this.state.timescale = Math.max(0.1, Math.min(2.0, scale));
    this.adapter?.setTimescale(this.state.timescale);
    this.emitState();
  }

  setReducedMotion(enabled: boolean): void {
    this.state.reducedMotion = enabled;
    this.adapter?.setReducedMotion(enabled);
    if (this.matHandle) {
      this.matHandle.uniforms.reducedMotion.value = enabled ? 1.0 : 0.0;
    }
    this.syncDataset();
    this.emitState();
    this.drawFrameNow();
  }

  setImpactStrength(strength: number): void {
    this.state.impactStrength = Math.max(0.3, Math.min(2.5, strength));
    this.emitState();
  }

  reroll(stinger: EDiceStinger = this.state.stinger): void {
    this.state.stinger = stinger;
    this.state.playing = true;
    this.state.rollFade = 1.0;
    this.loadFreshTrack(stinger, false);
    this.syncDataset();
    this.emitState();
    this.drawFrameNow();
  }

  triggerImpact(surface: TDiceImpactSurface, strength = this.state.impactStrength): void {
    if (!this.adapter) return;
    this.adapter.triggerImpact(surface, strength, 0);
    // Advance one small frame so the newly spawned ring/halo/sparks immediately populate the GPU buffers
    this.adapter.tick(0.032);
    this.state.activeVfxCost = this.vfxRealizer?.cost() ?? 0;
    this.syncDataset();
    this.emitState();
    this.drawFrameNow();
  }

  triggerSettle(stinger: EDiceStinger): void {
    this.state.stinger = stinger;
    this.state.rollFade = 1.0;
    this.adapter?.setManualFade(null);
    if (!this.adapter) return;
    // Rebuild track with matching Crit (max face) / Fumble (min face) / Normal winning face
    this.loadFreshTrack(stinger, false);
    this.adapter.triggerSettle(stinger, 0);
    this.adapter.tick(0.05);
    this.state.progress = this.adapter.getProgress();
    this.state.activeVfxCost = this.vfxRealizer?.cost() ?? 0;
    this.syncDataset();
    this.emitState();
    this.drawFrameNow();
  }

  private rebuildGeometryAndMask(): void {
    if (!this.adapter || !this.matHandle || !this.fxInstances) return;
    const oldGeom = this.geomBundle?.geometry;
    const oldMask = this.maskTexture;
    const theme = this.getCurrentTheme();

    this.geomBundle = buildOrcDiceGeometry(this.state.polyhedron, this.state.geometryMode, 0.85);
    this.maskTexture = createNumbersMaskTexture(this.state.polyhedron);

    // Rebuild material cleanly with the new shared numbers-mask texture
    const prevMat = this.matHandle;
    this.matHandle = createOrcDieMaterial({
      theme,
      numbersMaskTexture: this.maskTexture,
      atlasCols: this.geomBundle.spec.atlasCols,
      atlasRows: this.geomBundle.spec.atlasRows,
      geometryMode: this.state.geometryMode,
      translucent: this.state.translucent,
      bodyOpacity: this.state.bodyOpacity,
      engrave: this.state.engrave,
      relief: this.state.relief,
    });
    this.matHandle.uniforms.reducedMotion.value = this.state.reducedMotion ? 1.0 : 0.0;

    this.adapter.setGeometry(this.geomBundle.geometry);
    this.adapter.setMaterial(this.matHandle.material);
    this.fxInstances.setNumbersMask(
      this.maskTexture,
      this.geomBundle.spec.atlasCols,
      this.geomBundle.spec.atlasRows,
    );

    prevMat.dispose();
    oldGeom?.dispose();
    oldMask?.dispose();
  }

  private loadFreshTrack(stinger: EDiceStinger, settleImmediately: boolean): void {
    if (!this.adapter) return;
    const seed = ++this.seedCounter * 7919;
    const track = createDeterministicThrowTrack({
      kind: this.state.polyhedron,
      seed,
      stinger,
      scale: 1.05,
    });
    this.state.resultLabel = track.resultLabel;

    this.adapter.loadPlayback({
      tracks: [track],
      seed,
      timescale: this.state.timescale,
      reducedMotion: this.state.reducedMotion,
      fadeStartAfterSettle: Infinity,
    });
    this.adapter.setPlaying(!settleImmediately);

    if (settleImmediately) {
      // Jump straight to a dramatic settled frame so first paint is crisp and centered
      this.adapter.setTime(track.settleSeconds + 0.12);
      this.adapter.triggerSettle(stinger, 0);
      this.adapter.tick(0.06);
      this.state.playing = false;
    }
    this.state.progress = this.adapter.getProgress();
    this.state.activeVfxCost = this.vfxRealizer?.cost() ?? 0;
  }

  private bindPointerControls(): void {
    const onPointerDown = (e: PointerEvent) => {
      this.dragging = true;
      this.lastPtrX = e.clientX;
      this.lastPtrY = e.clientY;
      this.canvas.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastPtrX;
      const dy = e.clientY - this.lastPtrY;
      this.lastPtrX = e.clientX;
      this.lastPtrY = e.clientY;
      this.orbitYaw -= dx * 0.008;
      this.orbitPitch = Math.max(0.18, Math.min(1.42, this.orbitPitch + dy * 0.007));
      this.updateCameraTransform();
      this.dirty = true;
      if (this.isSoftwareGl) this.drawFrameNow();
    };
    const onPointerUp = (e: PointerEvent) => {
      this.dragging = false;
      try {
        this.canvas.releasePointerCapture(e.pointerId);
      } catch {
        // already released
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      this.orbitDist = Math.max(2.8, Math.min(9.5, this.orbitDist + e.deltaY * 0.004));
      this.updateCameraTransform();
      this.dirty = true;
      if (this.isSoftwareGl) this.drawFrameNow();
    };

    this.canvas.addEventListener('pointerdown', onPointerDown);
    this.canvas.addEventListener('pointermove', onPointerMove);
    this.canvas.addEventListener('pointerup', onPointerUp);
    this.canvas.addEventListener('pointercancel', onPointerUp);
    this.canvas.addEventListener('wheel', onWheel, { passive: false });
  }

  private updateCameraTransform(): void {
    if (!this.camera) return;
    const targetY = 0.52;
    const x = Math.sin(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
    const y = targetY + Math.sin(this.orbitPitch) * this.orbitDist;
    const z = Math.cos(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
    this.camera.position.set(x, y, z);
    this.camera.lookAt(0, targetY, 0);
  }

  private drawFrameNow(): void {
    if (!this.renderer || !this.scene || !this.camera || !this.initialized) return;
    this.renderer.render(this.scene, this.camera);
    this.dirty = false;
  }

  private startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTickMs = performance.now();
    const step = (now: number) => {
      if (!this.visible || this.disposed) {
        this.rafId = null;
        return;
      }
      this.rafId = requestAnimationFrame(step);

      // Gentle pacing on software WebGL (SwiftShader) so UI & Playwright screenshots remain instantaneous
      if (this.isSoftwareGl && now - this.lastSoftwareDrawMs < 110) {
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTickMs) / 1000));
      this.lastTickMs = now;

      if (this.matHandle) {
        this.matHandle.uniforms.time.value += dt * this.state.timescale;
      }

      const vfxActive = (this.vfxRealizer?.getActiveBurstCount() ?? 0) > 0;
      const shouldStep = this.state.playing || vfxActive;
      if (this.adapter && shouldStep) {
        this.adapter.tick(dt);
        const nextProgress = this.adapter.getProgress();
        const nextCost = this.vfxRealizer?.cost() ?? 0;
        const progressChanged = Math.abs(nextProgress - this.state.progress) > 0.004;
        const costChanged = nextCost !== this.state.activeVfxCost;
        this.state.progress = nextProgress;
        this.state.activeVfxCost = nextCost;
        if (this.state.playing && nextProgress >= 0.999 && !vfxActive) {
          this.state.playing = false;
        }
        if (progressChanged || costChanged) {
          this.syncDataset();
          this.emitState();
        }
        this.dirty = true;
      }

      if (this.dirty || !this.isSoftwareGl) {
        this.lastSoftwareDrawMs = now;
        this.drawFrameNow();
      }
    };
    this.rafId = requestAnimationFrame(step);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private syncDataset(): void {
    const ds = document.body.dataset;
    ds.parityBackend = this.state.backend;
    ds.parityPolyhedron = this.state.polyhedron;
    ds.parityGeometry = this.state.geometryMode;
    ds.parityTheme = this.state.themeId;
    ds.parityTranslucent = String(this.state.translucent);
    ds.parityProgress = this.state.progress.toFixed(2);
    ds.parityVfxActive = String(this.state.activeVfxCost);
  }

  private emitState(): void {
    this.onStateChange(this.getState());
  }

  dispose(): void {
    this.disposed = true;
    this.stopLoop();
    this.resizeObserver?.disconnect();
    this.adapter?.dispose();
    this.vfxRealizer?.dispose();
    this.fxInstances?.dispose();
    this.matHandle?.dispose();
    this.geomBundle?.geometry.dispose();
    this.maskTexture?.dispose();
    this.pmremTarget?.dispose();
    this.renderer?.dispose();
  }
}
