/**
 * Zero-Framework Direct DOM Application Shell for ORC Dice Foundry.
 * Connects native DOM cards & interactive Matrix overlay directly to
 * the Rapier3D WASM + Custom WASM + Direct WebGPU stage.
 */

import {
  DiceStageEngine,
  MatrixScreenLayout,
  QualityLodMode,
  RollSummary,
  StageConfig,
  WorkspaceMode,
  } from '../diceStageEngine';
import {
  DecalStyleId,
  DieSoundClass,
  DieType,
  INTERIOR_CORES,
  InkFinishId,
  InteriorCoreId,
  LabelVfxId,
  MODEL_PROFILES,
  ModelProfileId,
  ORC_CRIT_HIGHLIGHTS,
  ORC_MATERIAL_PRESETS,
  ORC_SHADER_PRESETS,
  ORCCritHighlight,
  ORCMaterialPreset,
  ORCShaderPreset,
  SymbolPackId,
  ThrowStyleId,
  WebGPURequiredError,
  resolveShaderInterior,
} from '../../orc-dice-foundry';
import {
  MatrixCellSpec,
  MatrixColAxis,
  MatrixFilterGroup,
  MatrixRating,
  MatrixRowAxis,
  buildMatrixGrid,
} from '../matrixGrid';
import { InspectAlignMode, LoadedLandingMode } from '../loadedLanding';
import {
  AuditionSfxKind,
  CritSfxThemeId,
  TraySurfaceId,
  diceSoundEngine,
} from '../soundEngine';
import { BottomDockController, CardId } from './bottomDock';
import { ExportModalController } from './exportModal';
import { MatrixOverlayController } from './matrixOverlay';

const STORAGE_KEY = 'orc-dice-foundry-prefs-v7';
const LEGACY_STORAGE_KEY = 'orc-dice-foundry-prefs-v6';

interface PersistedPrefs {
  shaderId: string;
  materialId: string;
  interiorCore: InteriorCoreId;
  glassClarity: number;
  interiorFill: number;
  labelVfx: LabelVfxId;
  symbolPack: SymbolPackId;
  faceOverrides: Record<string, string>;
  profile: ModelProfileId;
  edgeSoftness: number;
  decalStyle: DecalStyleId;
  inkFinish: InkFinishId;
  throwStyle: ThrowStyleId;
  throwScale: number;
  throwForce: number;
  throwSpin: number;
  inspectDieType: DieType;
  audioEnabled: boolean;
  sfxSurface: TraySurfaceId;
  sfxCritTheme: CritSfxThemeId;
  sfxMasterVolume: number;
  sfxReverbMix: number;
  sfxRollChatter: number;
  matrixRowAxis: MatrixRowAxis;
  matrixColAxis: MatrixColAxis;
  matrixFilterGroup: MatrixFilterGroup;
  matrixShowAll: boolean;
  matrixShowLabels: boolean;
  swarmCount: number;
  qualityLod: QualityLodMode;
  matrixRatings: Record<string, MatrixRating>;
  matrixRatedCells: Record<string, MatrixCellSpec>;
}

function loadPrefs(): Partial<PersistedPrefs> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as Partial<PersistedPrefs>;
    }
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Partial<PersistedPrefs>;
      const { matrixShowLabels: _ignored, ...rest } = legacy;
      return rest;
    }
    return {};
  } catch {
    return {};
  }
}

function savePrefs(p: PersistedPrefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // storage unavailable
  }
}

export function mountStudioApp(rootEl: HTMLElement): () => void {
  const saved = loadPrefs();
  const initialShader =
    ORC_SHADER_PRESETS.find((s) => s.id === saved.shaderId) ??
    ORC_SHADER_PRESETS.find((s) => s.id === 'dragon-heart') ??
    ORC_SHADER_PRESETS[0];
  const initialMaterial =
    ORC_MATERIAL_PRESETS.find((m) => m.id === saved.materialId) ?? ORC_MATERIAL_PRESETS[0];
  const initialAutoInterior = resolveShaderInterior(initialShader.layer);
  const initialProfile =
    MODEL_PROFILES.find((p) => p.id === saved.profile) ?? MODEL_PROFILES[0];

  const state = {
    mode: 'matrix' as WorkspaceMode,
    openCards: new Set<CardId>(),
    notation: '1d20+1d12+1d8+1d6+1d10',
    inspectDieType: (saved.inspectDieType ?? 'd20') as DieType,
    profile: initialProfile.id as ModelProfileId,
    edgeSoftness: saved.edgeSoftness ?? initialProfile.defaultEdgeSoftness,
    decalStyle: (saved.decalStyle ?? 'serif') as DecalStyleId,
    inkFinish: (saved.inkFinish ?? 'auto') as InkFinishId,
    shader: initialShader as ORCShaderPreset,
    materialOverride: initialMaterial as ORCMaterialPreset,
    interiorCore: (saved.interiorCore ?? 'auto') as InteriorCoreId,
    glassClarity: saved.glassClarity ?? initialAutoInterior.clarity,
    interiorFill: saved.interiorFill ?? initialAutoInterior.fill,
    labelVfx: (saved.labelVfx ?? 'auto') as LabelVfxId,
    symbolPack: (saved.symbolPack ?? 'numerals') as SymbolPackId,
    faceOverrides: (saved.faceOverrides ? { ...saved.faceOverrides } : {}) as Record<string, string>,
    tint: initialShader.tint,
    accent: initialShader.accent,
    glow: initialShader.glow,
    intensity: initialShader.intensity,
    params: [...initialShader.params],
    numeralColor: initialShader.numeralColor,
    numeralOutline: initialShader.numeralOutline,
    numeralDepth: 0.78,
    critSuccessHighlight: ORC_CRIT_HIGHLIGHTS[0] as ORCCritHighlight,
    critFailureHighlight: ORC_CRIT_HIGHLIGHTS[5] as ORCCritHighlight,
    throwStyle: (saved.throwStyle ?? 'tray-toss') as ThrowStyleId,
    throwScale: saved.throwScale ?? 1.0,
    throwForce: saved.throwForce ?? 1.0,
    throwSpin: saved.throwSpin ?? 1.0,
    loadedLandingMode: 'off' as LoadedLandingMode,
    loadedCustomValue: 20,
    inspectAlignMode: 'camera' as InspectAlignMode,
    inspectTopFaceLabel: '20',
    sound: initialShader.sound as DieSoundClass,
    sfxSurface: (saved.sfxSurface ?? 'felt-oak') as TraySurfaceId,
    sfxCritTheme: (saved.sfxCritTheme ?? 'heroic') as CritSfxThemeId,
    sfxMasterVolume: saved.sfxMasterVolume ?? 0.95,
    sfxReverbMix: saved.sfxReverbMix ?? 0.55,
    sfxRollChatter: saved.sfxRollChatter ?? 0.85,
    wireframe: false,
    turntable: false,
    audioEnabled: saved.audioEnabled ?? true,
    matrixRowAxis: (saved.matrixRowAxis ?? 'shaders') as MatrixRowAxis,
    matrixColAxis: (saved.matrixColAxis ?? 'single') as MatrixColAxis,
    matrixFilterGroup: (saved.matrixFilterGroup ?? 'all') as MatrixFilterGroup,
    matrixPage: 0,
    matrixSpin: false,
    matrixShowAll: saved.matrixShowAll ?? true,
    matrixShowLabels: saved.matrixShowLabels ?? false,
    swarmCount: saved.swarmCount ?? 0,
    qualityLod: (saved.qualityLod ?? 'auto') as QualityLodMode,
    perfStressLoop: false,
    matrixRatings: (saved.matrixRatings ? { ...saved.matrixRatings } : {}) as Record<string, MatrixRating>,
    matrixRatedCells: (saved.matrixRatedCells ? { ...saved.matrixRatedCells } : {}) as Record<string, MatrixCellSpec>,
  };

  diceSoundEngine.setEnabled(state.audioEnabled);
  diceSoundEngine.setSurface(state.sfxSurface);
  diceSoundEngine.setCritTheme(state.sfxCritTheme);
  diceSoundEngine.setMasterVolume(state.sfxMasterVolume);
  diceSoundEngine.setReverbMix(state.sfxReverbMix);
  diceSoundEngine.setRollChatter(state.sfxRollChatter);

  const computeCurrentMatrixGrid = () =>
    buildMatrixGrid({
      rowAxis: state.matrixRowAxis,
      colAxis: state.matrixColAxis,
      filterGroup: state.matrixFilterGroup,
      page: state.matrixPage,
      rowsPerPage: 4,
      showAll: state.matrixShowAll,
      activeShaderId: state.shader.id,
      activeProfile: state.profile,
      activeDieType: state.inspectDieType,
      activeIntensity: state.intensity,
      activeEdgeSoftness: state.edgeSoftness,
    });

  // Build root layout directly in native DOM
  rootEl.innerHTML = '';
  const appShell = document.createElement('div');
  appShell.className = 'relative w-screen h-screen overflow-hidden bg-[#0e0f13]';

  // Full-bleed direct WebGPU canvas
  const canvas = document.createElement('canvas');
  canvas.className = 'block w-full h-full cursor-grab active:cursor-grabbing touch-none';
  canvas.setAttribute('data-testid', 'dice-canvas');
  appShell.appendChild(canvas);

  // Graceful WebGPU Required notice (shown only if browser/adapter lacks WebGPU)
  const webgpuFallback = document.createElement('div');
  webgpuFallback.dataset.testid = 'webgpu-required';
  webgpuFallback.className =
    'fixed inset-x-0 top-13 bottom-0 z-15 hidden items-center justify-center p-6 bg-[#0e0f13]/96';

  const webgpuCard = document.createElement('div');
  webgpuCard.className =
    'w-full max-w-lg rounded-xl bg-[#13141a] border border-white/12 p-6 shadow-2xl space-y-4';

  const webgpuTitle = document.createElement('h1');
  webgpuTitle.className = 'text-base font-semibold tracking-tight text-[#f4f4f5]';
  webgpuTitle.textContent = 'WebGPU Graphics Adapter Required';

  const webgpuDetail = document.createElement('p');
  webgpuDetail.className = 'text-xs text-[#a1a1aa] leading-relaxed';
  webgpuDetail.textContent =
    'ORC Dice Foundry renders 100% natively on WebGPU + WGSL. Open this page in Chrome 113+, Edge 113+, Safari 26+, or Firefox Nightly with hardware WebGPU enabled.';

  const webgpuReason = document.createElement('p');
  webgpuReason.className =
    'px-3 py-2 rounded-lg bg-[#0a0b0f] border border-white/8 text-[11px] font-mono text-[#d4d4d8] break-words';

  const webgpuActions = document.createElement('div');
  webgpuActions.className = 'flex flex-wrap items-center gap-2.5 pt-1';

  const webgpuExportBtn = document.createElement('button');
  webgpuExportBtn.type = 'button';
  webgpuExportBtn.dataset.testid = 'fallback-export-btn';
  webgpuExportBtn.textContent = 'Inspect Package & Manifest';
  webgpuExportBtn.className =
    'px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#f2c96b] text-[#111216] hover:bg-[#f7d787] transition-colors cursor-pointer';

  const webgpuAgentsBtn = document.createElement('button');
  webgpuAgentsBtn.type = 'button';
  webgpuAgentsBtn.dataset.testid = 'fallback-agents-btn';
  webgpuAgentsBtn.textContent = 'Read AGENTS.md & License';
  webgpuAgentsBtn.className =
    'px-3.5 py-2 rounded-lg text-xs font-medium bg-white/8 text-[#f4f4f5] hover:bg-white/14 transition-colors cursor-pointer';

  webgpuActions.append(webgpuExportBtn, webgpuAgentsBtn);
  webgpuCard.append(webgpuTitle, webgpuDetail, webgpuReason, webgpuActions);
  webgpuFallback.appendChild(webgpuCard);
  appShell.appendChild(webgpuFallback);

  // Top Bar — strict 3-zone contract: [Brand] — [Nav links] — [1 Primary Action]
  const header = document.createElement('header');
  header.className =
    'fixed top-0 inset-x-0 z-20 flex items-center justify-between gap-6 px-5 h-13 bg-[#0e0f13]/88 border-b border-white/8';

  const brand = document.createElement('span');
  brand.className = 'text-sm font-semibold tracking-tight text-[#f4f4f5] whitespace-nowrap shrink-0';
  brand.textContent = 'ORC Dice Foundry';

  const nav = document.createElement('nav');
  nav.className = 'flex items-center gap-5';
  nav.setAttribute('aria-label', 'Workspace modes');

  const matrixNavBtn = document.createElement('button');
  matrixNavBtn.type = 'button';
  matrixNavBtn.dataset.testid = 'nav-matrix';
  matrixNavBtn.textContent = 'Matrix Grid';
  matrixNavBtn.className =
    'text-xs font-medium py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  const arenaNavBtn = document.createElement('button');
  arenaNavBtn.type = 'button';
  arenaNavBtn.dataset.testid = 'nav-arena';
  arenaNavBtn.textContent = 'Arena Throw';
  arenaNavBtn.className =
    'text-xs font-medium py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  const inspectNavBtn = document.createElement('button');
  inspectNavBtn.type = 'button';
  inspectNavBtn.dataset.testid = 'nav-inspect';
  inspectNavBtn.textContent = 'Inspect Die';
  inspectNavBtn.className =
    'text-xs font-medium py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  const exportNavBtn = document.createElement('button');
  exportNavBtn.type = 'button';
  exportNavBtn.dataset.testid = 'nav-export';
  exportNavBtn.textContent = 'Export Package';
  exportNavBtn.className =
    'text-xs font-medium py-1 border-b-2 border-transparent text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  const agentsNavBtn = document.createElement('button');
  agentsNavBtn.type = 'button';
  agentsNavBtn.dataset.testid = 'nav-agents';
  agentsNavBtn.textContent = 'AGENTS.md';
  agentsNavBtn.title = 'AI Agent Instructions, OpenRollClient Privacy & Non-Commercial License';
  agentsNavBtn.className =
    'text-xs font-medium py-1 border-b-2 border-transparent text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  nav.append(matrixNavBtn, arenaNavBtn, inspectNavBtn, exportNavBtn, agentsNavBtn);

  const primaryCtaBtn = document.createElement('button');
  primaryCtaBtn.type = 'button';
  primaryCtaBtn.dataset.testid = 'primary-cta';
  primaryCtaBtn.textContent = 'Next Page ›';
  primaryCtaBtn.className =
    'px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#f2c96b] text-[#111216] hover:bg-[#f7d787] transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  header.append(brand, nav, primaryCtaBtn);
  appShell.appendChild(header);

  // Floating HUD strip below top bar (Arena roll results or Inspect hint; hidden in Matrix mode)
  const hudWrap = document.createElement('div');
  hudWrap.dataset.testid = 'roll-hud';
  hudWrap.className =
    'fixed top-15 left-1/2 -translate-x-1/2 z-10 pointer-events-none flex items-center gap-3 px-4 py-1.5 rounded-lg bg-[#111217]/92 border border-white/10 text-xs';

  const hudLeft = document.createElement('div');
  hudLeft.className = 'flex items-center gap-2.5';
  const hudNotation = document.createElement('span');
  hudNotation.className = 'font-mono text-[#a1a1aa]';
  const hudTotal = document.createElement('span');
  hudTotal.className = 'font-mono text-sm font-semibold tabular-nums text-[#f2c96b]';
  hudLeft.append(hudNotation, hudTotal);

  const hudSep = document.createElement('span');
  hudSep.className = 'w-px h-3.5 bg-white/12';
  hudSep.setAttribute('aria-hidden', 'true');

  const hudDiceList = document.createElement('div');
  hudDiceList.className = 'flex items-center gap-2 font-mono text-[11px] tabular-nums';

  const hudInspectHint = document.createElement('div');
  hudInspectHint.className = 'hidden items-center gap-2 text-xs text-[#d4d4d8]';

  hudWrap.append(hudLeft, hudSep, hudDiceList, hudInspectHint);
  appShell.appendChild(hudWrap);

  const toStageConfig = (): StageConfig => ({
    mode: state.mode,
    inspectDieType: state.inspectDieType,
    profile: state.profile,
    edgeSoftness: state.edgeSoftness,
    decalStyle: state.decalStyle,
    inkFinish: state.inkFinish,
    shader: state.shader,
    materialOverride: state.materialOverride,
    interiorCore: state.interiorCore,
    glassClarity: state.glassClarity,
    interiorFill: state.interiorFill,
    labelVfx: state.labelVfx,
    symbolPack: state.symbolPack,
    faceOverrides: state.faceOverrides,
    tint: state.tint,
    accent: state.accent,
    glow: state.glow,
    intensity: state.intensity,
    params: state.params,
    numeralColor: state.numeralColor,
    numeralOutline: state.numeralOutline,
    numeralDepth: state.numeralDepth,
    critSuccessHighlight: state.critSuccessHighlight,
    critFailureHighlight: state.critFailureHighlight,
    throwStyle: state.throwStyle,
    throwScale: state.throwScale,
    throwForce: state.throwForce,
    throwSpin: state.throwSpin,
    loadedLandingMode: state.loadedLandingMode,
    loadedCustomValue: state.loadedCustomValue,
    inspectAlignMode: state.inspectAlignMode,
    sound: state.sound,
    wireframe: state.wireframe,
    turntable: state.turntable,
    matrixRowAxis: state.matrixRowAxis,
    matrixColAxis: state.matrixColAxis,
    matrixFilterGroup: state.matrixFilterGroup,
    matrixPage: state.matrixPage,
    matrixSpin: state.matrixSpin,
    matrixShowAll: state.matrixShowAll,
    matrixShowLabels: state.matrixShowLabels,
    swarmCount: state.swarmCount,
    qualityLod: state.qualityLod,
    perfStressLoop: state.perfStressLoop,
  });

  let lastRoll: RollSummary = {
    notation: state.notation,
    total: 0,
    modifier: 0,
    dice: [],
    settled: false,
  };

  let latestMatrixLayout: MatrixScreenLayout | null = null;

  const applyCellToInspector = (cell: MatrixCellSpec) => {
    const sh = ORC_SHADER_PRESETS.find((s) => s.id === cell.shaderId);
    if (sh) {
      state.shader = sh;
      state.tint = sh.tint;
      state.accent = sh.accent;
      state.glow = sh.glow;
      state.params = [...sh.params];
      state.numeralColor = sh.numeralColor;
      state.numeralOutline = sh.numeralOutline;
      state.sound = sh.sound;
      if (state.interiorCore === 'auto') {
        const autoInt = resolveShaderInterior(sh.layer);
        state.glassClarity = autoInt.clarity;
        state.interiorFill = autoInt.fill;
      }
    }
    state.profile = cell.profile;
    state.inspectDieType = cell.dieType;
    state.intensity = cell.intensity;
    state.edgeSoftness = cell.edgeSoftness;
    state.mode = 'inspect';
    syncAll();
  };

  const toggleCellRating = (cell: MatrixCellSpec, rating: MatrixRating) => {
    const next = { ...state.matrixRatings };
    const nextCells = { ...state.matrixRatedCells };
    if (next[cell.cellKey] === rating) {
      delete next[cell.cellKey];
      delete nextCells[cell.cellKey];
    } else {
      next[cell.cellKey] = rating;
      nextCells[cell.cellKey] = cell;
    }
    state.matrixRatings = next;
    state.matrixRatedCells = nextCells;
    syncRatingsOnly();
  };

  const bulkRateCells = (cells: MatrixCellSpec[], rating: MatrixRating) => {
    if (cells.length === 0) return;
    const allSame = cells.every((c) => state.matrixRatings[c.cellKey] === rating);
    const next = { ...state.matrixRatings };
    const nextCells = { ...state.matrixRatedCells };
    for (const c of cells) {
      if (allSame) {
        delete next[c.cellKey];
        delete nextCells[c.cellKey];
      } else {
        next[c.cellKey] = rating;
        nextCells[c.cellKey] = c;
      }
    }
    state.matrixRatings = next;
    state.matrixRatedCells = nextCells;
    syncRatingsOnly();
  };

  const matrixOverlay = new MatrixOverlayController({
    onToggleCellRating: toggleCellRating,
    onBulkRowRating: (rowIdx, rating) => {
      const cells = (latestMatrixLayout?.cells ?? [])
        .map((c) => c.cell)
        .filter((c) => c.rowIdx === rowIdx);
      bulkRateCells(cells, rating);
    },
    onBulkColRating: (colIdx, rating) => {
      const cells = (latestMatrixLayout?.cells ?? [])
        .map((c) => c.cell)
        .filter((c) => c.colIdx === colIdx);
      bulkRateCells(cells, rating);
    },
    onInspectCell: applyCellToInspector,
  });
  appShell.appendChild(matrixOverlay.getElement());

  const renderHud = () => {
    if (state.mode === 'matrix') {
      hudWrap.classList.add('hidden');
      return;
    }
    hudWrap.classList.remove('hidden');

    if (state.mode === 'inspect') {
      hudLeft.classList.add('hidden');
      hudSep.classList.add('hidden');
      hudDiceList.classList.add('hidden');
      hudInspectHint.classList.remove('hidden');
      hudInspectHint.classList.add('flex');
      hudInspectHint.innerHTML = '';
      const dSpan = document.createElement('span');
      dSpan.className = 'font-semibold text-[#f4f4f5]';
      dSpan.textContent = state.inspectDieType.toUpperCase();
      const s1 = document.createElement('span');
      s1.textContent = '·';
      s1.className = 'text-[#71717a]';
      const shSpan = document.createElement('span');
      shSpan.textContent = state.shader.name;
      const s2 = document.createElement('span');
      s2.textContent = '·';
      s2.className = 'text-[#71717a]';
      const topSpan = document.createElement('span');
      topSpan.className = 'font-mono text-[#f2c96b]';
      topSpan.textContent = `Top +Y: ${state.inspectTopFaceLabel}`;
      const s3 = document.createElement('span');
      s3.textContent = '·';
      s3.className = 'text-[#71717a]';
      const hintSpan = document.createElement('span');
      hintSpan.className = 'text-[#a1a1aa]';
      hintSpan.textContent = 'Drag to orbit · Scroll to zoom';
      hudInspectHint.append(dSpan, s1, shSpan, s2, topSpan, s3, hintSpan);
      return;
    }

    hudInspectHint.classList.add('hidden');
    hudInspectHint.classList.remove('flex');
    hudLeft.classList.remove('hidden');
    hudDiceList.classList.remove('hidden');

    if (lastRoll.dice.length === 0) {
      hudNotation.textContent = 'Tray empty';
      hudTotal.textContent = '—';
      hudSep.classList.add('hidden');
      hudDiceList.innerHTML = '';
      return;
    }

    hudNotation.textContent = lastRoll.notation;
    hudTotal.textContent = lastRoll.settled ? String(lastRoll.total) : '…';
    hudSep.classList.remove('hidden');
    hudDiceList.innerHTML = '';
    for (const d of lastRoll.dice) {
      const el = document.createElement('span');
      el.className = d.isCritSuccess
        ? 'text-[#f2c96b] font-semibold'
        : d.isCritFailure
          ? 'text-[#f87171] font-semibold'
          : 'text-[#d4d4d8]';
      el.textContent = lastRoll.settled
        ? d.displaySymbol && d.displaySymbol !== d.label
          ? `${d.dieType}:${d.displaySymbol}(${d.value})`
          : `${d.dieType}:${d.label}`
        : `${d.dieType}:·`;
      hudDiceList.appendChild(el);
    }
  };

  const engine = new DiceStageEngine(canvas, toStageConfig(), {
    onRollUpdate: (summary) => {
      lastRoll = summary;
      renderHud();
    },
    onEngineReady: (info) => {
      document.body.dataset.gpuBackend = info.backend;
      document.body.dataset.wasmReady = 'true';
    },
    onMatrixLayout: (layout) => {
      latestMatrixLayout = layout;
      const showOverlay = state.mode === 'matrix' && state.matrixShowLabels && state.swarmCount === 0 && layout !== null;
      matrixOverlay.setVisible(showOverlay);
      matrixOverlay.updateLayout(showOverlay ? layout : null, state.matrixRatings);
    },
    onPerfUpdate: (stats) => {
      dock.updatePerf(stats);
    },
    onInspectMatrixCell: (cell) => {
      applyCellToInspector(cell);
    },
    onInspectTopFace: (reading) => {
      if (state.inspectTopFaceLabel !== reading.label) {
        state.inspectTopFaceLabel = reading.label;
        syncUiOnly();
      }
    },
  });

  const persist = () => {
    savePrefs({
      shaderId: state.shader.id,
      materialId: state.materialOverride.id,
      interiorCore: state.interiorCore,
      glassClarity: state.glassClarity,
      interiorFill: state.interiorFill,
      labelVfx: state.labelVfx,
      symbolPack: state.symbolPack,
      faceOverrides: state.faceOverrides,
      profile: state.profile,
      edgeSoftness: state.edgeSoftness,
      decalStyle: state.decalStyle,
      inkFinish: state.inkFinish,
      throwStyle: state.throwStyle,
      throwScale: state.throwScale,
      throwForce: state.throwForce,
      throwSpin: state.throwSpin,
      inspectDieType: state.inspectDieType,
      audioEnabled: state.audioEnabled,
      sfxSurface: state.sfxSurface,
      sfxCritTheme: state.sfxCritTheme,
      sfxMasterVolume: state.sfxMasterVolume,
      sfxReverbMix: state.sfxReverbMix,
      sfxRollChatter: state.sfxRollChatter,
      matrixRowAxis: state.matrixRowAxis,
      matrixColAxis: state.matrixColAxis,
      matrixFilterGroup: state.matrixFilterGroup,
      matrixShowAll: state.matrixShowAll,
      matrixShowLabels: state.matrixShowLabels,
      swarmCount: state.swarmCount,
      qualityLod: state.qualityLod,
      matrixRatings: state.matrixRatings,
      matrixRatedCells: state.matrixRatedCells,
    });
  };

  const exportModal = new ExportModalController(() => {
    syncAll();
  });

  const dock = new BottomDockController({
    onToggleCard: (card) => {
      if (state.openCards.has(card)) {
        state.openCards.delete(card);
      } else {
        state.openCards.add(card);
      }
      syncUiOnly();
    },
    onCloseAllCards: () => {
      state.openCards.clear();
      syncUiOnly();
    },
    onNotationChange: (val) => {
      state.notation = val;
    },
    onThrowExpression: (expr) => {
      state.mode = 'arena';
      state.notation = expr;
      syncAll();
      engine.throwNotation(expr);
    },
    onClearTray: () => {
      engine.clearTray();
    },
    onThrowStyle: (style) => {
      state.throwStyle = style;
      syncAll();
    },
    onThrowScale: (v) => {
      state.throwScale = v;
      syncAll();
    },
    onThrowForce: (v) => {
      state.throwForce = v;
      syncAll();
    },
    onThrowSpin: (v) => {
      state.throwSpin = v;
      syncAll();
    },
    onLoadedLandingMode: (mode) => {
      state.loadedLandingMode = mode;
      syncAll();
    },
    onLoadedCustomValue: (value) => {
      state.loadedCustomValue = value;
      syncAll();
    },
    onInspectAlignMode: (mode) => {
      state.inspectAlignMode = mode;
      if (state.mode !== 'inspect') {
        state.mode = 'inspect';
      }
      syncAll();
    },
    onSelectShader: (shader) => {
      state.shader = shader;
      state.tint = shader.tint;
      state.accent = shader.accent;
      state.glow = shader.glow;
      state.intensity = shader.intensity;
      state.params = [...shader.params];
      state.numeralColor = shader.numeralColor;
      state.numeralOutline = shader.numeralOutline;
      state.sound = shader.sound;
      if (state.interiorCore === 'auto') {
        const autoInt = resolveShaderInterior(shader.layer);
        state.glassClarity = autoInt.clarity;
        state.interiorFill = autoInt.fill;
      }
      syncAll();
    },
    onSelectMaterial: (mat) => {
      state.materialOverride = mat;
      syncAll();
    },
    onSelectInteriorCore: (core) => {
      state.interiorCore = core;
      if (core === 'auto') {
        const autoInt = resolveShaderInterior(state.shader.layer);
        state.glassClarity = autoInt.clarity;
        state.interiorFill = autoInt.fill;
      } else {
        const spec = INTERIOR_CORES.find((c) => c.id === core);
        if (spec) {
          state.glassClarity = spec.defaultClarity;
          state.interiorFill = spec.defaultFill;
        }
      }
      syncAll();
    },
    onGlassClarity: (v) => {
      state.glassClarity = v;
      syncAll();
    },
    onInteriorFill: (v) => {
      state.interiorFill = v;
      syncAll();
    },
    onSelectLabelVfx: (vfx) => {
      state.labelVfx = vfx;
      syncAll();
    },
    onSelectSymbolPack: (pack) => {
      state.symbolPack = pack;
      syncAll();
    },
    onSetFaceOverride: (faceIdx, symbol) => {
      const key = String(faceIdx);
      const next = { ...state.faceOverrides };
      if (!symbol) {
        delete next[key];
      } else {
        next[key] = symbol;
      }
      state.faceOverrides = next;
      syncAll();
    },
    onClearFaceOverrides: () => {
      state.faceOverrides = {};
      syncAll();
    },
    onColorChange: (key, val) => {
      state[key] = val;
      syncAll();
    },
    onIntensity: (v) => {
      state.intensity = v;
      syncAll();
    },
    onParamChange: (idx, v) => {
      state.params[idx] = v;
      syncAll();
    },
    onSelectDieType: (dt) => {
      state.inspectDieType = dt;
      syncAll();
    },
    onSelectProfile: (profile) => {
      state.profile = profile;
      const spec = MODEL_PROFILES.find((p) => p.id === profile);
      if (spec) {
        state.edgeSoftness = spec.defaultEdgeSoftness;
      }
      syncAll();
    },
    onEdgeSoftness: (v) => {
      state.edgeSoftness = v;
      syncAll();
    },
    onSelectDecalStyle: (style) => {
      state.decalStyle = style;
      syncAll();
    },
    onSelectInkFinish: (finish) => {
      state.inkFinish = finish;
      syncAll();
    },
    onNumeralDepth: (v) => {
      state.numeralDepth = v;
      syncAll();
    },
    onSelectSound: (sound) => {
      state.sound = sound;
      const autoInt =
        state.interiorCore === 'auto' ? resolveShaderInterior(state.shader.layer) : null;
      const intMode = state.interiorCore === 'auto' ? autoInt?.mode : state.interiorCore;
      diceSoundEngine.playAudition(
        'die-to-die',
        sound,
        state.throwStyle,
        state.inspectDieType,
        intMode,
        autoInt?.viscosity ?? 0.4,
      );
      syncAll();
    },
    onSelectSfxSurface: (surface) => {
      state.sfxSurface = surface;
      diceSoundEngine.setSurface(surface);
      diceSoundEngine.playAudition('floor', state.sound, state.throwStyle, state.inspectDieType);
      syncUiOnly();
      persist();
    },
    onSelectSfxCritTheme: (theme) => {
      state.sfxCritTheme = theme;
      diceSoundEngine.setCritTheme(theme);
      diceSoundEngine.playCritChime(true);
      syncUiOnly();
      persist();
    },
    onSfxMasterVolume: (v) => {
      state.sfxMasterVolume = v;
      diceSoundEngine.setMasterVolume(v);
      syncUiOnly();
      persist();
    },
    onSfxReverbMix: (v) => {
      state.sfxReverbMix = v;
      diceSoundEngine.setReverbMix(v);
      syncUiOnly();
      persist();
    },
    onSfxRollChatter: (v) => {
      state.sfxRollChatter = v;
      diceSoundEngine.setRollChatter(v);
      syncUiOnly();
      persist();
    },
    onAuditionSfx: (kind: AuditionSfxKind) => {
      const autoInt =
        state.interiorCore === 'auto' ? resolveShaderInterior(state.shader.layer) : null;
      const intMode = state.interiorCore === 'auto' ? autoInt?.mode : state.interiorCore;
      diceSoundEngine.playAudition(
        kind,
        state.sound,
        state.throwStyle,
        state.inspectDieType,
        intMode,
        autoInt?.viscosity ?? 0.4,
      );
    },
    onSelectCritHighlight: (crit) => {
      state.critSuccessHighlight = crit;
      syncAll();
    },
    onToggleWireframe: () => {
      state.wireframe = !state.wireframe;
      syncAll();
    },
    onToggleTurntable: () => {
      state.turntable = !state.turntable;
      syncAll();
    },
    onFocusFace: (faceIdx) => {
      if (state.mode !== 'inspect') {
        state.mode = 'inspect';
        syncAll();
      }
      engine.focusInspectFace(faceIdx);
    },
    onToggleAudio: () => {
      state.audioEnabled = !state.audioEnabled;
      diceSoundEngine.setEnabled(state.audioEnabled);
      syncUiOnly();
      persist();
    },
    onResetCamera: () => {
      engine.resetCamera();
    },
    onMatrixRowAxis: (axis) => {
      state.matrixRowAxis = axis;
      state.matrixPage = 0;
      if (state.mode !== 'matrix') state.mode = 'matrix';
      syncAll();
    },
    onMatrixColAxis: (axis) => {
      state.matrixColAxis = axis;
      if (state.mode !== 'matrix') state.mode = 'matrix';
      syncAll();
    },
    onMatrixFilterGroup: (group) => {
      state.matrixFilterGroup = group;
      state.matrixPage = 0;
      if (state.mode !== 'matrix') state.mode = 'matrix';
      syncAll();
    },
    onMatrixPage: (page) => {
      state.matrixPage = page;
      if (state.mode !== 'matrix') state.mode = 'matrix';
      syncAll();
    },
    onMatrixToggleSpin: () => {
      state.matrixSpin = !state.matrixSpin;
      syncAll();
    },
    onMatrixToggleShowAll: (showAll) => {
      state.matrixShowAll = showAll;
      state.swarmCount = 0;
      state.matrixPage = 0;
      if (state.mode !== 'matrix') state.mode = 'matrix';
      syncAll();
    },
    onMatrixToggleLabels: () => {
      state.matrixShowLabels = !state.matrixShowLabels;
      syncAll();
    },
    onSwarmCount: (count) => {
      state.swarmCount = count;
      if (state.mode !== 'matrix') state.mode = 'matrix';
      syncAll();
    },
    onMatrixTumbleAll: () => {
      if (state.mode !== 'matrix') {
        state.mode = 'matrix';
        syncAll();
      }
      engine.tumbleMatrixDice();
    },
    onMatrixRegrid: () => {
      engine.regridMatrixDice();
    },
    onQualityLod: (lod) => {
      state.qualityLod = lod;
      syncAll();
    },
    onTogglePerfStressLoop: () => {
      state.perfStressLoop = !state.perfStressLoop;
      syncAll();
    },
    onApplyRatedCell: applyCellToInspector,
    onRemoveRating: (cellKey) => {
      const next = { ...state.matrixRatings };
      const nextCells = { ...state.matrixRatedCells };
      delete next[cellKey];
      delete nextCells[cellKey];
      state.matrixRatings = next;
      state.matrixRatedCells = nextCells;
      syncRatingsOnly();
    },
    onClearRatings: () => {
      state.matrixRatings = {};
      state.matrixRatedCells = {};
      syncRatingsOnly();
    },
  });

  appShell.appendChild(dock.getElement());
  appShell.appendChild(exportModal.getElement());
  rootEl.appendChild(appShell);

  const syncTopNav = () => {
    const activeCls =
      'text-xs font-semibold py-1 border-b-2 border-[#f2c96b] text-[#f4f4f5] whitespace-nowrap shrink-0 cursor-pointer';
    const idleCls =
      'text-xs font-medium py-1 border-b-2 border-transparent text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors whitespace-nowrap shrink-0 cursor-pointer';
    const modalOpen = exportModal.isVisible();
    const onAgentsTab = modalOpen && exportModal.getActiveTab() === 'agents';
    matrixNavBtn.className = !modalOpen && state.mode === 'matrix' ? activeCls : idleCls;
    arenaNavBtn.className = !modalOpen && state.mode === 'arena' ? activeCls : idleCls;
    inspectNavBtn.className = !modalOpen && state.mode === 'inspect' ? activeCls : idleCls;
    exportNavBtn.className = modalOpen && !onAgentsTab ? activeCls : idleCls;
    agentsNavBtn.className = onAgentsTab ? activeCls : idleCls;

    const grid = computeCurrentMatrixGrid();
    primaryCtaBtn.textContent =
      state.mode === 'matrix'
        ? state.swarmCount > 0 || grid.totalPages <= 1
          ? 'Tumble All'
          : 'Next Page ›'
        : 'Roll Dice';
  };

  const syncUiOnly = () => {
    const grid = computeCurrentMatrixGrid();
    state.matrixPage = grid.page;
    syncTopNav();
    renderHud();
    const showOverlay = state.mode === 'matrix' && state.matrixShowLabels && state.swarmCount === 0;
    matrixOverlay.setVisible(showOverlay);
    if (showOverlay && latestMatrixLayout) {
      matrixOverlay.updateLayout(latestMatrixLayout, state.matrixRatings);
    }
    dock.sync({ ...state, matrixGrid: grid });
  };

  const syncRatingsOnly = () => {
    matrixOverlay.updateRatings(state.matrixRatings);
    syncUiOnly();
    persist();
  };

  const syncAll = () => {
    syncUiOnly();
    engine.updateConfig(toStageConfig());
    persist();
  };

  matrixNavBtn.addEventListener('click', () => {
    exportModal.close();
    state.mode = 'matrix';
    syncAll();
  });

  arenaNavBtn.addEventListener('click', () => {
    exportModal.close();
    state.mode = 'arena';
    syncAll();
  });

  inspectNavBtn.addEventListener('click', () => {
    exportModal.close();
    state.mode = 'inspect';
    syncAll();
  });

  const buildExportContext = () => ({
    dieType: state.inspectDieType,
    profile: state.profile,
    decalStyle: state.decalStyle,
    interiorCore: state.interiorCore,
    labelVfx: state.labelVfx,
    faceOverrides: state.faceOverrides,
    shader: state.shader,
    materialOverride: state.materialOverride,
    tint: state.tint,
    accent: state.accent,
    glow: state.glow,
    intensity: state.intensity,
    params: state.params,
    numeralColor: state.numeralColor,
    numeralOutline: state.numeralOutline,
    numeralDepth: state.numeralDepth,
    throwScale: state.throwScale,
    sound: state.sound,
    onExportGlb: () => engine.exportCurrentDieGlb(),
  });

  exportNavBtn.addEventListener('click', () => {
    exportModal.open(buildExportContext(), 'manifest-pkg');
    syncTopNav();
  });

  agentsNavBtn.addEventListener('click', () => {
    exportModal.open(buildExportContext(), 'agents');
    syncTopNav();
  });

  webgpuExportBtn.addEventListener('click', () => {
    exportModal.open(buildExportContext(), 'manifest-pkg');
    syncTopNav();
  });

  webgpuAgentsBtn.addEventListener('click', () => {
    exportModal.open(buildExportContext(), 'agents');
    syncTopNav();
  });

  primaryCtaBtn.addEventListener('click', () => {
    exportModal.close();
    if (state.mode === 'matrix') {
      const grid = computeCurrentMatrixGrid();
      if (state.swarmCount === 0 && grid.totalPages > 1) {
        state.matrixPage = (grid.page + 1) % grid.totalPages;
        syncAll();
      } else {
        engine.tumbleMatrixDice();
      }
      return;
    }
    state.mode = 'arena';
    syncAll();
    engine.throwNotation(state.notation || '1d20+1d12+1d8+1d6+1d10');
  });

  const onKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
      return;
    }
    if (e.code === 'Escape') {
      if (exportModal.isVisible()) {
        exportModal.close();
        return;
      }
      if (state.openCards.size > 0) {
        state.openCards.clear();
        syncUiOnly();
        return;
      }
    }
    if (e.code === 'Space' && !exportModal.isVisible()) {
      e.preventDefault();
      if (state.mode === 'matrix') {
        engine.tumbleMatrixDice();
      } else {
        state.mode = 'arena';
        syncAll();
        engine.throwNotation(state.notation || '1d20+1d12+1d8+1d6+1d10');
      }
    } else if ((e.key === 'g' || e.key === 'G') && state.mode === 'matrix' && !exportModal.isVisible()) {
      engine.regridMatrixDice();
    } else if ((e.key === 'l' || e.key === 'L') && state.mode === 'matrix' && !exportModal.isVisible()) {
      state.matrixShowLabels = !state.matrixShowLabels;
      syncAll();
    } else if ((e.key === 'r' || e.key === 'R') && !exportModal.isVisible()) {
      engine.resetCamera();
    } else if ((e.key === 'h' || e.key === 'H') && !exportModal.isVisible()) {
      if (state.openCards.size > 0) {
        state.openCards.clear();
      } else {
        state.openCards.add(state.mode === 'matrix' ? 'matrix' : 'shaders');
      }
      syncUiOnly();
    } else if (state.mode === 'matrix' && !exportModal.isVisible()) {
      if (e.code === 'ArrowRight') {
        const grid = computeCurrentMatrixGrid();
        if (grid.totalPages > 1) {
          state.matrixPage = (grid.page + 1) % grid.totalPages;
          syncAll();
        }
      } else if (e.code === 'ArrowLeft') {
        const grid = computeCurrentMatrixGrid();
        if (grid.totalPages > 1) {
          state.matrixPage = (grid.page - 1 + grid.totalPages) % grid.totalPages;
          syncAll();
        }
      }
    }
  };
  window.addEventListener('keydown', onKeyDown);

  // Initial DOM sync & async WASM + WebGPU boot
  syncAll();
  engine.init().catch((err) => {
    const isWebGpuMissing =
      err instanceof WebGPURequiredError ||
      (err instanceof Error && err.name === 'WebGPURequiredError');
    document.body.dataset.gpuBackend = 'unavailable';
    webgpuReason.textContent = err instanceof Error ? err.message : String(err);
    webgpuFallback.classList.remove('hidden');
    webgpuFallback.classList.add('flex');
    hudWrap.classList.add('hidden');
    matrixOverlay.setVisible(false);
    if (!isWebGpuMissing) {
      console.error('Failed to initialize ORC Dice Foundry WebGPU/WASM engine:', err);
    }
  });

  return () => {
    window.removeEventListener('keydown', onKeyDown);
    engine.dispose();
  };
}
