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
  SetsGridScreenLayout,
  StageConfig,
  WorkspaceMode,
} from '../diceStageEngine';
import {
  DecalStyleId,
  DiceAppearEffectId,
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
  TowerThemeId,
  TrayMorphWeights,
  WebGPURequiredError,
  getTowerTheme,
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
import { BottomDockController, CardId, MatPosePresetId } from './bottomDock';
import { ExportModalController } from './exportModal';
import { MatrixOverlayController } from './matrixOverlay';
import { SetsGridOverlayController } from './setsGridOverlay';
import {
  SETS_GRID_STORAGE_KEY,
  SetsGridSnapshot,
  buildSetsGridSnapshot,
  deserializeSetsGrid,
  serializeSetsGrid,
} from '../setsGrid';
import { OrcParityStage } from '../parityStage';
import {
  ParityViewMode,
  ParityWorkbenchController,
  serializeOrcTheme,
} from './parityWorkbench';
import { EDiceStinger, type OrcPolyhedronKind } from '../../../orc-portable';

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
  setsGridFilterGroup: MatrixFilterGroup;
  swarmCount: number;
  qualityLod: QualityLodMode;
  appearEffect: DiceAppearEffectId;
  towerTheme: TowerThemeId;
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

function loadSavedSetsGridSnapshot(): SetsGridSnapshot | null {
  try {
    const raw = localStorage.getItem(SETS_GRID_STORAGE_KEY);
    if (!raw) return null;
    return deserializeSetsGrid(raw);
  } catch {
    return null;
  }
}

function saveSetsGridSnapshot(snapshot: SetsGridSnapshot) {
  try {
    localStorage.setItem(SETS_GRID_STORAGE_KEY, serializeSetsGrid(snapshot, false));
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

  const restoredSetsSnapshot = loadSavedSetsGridSnapshot();
  const initialSetsFilterGroup = (
    restoredSetsSnapshot?.layout.filterGroup ??
    saved.setsGridFilterGroup ??
    'all'
  ) as MatrixFilterGroup;
  const initialSetsSnapshot: SetsGridSnapshot =
    restoredSetsSnapshot ??
    buildSetsGridSnapshot({
      filterGroup: initialSetsFilterGroup,
      profile: initialProfile.id as ModelProfileId,
      edgeSoftness: saved.edgeSoftness ?? initialProfile.defaultEdgeSoftness,
      decalStyle: (saved.decalStyle ?? 'serif') as DecalStyleId,
      symbolPack: (saved.symbolPack ?? 'numerals') as SymbolPackId,
    });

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
    setsGridFilterGroup: initialSetsFilterGroup,
    setsGridShowLabels: false,
    setsGridSpin: false,
    setsGridSnapshot: initialSetsSnapshot,
    swarmCount: saved.swarmCount ?? 0,
    qualityLod: (saved.qualityLod ?? 'auto') as QualityLodMode,
    perfStressLoop: false,
    appearEffect: (saved.appearEffect ?? 'auto') as DiceAppearEffectId,
    towerTheme: getTowerTheme(saved.towerTheme).id,
    trayVisible: true,
    trayMorph: { openFlat: 0, bendCurl: 0, placeLift: 0, cornerRelax: 0 } as TrayMorphWeights,
    diceVisible: true,
    cinematicOrbit: false,
    matrixRatings: (saved.matrixRatings ? { ...saved.matrixRatings } : {}) as Record<string, MatrixRating>,
    matrixRatedCells: (saved.matrixRatedCells ? { ...saved.matrixRatedCells } : {}) as Record<string, MatrixCellSpec>,
    parityActive: false,
    parityViewMode: 'split' as ParityViewMode,
    webgpuUnavailable: false,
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

  const webgpuParityBtn = document.createElement('button');
  webgpuParityBtn.type = 'button';
  webgpuParityBtn.dataset.testid = 'fallback-parity-btn';
  webgpuParityBtn.textContent = 'Open ORC Parity Workbench (TSL)';
  webgpuParityBtn.className =
    'px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#38bdf8] text-[#090b10] hover:bg-[#7dd3fc] transition-colors cursor-pointer';

  webgpuActions.append(webgpuParityBtn, webgpuExportBtn, webgpuAgentsBtn);
  webgpuCard.append(webgpuTitle, webgpuDetail, webgpuReason, webgpuActions);
  webgpuFallback.appendChild(webgpuCard);
  appShell.appendChild(webgpuFallback);

  // ORC Parity Split / TSL Canvas Pane (Three.js 0.187 WebGPURenderer with automatic WebGL2 TSL fallback)
  const parityPane = document.createElement('div');
  parityPane.dataset.testid = 'parity-pane';
  parityPane.className = 'fixed top-13 bottom-0 right-0 left-1/2 z-14 hidden bg-[#0d0f15] border-l border-white/12';

  const parityCanvas = document.createElement('canvas');
  parityCanvas.dataset.testid = 'parity-canvas';
  parityCanvas.className = 'block w-full h-full cursor-grab active:cursor-grabbing touch-none';
  parityPane.appendChild(parityCanvas);

  const parityPaneLabel = document.createElement('div');
  parityPaneLabel.className =
    'pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#0e0f14]/90 border border-[#38bdf8]/35 text-[11px] font-mono text-[#bae6fd]';
  parityPaneLabel.textContent = 'ORC Parity · Instanced TSL';
  parityPane.appendChild(parityPaneLabel);

  const originalPaneLabel = document.createElement('div');
  originalPaneLabel.dataset.testid = 'original-pane-label';
  originalPaneLabel.className =
    'pointer-events-none fixed top-16 left-3 z-16 hidden px-2.5 py-1 rounded-md bg-[#0e0f14]/90 border border-[#f2c96b]/35 text-[11px] font-mono text-[#fde68a]';
  originalPaneLabel.textContent = 'Original · Native WebGPU WGSL';

  appShell.append(parityPane, originalPaneLabel);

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

  const setsGridNavBtn = document.createElement('button');
  setsGridNavBtn.type = 'button';
  setsGridNavBtn.dataset.testid = 'nav-sets-grid';
  setsGridNavBtn.textContent = 'Sets Grid';
  setsGridNavBtn.title = `All ${ORC_SHADER_PRESETS.length} dice sets (7 shapes each = ${ORC_SHADER_PRESETS.length * 7} dice) with interactive 3D Tumble buttons`;
  setsGridNavBtn.className =
    'text-xs font-medium py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  const arenaNavBtn = document.createElement('button');
  arenaNavBtn.type = 'button';
  arenaNavBtn.dataset.testid = 'nav-arena';
  arenaNavBtn.textContent = 'Arena Throw';
  arenaNavBtn.className =
    'text-xs font-medium py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  const towerNavBtn = document.createElement('button');
  towerNavBtn.type = 'button';
  towerNavBtn.dataset.testid = 'nav-tower';
  towerNavBtn.textContent = 'Dice Tower';
  towerNavBtn.title = 'Gothic Royal Purple Velvet 3D Dice Tower with interior baffles and live Q/E style switching';
  towerNavBtn.className =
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

  const parityNavBtn = document.createElement('button');
  parityNavBtn.type = 'button';
  parityNavBtn.dataset.testid = 'nav-parity';
  parityNavBtn.textContent = 'ORC Parity';
  parityNavBtn.title = 'Side-by-Side Original vs. Three.js 0.187 TSL Instanced ORC Parity Workbench';
  parityNavBtn.className =
    'text-xs font-medium py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  nav.append(matrixNavBtn, setsGridNavBtn, arenaNavBtn, towerNavBtn, inspectNavBtn, parityNavBtn, exportNavBtn, agentsNavBtn);

  const primaryCtaBtn = document.createElement('button');
  primaryCtaBtn.type = 'button';
  primaryCtaBtn.dataset.testid = 'primary-cta';
  primaryCtaBtn.textContent = 'Next Page ›';
  primaryCtaBtn.className =
    'px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#f2c96b] text-[#111216] hover:bg-[#f7d787] transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  header.append(brand, nav, primaryCtaBtn);
  appShell.appendChild(header);

  // Floating HUD strip below top bar (Arena/Tower roll results + live Q/E style switcher or Inspect hint)
  const hudWrap = document.createElement('div');
  hudWrap.dataset.testid = 'roll-hud';
  hudWrap.className =
    'fixed top-15 left-1/2 -translate-x-1/2 z-10 pointer-events-auto flex items-center gap-3 px-4 py-1.5 rounded-lg bg-[#111217]/92 border border-white/10 text-xs max-w-[92vw]';

  const hudLeft = document.createElement('div');
  hudLeft.className = 'flex items-center gap-2.5 shrink-0';
  const hudNotation = document.createElement('span');
  hudNotation.className = 'font-mono text-[#a1a1aa]';
  const hudTotal = document.createElement('span');
  hudTotal.className = 'font-mono text-sm font-semibold tabular-nums text-[#f2c96b]';
  hudLeft.append(hudNotation, hudTotal);

  const hudSep = document.createElement('span');
  hudSep.className = 'w-px h-3.5 bg-white/12 shrink-0';
  hudSep.setAttribute('aria-hidden', 'true');

  const hudDiceList = document.createElement('div');
  hudDiceList.className = 'flex items-center gap-2 font-mono text-[11px] tabular-nums';

  const hudInspectHint = document.createElement('div');
  hudInspectHint.className = 'hidden items-center gap-2 text-xs text-[#d4d4d8]';

  const hudStyleSep = document.createElement('span');
  hudStyleSep.className = 'w-px h-3.5 bg-white/12 shrink-0';
  hudStyleSep.setAttribute('aria-hidden', 'true');

  const hudStyleWrap = document.createElement('div');
  hudStyleWrap.className = 'flex items-center gap-1.5 shrink-0';

  const hudStylePrevBtn = document.createElement('button');
  hudStylePrevBtn.type = 'button';
  hudStylePrevBtn.dataset.testid = 'hud-style-prev';
  hudStylePrevBtn.setAttribute('aria-label', 'Previous dice style (Q or Left Arrow)');
  hudStylePrevBtn.title = 'Previous dice style (Q / ←) — switches live mid-roll';
  hudStylePrevBtn.textContent = '‹ Q';
  hudStylePrevBtn.className =
    'px-1.5 py-0.5 rounded bg-white/8 hover:bg-[#f2c96b] hover:text-[#111216] text-[10px] font-mono font-semibold text-[#d4d4d8] transition-colors cursor-pointer';

  const hudStyleName = document.createElement('span');
  hudStyleName.dataset.testid = 'hud-style-name';
  hudStyleName.className =
    'font-medium text-[#f4f4f5] text-[11px] whitespace-nowrap max-w-[175px] truncate tabular-nums';

  const hudStyleNextBtn = document.createElement('button');
  hudStyleNextBtn.type = 'button';
  hudStyleNextBtn.dataset.testid = 'hud-style-next';
  hudStyleNextBtn.setAttribute('aria-label', 'Next dice style (E or Right Arrow)');
  hudStyleNextBtn.title = 'Next dice style (E / →) — switches live mid-roll';
  hudStyleNextBtn.textContent = 'E ›';
  hudStyleNextBtn.className =
    'px-1.5 py-0.5 rounded bg-white/8 hover:bg-[#f2c96b] hover:text-[#111216] text-[10px] font-mono font-semibold text-[#d4d4d8] transition-colors cursor-pointer';

  hudStyleWrap.append(hudStylePrevBtn, hudStyleName, hudStyleNextBtn);

  hudWrap.append(hudLeft, hudSep, hudDiceList, hudInspectHint, hudStyleSep, hudStyleWrap);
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
    setsGridFilterGroup: state.setsGridFilterGroup,
    setsGridShowLabels: state.setsGridShowLabels,
    setsGridSpin: state.setsGridSpin,
    swarmCount: state.swarmCount,
    qualityLod: state.qualityLod,
    perfStressLoop: state.perfStressLoop,
    appearEffect: state.appearEffect,
    towerTheme: state.towerTheme,
    cinematicOrbit: state.cinematicOrbit,
  });

  let lastRoll: RollSummary = {
    notation: state.notation,
    total: 0,
    modifier: 0,
    dice: [],
    settled: false,
  };

  let latestMatrixLayout: MatrixScreenLayout | null = null;
  let latestSetsLayout: SetsGridScreenLayout | null = null;

  const inspectShaderById = (shaderId: string, dieType: DieType) => {
    const sh = ORC_SHADER_PRESETS.find((s) => s.id === shaderId);
    if (sh) {
      state.shader = sh;
      state.tint = sh.tint;
      state.accent = sh.accent;
      state.glow = sh.glow;
      state.intensity = sh.intensity;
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
    state.inspectDieType = dieType;
    state.mode = 'inspect';
    syncAll();
  };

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

  const setsGridOverlay = new SetsGridOverlayController({
    onTumbleSet: (setIndex) => {
      engine.tumbleSingleSet(setIndex);
    },
    onInspectSet: inspectShaderById,
    onFocusSet: (setIndex) => {
      engine.focusCameraOnSet(setIndex);
    },
  });
  appShell.appendChild(setsGridOverlay.getElement());

  const renderHud = () => {
    if (state.parityActive || state.mode === 'matrix' || state.mode === 'sets-grid') {
      hudWrap.classList.add('hidden');
      return;
    }
    hudWrap.classList.remove('hidden');

    const shIdx = ORC_SHADER_PRESETS.findIndex((s) => s.id === state.shader.id);
    hudStyleName.textContent = `${shIdx >= 0 ? shIdx + 1 : 1}/${ORC_SHADER_PRESETS.length} · ${state.shader.name}`;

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
      hudInspectHint.append(dSpan, s2, topSpan, s3, hintSpan);
      return;
    }

    hudInspectHint.classList.add('hidden');
    hudInspectHint.classList.remove('flex');
    hudLeft.classList.remove('hidden');
    hudDiceList.classList.remove('hidden');

    if (lastRoll.dice.length === 0) {
      hudNotation.textContent = state.mode === 'tower' ? 'Tower ready' : 'Tray empty';
      hudTotal.textContent = '—';
      hudSep.classList.add('hidden');
      hudDiceList.innerHTML = '';
      return;
    }

    hudNotation.textContent = state.mode === 'tower' ? `Tower · ${lastRoll.notation}` : lastRoll.notation;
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
    onSetsGridLayout: (layout) => {
      latestSetsLayout = layout;
      const active = state.mode === 'sets-grid' && layout !== null;
      setsGridOverlay.setState(active, state.setsGridShowLabels);
      setsGridOverlay.updateLayout(active ? layout : null);
    },
    onSetsGridSnapshot: (snapshot) => {
      state.setsGridSnapshot = snapshot;
      saveSetsGridSnapshot(snapshot);
      syncUiOnly();
    },
    onPerfUpdate: (stats) => {
      dock.updatePerf(stats);
    },
    onInspectMatrixCell: (cell) => {
      applyCellToInspector(cell);
    },
    onInspectSet: (shaderId, dieType) => {
      inspectShaderById(shaderId, dieType);
    },
    onInspectTopFace: (reading) => {
      if (state.inspectTopFaceLabel !== reading.label) {
        state.inspectTopFaceLabel = reading.label;
        syncUiOnly();
      }
    },
    onCinematicOrbitChange: (active) => {
      if (state.cinematicOrbit !== active) {
        state.cinematicOrbit = active;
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
      setsGridFilterGroup: state.setsGridFilterGroup,
      swarmCount: state.swarmCount,
      qualityLod: state.qualityLod,
      appearEffect: state.appearEffect,
      towerTheme: state.towerTheme,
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
      if (state.mode !== 'arena' && state.mode !== 'tower') {
        state.mode = 'arena';
      }
      state.trayVisible = true;
      state.diceVisible = true;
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
    onSelectAppearEffect: (effect) => {
      state.appearEffect = effect;
      state.diceVisible = true;
      syncAll();
      engine.replayDiceAppear();
    },
    onSelectTowerTheme: (themeId) => {
      state.towerTheme = getTowerTheme(themeId).id;
      if (state.mode !== 'tower' && state.mode !== 'arena' && state.mode !== 'inspect') {
        state.mode = 'tower';
      }
      state.trayVisible = true;
      syncAll();
    },
    onPairThemeDie: () => {
      const theme = getTowerTheme(state.towerTheme);
      const paired = ORC_SHADER_PRESETS.find((s) => s.id === theme.recommendedDiceIds[0]);
      if (!paired) return;
      state.shader = paired;
      state.tint = paired.tint;
      state.accent = paired.accent;
      state.glow = paired.glow;
      state.intensity = paired.intensity;
      state.params = [...paired.params];
      state.numeralColor = paired.numeralColor;
      state.numeralOutline = paired.numeralOutline;
      state.sound = paired.sound;
      if (state.interiorCore === 'auto') {
        const autoInt = resolveShaderInterior(paired.layer);
        state.glassClarity = autoInt.clarity;
        state.interiorFill = autoInt.fill;
      }
      state.diceVisible = true;
      syncAll();
      engine.replayDiceAppear();
    },
    onPreRollUnfold: () => {
      if (state.mode !== 'arena' && state.mode !== 'tower') {
        state.mode = 'arena';
      }
      state.trayVisible = true;
      state.trayMorph = { openFlat: 0, bendCurl: 0, placeLift: 0, cornerRelax: 0 };
      state.diceVisible = true;
      syncAll();
      engine.triggerPreRollSequence(state.notation || '1d20+1d12+1d8+1d6+1d10');
    },
    onPlayPlaceMat: () => {
      if (state.mode !== 'arena' && state.mode !== 'inspect') {
        state.mode = 'arena';
        syncAll();
      }
      state.trayVisible = true;
      state.trayMorph = { openFlat: 0, bendCurl: 0, placeLift: 0, cornerRelax: 0 };
      syncUiOnly();
      engine.playPlaceMatAnimation();
    },
    onMatPosePreset: (pose: MatPosePresetId) => {
      if (state.mode !== 'arena' && state.mode !== 'inspect') {
        state.mode = 'arena';
        syncAll();
      }
      state.trayVisible = true;
      engine.setMatPosePreset(pose);
      state.trayMorph = engine.getTrayMorph();
      syncUiOnly();
    },
    onTrayMorphChange: (partial: Partial<TrayMorphWeights>) => {
      if (state.mode !== 'arena' && state.mode !== 'inspect') {
        state.mode = 'arena';
        syncAll();
      }
      state.trayVisible = true;
      engine.setTrayMorph(partial);
      state.trayMorph = engine.getTrayMorph();
      syncUiOnly();
    },
    onToggleTrayVisible: () => {
      if (state.mode !== 'arena' && state.mode !== 'tower') {
        state.mode = 'arena';
        state.trayVisible = true;
        state.trayMorph = { openFlat: 0, bendCurl: 0, placeLift: 0, cornerRelax: 0 };
        syncAll();
        engine.setTrayVisible(true);
        return;
      }
      state.trayVisible = !state.trayVisible;
      if (state.trayVisible) {
        state.trayMorph = { openFlat: 0, bendCurl: 0, placeLift: 0, cornerRelax: 0 };
      }
      syncUiOnly();
      engine.setTrayVisible(state.trayVisible);
    },
    onToggleDiceVisible: () => {
      state.diceVisible = !state.diceVisible;
      syncUiOnly();
      engine.setDiceVisible(state.diceVisible);
    },
    onReplayDiceAppear: () => {
      state.diceVisible = true;
      syncUiOnly();
      engine.replayDiceAppear();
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
    onToggleCinematicOrbit: () => {
      state.cinematicOrbit = !state.cinematicOrbit;
      syncAll();
    },
    onResetCamera: () => {
      if (state.cinematicOrbit) {
        state.cinematicOrbit = false;
        syncAll();
      }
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
    onSetsGridFilterGroup: (group) => {
      state.setsGridFilterGroup = group;
      if (state.mode !== 'sets-grid') state.mode = 'sets-grid';
      state.setsGridSnapshot = buildSetsGridSnapshot({
        filterGroup: group,
        profile: state.profile,
        edgeSoftness: state.edgeSoftness,
        decalStyle: state.decalStyle,
        symbolPack: state.symbolPack,
      });
      syncAll();
    },
    onSetsGridTumbleAll: () => {
      if (state.mode !== 'sets-grid') {
        state.mode = 'sets-grid';
        syncAll();
      }
      engine.tumbleAllSets();
    },
    onSetsGridTumbleSet: (setIndex) => {
      if (state.mode !== 'sets-grid') {
        state.mode = 'sets-grid';
        syncAll();
      }
      engine.tumbleSingleSet(setIndex);
    },
    onSetsGridRegrid: () => {
      engine.regridAllSets();
    },
    onSetsGridToggleLabels: () => {
      state.setsGridShowLabels = !state.setsGridShowLabels;
      syncAll();
    },
    onSetsGridToggleSpin: () => {
      state.setsGridSpin = !state.setsGridSpin;
      syncAll();
    },
    onSetsGridFocusSet: (setIndex) => {
      if (state.mode !== 'sets-grid') {
        state.mode = 'sets-grid';
        syncAll();
      }
      engine.focusCameraOnSet(setIndex);
    },
    onSetsGridCopyJson: async () => {
      const snap =
        state.mode === 'sets-grid' ? engine.exportSetsGridSnapshot() : state.setsGridSnapshot;
      state.setsGridSnapshot = snap;
      const json = serializeSetsGrid(snap, true);
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(json);
          return true;
        }
      } catch {
        // Fallback below
      }
      try {
        const ta = document.createElement('textarea');
        ta.value = json;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch {
        return false;
      }
    },
    onSetsGridDownloadJson: () => {
      const snap =
        state.mode === 'sets-grid' ? engine.exportSetsGridSnapshot() : state.setsGridSnapshot;
      state.setsGridSnapshot = snap;
      const json = serializeSetsGrid(snap, true);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `orc-dice-sets-grid-${snap.layout.totalSets}x7.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
    onSetsGridImportJson: (rawJson) => {
      const parsed = deserializeSetsGrid(rawJson);
      if (!parsed) {
        return { ok: false, message: 'Invalid Sets Grid JSON (expected schema v1.0.0 orc-dice-sets-grid).' };
      }
      state.setsGridFilterGroup = parsed.layout.filterGroup;
      state.setsGridSnapshot = parsed;
      if (state.mode !== 'sets-grid') {
        state.mode = 'sets-grid';
      }
      saveSetsGridSnapshot(parsed);
      syncAll();
      engine.restoreSetsGridSnapshot(parsed);
      return {
        ok: true,
        message: `Restored ${parsed.layout.totalSets} sets (${parsed.layout.totalDice} dice, ${parsed.totalRolls} rolls).`,
      };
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

  // ORC Parity Stage + Workbench Dock
  let parityWorkbench!: ParityWorkbenchController;
  const parityStage = new OrcParityStage(parityCanvas, state.shader.id, (pState) => {
    parityWorkbench.sync(pState);
  });

  const applyThemeFromParity = (themeId: string) => {
    const sh = ORC_SHADER_PRESETS.find((s) => s.id === themeId);
    if (sh) {
      state.shader = sh;
      state.tint = sh.tint;
      state.accent = sh.accent;
      state.glow = sh.glow;
      state.intensity = sh.intensity;
      state.params = [...sh.params];
      state.numeralColor = sh.numeralColor;
      state.numeralOutline = sh.numeralOutline;
      state.sound = sh.sound;
      if (state.interiorCore === 'auto') {
        const autoInt = resolveShaderInterior(sh.layer);
        state.glassClarity = autoInt.clarity;
        state.interiorFill = autoInt.fill;
      }
      engine.updateConfig(toStageConfig());
      schedulePersist();
    }
    parityStage.setTheme(themeId);
  };

  parityWorkbench = new ParityWorkbenchController({
    onViewModeChange: (vm) => {
      state.parityViewMode = vm;
      parityWorkbench.setViewMode(vm);
      syncParityLayout();
    },
    onPolyhedronChange: (kind: OrcPolyhedronKind) => {
      parityStage.setPolyhedron(kind);
      if (kind !== 'coin') {
        state.inspectDieType = kind;
        engine.updateConfig(toStageConfig());
      }
    },
    onGeometryModeChange: (gm) => parityStage.setGeometryMode(gm),
    onThemeChange: applyThemeFromParity,
    onTranslucentChange: (enabled) => parityStage.setTranslucent(enabled),
    onReducedMotionChange: (enabled) => parityStage.setReducedMotion(enabled),
    onPlayPauseToggle: () => {
      const cur = parityStage.getState();
      if (!cur.playing && cur.progress >= 0.99) {
        parityStage.reroll();
      } else {
        parityStage.setPlaying(!cur.playing);
      }
    },
    onReroll: () => parityStage.reroll(),
    onProgressScrub: (p) => parityStage.setProgress(p),
    onTimescaleChange: (s) => parityStage.setTimescale(s),
    onImpactStrengthChange: (str) => parityStage.setImpactStrength(str),
    onTriggerImpact: (surf) => parityStage.triggerImpact(surf),
    onTriggerSettle: (stinger: EDiceStinger) => parityStage.triggerSettle(stinger),
    onRollFadeChange: (alpha) => parityStage.setRollFade(alpha),
    getThemeJson: () => serializeOrcTheme(parityStage.getCurrentTheme()),
  });
  appShell.appendChild(parityWorkbench.root);
  appShell.appendChild(exportModal.getElement());
  rootEl.appendChild(appShell);
  parityWorkbench.sync(parityStage.getState());

  const syncParityLayout = () => {
    document.body.dataset.parityActive = String(state.parityActive);
    document.body.dataset.parityView = state.parityViewMode;

    if (!state.parityActive) {
      parityPane.classList.add('hidden');
      originalPaneLabel.classList.add('hidden');
      parityWorkbench.setVisible(false);
      parityStage.setVisible(false);
      dock.getElement().classList.remove('hidden');
      canvas.style.width = '100%';
      webgpuFallback.style.left = '0';
      webgpuFallback.style.right = '0';
      if (state.webgpuUnavailable) {
        webgpuFallback.classList.remove('hidden');
        webgpuFallback.classList.add('flex');
      }
      return;
    }

    // Parity Mode active
    dock.getElement().classList.add('hidden');
    parityWorkbench.setVisible(true);
    parityWorkbench.setViewMode(state.parityViewMode);

    if (state.parityViewMode === 'split') {
      canvas.style.width = '50%';
      parityPane.classList.remove('hidden');
      parityPane.style.left = '50%';
      parityPane.style.right = '0';
      originalPaneLabel.classList.remove('hidden');
      parityStage.setVisible(true);
      if (state.webgpuUnavailable) {
        webgpuFallback.style.left = '0';
        webgpuFallback.style.right = '50%';
        webgpuFallback.classList.remove('hidden');
        webgpuFallback.classList.add('flex');
      }
    } else if (state.parityViewMode === 'tsl') {
      canvas.style.width = '100%';
      parityPane.classList.remove('hidden');
      parityPane.style.left = '0';
      parityPane.style.right = '0';
      originalPaneLabel.classList.add('hidden');
      parityStage.setVisible(true);
      webgpuFallback.classList.add('hidden');
      webgpuFallback.classList.remove('flex');
    } else {
      // 'original'
      canvas.style.width = '100%';
      parityPane.classList.add('hidden');
      originalPaneLabel.classList.remove('hidden');
      parityStage.setVisible(false);
      if (state.webgpuUnavailable) {
        webgpuFallback.style.left = '0';
        webgpuFallback.style.right = '0';
        webgpuFallback.classList.remove('hidden');
        webgpuFallback.classList.add('flex');
      }
    }
    window.requestAnimationFrame(() => parityStage.resize());
  };

  const syncTopNav = () => {
    const activeCls =
      'text-xs font-semibold py-1 border-b-2 border-[#f2c96b] text-[#f4f4f5] whitespace-nowrap shrink-0 cursor-pointer';
    const idleCls =
      'text-xs font-medium py-1 border-b-2 border-transparent text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors whitespace-nowrap shrink-0 cursor-pointer';
    const modalOpen = exportModal.isVisible();
    const onAgentsTab = modalOpen && exportModal.getActiveTab() === 'agents';
    matrixNavBtn.className = !modalOpen && !state.parityActive && state.mode === 'matrix' ? activeCls : idleCls;
    setsGridNavBtn.className = !modalOpen && !state.parityActive && state.mode === 'sets-grid' ? activeCls : idleCls;
    arenaNavBtn.className = !modalOpen && !state.parityActive && state.mode === 'arena' ? activeCls : idleCls;
    towerNavBtn.className = !modalOpen && !state.parityActive && state.mode === 'tower' ? activeCls : idleCls;
    inspectNavBtn.className = !modalOpen && !state.parityActive && state.mode === 'inspect' ? activeCls : idleCls;
    parityNavBtn.className = !modalOpen && state.parityActive ? activeCls : idleCls;
    exportNavBtn.className = modalOpen && !onAgentsTab ? activeCls : idleCls;
    agentsNavBtn.className = onAgentsTab ? activeCls : idleCls;

    const grid = computeCurrentMatrixGrid();
    primaryCtaBtn.textContent = state.parityActive
      ? 'Re-Roll Parity'
      : state.mode === 'sets-grid'
        ? 'Tumble All Sets'
        : state.mode === 'matrix'
          ? state.swarmCount > 0 || grid.totalPages <= 1
            ? 'Tumble All'
            : 'Next Page ›'
          : state.mode === 'tower'
            ? 'Drop in Tower'
            : 'Roll Dice';
  };

  const syncUiOnly = () => {
    const grid = computeCurrentMatrixGrid();
    state.matrixPage = grid.page;
    syncTopNav();
    syncParityLayout();
    renderHud();
    const showOverlay =
      !state.parityActive && state.mode === 'matrix' && state.matrixShowLabels && state.swarmCount === 0;
    matrixOverlay.setVisible(showOverlay);
    if (showOverlay && latestMatrixLayout) {
      matrixOverlay.updateLayout(latestMatrixLayout, state.matrixRatings);
    }
    const setsActive = !state.parityActive && state.mode === 'sets-grid';
    setsGridOverlay.setState(setsActive, state.setsGridShowLabels);
    if (setsActive && latestSetsLayout) {
      setsGridOverlay.updateLayout(latestSetsLayout);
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

  let persistDebounceTimer: number | null = null;
  const schedulePersist = () => {
    if (persistDebounceTimer !== null) {
      window.clearTimeout(persistDebounceTimer);
    }
    persistDebounceTimer = window.setTimeout(() => {
      persistDebounceTimer = null;
      persist();
    }, 240);
  };

  /**
   * Instant mid-roll dice style switcher (Q/E or Left/Right Arrows).
   * Reuses all active rolling rigid bodies and uploaded GPU polyhedra/atlases in-place
   * so rapid key taps smoothly morph the dice while they tumble through the tower or arena.
   */
  const cycleDiceShader = (delta: number) => {
    const total = ORC_SHADER_PRESETS.length;
    if (total === 0) return;
    const curIdx = ORC_SHADER_PRESETS.findIndex((s) => s.id === state.shader.id);
    const nextIdx = ((curIdx >= 0 ? curIdx : 0) + delta + total) % total;
    const sh = ORC_SHADER_PRESETS[nextIdx];
    state.shader = sh;
    state.tint = sh.tint;
    state.accent = sh.accent;
    state.glow = sh.glow;
    state.intensity = sh.intensity;
    state.params = [...sh.params];
    state.numeralColor = sh.numeralColor;
    state.numeralOutline = sh.numeralOutline;
    state.sound = sh.sound;
    if (state.interiorCore === 'auto') {
      const autoInt = resolveShaderInterior(sh.layer);
      state.glassClarity = autoInt.clarity;
      state.interiorFill = autoInt.fill;
    }
    syncUiOnly();
    engine.updateConfig(toStageConfig());
    if (state.parityActive) {
      parityStage.setTheme(sh.id);
    }
    schedulePersist();
  };

  hudStylePrevBtn.addEventListener('click', () => cycleDiceShader(-1));
  hudStyleNextBtn.addEventListener('click', () => cycleDiceShader(1));

  matrixNavBtn.addEventListener('click', () => {
    exportModal.close();
    state.parityActive = false;
    state.mode = 'matrix';
    syncAll();
  });

  setsGridNavBtn.addEventListener('click', () => {
    exportModal.close();
    state.parityActive = false;
    state.mode = 'sets-grid';
    syncAll();
  });

  arenaNavBtn.addEventListener('click', () => {
    exportModal.close();
    state.parityActive = false;
    state.mode = 'arena';
    state.trayVisible = true;
    state.diceVisible = true;
    syncAll();
  });

  towerNavBtn.addEventListener('click', () => {
    exportModal.close();
    state.parityActive = false;
    state.mode = 'tower';
    state.trayVisible = true;
    state.diceVisible = true;
    syncAll();
  });

  inspectNavBtn.addEventListener('click', () => {
    exportModal.close();
    state.parityActive = false;
    state.mode = 'inspect';
    state.diceVisible = true;
    syncAll();
  });

  const openParityWorkbench = (preferredView?: ParityViewMode) => {
    exportModal.close();
    state.parityActive = true;
    state.mode = 'inspect';
    if (preferredView) {
      state.parityViewMode = preferredView;
    } else if (state.webgpuUnavailable) {
      state.parityViewMode = 'tsl';
    }
    parityStage.setTheme(state.shader.id);
    syncAll();
  };

  parityNavBtn.addEventListener('click', () => openParityWorkbench());
  webgpuParityBtn.addEventListener('click', () => openParityWorkbench('tsl'));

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
    if (state.parityActive) {
      parityStage.reroll();
      return;
    }
    if (state.mode === 'sets-grid') {
      engine.tumbleAllSets();
      return;
    }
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
    if (state.mode !== 'arena' && state.mode !== 'tower') {
      state.mode = 'arena';
    }
    state.trayVisible = true;
    state.diceVisible = true;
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
      if (state.parityActive) {
        parityStage.reroll();
        return;
      }
      if (state.mode === 'sets-grid') {
        engine.tumbleAllSets();
      } else if (state.mode === 'matrix') {
        engine.tumbleMatrixDice();
      } else {
        if (state.mode !== 'arena' && state.mode !== 'tower') {
          state.mode = 'arena';
        }
        state.trayVisible = true;
        state.diceVisible = true;
        syncAll();
        engine.throwNotation(state.notation || '1d20+1d12+1d8+1d6+1d10');
      }
    } else if (
      !exportModal.isVisible() &&
      (state.parityActive || state.mode === 'arena' || state.mode === 'tower' || state.mode === 'inspect') &&
      (e.code === 'KeyQ' || e.code === 'ArrowLeft' || e.code === 'KeyE' || e.code === 'ArrowRight')
    ) {
      e.preventDefault();
      const delta = e.code === 'KeyQ' || e.code === 'ArrowLeft' ? -1 : 1;
      cycleDiceShader(delta);
    } else if ((e.key === 'g' || e.key === 'G') && !exportModal.isVisible()) {
      if (state.mode === 'sets-grid') {
        engine.regridAllSets();
      } else if (state.mode === 'matrix') {
        engine.regridMatrixDice();
      }
    } else if ((e.key === 'l' || e.key === 'L') && !exportModal.isVisible()) {
      if (state.mode === 'sets-grid') {
        state.setsGridShowLabels = !state.setsGridShowLabels;
        syncAll();
      } else if (state.mode === 'matrix') {
        state.matrixShowLabels = !state.matrixShowLabels;
        syncAll();
      }
    } else if ((e.key === 'o' || e.key === 'O') && !exportModal.isVisible()) {
      state.cinematicOrbit = !state.cinematicOrbit;
      syncAll();
    } else if ((e.key === 'r' || e.key === 'R') && !exportModal.isVisible()) {
      if (state.cinematicOrbit) {
        state.cinematicOrbit = false;
        syncAll();
      }
      engine.resetCamera();
    } else if ((e.key === 'h' || e.key === 'H') && !exportModal.isVisible()) {
      if (state.openCards.size > 0) {
        state.openCards.clear();
      } else {
        state.openCards.add(
          state.mode === 'sets-grid' ? 'sets' : state.mode === 'matrix' ? 'matrix' : 'shaders',
        );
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
  engine
    .init()
    .then(() => {
      if (restoredSetsSnapshot) {
        engine.restoreSetsGridSnapshot(restoredSetsSnapshot);
      }
    })
    .catch((err) => {
      const isWebGpuMissing =
        err instanceof WebGPURequiredError ||
        (err instanceof Error && err.name === 'WebGPURequiredError');
      state.webgpuUnavailable = true;
      document.body.dataset.gpuBackend = 'unavailable';
      webgpuReason.textContent = err instanceof Error ? err.message : String(err);
      if (!state.parityActive || state.parityViewMode !== 'tsl') {
        webgpuFallback.classList.remove('hidden');
        webgpuFallback.classList.add('flex');
      }
      syncParityLayout();
      hudWrap.classList.add('hidden');
      matrixOverlay.setVisible(false);
      setsGridOverlay.setState(false, false);
      if (!isWebGpuMissing) {
        console.error('Failed to initialize ORC Dice Foundry WebGPU/WASM engine:', err);
      }
    });

  return () => {
    if (persistDebounceTimer !== null) {
      window.clearTimeout(persistDebounceTimer);
    }
    window.removeEventListener('keydown', onKeyDown);
    parityStage.dispose();
    engine.dispose();
  };
}
