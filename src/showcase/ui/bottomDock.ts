/**
 * Direct DOM Modular Toggleable Bottom Cards & Always-Visible "On Table" Status Bar
 * (Zero React, Zero Virtual DOM).
 *
 * Separates the studio controls into 5 independent toggleable floating cards:
 *  - Throw:          Quick dice, presets, notation, throw physics
 *  - Shaders:        All 37 shaders (with Reworked 16 filter), materials, volumetric interiors & label VFX
 *  - Models & Edges: 7 polyhedra, 9 model profiles (incl. Soft Blend / Pillow / Cathedral),
 *                    Shader Edge Softness slider, decals, ink finish, symbols & face overrides
 *  - Matrix Grid:    Row/Column axis pickers, shader group filter, pagination & spin
 *  - Shortlist:      Liked/Disliked matrix combinations with one-click Apply & JSON copy
 */

import {
  PerfStats,
  QualityLodMode,
  WorkspaceMode } from '../diceStageEngine';
import { InspectAlignMode, LoadedLandingMode } from '../loadedLanding';
import {
  AuditionSfxKind,
  CRIT_SFX_THEMES,
  CritSfxThemeId,
  DIE_SOUND_PROFILES,
  TRAY_SURFACES,
  TraySurfaceId,
} from '../soundEngine';
import {
  DECAL_STYLES,
  DICE_APPEAR_EFFECTS,
  DIE_TYPES,
  DecalStyleId,
  DiceAppearEffectId,
  DieSoundClass,
  DieType,
  INK_FINISHES,
  INTERIOR_CORES,
  InkFinishId,
  InteriorCoreId,
  LABEL_VFX_PRESETS,
  LabelVfxId,
  MODEL_PROFILES,
  ModelProfileId,
  ORC_CRIT_HIGHLIGHTS,
  ORC_MATERIAL_PRESETS,
  ORC_SHADER_PRESETS,
  ORCCritHighlight,
  ORCMaterialPreset,
  ORCShaderPreset,
  QUICK_FACE_DECALS,
  SYMBOL_PACKS,
  SymbolPackId,
  THROW_STYLES,
  TOWER_THEMES,
  ThrowStyleId,
  TowerThemeId,
  TrayMorphWeights,
  getTowerTheme,
  resolveFaceDisplaySymbol,
  resolveShaderInterior,
} from '../../orc-dice-foundry';
import {
  MatrixCellSpec,
  MatrixColAxis,
  MatrixFilterGroup,
  MatrixGridLayout,
  MatrixRating,
  MatrixRowAxis,
  REWORKED_SHADER_IDS,
} from '../matrixGrid';
import { getPolyhedronBlueprint } from '../../orc-dice-foundry';
import type { SetsGridSnapshot } from '../setsGrid';
import { iconOrbit, iconReset, iconTrash, iconVolumeOff, iconVolumeOn } from './icons';

export type CardId = 'throw' | 'shaders' | 'models' | 'matrix' | 'sets' | 'sfx' | 'picks';
export type MatPosePresetId = 'snapped' | 'open-flat' | 'bend-flex' | 'relaxed';
type ShaderCategoryFilter = 'reworked' | 'featured' | 'all' | 'orc-official' | 'foundry-new';

export interface DockState {
  mode: WorkspaceMode;
  openCards: Set<CardId>;
  notation: string;
  throwStyle: ThrowStyleId;
  throwScale: number;
  throwForce: number;
  throwSpin: number;
  loadedLandingMode: LoadedLandingMode;
  loadedCustomValue: number;
  inspectAlignMode: InspectAlignMode;
  inspectTopFaceLabel: string;
  shader: ORCShaderPreset;
  materialOverride: ORCMaterialPreset;
  tint: string;
  accent: string;
  glow: string;
  intensity: number;
  params: number[];
  interiorCore: InteriorCoreId;
  glassClarity: number;
  interiorFill: number;
  labelVfx: LabelVfxId;
  symbolPack: SymbolPackId;
  faceOverrides: Record<string, string>;
  inspectDieType: DieType;
  profile: ModelProfileId;
  edgeSoftness: number;
  decalStyle: DecalStyleId;
  inkFinish: InkFinishId;
  numeralColor: string;
  numeralOutline: string;
  numeralDepth: number;
  sound: DieSoundClass;
  sfxSurface: TraySurfaceId;
  sfxCritTheme: CritSfxThemeId;
  sfxMasterVolume: number;
  sfxReverbMix: number;
  sfxRollChatter: number;
  critSuccessHighlight: ORCCritHighlight;
  wireframe: boolean;
  turntable: boolean;
  audioEnabled: boolean;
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
  setsGridSnapshot: SetsGridSnapshot;
  swarmCount: number;
  matrixGrid: MatrixGridLayout;
  matrixRatings: Record<string, MatrixRating>;
  matrixRatedCells: Record<string, MatrixCellSpec>;
  qualityLod: QualityLodMode;
  perfStressLoop: boolean;
  appearEffect: DiceAppearEffectId;
  towerTheme: TowerThemeId;
  trayVisible: boolean;
  trayMorph: TrayMorphWeights;
  diceVisible: boolean;
  cinematicOrbit: boolean;
}

export interface DockActions {
  onToggleCard: (card: CardId) => void;
  onCloseAllCards: () => void;
  onNotationChange: (val: string) => void;
  onThrowExpression: (expr: string) => void;
  onClearTray: () => void;
  onThrowStyle: (style: ThrowStyleId) => void;
  onThrowScale: (v: number) => void;
  onThrowForce: (v: number) => void;
  onThrowSpin: (v: number) => void;
  onLoadedLandingMode: (mode: LoadedLandingMode) => void;
  onLoadedCustomValue: (value: number) => void;
  onInspectAlignMode: (mode: InspectAlignMode) => void;
  onSelectAppearEffect: (effect: DiceAppearEffectId) => void;
  onSelectTowerTheme: (theme: TowerThemeId) => void;
  onPairThemeDie: () => void;
  onPreRollUnfold: () => void;
  onPlayPlaceMat: () => void;
  onMatPosePreset: (pose: MatPosePresetId) => void;
  onTrayMorphChange: (partial: Partial<TrayMorphWeights>) => void;
  onToggleTrayVisible: () => void;
  onToggleDiceVisible: () => void;
  onReplayDiceAppear: () => void;
  onSelectShader: (shader: ORCShaderPreset) => void;
  onSelectMaterial: (mat: ORCMaterialPreset) => void;
  onSelectInteriorCore: (core: InteriorCoreId) => void;
  onGlassClarity: (v: number) => void;
  onInteriorFill: (v: number) => void;
  onSelectLabelVfx: (vfx: LabelVfxId) => void;
  onSelectSymbolPack: (pack: SymbolPackId) => void;
  onSetFaceOverride: (faceIdx: number, symbol: string) => void;
  onClearFaceOverrides: () => void;
  onColorChange: (key: 'tint' | 'accent' | 'glow' | 'numeralColor' | 'numeralOutline', val: string) => void;
  onIntensity: (v: number) => void;
  onParamChange: (idx: number, v: number) => void;
  onSelectDieType: (dieType: DieType) => void;
  onSelectProfile: (profile: ModelProfileId) => void;
  onEdgeSoftness: (v: number) => void;
  onSelectDecalStyle: (style: DecalStyleId) => void;
  onSelectInkFinish: (finish: InkFinishId) => void;
  onNumeralDepth: (v: number) => void;
  onSelectSound: (sound: DieSoundClass) => void;
  onSelectSfxSurface: (surface: TraySurfaceId) => void;
  onSelectSfxCritTheme: (theme: CritSfxThemeId) => void;
  onSfxMasterVolume: (v: number) => void;
  onSfxReverbMix: (v: number) => void;
  onSfxRollChatter: (v: number) => void;
  onAuditionSfx: (kind: AuditionSfxKind) => void;
  onSelectCritHighlight: (crit: ORCCritHighlight) => void;
  onToggleWireframe: () => void;
  onToggleTurntable: () => void;
  onFocusFace: (faceIdx: number) => void;
  onToggleAudio: () => void;
  onToggleCinematicOrbit: () => void;
  onResetCamera: () => void;
  onMatrixRowAxis: (axis: MatrixRowAxis) => void;
  onMatrixColAxis: (axis: MatrixColAxis) => void;
  onMatrixFilterGroup: (group: MatrixFilterGroup) => void;
  onMatrixPage: (page: number) => void;
  onMatrixToggleSpin: () => void;
  onMatrixToggleShowAll: (showAll: boolean) => void;
  onMatrixToggleLabels: () => void;
  onSwarmCount: (count: number) => void;
  onMatrixTumbleAll: () => void;
  onMatrixRegrid: () => void;
  onSetsGridFilterGroup: (group: MatrixFilterGroup) => void;
  onSetsGridTumbleAll: () => void;
  onSetsGridTumbleSet: (setIndex: number) => void;
  onSetsGridRegrid: () => void;
  onSetsGridToggleLabels: () => void;
  onSetsGridToggleSpin: () => void;
  onSetsGridFocusSet: (setIndex: number) => void;
  onSetsGridCopyJson: () => Promise<boolean> | boolean;
  onSetsGridDownloadJson: () => void;
  onSetsGridImportJson: (rawJson: string) => { ok: boolean; message: string };
  onQualityLod: (lod: QualityLodMode) => void;
  onTogglePerfStressLoop: () => void;
  onApplyRatedCell: (cell: MatrixCellSpec) => void;
  onRemoveRating: (cellKey: string) => void;
  onClearRatings: () => void;
}

const REWORKED_SET = new Set<string>(REWORKED_SHADER_IDS);

export class BottomDockController {
  private root: HTMLDivElement;
  private cardsDeck: HTMLDivElement;
  private cardEls = new Map<CardId, HTMLDivElement>();
  private cardToggleBtns = new Map<CardId, HTMLButtonElement>();
  private picksToggleLabel!: HTMLSpanElement;

  // Always-visible "On Table" summary bar elements
  private onTablePrimary!: HTMLSpanElement;
  private onTableSecondary!: HTMLSpanElement;
  private barPageControls!: HTMLDivElement;
  private barPagePrev!: HTMLButtonElement;
  private barPageText!: HTMLSpanElement;
  private barPageNext!: HTMLButtonElement;
  private barMatrixActions!: HTMLDivElement;
  private barLabelsBtn!: HTMLButtonElement;
  private barSetsActions!: HTMLDivElement;
  private barSetsLabelsBtn!: HTMLButtonElement;
  private quickSwarmBtns = new Map<number, HTMLButtonElement>();
  private barPerfReadout!: HTMLSpanElement;
  private orbitBtn!: HTMLButtonElement;
  private orbitBtnLabel!: HTMLSpanElement;
  private audioBtn!: HTMLButtonElement;

  // Dynamic Throw controls
  private notationInput!: HTMLInputElement;
  private throwStyleBtns = new Map<ThrowStyleId, HTMLButtonElement>();
  private loadedModeBtns = new Map<LoadedLandingMode, HTMLButtonElement>();
  private loadedCustomInput!: HTMLInputElement;
  private scaleInput!: HTMLInputElement;
  private scaleVal!: HTMLSpanElement;
  private forceInput!: HTMLInputElement;
  private forceVal!: HTMLSpanElement;
  private spinInput!: HTMLInputElement;
  private spinVal!: HTMLSpanElement;
  private preRollMatBtn!: HTMLButtonElement;
  private toggleTrayBtn!: HTMLButtonElement;
  private toggleDiceAppearBtn!: HTMLButtonElement;
  private replayAppearBtn!: HTMLButtonElement;
  private appearStyleSelect!: HTMLSelectElement;
  private themeBtns = new Map<TowerThemeId, HTMLButtonElement>();
  private pairThemeDieBtn!: HTMLButtonElement;
  private matMorphSection!: HTMLDivElement;
  private matPoseBtns = new Map<MatPosePresetId, HTMLButtonElement>();
  private matOpenFlatInput!: HTMLInputElement;
  private matOpenFlatVal!: HTMLSpanElement;
  private matBendCurlInput!: HTMLInputElement;
  private matBendCurlVal!: HTMLSpanElement;
  private matCornerRelaxInput!: HTMLInputElement;
  private matCornerRelaxVal!: HTMLSpanElement;

  // Dynamic Shader controls
  private shaderFilter: ShaderCategoryFilter = 'reworked';
  private filterBtns = new Map<ShaderCategoryFilter, HTMLButtonElement>();
  private shaderGrid!: HTMLDivElement;
  private shaderCardBtns = new Map<string, HTMLButtonElement>();
  private materialBtns = new Map<string, HTMLButtonElement>();
  private interiorSelect!: HTMLSelectElement;
  private clarityInput!: HTMLInputElement;
  private clarityVal!: HTMLSpanElement;
  private fillInput!: HTMLInputElement;
  private fillVal!: HTMLSpanElement;
  private labelVfxSelect!: HTMLSelectElement;
  private tintInput!: HTMLInputElement;
  private accentInput!: HTMLInputElement;
  private glowInput!: HTMLInputElement;
  private intensityInput!: HTMLInputElement;
  private intensityVal!: HTMLSpanElement;
  private param0Wrap!: HTMLLabelElement;
  private param0Label!: HTMLSpanElement;
  private param0Input!: HTMLInputElement;
  private param0Val!: HTMLSpanElement;
  private param1Wrap!: HTMLLabelElement;
  private param1Label!: HTMLSpanElement;
  private param1Input!: HTMLInputElement;
  private param1Val!: HTMLSpanElement;
  private critSelect!: HTMLSelectElement;

  // Dynamic Models & Edges controls
  private dieTypeBtns = new Map<DieType, HTMLButtonElement>();
  private profileBtns = new Map<ModelProfileId, HTMLButtonElement>();
  private edgeSoftInput!: HTMLInputElement;
  private edgeSoftVal!: HTMLSpanElement;
  private decalSelect!: HTMLSelectElement;
  private inkFinishSelect!: HTMLSelectElement;
  private symbolPackSelect!: HTMLSelectElement;
  private numColorInput!: HTMLInputElement;
  private numOutlineInput!: HTMLInputElement;
  private carveInput!: HTMLInputElement;
  private soundSelect!: HTMLSelectElement;
  private wireBtn!: HTMLButtonElement;
  private turnBtn!: HTMLButtonElement;
  private alignModeBtns = new Map<InspectAlignMode, HTMLButtonElement>();
  private inspectTopFaceBadge!: HTMLSpanElement;
  private focusFaceContainer!: HTMLDivElement;
  private faceOverrideLabel!: HTMLSpanElement;
  private faceOverrideInput!: HTMLInputElement;
  private faceOverrideClearAllBtn!: HTMLButtonElement;
  private lastFocusDieType: DieType | null = null;
  private activeFocusFaceIdx = 0;

  // Dynamic Matrix Card controls
  private matrixShowAllBtns = new Map<boolean, HTMLButtonElement>();
  private swarmCountBtns = new Map<number, HTMLButtonElement>();
  private matrixRowBtns = new Map<MatrixRowAxis, HTMLButtonElement>();
  private matrixColBtns = new Map<MatrixColAxis, HTMLButtonElement>();
  private matrixGroupWrap!: HTMLDivElement;
  private matrixGroupBtns = new Map<MatrixFilterGroup, HTMLButtonElement>();
  private matrixPageBar!: HTMLDivElement;
  private matrixLabelsCardBtn!: HTMLButtonElement;
  private matrixSpinBtn!: HTMLButtonElement;
  private qualityLodBtns = new Map<QualityLodMode, HTMLButtonElement>();
  private perfStressBtn!: HTMLButtonElement;
  private matrixPerfDetail!: HTMLSpanElement;

  // Dynamic Picks Card controls
  private picksFilter: 'all' | MatrixRating = 'all';
  private picksFilterBtns = new Map<'all' | MatrixRating, HTMLButtonElement>();
  private picksList!: HTMLDivElement;
  private picksCopyBtn!: HTMLButtonElement;
  private picksCopyTimer: number | null = null;

  // Dynamic SFX & Foley Studio Card controls
  private sfxMaterialBtns = new Map<DieSoundClass, HTMLButtonElement>();
  private sfxSurfaceBtns = new Map<TraySurfaceId, HTMLButtonElement>();
  private sfxCritThemeBtns = new Map<CritSfxThemeId, HTMLButtonElement>();
  private sfxMasterInput!: HTMLInputElement;
  private sfxMasterVal!: HTMLSpanElement;
  private sfxReverbInput!: HTMLInputElement;
  private sfxReverbVal!: HTMLSpanElement;
  private sfxChatterInput!: HTMLInputElement;
  private sfxChatterVal!: HTMLSpanElement;
  private sfxSubtitleEl!: HTMLSpanElement;

  // Dynamic Gigantic Sets Grid Card controls
  private setsGroupBtns = new Map<MatrixFilterGroup, HTMLButtonElement>();
  private setsLabelsCardBtn!: HTMLButtonElement;
  private setsSpinCardBtn!: HTMLButtonElement;
  private setsMetaSummary!: HTMLSpanElement;
  private setsCopyBtn!: HTMLButtonElement;
  private setsCopyTimer: number | null = null;
  private setsImportWrap!: HTMLDivElement;
  private setsImportTextarea!: HTMLTextAreaElement;
  private setsImportStatus!: HTMLSpanElement;
  private setsListEl!: HTMLDivElement;
  private lastSetsListSig = '';

  private latestState: DockState | null = null;
  private lastPicksSig = '';

  constructor(private actions: DockActions) {
    this.root = document.createElement('div');
    this.root.className =
      'fixed bottom-2.5 inset-x-3 z-20 flex flex-col items-center gap-2 pointer-events-none';

    // 1. Open Floating Cards Deck
    this.cardsDeck = document.createElement('div');
    this.cardsDeck.className =
      'flex flex-wrap items-end justify-center gap-2.5 w-full max-w-[1380px] pointer-events-none';

    this.registerCard('throw', 'Throw & Physics', 'w-[min(94vw,460px)]', this.buildThrowPane());
    this.registerCard('shaders', 'Shaders & Cores', 'w-[min(94vw,560px)]', this.buildShadersPane());
    this.registerCard('models', 'Models, Edges & Decals', 'w-[min(94vw,560px)]', this.buildModelsPane());
    this.registerCard('matrix', 'Combinations Matrix', 'w-[min(94vw,440px)]', this.buildMatrixPane());
    this.registerCard('sets', `Gigantic Dice Sets Grid (${ORC_SHADER_PRESETS.length} × 7)`, 'w-[min(94vw,680px)]', this.buildSetsGridPane());
    this.registerCard('sfx', 'Tabletop SFX & Foley Studio', 'w-[min(94vw,608px)]', this.buildSfxPane());
    this.registerCard('picks', 'Liked & Disliked Picks', 'w-[min(94vw,420px)]', this.buildPicksPane());

    // 2. Always-Visible Bottom Bar ("On Table" status + Card Toggles)
    const bottomBar = this.buildBottomBar();

    this.root.append(this.cardsDeck, bottomBar);
  }

  getElement(): HTMLElement {
    return this.root;
  }

  private registerCard(id: CardId, title: string, widthClass: string, body: HTMLElement) {
    const card = document.createElement('div');
    card.dataset.testid = `studio-card-${id}`;
    card.className = `hidden pointer-events-auto ${widthClass} rounded-xl bg-[#111217] border border-white/14 shadow-2xl px-3.5 py-2.5 space-y-2`;

    const hdr = document.createElement('div');
    hdr.className = 'flex items-center justify-between gap-2 pb-1.5 border-b border-white/8';

    const titleEl = document.createElement('span');
    titleEl.className = 'text-xs font-semibold tracking-tight text-[#f4f4f5]';
    titleEl.textContent = title;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', `Close ${title} card`);
    closeBtn.textContent = '×';
    closeBtn.className =
      'w-5 h-5 rounded flex items-center justify-center text-sm leading-none text-[#a1a1aa] hover:text-white hover:bg-white/10 transition-colors cursor-pointer';
    closeBtn.addEventListener('click', () => this.actions.onToggleCard(id));

    hdr.append(titleEl, closeBtn);
    card.append(hdr, body);
    this.cardEls.set(id, card);
    this.cardsDeck.appendChild(card);
  }

  private buildBottomBar(): HTMLDivElement {
    const bar = document.createElement('div');
    bar.dataset.testid = 'bottom-bar';
    bar.className =
      'pointer-events-auto flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[#111217] border border-white/14 shadow-2xl max-w-[min(97vw,1400px)]';

    // Left: Always-Visible "On Table" Combination Summary
    const summaryWrap = document.createElement('div');
    summaryWrap.dataset.testid = 'on-table-summary';
    summaryWrap.className = 'flex items-center gap-2 text-xs min-w-0';

    const tag = document.createElement('span');
    tag.className =
      'text-[10px] font-semibold uppercase tracking-wider text-[#f2c96b] shrink-0';
    tag.textContent = 'On Table';

    const sep = document.createElement('span');
    sep.className = 'w-px h-3.5 bg-white/12 shrink-0';
    sep.setAttribute('aria-hidden', 'true');

    this.onTablePrimary = document.createElement('span');
    this.onTablePrimary.className = 'text-[#f4f4f5] font-medium whitespace-nowrap truncate max-w-[240px] sm:max-w-[300px]';

    this.onTableSecondary = document.createElement('span');
    this.onTableSecondary.className = 'hidden xl:inline font-mono text-[11px] text-[#a1a1aa] whitespace-nowrap';

    // Inline page controls when in Matrix mode
    this.barPageControls = document.createElement('div');
    this.barPageControls.className = 'hidden items-center gap-1 pl-1.5 border-l border-white/10 shrink-0';

    this.barPagePrev = document.createElement('button');
    this.barPagePrev.type = 'button';
    this.barPagePrev.dataset.testid = 'matrix-prev-page';
    this.barPagePrev.textContent = '‹';
    this.barPagePrev.title = 'Previous matrix page';
    this.barPagePrev.className =
      'w-5 h-5 rounded bg-white/6 hover:bg-white/14 text-[#e4e4e7] text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer';
    this.barPagePrev.addEventListener('click', () => {
      if (!this.latestState) return;
      const total = this.latestState.matrixGrid.totalPages;
      this.actions.onMatrixPage((this.latestState.matrixGrid.page - 1 + total) % total);
    });

    this.barPageText = document.createElement('span');
    this.barPageText.className = 'font-mono text-[11px] tabular-nums text-[#d4d4d8] px-1';

    this.barPageNext = document.createElement('button');
    this.barPageNext.type = 'button';
    this.barPageNext.dataset.testid = 'matrix-next-page';
    this.barPageNext.textContent = '›';
    this.barPageNext.title = 'Next matrix page';
    this.barPageNext.className =
      'w-5 h-5 rounded bg-white/6 hover:bg-white/14 text-[#e4e4e7] text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer';
    this.barPageNext.addEventListener('click', () => {
      if (!this.latestState) return;
      const total = this.latestState.matrixGrid.totalPages;
      this.actions.onMatrixPage((this.latestState.matrixGrid.page + 1) % total);
    });

    this.barPageControls.append(this.barPagePrev, this.barPageText, this.barPageNext);

    // Inline quick physics, labels & swarm actions for Matrix mode
    this.barMatrixActions = document.createElement('div');
    this.barMatrixActions.className = 'hidden items-center gap-1 pl-1.5 border-l border-white/10 shrink-0';

    const quickTumbleBtn = document.createElement('button');
    quickTumbleBtn.type = 'button';
    quickTumbleBtn.dataset.testid = 'matrix-tumble-btn';
    quickTumbleBtn.textContent = 'Tumble';
    quickTumbleBtn.title = 'Tumble all dice with physics (Space)';
    quickTumbleBtn.className =
      'px-2 py-0.5 rounded bg-white/8 hover:bg-[#f2c96b] hover:text-[#111216] text-[#e4e4e7] text-[11px] font-medium transition-colors cursor-pointer';
    quickTumbleBtn.addEventListener('click', () => this.actions.onMatrixTumbleAll());

    const quickRegridBtn = document.createElement('button');
    quickRegridBtn.type = 'button';
    quickRegridBtn.dataset.testid = 'matrix-regrid-btn';
    quickRegridBtn.textContent = 'Re-Grid';
    quickRegridBtn.title = 'Snap all dice neatly back to grid slots (G)';
    quickRegridBtn.className =
      'px-2 py-0.5 rounded bg-white/6 hover:bg-white/14 text-[#d4d4d8] hover:text-white text-[11px] font-medium transition-colors cursor-pointer';
    quickRegridBtn.addEventListener('click', () => this.actions.onMatrixRegrid());

    this.barLabelsBtn = document.createElement('button');
    this.barLabelsBtn.type = 'button';
    this.barLabelsBtn.dataset.testid = 'matrix-labels-toggle';
    this.barLabelsBtn.textContent = 'Labels: Off';
    this.barLabelsBtn.setAttribute('aria-pressed', 'false');
    this.barLabelsBtn.title = 'Show/hide floating dice labels (L)';
    this.barLabelsBtn.addEventListener('click', () => this.actions.onMatrixToggleLabels());

    const swarmQuickWrap = document.createElement('div');
    swarmQuickWrap.className = 'flex items-center gap-0.5 pl-1 border-l border-white/10';
    for (const [cnt, lbl] of [
      [0, String(ORC_SHADER_PRESETS.length)],
      [1000, '1K'],
      [5000, '5K'],
    ] as Array<[number, string]>) {
      const sb = document.createElement('button');
      sb.type = 'button';
      sb.dataset.testid = `quick-swarm-${cnt}`;
      sb.textContent = lbl;
      sb.title =
        cnt === 0
          ? `${ORC_SHADER_PRESETS.length} full-shader Matrix Grid`
          : `Hardware-instanced ${cnt.toLocaleString()}-die WASM swarm`;
      sb.addEventListener('click', () => this.actions.onSwarmCount(cnt));
      this.quickSwarmBtns.set(cnt, sb);
      swarmQuickWrap.appendChild(sb);
    }

    this.barMatrixActions.append(quickTumbleBtn, quickRegridBtn, this.barLabelsBtn, swarmQuickWrap);

    // Inline quick actions for Gigantic Dice Sets Grid mode
    this.barSetsActions = document.createElement('div');
    this.barSetsActions.className = 'hidden items-center gap-1 pl-1.5 border-l border-white/10 shrink-0';

    const setsQuickTumbleBtn = document.createElement('button');
    setsQuickTumbleBtn.type = 'button';
    setsQuickTumbleBtn.dataset.testid = 'sets-bar-tumble-all';
    setsQuickTumbleBtn.textContent = 'Tumble All';
    setsQuickTumbleBtn.title = 'Cascade-tumble all visible 7-die sets with unique rolls (Space)';
    setsQuickTumbleBtn.className =
      'px-2 py-0.5 rounded bg-[#f2c96b]/20 border border-[#f2c96b]/55 hover:bg-[#f2c96b] hover:text-[#111216] text-[#f2c96b] text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap';
    setsQuickTumbleBtn.addEventListener('click', () => this.actions.onSetsGridTumbleAll());

    const setsQuickRegridBtn = document.createElement('button');
    setsQuickRegridBtn.type = 'button';
    setsQuickRegridBtn.dataset.testid = 'sets-bar-regrid';
    setsQuickRegridBtn.textContent = 'Re-Grid';
    setsQuickRegridBtn.title = 'Snap all 7-die sets neatly back into their pod formations (G)';
    setsQuickRegridBtn.className =
      'px-2 py-0.5 rounded bg-white/6 hover:bg-white/14 text-[#d4d4d8] hover:text-white text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap';
    setsQuickRegridBtn.addEventListener('click', () => this.actions.onSetsGridRegrid());

    this.barSetsLabelsBtn = document.createElement('button');
    this.barSetsLabelsBtn.type = 'button';
    this.barSetsLabelsBtn.dataset.testid = 'sets-labels-toggle';
    this.barSetsLabelsBtn.textContent = 'Labels: Off';
    this.barSetsLabelsBtn.setAttribute('aria-pressed', 'false');
    this.barSetsLabelsBtn.title = 'Toggle floating set badges above each pod (L)';
    this.barSetsLabelsBtn.addEventListener('click', () => this.actions.onSetsGridToggleLabels());

    this.barSetsActions.append(setsQuickTumbleBtn, setsQuickRegridBtn, this.barSetsLabelsBtn);

    this.barPerfReadout = document.createElement('span');
    this.barPerfReadout.dataset.testid = 'perf-readout';
    this.barPerfReadout.className =
      'hidden lg:inline pl-2 border-l border-white/10 font-mono text-[11px] tabular-nums text-[#a1a1aa] whitespace-nowrap shrink-0';
    this.barPerfReadout.textContent = '-- FPS';

    summaryWrap.append(
      tag,
      sep,
      this.onTablePrimary,
      this.onTableSecondary,
      this.barPageControls,
      this.barMatrixActions,
      this.barSetsActions,
      this.barPerfReadout,
    );

    // Right: Independent Card Toggles + Utility Icons
    const rightWrap = document.createElement('div');
    rightWrap.className = 'flex items-center gap-1 shrink-0';

    const cardDefs: Array<[CardId, string]> = [
      ['matrix', 'Matrix'],
      ['sets', 'Sets'],
      ['shaders', 'Shaders'],
      ['models', 'Models & Edges'],
      ['throw', 'Throw'],
      ['sfx', 'SFX'],
      ['picks', 'Picks'],
    ];

    for (const [id, label] of cardDefs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.testid = `card-toggle-${id}`;
      btn.className =
        'px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      if (id === 'picks') {
        this.picksToggleLabel = document.createElement('span');
        this.picksToggleLabel.textContent = label;
        btn.appendChild(this.picksToggleLabel);
      } else {
        btn.textContent = label;
      }
      btn.addEventListener('click', () => this.actions.onToggleCard(id));
      this.cardToggleBtns.set(id, btn);
      rightWrap.appendChild(btn);
    }

    const utilSep = document.createElement('span');
    utilSep.className = 'w-px h-3.5 bg-white/10 mx-0.5';
    utilSep.setAttribute('aria-hidden', 'true');

    this.orbitBtn = document.createElement('button');
    this.orbitBtn.type = 'button';
    this.orbitBtn.dataset.testid = 'cinematic-orbit-btn';
    this.orbitBtn.setAttribute('aria-label', 'Start cinematic camera orbit (O)');
    this.orbitBtn.setAttribute('aria-pressed', 'false');
    this.orbitBtn.title = 'Toggle smooth cinematic camera orbit for video recording (O)';
    this.orbitBtn.className =
      'inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium text-[#d4d4d8] hover:text-[#f4f4f5] hover:bg-white/8 transition-colors whitespace-nowrap shrink-0 cursor-pointer';
    this.orbitBtn.appendChild(iconOrbit());
    this.orbitBtnLabel = document.createElement('span');
    this.orbitBtnLabel.textContent = 'Orbit';
    this.orbitBtn.appendChild(this.orbitBtnLabel);
    this.orbitBtn.addEventListener('click', () => this.actions.onToggleCinematicOrbit());

    this.audioBtn = document.createElement('button');
    this.audioBtn.type = 'button';
    this.audioBtn.className =
      'p-1.5 rounded-md text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-white/8 transition-colors cursor-pointer';
    this.audioBtn.addEventListener('click', () => this.actions.onToggleAudio());

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.setAttribute('aria-label', 'Reset camera view');
    resetBtn.title = 'Reset camera view';
    resetBtn.className =
      'p-1.5 rounded-md text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-white/8 transition-colors cursor-pointer';
    resetBtn.appendChild(iconReset());
    resetBtn.addEventListener('click', () => this.actions.onResetCamera());

    rightWrap.append(utilSep, this.orbitBtn, this.audioBtn, resetBtn);
    bar.append(summaryWrap, rightWrap);
    return bar;
  }

  private buildThrowPane(): HTMLDivElement {
    const pane = document.createElement('div');
    pane.className = 'space-y-2.5';

    const quickGroup = document.createElement('div');
    quickGroup.className = 'flex flex-wrap items-center gap-1';

    for (const dt of DIE_TYPES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = dt;
      b.className =
        'px-2 py-1 rounded-md text-xs font-mono bg-white/5 border border-white/8 text-[#e4e4e7] hover:bg-white/12 hover:border-white/20 transition-colors cursor-pointer';
      b.addEventListener('click', () => this.actions.onThrowExpression(`1${dt}`));
      quickGroup.appendChild(b);
    }

    const presetsRow = document.createElement('div');
    presetsRow.className = 'flex flex-wrap items-center justify-between gap-2';

    const presetsGroup = document.createElement('div');
    presetsGroup.className = 'flex flex-wrap items-center gap-1';
    const presets: Array<[string, string]> = [
      ['Full Set', '1d20+1d12+1d10+1d8+1d6+1d4'],
      ['2d20 Adv', '2d20'],
      ['4d6', '4d6'],
      ['d100%', '1d100+1d10'],
    ];
    for (const [label, expr] of presets) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.className =
        'px-2 py-1 rounded-md text-[11px] font-medium bg-white/5 border border-white/8 text-[#d4d4d8] hover:text-white hover:bg-white/12 transition-colors whitespace-nowrap shrink-0 cursor-pointer';
      b.addEventListener('click', () => {
        this.actions.onNotationChange(expr);
        this.actions.onThrowExpression(expr);
      });
      presetsGroup.appendChild(b);
    }

    const form = document.createElement('form');
    form.className = 'flex items-center gap-1.5';
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.actions.onThrowExpression(this.notationInput.value);
    });

    const srLabel = document.createElement('label');
    srLabel.className = 'sr-only';
    srLabel.htmlFor = 'orc-notation-input';
    srLabel.textContent = 'Dice notation';

    this.notationInput = document.createElement('input');
    this.notationInput.id = 'orc-notation-input';
    this.notationInput.type = 'text';
    this.notationInput.placeholder = '2d20kh1+5';
    this.notationInput.className =
      'w-32 px-2 py-1 rounded-md bg-[#090a0e] border border-white/12 text-xs font-mono text-[#f4f4f5] placeholder-[#71717a] focus:outline-none focus:border-[#f2c96b]';
    this.notationInput.addEventListener('input', () => {
      this.actions.onNotationChange(this.notationInput.value);
    });

    const throwBtn = document.createElement('button');
    throwBtn.type = 'submit';
    throwBtn.textContent = 'Throw';
    throwBtn.className =
      'px-2.5 py-1 rounded-md text-xs font-semibold bg-[#f2c96b] text-[#111216] hover:bg-[#f7d787] transition-colors whitespace-nowrap shrink-0 cursor-pointer';

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.setAttribute('aria-label', 'Clear dice tray');
    clearBtn.title = 'Clear dice tray';
    clearBtn.className =
      'p-1.5 rounded-md bg-white/5 border border-white/8 text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-white/10 transition-colors cursor-pointer';
    clearBtn.appendChild(iconTrash());
    clearBtn.addEventListener('click', () => this.actions.onClearTray());

    form.append(srLabel, this.notationInput, throwBtn, clearBtn);
    presetsRow.append(presetsGroup, form);

    // Throw style + sliders
    const styleWrap = document.createElement('div');
    styleWrap.className = 'flex flex-wrap items-center gap-1 pt-1.5 border-t border-white/6';
    const styleLbl = document.createElement('span');
    styleLbl.className = 'text-[11px] text-[#71717a] mr-1';
    styleLbl.textContent = 'Style';
    styleWrap.appendChild(styleLbl);

    for (const st of THROW_STYLES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = st.name;
      b.className = 'px-2 py-1 rounded-md text-[11px] whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      b.addEventListener('click', () => this.actions.onThrowStyle(st.id));
      this.throwStyleBtns.set(st.id, b);
      styleWrap.appendChild(b);
    }

    const sliders = document.createElement('div');
    sliders.className = 'flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/6';

    const sScale = this.mkSlider('Scale', 0.7, 1.35, 0.05, (v) => this.actions.onThrowScale(v));
    const sForce = this.mkSlider('Force', 0.5, 1.6, 0.05, (v) => this.actions.onThrowForce(v));
    const sSpin = this.mkSlider('Spin', 0.3, 1.8, 0.05, (v) => this.actions.onThrowSpin(v));
    this.scaleInput = sScale.input;
    this.scaleVal = sScale.val;
    this.forceInput = sForce.input;
    this.forceVal = sForce.val;
    this.spinInput = sSpin.input;
    this.spinVal = sSpin.val;

    // Visual Loaded-Die Landing row (uses @orc/dice-foundry blendLoadedDieRotation)
    const loadedWrap = document.createElement('div');
    loadedWrap.className = 'flex flex-wrap items-center gap-1 pt-1.5 border-t border-white/6';
    const loadedLbl = document.createElement('span');
    loadedLbl.className = 'text-[11px] text-[#71717a] mr-1';
    loadedLbl.textContent = 'Loaded';
    loadedLbl.title = 'Visual shortest-arc landing alignment (physics stays unmodified)';
    loadedWrap.appendChild(loadedLbl);

    for (const [mode, label] of [
      ['off', 'Natural'],
      ['max', 'Max (Crit)'],
      ['min', 'Min'],
      ['custom', 'Target'],
    ] as Array<[LoadedLandingMode, string]>) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.testid = `loaded-mode-${mode}`;
      b.textContent = label;
      b.className = 'px-2 py-0.5 rounded-md text-[11px] whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      b.addEventListener('click', () => this.actions.onLoadedLandingMode(mode));
      this.loadedModeBtns.set(mode, b);
      loadedWrap.appendChild(b);
    }

    this.loadedCustomInput = document.createElement('input');
    this.loadedCustomInput.type = 'number';
    this.loadedCustomInput.min = '0';
    this.loadedCustomInput.max = '100';
    this.loadedCustomInput.step = '1';
    this.loadedCustomInput.dataset.testid = 'loaded-custom-input';
    this.loadedCustomInput.title = 'Target face value for loaded visual landing';
    this.loadedCustomInput.className =
      'w-14 px-1.5 py-0.5 rounded bg-[#090a0e] border border-white/14 text-[11px] font-mono text-center text-[#f4f4f5] focus:outline-none focus:border-[#f2c96b]';
    this.loadedCustomInput.addEventListener('input', () => {
      const parsed = parseInt(this.loadedCustomInput.value, 10);
      if (Number.isFinite(parsed)) {
        this.actions.onLoadedCustomValue(parsed);
      }
    });
    loadedWrap.appendChild(this.loadedCustomInput);

    sliders.append(sScale.wrap, sForce.wrap, sSpin.wrap);

    // Stage Unfold & Dice Appear/Vanish Shader Transitions
    const stageRow = document.createElement('div');
    stageRow.className = 'flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-white/6';

    const stageBtns = document.createElement('div');
    stageBtns.className = 'flex flex-wrap items-center gap-1';

    const stageLbl = document.createElement('span');
    stageLbl.className = 'text-[11px] text-[#71717a] mr-1';
    stageLbl.textContent = 'Stage';

    this.preRollMatBtn = document.createElement('button');
    this.preRollMatBtn.type = 'button';
    this.preRollMatBtn.dataset.testid = 'btn-preroll-mat';
    this.preRollMatBtn.textContent = 'Pre-Roll Unfold';
    this.preRollMatBtn.title = 'Unfold the purple velvet mat or summon the tower, then materialize and roll';
    this.preRollMatBtn.className =
      'px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#f2c96b]/18 border border-[#f2c96b]/55 text-[#f2c96b] hover:bg-[#f2c96b] hover:text-[#111216] whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    this.preRollMatBtn.addEventListener('click', () => this.actions.onPreRollUnfold());

    this.toggleTrayBtn = document.createElement('button');
    this.toggleTrayBtn.type = 'button';
    this.toggleTrayBtn.dataset.testid = 'btn-toggle-mat';
    this.toggleTrayBtn.textContent = 'Fold Mat';
    this.toggleTrayBtn.title = 'Fold or unfold the velvet rolling mat / dice tower';
    this.toggleTrayBtn.className =
      'px-2 py-0.5 rounded-md text-[11px] bg-white/6 text-[#d4d4d8] hover:text-white hover:bg-white/14 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    this.toggleTrayBtn.addEventListener('click', () => this.actions.onToggleTrayVisible());

    this.toggleDiceAppearBtn = document.createElement('button');
    this.toggleDiceAppearBtn.type = 'button';
    this.toggleDiceAppearBtn.dataset.testid = 'btn-toggle-dice-appear';
    this.toggleDiceAppearBtn.textContent = 'Vanish Dice';
    this.toggleDiceAppearBtn.title = 'Animate dice disappearing or appearing with their style-matched shader';
    this.toggleDiceAppearBtn.className =
      'px-2 py-0.5 rounded-md text-[11px] bg-white/6 text-[#d4d4d8] hover:text-white hover:bg-white/14 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    this.toggleDiceAppearBtn.addEventListener('click', () => this.actions.onToggleDiceVisible());

    this.replayAppearBtn = document.createElement('button');
    this.replayAppearBtn.type = 'button';
    this.replayAppearBtn.dataset.testid = 'btn-replay-dice-appear';
    this.replayAppearBtn.textContent = 'Replay Appear';
    this.replayAppearBtn.title = 'Replay the dice materialize shader animation';
    this.replayAppearBtn.className =
      'px-2 py-0.5 rounded-md text-[11px] bg-white/6 text-[#d4d4d8] hover:text-white hover:bg-white/14 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    this.replayAppearBtn.addEventListener('click', () => this.actions.onReplayDiceAppear());

    stageBtns.append(stageLbl, this.preRollMatBtn, this.toggleTrayBtn, this.toggleDiceAppearBtn, this.replayAppearBtn);

    const appearWrap = document.createElement('label');
    appearWrap.className = 'flex items-center gap-1.5 text-[11px] text-[#a1a1aa]';
    appearWrap.appendChild(document.createTextNode('Appear FX'));
    this.appearStyleSelect = document.createElement('select');
    this.appearStyleSelect.dataset.testid = 'appear-style-select';
    this.appearStyleSelect.className =
      'px-1.5 py-0.5 rounded bg-[#090a0e] border border-white/14 text-[11px] text-[#f4f4f5] focus:outline-none focus:border-[#f2c96b] cursor-pointer';
    const autoAppearOpt = document.createElement('option');
    autoAppearOpt.value = 'auto';
    autoAppearOpt.textContent = 'Auto (Match Style)';
    this.appearStyleSelect.appendChild(autoAppearOpt);
    for (const eff of DICE_APPEAR_EFFECTS) {
      const opt = document.createElement('option');
      opt.value = eff.id;
      opt.textContent = eff.name;
      this.appearStyleSelect.appendChild(opt);
    }
    this.appearStyleSelect.addEventListener('change', () => {
      this.actions.onSelectAppearEffect(this.appearStyleSelect.value as DiceAppearEffectId);
    });
    appearWrap.appendChild(this.appearStyleSelect);

    stageRow.append(stageBtns, appearWrap);

    // Genre Tower & Mat Theme selector (6 procedural architectural themes + 1-click curated genre die pairing)
    const themeRow = document.createElement('div');
    themeRow.className = 'space-y-1.5 pt-1.5 border-t border-white/6';

    const themeHdr = document.createElement('div');
    themeHdr.className = 'flex items-center justify-between gap-2';

    const themeLbl = document.createElement('span');
    themeLbl.className = 'text-[11px] text-[#71717a]';
    themeLbl.textContent = 'Tower & Mat Theme';

    this.pairThemeDieBtn = document.createElement('button');
    this.pairThemeDieBtn.type = 'button';
    this.pairThemeDieBtn.dataset.testid = 'btn-pair-theme-die';
    this.pairThemeDieBtn.textContent = 'Pair Theme Die';
    this.pairThemeDieBtn.title = 'Equip the curated genre dice preset designed for the active tower/mat theme';
    this.pairThemeDieBtn.className =
      'px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/8 border border-white/14 text-[#e4e4e7] hover:bg-[#f2c96b]/20 hover:border-[#f2c96b]/60 hover:text-[#f2c96b] whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    this.pairThemeDieBtn.addEventListener('click', () => this.actions.onPairThemeDie());

    themeHdr.append(themeLbl, this.pairThemeDieBtn);

    const themeBtnsWrap = document.createElement('div');
    themeBtnsWrap.className = 'grid grid-cols-6 gap-1';

    for (const theme of TOWER_THEMES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.testid = `theme-${theme.id}`;
      btn.title = `${theme.name} (${theme.genre}) — ${theme.description}`;
      const dot = document.createElement('span');
      dot.className = 'inline-block w-1.5 h-1.5 rounded-full shrink-0';
      dot.style.backgroundColor = theme.badgeHex;
      const txt = document.createElement('span');
      txt.className = 'truncate';
      txt.textContent = theme.shortLabel === 'Steampunk' ? 'Steam' : theme.shortLabel;
      btn.append(dot, txt);
      btn.addEventListener('click', () => this.actions.onSelectTowerTheme(theme.id));
      this.themeBtns.set(theme.id, btn);
      themeBtnsWrap.appendChild(btn);
    }

    themeRow.append(themeHdr, themeBtnsWrap);

    // Velvet Mat GPU Blend Shapes (Place Mat animation + Pose Presets + Open/Bend/Corner sliders)
    this.matMorphSection = document.createElement('div');
    this.matMorphSection.dataset.testid = 'mat-blendshapes-section';
    this.matMorphSection.className = 'space-y-1.5 pt-1.5 border-t border-white/6';

    const matTopRow = document.createElement('div');
    matTopRow.className = 'flex flex-wrap items-center justify-between gap-1';

    const matLbl = document.createElement('span');
    matLbl.className = 'text-[11px] text-[#71717a]';
    matLbl.textContent = 'Mat Blend Shapes';

    const matPoseWrap = document.createElement('div');
    matPoseWrap.className = 'flex flex-wrap items-center gap-1';

    const placeMatBtn = document.createElement('button');
    placeMatBtn.type = 'button';
    placeMatBtn.dataset.testid = 'btn-mat-place';
    placeMatBtn.textContent = 'Place Mat';
    placeMatBtn.title = 'Animate placing the velvet mat down flat and snapping all 6 corners upright';
    placeMatBtn.className =
      'px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#f2c96b]/18 border border-[#f2c96b]/55 text-[#f2c96b] hover:bg-[#f2c96b] hover:text-[#111216] whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    placeMatBtn.addEventListener('click', () => this.actions.onPlayPlaceMat());
    matPoseWrap.appendChild(placeMatBtn);

    for (const [poseId, poseLabel] of [
      ['snapped', 'Snapped'],
      ['open-flat', 'Open Flat'],
      ['bend-flex', 'Flex Bend'],
      ['relaxed', 'Relaxed'],
    ] as Array<[MatPosePresetId, string]>) {
      const pb = document.createElement('button');
      pb.type = 'button';
      pb.dataset.testid = `btn-mat-pose-${poseId}`;
      pb.textContent = poseLabel;
      pb.className =
        'px-1.5 py-0.5 rounded-md text-[11px] bg-white/6 text-[#d4d4d8] hover:text-white hover:bg-white/14 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      pb.addEventListener('click', () => this.actions.onMatPosePreset(poseId));
      this.matPoseBtns.set(poseId, pb);
      matPoseWrap.appendChild(pb);
    }

    matTopRow.append(matLbl, matPoseWrap);

    const matSliders = document.createElement('div');
    matSliders.className = 'flex flex-wrap items-center justify-between gap-2';

    const sOpenFlat = this.mkSlider('Open', 0, 1, 0.02, (v) => this.actions.onTrayMorphChange({ openFlat: v }));
    sOpenFlat.input.dataset.testid = 'slider-mat-open';
    this.matOpenFlatInput = sOpenFlat.input;
    this.matOpenFlatVal = sOpenFlat.val;

    const sBendCurl = this.mkSlider('Bend', -1, 1, 0.02, (v) => this.actions.onTrayMorphChange({ bendCurl: v }));
    sBendCurl.input.dataset.testid = 'slider-mat-bend';
    this.matBendCurlInput = sBendCurl.input;
    this.matBendCurlVal = sBendCurl.val;

    const sCorner = this.mkSlider('Corner', 0, 1, 0.02, (v) => this.actions.onTrayMorphChange({ cornerRelax: v }));
    sCorner.input.dataset.testid = 'slider-mat-corner';
    this.matCornerRelaxInput = sCorner.input;
    this.matCornerRelaxVal = sCorner.val;

    matSliders.append(sOpenFlat.wrap, sBendCurl.wrap, sCorner.wrap);
    this.matMorphSection.append(matTopRow, matSliders);

    pane.append(quickGroup, presetsRow, styleWrap, loadedWrap, sliders, themeRow, this.matMorphSection, stageRow);
    return pane;
  }

  private buildShadersPane(): HTMLDivElement {
    const pane = document.createElement('div');
    pane.className = 'space-y-2';

    const featuredCount = ORC_SHADER_PRESETS.filter((s) => s.featured).length;
    const officialCount = ORC_SHADER_PRESETS.filter((s) => s.category === 'orc-official').length;
    const foundryCount = ORC_SHADER_PRESETS.filter((s) => s.category === 'foundry-new').length;

    const filterGroup = document.createElement('div');
    filterGroup.className = 'flex flex-wrap items-center gap-1';

    for (const [id, label] of [
      ['reworked', `Reworked (${REWORKED_SHADER_IDS.length})`],
      ['featured', `Showcase (${featuredCount})`],
      ['all', `All (${ORC_SHADER_PRESETS.length})`],
      ['orc-official', `ORC (${officialCount})`],
      ['foundry-new', `Foundry (${foundryCount})`],
    ] as Array<[ShaderCategoryFilter, string]>) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.className = 'px-2 py-1 rounded-md text-[11px] whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      btn.addEventListener('click', () => {
        this.shaderFilter = id;
        this.syncShaderFilterVisibility();
      });
      this.filterBtns.set(id, btn);
      filterGroup.appendChild(btn);
    }

    // Scrollable shader grid
    this.shaderGrid = document.createElement('div');
    this.shaderGrid.className = 'grid grid-cols-3 sm:grid-cols-4 gap-1.5 max-h-32 overflow-y-auto pr-1';

    for (const sh of ORC_SHADER_PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.category = sh.category;
      btn.dataset.featured = sh.featured ? 'true' : 'false';
      btn.dataset.reworked = REWORKED_SET.has(sh.id) ? 'true' : 'false';
      btn.dataset.shaderId = sh.id;
      btn.className =
        'flex items-center gap-1.5 px-2 py-1 rounded-md border text-left transition-colors cursor-pointer min-w-0';

      const swatch = document.createElement('span');
      swatch.className = 'w-3.5 h-3.5 rounded shrink-0 border border-white/20';
      swatch.style.background = `linear-gradient(135deg, ${sh.tint} 0%, ${sh.accent} 65%, ${sh.glow} 100%)`;

      const nameEl = document.createElement('span');
      nameEl.className = 'text-[11px] font-medium truncate';
      nameEl.textContent = sh.name;

      btn.append(swatch, nameEl);
      btn.addEventListener('click', () => this.actions.onSelectShader(sh));
      this.shaderCardBtns.set(sh.id, btn);
      this.shaderGrid.appendChild(btn);
    }

    // Material overrides row
    const matGroup = document.createElement('div');
    matGroup.className = 'flex flex-wrap items-center gap-1 pt-1.5 border-t border-white/6';
    for (const m of ORC_MATERIAL_PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = m.name;
      btn.className = 'px-2 py-0.5 rounded text-[11px] whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      btn.addEventListener('click', () => this.actions.onSelectMaterial(m));
      this.materialBtns.set(m.id, btn);
      matGroup.appendChild(btn);
    }

    // Volumetric Interior + Label VFX row
    const volRow = document.createElement('div');
    volRow.className = 'flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/6';

    const interiorWrap = document.createElement('label');
    interiorWrap.className = 'flex items-center gap-1.5 text-[11px] text-[#a1a1aa]';
    interiorWrap.appendChild(document.createTextNode('Core'));
    this.interiorSelect = document.createElement('select');
    this.interiorSelect.dataset.testid = 'interior-select';
    this.interiorSelect.className =
      'px-1.5 py-0.5 rounded bg-[#090a0e] border border-white/14 text-[11px] text-[#f4f4f5] focus:outline-none focus:border-[#f2c96b] cursor-pointer';
    for (const core of INTERIOR_CORES) {
      const opt = document.createElement('option');
      opt.value = core.id;
      opt.textContent = core.name;
      this.interiorSelect.appendChild(opt);
    }
    this.interiorSelect.addEventListener('change', () => {
      this.actions.onSelectInteriorCore(this.interiorSelect.value as InteriorCoreId);
    });
    interiorWrap.appendChild(this.interiorSelect);

    const sClarity = this.mkSlider('Glass', 0, 1, 0.02, (v) => this.actions.onGlassClarity(v));
    sClarity.input.dataset.testid = 'clarity-slider';
    this.clarityInput = sClarity.input;
    this.clarityVal = sClarity.val;

    const sFill = this.mkSlider('Fill', -0.55, 0.55, 0.02, (v) => this.actions.onInteriorFill(v));
    sFill.input.dataset.testid = 'fill-slider';
    this.fillInput = sFill.input;
    this.fillVal = sFill.val;

    const labelVfxWrap = document.createElement('label');
    labelVfxWrap.className = 'flex items-center gap-1.5 text-[11px] text-[#a1a1aa]';
    labelVfxWrap.appendChild(document.createTextNode('Label VFX'));
    this.labelVfxSelect = document.createElement('select');
    this.labelVfxSelect.dataset.testid = 'label-vfx-select';
    this.labelVfxSelect.className =
      'px-1.5 py-0.5 rounded bg-[#090a0e] border border-white/14 text-[11px] text-[#f4f4f5] focus:outline-none focus:border-[#f2c96b] cursor-pointer';
    for (const v of LABEL_VFX_PRESETS) {
      const opt = document.createElement('option');
      opt.value = v.id;
      opt.textContent = v.name;
      this.labelVfxSelect.appendChild(opt);
    }
    this.labelVfxSelect.addEventListener('change', () => {
      this.actions.onSelectLabelVfx(this.labelVfxSelect.value as LabelVfxId);
    });
    labelVfxWrap.appendChild(this.labelVfxSelect);

    volRow.append(interiorWrap, sClarity.wrap, sFill.wrap, labelVfxWrap);

    // Colors + Intensity + Params + Crit FX
    const tuner = document.createElement('div');
    tuner.className = 'flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/6';

    const colorWrap = document.createElement('div');
    colorWrap.className = 'flex items-center gap-2.5';
    const mkColor = (label: string, key: 'tint' | 'accent' | 'glow') => {
      const l = document.createElement('label');
      l.className = 'flex items-center gap-1 text-[11px] text-[#a1a1aa] cursor-pointer';
      const s = document.createElement('span');
      s.textContent = label;
      const inp = document.createElement('input');
      inp.type = 'color';
      inp.className = 'w-4 h-4 rounded border border-white/20 bg-transparent cursor-pointer';
      inp.addEventListener('input', () => this.actions.onColorChange(key, inp.value));
      l.append(s, inp);
      return { l, inp };
    };
    const cTint = mkColor('Tint', 'tint');
    const cAccent = mkColor('Accent', 'accent');
    const cGlow = mkColor('Glow', 'glow');
    this.tintInput = cTint.inp;
    this.accentInput = cAccent.inp;
    this.glowInput = cGlow.inp;
    colorWrap.append(cTint.l, cAccent.l, cGlow.l);

    const sInt = this.mkSlider('Int', 0, 2, 0.05, (v) => this.actions.onIntensity(v));
    const sP0 = this.mkSlider('Scale', 0.5, 10, 0.1, (v) => this.actions.onParamChange(0, v));
    const sP1 = this.mkSlider('Detail', 0, 1.5, 0.05, (v) => this.actions.onParamChange(1, v));
    this.intensityInput = sInt.input;
    this.intensityVal = sInt.val;
    this.param0Wrap = sP0.wrap;
    this.param0Label = sP0.lbl;
    this.param0Input = sP0.input;
    this.param0Val = sP0.val;
    this.param1Wrap = sP1.wrap;
    this.param1Label = sP1.lbl;
    this.param1Input = sP1.input;
    this.param1Val = sP1.val;

    const critWrap = document.createElement('label');
    critWrap.className = 'flex items-center gap-1 text-[11px] text-[#a1a1aa]';
    critWrap.appendChild(document.createTextNode('Crit'));
    this.critSelect = document.createElement('select');
    this.critSelect.className =
      'px-1.5 py-0.5 rounded bg-[#090a0e] border border-white/12 text-[11px] text-[#f4f4f5] focus:outline-none focus:border-[#f2c96b] cursor-pointer';
    for (const c of ORC_CRIT_HIGHLIGHTS) {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.name;
      this.critSelect.appendChild(opt);
    }
    this.critSelect.addEventListener('change', () => {
      const found = ORC_CRIT_HIGHLIGHTS.find((c) => c.id === this.critSelect.value);
      if (found) this.actions.onSelectCritHighlight(found);
    });
    critWrap.appendChild(this.critSelect);

    tuner.append(colorWrap, sInt.wrap, sP0.wrap, sP1.wrap, critWrap);

    pane.append(filterGroup, this.shaderGrid, matGroup, volRow, tuner);
    return pane;
  }

  private buildModelsPane(): HTMLDivElement {
    const pane = document.createElement('div');
    pane.className = 'space-y-2';

    // Row 1: Polyhedron + Shader Edge Softness slider
    const row1 = document.createElement('div');
    row1.className = 'flex flex-wrap items-center justify-between gap-2';

    const polyWrap = document.createElement('div');
    polyWrap.className = 'flex flex-wrap items-center gap-1';
    for (const dt of DIE_TYPES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = dt;
      b.className = 'px-2 py-0.5 rounded-md text-xs font-mono transition-colors cursor-pointer';
      b.addEventListener('click', () => this.actions.onSelectDieType(dt));
      this.dieTypeBtns.set(dt, b);
      polyWrap.appendChild(b);
    }

    const edgeSoftWrap = document.createElement('label');
    edgeSoftWrap.className = 'flex items-center gap-1.5 text-[11px] text-[#e4e4e7] font-medium';
    const edgeLbl = document.createElement('span');
    edgeLbl.textContent = 'Edge Softness';
    this.edgeSoftInput = document.createElement('input');
    this.edgeSoftInput.type = 'range';
    this.edgeSoftInput.min = '0';
    this.edgeSoftInput.max = '1';
    this.edgeSoftInput.step = '0.02';
    this.edgeSoftInput.dataset.testid = 'edge-softness-slider';
    this.edgeSoftInput.className = 'w-20 accent-[#f2c96b] cursor-pointer';
    this.edgeSoftVal = document.createElement('span');
    this.edgeSoftVal.className = 'font-mono tabular-nums text-[#f2c96b] w-9 text-right';
    this.edgeSoftInput.addEventListener('input', () => {
      const v = parseFloat(this.edgeSoftInput.value);
      this.edgeSoftVal.textContent = `${Math.round(v * 100)}%`;
      this.actions.onEdgeSoftness(v);
    });
    edgeSoftWrap.append(edgeLbl, this.edgeSoftInput, this.edgeSoftVal);

    row1.append(polyWrap, edgeSoftWrap);

    // Row 2: All 9 Model Profiles
    const row2 = document.createElement('div');
    row2.className = 'flex flex-wrap items-center gap-1 pt-1 border-t border-white/6';
    for (const p of MODEL_PROFILES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = p.name;
      b.title = p.description;
      b.dataset.testid = `profile-${p.id}`;
      b.className = 'px-2 py-1 rounded-md text-[11px] whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      b.addEventListener('click', () => this.actions.onSelectProfile(p.id));
      this.profileBtns.set(p.id, b);
      row2.appendChild(b);
    }

    // Row 3: Decal style, Ink finish, Symbols, Ink/Cavity colors, Carve, Sound
    const row3 = document.createElement('div');
    row3.className = 'flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/6';

    const leftEngrave = document.createElement('div');
    leftEngrave.className = 'flex flex-wrap items-center gap-2';

    this.decalSelect = this.mkSelect(
      DECAL_STYLES.map((d) => [d.id, d.name]),
      (val) => this.actions.onSelectDecalStyle(val as DecalStyleId),
    );
    this.inkFinishSelect = this.mkSelect(
      INK_FINISHES.map((f) => [f.id, f.name]),
      (val) => this.actions.onSelectInkFinish(val as InkFinishId),
    );
    this.symbolPackSelect = this.mkSelect(
      SYMBOL_PACKS.map((sp) => [sp.id, sp.name]),
      (val) => this.actions.onSelectSymbolPack(val as SymbolPackId),
    );
    this.symbolPackSelect.dataset.testid = 'symbol-pack-select';

    const inkWrap = document.createElement('label');
    inkWrap.className = 'flex items-center gap-1 text-[11px] text-[#a1a1aa] cursor-pointer';
    inkWrap.appendChild(document.createTextNode('Ink'));
    this.numColorInput = document.createElement('input');
    this.numColorInput.type = 'color';
    this.numColorInput.className = 'w-4 h-4 rounded border border-white/20 bg-transparent cursor-pointer';
    this.numColorInput.addEventListener('input', () =>
      this.actions.onColorChange('numeralColor', this.numColorInput.value),
    );
    inkWrap.appendChild(this.numColorInput);

    const cavWrap = document.createElement('label');
    cavWrap.className = 'flex items-center gap-1 text-[11px] text-[#a1a1aa] cursor-pointer';
    cavWrap.appendChild(document.createTextNode('Cav'));
    this.numOutlineInput = document.createElement('input');
    this.numOutlineInput.type = 'color';
    this.numOutlineInput.className = 'w-4 h-4 rounded border border-white/20 bg-transparent cursor-pointer';
    this.numOutlineInput.addEventListener('input', () =>
      this.actions.onColorChange('numeralOutline', this.numOutlineInput.value),
    );
    cavWrap.appendChild(this.numOutlineInput);

    const carveWrap = document.createElement('label');
    carveWrap.className = 'flex items-center gap-1 text-[11px] text-[#a1a1aa]';
    carveWrap.appendChild(document.createTextNode('Carve'));
    this.carveInput = document.createElement('input');
    this.carveInput.type = 'range';
    this.carveInput.min = '0.2';
    this.carveInput.max = '1.5';
    this.carveInput.step = '0.05';
    this.carveInput.className = 'w-14 accent-[#f2c96b] cursor-pointer';
    this.carveInput.addEventListener('input', () => {
      this.actions.onNumeralDepth(parseFloat(this.carveInput.value));
    });
    carveWrap.appendChild(this.carveInput);

    leftEngrave.append(this.decalSelect, this.inkFinishSelect, this.symbolPackSelect, inkWrap, cavWrap, carveWrap);

    const soundWrap = document.createElement('div');
    soundWrap.className = 'flex items-center gap-1';
    const soundLbl = document.createElement('span');
    soundLbl.className = 'text-[11px] text-[#71717a]';
    soundLbl.textContent = 'SFX';
    this.soundSelect = this.mkSelect(
      DIE_SOUND_PROFILES.map((sp) => [sp.id, sp.label]),
      (val) => this.actions.onSelectSound(val as DieSoundClass),
    );
    this.soundSelect.dataset.testid = 'models-sound-select';
    soundWrap.append(soundLbl, this.soundSelect);

    row3.append(leftEngrave, soundWrap);

    // Row 4: Wireframe / Turntable + Focus face + Face Decal Override
    const row4 = document.createElement('div');
    row4.className = 'flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/6';

    this.wireBtn = document.createElement('button');
    this.wireBtn.type = 'button';
    this.wireBtn.textContent = 'Wire';
    this.wireBtn.className = 'px-2 py-0.5 rounded text-[11px] border transition-colors cursor-pointer';
    this.wireBtn.addEventListener('click', () => this.actions.onToggleWireframe());

    this.turnBtn = document.createElement('button');
    this.turnBtn.type = 'button';
    this.turnBtn.textContent = 'Spin';
    this.turnBtn.className = 'px-2 py-0.5 rounded text-[11px] border transition-colors cursor-pointer';
    this.turnBtn.addEventListener('click', () => this.actions.onToggleTurntable());

    const alignGroup = document.createElement('div');
    alignGroup.className = 'flex items-center gap-0.5 pl-1 border-l border-white/10';
    for (const [mode, label, tip] of [
      ['camera', 'Face Cam', 'Tilt selected face toward camera for engraving inspection'],
      ['up', 'Point +Y', 'Orient selected face straight upward (+Y) via quaternionForFaceUp'],
    ] as Array<[InspectAlignMode, string, string]>) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.testid = `inspect-align-${mode}`;
      b.textContent = label;
      b.title = tip;
      b.className = 'px-2 py-0.5 rounded text-[11px] border transition-colors cursor-pointer';
      b.addEventListener('click', () => this.actions.onInspectAlignMode(mode));
      this.alignModeBtns.set(mode, b);
      alignGroup.appendChild(b);
    }

    this.inspectTopFaceBadge = document.createElement('span');
    this.inspectTopFaceBadge.dataset.testid = 'inspect-top-face';
    this.inspectTopFaceBadge.className =
      'text-[11px] font-mono text-[#a1a1aa] px-1.5 py-0.5 rounded bg-white/4 border border-white/8 whitespace-nowrap';
    this.inspectTopFaceBadge.textContent = 'Top +Y: 20';

    this.focusFaceContainer = document.createElement('div');
    this.focusFaceContainer.className = 'flex flex-wrap items-center gap-1';

    row4.append(this.wireBtn, this.turnBtn, alignGroup, this.inspectTopFaceBadge, this.focusFaceContainer);

    const row5 = document.createElement('div');
    row5.className = 'flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-white/6';

    const overrideLeft = document.createElement('div');
    overrideLeft.className = 'flex flex-wrap items-center gap-1';

    this.faceOverrideLabel = document.createElement('span');
    this.faceOverrideLabel.className = 'text-[11px] text-[#a1a1aa] mr-0.5 whitespace-nowrap';
    this.faceOverrideLabel.textContent = 'Face 20:';
    overrideLeft.appendChild(this.faceOverrideLabel);

    for (const emoji of QUICK_FACE_DECALS.slice(0, 8)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = emoji;
      b.title = `Replace focused face with ${emoji}`;
      b.className =
        'w-5 h-5 rounded text-[11px] flex items-center justify-center bg-white/5 border border-white/8 hover:bg-[#f2c96b]/20 hover:border-[#f2c96b] transition-colors cursor-pointer';
      b.addEventListener('click', () => {
        this.actions.onSetFaceOverride(this.activeFocusFaceIdx, emoji);
        this.actions.onFocusFace(this.activeFocusFaceIdx);
      });
      overrideLeft.appendChild(b);
    }

    const overrideRight = document.createElement('div');
    overrideRight.className = 'flex items-center gap-1';

    this.faceOverrideInput = document.createElement('input');
    this.faceOverrideInput.type = 'text';
    this.faceOverrideInput.maxLength = 4;
    this.faceOverrideInput.placeholder = 'Emoji';
    this.faceOverrideInput.dataset.testid = 'face-decal-input';
    this.faceOverrideInput.className =
      'w-16 px-1.5 py-0.5 rounded bg-[#090a0e] border border-white/14 text-[11px] text-center text-[#f4f4f5] placeholder-[#71717a] focus:outline-none focus:border-[#f2c96b]';
    this.faceOverrideInput.addEventListener('input', () => {
      this.actions.onSetFaceOverride(this.activeFocusFaceIdx, this.faceOverrideInput.value.trim());
    });

    const resetFaceBtn = document.createElement('button');
    resetFaceBtn.type = 'button';
    resetFaceBtn.textContent = 'Reset';
    resetFaceBtn.className =
      'px-1.5 py-0.5 rounded text-[10px] bg-white/6 border border-white/10 text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors cursor-pointer';
    resetFaceBtn.addEventListener('click', () => {
      this.actions.onSetFaceOverride(this.activeFocusFaceIdx, '');
    });

    this.faceOverrideClearAllBtn = document.createElement('button');
    this.faceOverrideClearAllBtn.type = 'button';
    this.faceOverrideClearAllBtn.textContent = 'Clear';
    this.faceOverrideClearAllBtn.className =
      'hidden px-1.5 py-0.5 rounded text-[10px] bg-white/6 border border-white/10 text-[#f87171] hover:bg-white/12 transition-colors cursor-pointer';
    this.faceOverrideClearAllBtn.addEventListener('click', () => {
      this.actions.onClearFaceOverrides();
    });

    overrideRight.append(this.faceOverrideInput, resetFaceBtn, this.faceOverrideClearAllBtn);
    row5.append(overrideLeft, overrideRight);

    pane.append(row1, row2, row3, row4, row5);
    return pane;
  }

  private buildMatrixPane(): HTMLDivElement {
    const pane = document.createElement('div');
    pane.className = 'space-y-2';

    // Display Mode: All At Once vs Paged
    const displayRow = document.createElement('div');
    displayRow.className = 'flex flex-wrap items-center justify-between gap-1.5';

    const dispLeft = document.createElement('div');
    dispLeft.className = 'flex items-center gap-1.5';
    const dispLbl = document.createElement('span');
    dispLbl.className = 'text-[11px] text-[#71717a] w-14 shrink-0';
    dispLbl.textContent = 'Table';
    dispLeft.appendChild(dispLbl);

    for (const [val, label] of [
      [true, 'All At Once'],
      [false, 'Paged (4 rows)'],
    ] as Array<[boolean, string]>) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.testid = val ? 'matrix-show-all-on' : 'matrix-show-all-off';
      btn.textContent = label;
      btn.className = 'px-2.5 py-1 rounded-md text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      btn.addEventListener('click', () => this.actions.onMatrixToggleShowAll(val));
      this.matrixShowAllBtns.set(val, btn);
      dispLeft.appendChild(btn);
    }

    const physBtns = document.createElement('div');
    physBtns.className = 'flex items-center gap-1';

    const tumbleBtn = document.createElement('button');
    tumbleBtn.type = 'button';
    tumbleBtn.textContent = 'Tumble All';
    tumbleBtn.title = 'Launch all dice with physics (Space)';
    tumbleBtn.className =
      'px-2 py-1 rounded-md text-[11px] font-medium bg-[#f2c96b]/18 border border-[#f2c96b]/45 text-[#f2c96b] hover:bg-[#f2c96b] hover:text-[#111216] transition-colors cursor-pointer';
    tumbleBtn.addEventListener('click', () => this.actions.onMatrixTumbleAll());

    const regridBtn = document.createElement('button');
    regridBtn.type = 'button';
    regridBtn.textContent = 'Re-Grid';
    regridBtn.title = 'Reset dice to neat grid positions (G)';
    regridBtn.className =
      'px-2 py-1 rounded-md text-[11px] bg-white/6 border border-white/10 text-[#d4d4d8] hover:text-white hover:bg-white/12 transition-colors cursor-pointer';
    regridBtn.addEventListener('click', () => this.actions.onMatrixRegrid());

    physBtns.append(tumbleBtn, regridBtn);
    displayRow.append(dispLeft, physBtns);

    // Swarm Scale picker (48 full-shader grid vs 250..5,000 hardware-instanced WASM swarm)
    const swarmRow = document.createElement('div');
    swarmRow.className = 'flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/6';
    const swarmLbl = document.createElement('span');
    swarmLbl.className = 'text-[11px] text-[#71717a] w-14 shrink-0';
    swarmLbl.textContent = 'Swarm';
    swarmRow.appendChild(swarmLbl);

    for (const [cnt, label] of [
      [0, `Grid (${ORC_SHADER_PRESETS.length})`],
      [250, '250'],
      [1000, '1K'],
      [2500, '2.5K'],
      [5000, '5K'],
    ] as Array<[number, string]>) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.testid = `swarm-count-${cnt}`;
      btn.textContent = label;
      btn.className = 'px-2 py-0.5 rounded-md text-[11px] font-mono whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      btn.addEventListener('click', () => this.actions.onSwarmCount(cnt));
      this.swarmCountBtns.set(cnt, btn);
      swarmRow.appendChild(btn);
    }

    // Row Axis picker
    const rowAxisWrap = document.createElement('div');
    rowAxisWrap.className = 'flex items-center gap-1.5 pt-1 border-t border-white/6';
    const rowLbl = document.createElement('span');
    rowLbl.className = 'text-[11px] text-[#71717a] w-14 shrink-0';
    rowLbl.textContent = 'Items';
    rowAxisWrap.appendChild(rowLbl);

    for (const [id, label] of [
      ['shaders', 'Shaders'],
      ['models', 'Models (9)'],
      ['polyhedra', 'Polyhedra'],
    ] as Array<[MatrixRowAxis, string]>) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.testid = `matrix-row-axis-${id}`;
      btn.textContent = label;
      btn.className = 'px-2.5 py-1 rounded-md text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      btn.addEventListener('click', () => this.actions.onMatrixRowAxis(id));
      this.matrixRowBtns.set(id, btn);
      rowAxisWrap.appendChild(btn);
    }

    // Col Axis picker
    const colAxisWrap = document.createElement('div');
    colAxisWrap.className = 'flex flex-wrap items-center gap-1.5';
    const colLbl = document.createElement('span');
    colLbl.className = 'text-[11px] text-[#71717a] w-14 shrink-0';
    colLbl.textContent = 'Columns';
    colAxisWrap.appendChild(colLbl);

    for (const [id, label] of [
      ['single', 'All Grid'],
      ['intensities', 'Intensities'],
      ['models', 'Models'],
      ['edge-softness', 'Edge Soft'],
      ['polyhedra', 'Polyhedra'],
    ] as Array<[MatrixColAxis, string]>) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.testid = `matrix-col-axis-${id}`;
      btn.textContent = label;
      btn.className = 'px-2 py-1 rounded-md text-[11px] whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      btn.addEventListener('click', () => this.actions.onMatrixColAxis(id));
      this.matrixColBtns.set(id, btn);
      colAxisWrap.appendChild(btn);
    }

    // Shader Filter Group (when rows = shaders)
    this.matrixGroupWrap = document.createElement('div');
    this.matrixGroupWrap.className = 'flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/6';
    const grpLbl = document.createElement('span');
    grpLbl.className = 'text-[11px] text-[#71717a] w-14 shrink-0';
    grpLbl.textContent = 'Group';
    this.matrixGroupWrap.appendChild(grpLbl);

    for (const [id, label] of [
      ['all', `All (${ORC_SHADER_PRESETS.length})`],
      ['reworked', `Reworked (${REWORKED_SHADER_IDS.length})`],
      ['glass-cores', 'Glass Cores'],
      ['craft-matte', 'Craft Matte'],
    ] as Array<[MatrixFilterGroup, string]>) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.testid = `matrix-group-${id}`;
      btn.textContent = label;
      btn.className = 'px-2 py-1 rounded-md text-[11px] whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      btn.addEventListener('click', () => this.actions.onMatrixFilterGroup(id));
      this.matrixGroupBtns.set(id, btn);
      this.matrixGroupWrap.appendChild(btn);
    }

    // Shader Performance LOD & Stress Loop Benchmark row
    const perfRow = document.createElement('div');
    perfRow.className = 'flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-white/6';

    const lodGroup = document.createElement('div');
    lodGroup.className = 'flex items-center gap-1';
    const lodLbl = document.createElement('span');
    lodLbl.className = 'text-[11px] text-[#71717a] w-14 shrink-0';
    lodLbl.textContent = 'Shader LOD';
    lodGroup.appendChild(lodLbl);

    for (const [id, label] of [
      ['auto', 'Auto'],
      ['fast', 'Fast'],
      ['balanced', 'Balanced'],
      ['ultra', 'Ultra'],
    ] as Array<[QualityLodMode, string]>) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.testid = `quality-lod-${id}`;
      btn.textContent = label;
      btn.className = 'px-2 py-0.5 rounded text-[11px] whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      btn.addEventListener('click', () => this.actions.onQualityLod(id));
      this.qualityLodBtns.set(id, btn);
      lodGroup.appendChild(btn);
    }

    this.perfStressBtn = document.createElement('button');
    this.perfStressBtn.type = 'button';
    this.perfStressBtn.dataset.testid = 'perf-stress-toggle';
    this.perfStressBtn.textContent = 'Stress Loop';
    this.perfStressBtn.title = 'Continuously render every frame to benchmark GPU shader throughput';
    this.perfStressBtn.className = 'px-2 py-0.5 rounded text-[11px] border transition-colors cursor-pointer';
    this.perfStressBtn.addEventListener('click', () => this.actions.onTogglePerfStressLoop());

    perfRow.append(lodGroup, this.perfStressBtn);

    // Pagination + Auto-Spin + Reset View + Live Perf Detail
    const footRow = document.createElement('div');
    footRow.className = 'flex items-center justify-between gap-2 pt-1.5 border-t border-white/6';

    this.matrixPageBar = document.createElement('div');
    this.matrixPageBar.className = 'flex items-center gap-1 flex-wrap';

    const rightControls = document.createElement('div');
    rightControls.className = 'flex items-center gap-1.5 shrink-0';

    this.matrixLabelsCardBtn = document.createElement('button');
    this.matrixLabelsCardBtn.type = 'button';
    this.matrixLabelsCardBtn.dataset.testid = 'matrix-card-labels-toggle';
    this.matrixLabelsCardBtn.textContent = 'Labels: Off';
    this.matrixLabelsCardBtn.setAttribute('aria-pressed', 'false');
    this.matrixLabelsCardBtn.title = 'Show/hide floating dice labels (L)';
    this.matrixLabelsCardBtn.className = 'px-2 py-1 rounded-md text-[11px] border transition-colors cursor-pointer';
    this.matrixLabelsCardBtn.addEventListener('click', () => this.actions.onMatrixToggleLabels());

    this.matrixSpinBtn = document.createElement('button');
    this.matrixSpinBtn.type = 'button';
    this.matrixSpinBtn.textContent = 'Auto-Spin';
    this.matrixSpinBtn.className = 'px-2 py-1 rounded-md text-[11px] border transition-colors cursor-pointer';
    this.matrixSpinBtn.addEventListener('click', () => this.actions.onMatrixToggleSpin());

    const resetAngleBtn = document.createElement('button');
    resetAngleBtn.type = 'button';
    resetAngleBtn.textContent = 'Reset View';
    resetAngleBtn.className =
      'px-2 py-1 rounded-md text-[11px] bg-white/6 border border-white/10 text-[#d4d4d8] hover:text-white hover:bg-white/12 transition-colors cursor-pointer';
    resetAngleBtn.addEventListener('click', () => this.actions.onResetCamera());

    rightControls.append(this.matrixLabelsCardBtn, this.matrixSpinBtn, resetAngleBtn);
    footRow.append(this.matrixPageBar, rightControls);

    // Controls hint + live metrics readout
    const hintRow = document.createElement('div');
    hintRow.className = 'flex flex-wrap items-center justify-between gap-1 pt-1 border-t border-white/6 text-[10px] text-[#71717a]';
    const hintTxt = document.createElement('span');
    hintTxt.textContent = 'Drag die: Grab/throw · Drag empty: Orbit · Right-drag/WASD: Move · L: Labels';
    this.matrixPerfDetail = document.createElement('span');
    this.matrixPerfDetail.dataset.testid = 'matrix-perf-detail';
    this.matrixPerfDetail.className = 'font-mono tabular-nums text-[#a1a1aa]';
    this.matrixPerfDetail.textContent = '';
    hintRow.append(hintTxt, this.matrixPerfDetail);

    pane.append(displayRow, swarmRow, rowAxisWrap, colAxisWrap, this.matrixGroupWrap, perfRow, footRow, hintRow);
    return pane;
  }

  private buildPicksPane(): HTMLDivElement {
    const pane = document.createElement('div');
    pane.className = 'space-y-2';

    const topRow = document.createElement('div');
    topRow.className = 'flex items-center justify-between gap-2';

    const filterWrap = document.createElement('div');
    filterWrap.className = 'flex items-center gap-1';

    for (const [id, label] of [
      ['all', 'All'],
      ['like', '✓ Liked'],
      ['dislike', '✕ Disliked'],
    ] as Array<['all' | MatrixRating, string]>) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.className = 'px-2 py-0.5 rounded text-[11px] transition-colors cursor-pointer';
      btn.addEventListener('click', () => {
        this.picksFilter = id;
        this.lastPicksSig = '';
        if (this.latestState) this.syncPicks(this.latestState);
      });
      this.picksFilterBtns.set(id, btn);
      filterWrap.appendChild(btn);
    }

    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'flex items-center gap-1';

    this.picksCopyBtn = document.createElement('button');
    this.picksCopyBtn.type = 'button';
    this.picksCopyBtn.textContent = 'Copy JSON';
    this.picksCopyBtn.className =
      'px-2 py-0.5 rounded text-[11px] bg-white/8 border border-white/12 text-[#f4f4f5] hover:bg-white/15 transition-colors cursor-pointer';
    this.picksCopyBtn.addEventListener('click', () => {
      if (!this.latestState) return;
      const payload = Object.entries(this.latestState.matrixRatings).map(([cellKey, rating]) => ({
        rating,
        ...(this.latestState!.matrixRatedCells[cellKey] ?? { cellKey }),
      }));
      navigator.clipboard?.writeText(JSON.stringify(payload, null, 2)).catch(() => {});
      this.picksCopyBtn.textContent = 'Copied';
      if (this.picksCopyTimer) window.clearTimeout(this.picksCopyTimer);
      this.picksCopyTimer = window.setTimeout(() => {
        this.picksCopyBtn.textContent = 'Copy JSON';
      }, 1500);
    });

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.textContent = 'Clear';
    clearBtn.className =
      'px-2 py-0.5 rounded text-[11px] bg-white/6 border border-white/10 text-[#f87171] hover:bg-white/12 transition-colors cursor-pointer';
    clearBtn.addEventListener('click', () => this.actions.onClearRatings());

    actionsWrap.append(this.picksCopyBtn, clearBtn);
    topRow.append(filterWrap, actionsWrap);

    this.picksList = document.createElement('div');
    this.picksList.className = 'space-y-1 max-h-40 overflow-y-auto pr-1';

    pane.append(topRow, this.picksList);
    return pane;
  }

  private buildSfxPane(): HTMLDivElement {
    const pane = document.createElement('div');
    pane.className = 'space-y-2';

    // 1. Die Material Acoustic Profile (10 physical models)
    const matRow = document.createElement('div');
    matRow.className = 'space-y-1';
    const matHdr = document.createElement('div');
    matHdr.className = 'flex items-center justify-between gap-2';
    const matLbl = document.createElement('span');
    matLbl.className = 'text-[11px] font-medium text-[#a1a1aa]';
    matLbl.textContent = 'Die Acoustic Material (10)';
    this.sfxSubtitleEl = document.createElement('span');
    this.sfxSubtitleEl.className = 'text-[10px] text-[#71717a] truncate';
    this.sfxSubtitleEl.textContent = DIE_SOUND_PROFILES[0].tagline;
    matHdr.append(matLbl, this.sfxSubtitleEl);

    const matGrid = document.createElement('div');
    matGrid.className = 'flex flex-wrap items-center gap-1';
    for (const sp of DIE_SOUND_PROFILES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.testid = `sfx-mat-${sp.id}`;
      b.textContent = sp.label;
      b.title = sp.tagline;
      b.className = 'px-2 py-0.5 rounded-md text-[11px] whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      b.addEventListener('click', () => this.actions.onSelectSound(sp.id));
      this.sfxMaterialBtns.set(sp.id, b);
      matGrid.appendChild(b);
    }
    matRow.append(matHdr, matGrid);

    // 2. Tabletop / Tray Surface Acoustics (6 surfaces + custom stereo room IR)
    const surfRow = document.createElement('div');
    surfRow.className = 'flex flex-wrap items-center gap-1 pt-1.5 border-t border-white/6';
    const surfLbl = document.createElement('span');
    surfLbl.className = 'text-[11px] text-[#71717a] w-14 shrink-0';
    surfLbl.textContent = 'Table';
    surfRow.appendChild(surfLbl);
    for (const ts of TRAY_SURFACES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.testid = `sfx-surface-${ts.id}`;
      b.textContent = ts.label;
      b.title = ts.tagline;
      b.className = 'px-2 py-0.5 rounded-md text-[11px] whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      b.addEventListener('click', () => this.actions.onSelectSfxSurface(ts.id));
      this.sfxSurfaceBtns.set(ts.id, b);
      surfRow.appendChild(b);
    }

    // 3. AAA Crit / Fumble SFX Theme (5 packs)
    const critRow = document.createElement('div');
    critRow.className = 'flex flex-wrap items-center gap-1 pt-1.5 border-t border-white/6';
    const critLbl = document.createElement('span');
    critLbl.className = 'text-[11px] text-[#71717a] w-14 shrink-0';
    critLbl.textContent = 'Crit FX';
    critRow.appendChild(critLbl);
    for (const ct of CRIT_SFX_THEMES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.testid = `sfx-crit-${ct.id}`;
      b.textContent = ct.label;
      b.title = ct.tagline;
      b.className = 'px-2 py-0.5 rounded-md text-[11px] whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      b.addEventListener('click', () => this.actions.onSelectSfxCritTheme(ct.id));
      this.sfxCritThemeBtns.set(ct.id, b);
      critRow.appendChild(b);
    }

    // 4. Mix Sliders (Master, Room Reverb, Roll Chatter)
    const mixRow = document.createElement('div');
    mixRow.className = 'flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/6';
    const sMaster = this.mkSlider('Vol', 0, 1.4, 0.05, (v) => this.actions.onSfxMasterVolume(v));
    const sReverb = this.mkSlider('Room', 0, 1.0, 0.05, (v) => this.actions.onSfxReverbMix(v));
    const sChatter = this.mkSlider('Roll', 0, 1.0, 0.05, (v) => this.actions.onSfxRollChatter(v));
    this.sfxMasterInput = sMaster.input;
    this.sfxMasterVal = sMaster.val;
    this.sfxReverbInput = sReverb.input;
    this.sfxReverbVal = sReverb.val;
    this.sfxChatterInput = sChatter.input;
    this.sfxChatterVal = sChatter.val;
    mixRow.append(sMaster.wrap, sReverb.wrap, sChatter.wrap);

    // 5. Live Foley Audition Soundboard
    const auditionRow = document.createElement('div');
    auditionRow.className = 'flex flex-wrap items-center gap-1 pt-1.5 border-t border-white/6';
    const audLbl = document.createElement('span');
    audLbl.className = 'text-[11px] text-[#71717a] w-14 shrink-0';
    audLbl.textContent = 'Test SFX';
    auditionRow.appendChild(audLbl);

    const auditionDefs: Array<[AuditionSfxKind, string, string]> = [
      ['throw', 'Throw', 'Audition throw-style cup shake & release'],
      ['floor', 'Tray Hit', 'Audition direct tray floor drop'],
      ['wall', 'Wall Knock', 'Audition tray rim / wall bounce'],
      ['die-to-die', 'Die Clack', 'Audition sharp die-on-die facet collision'],
      ['roll-sequence', 'Full Roll', 'Audition multi-bounce roll chatter & settle'],
      ['pickup', 'Grab', 'Audition tactile die pickup click'],
      ['crit-20', 'Nat 20', 'Audition Critical Success fanfare'],
      ['crit-1', 'Nat 1', 'Audition Critical Fumble stinger'],
    ];
    for (const [kind, label, tip] of auditionDefs) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.testid = `sfx-audition-${kind}`;
      b.textContent = label;
      b.title = tip;
      b.className =
        kind === 'crit-20'
          ? 'px-2 py-0.5 rounded text-[11px] font-medium bg-[#f2c96b]/18 border border-[#f2c96b]/45 text-[#f2c96b] hover:bg-[#f2c96b] hover:text-[#111216] transition-colors cursor-pointer'
          : kind === 'crit-1'
            ? 'px-2 py-0.5 rounded text-[11px] font-medium bg-red-500/14 border border-red-400/35 text-red-300 hover:bg-red-500/30 transition-colors cursor-pointer'
            : 'px-2 py-0.5 rounded text-[11px] bg-white/6 border border-white/10 text-[#e4e4e7] hover:bg-white/14 hover:text-white transition-colors cursor-pointer';
      b.addEventListener('click', () => this.actions.onAuditionSfx(kind));
      auditionRow.appendChild(b);
    }

    pane.append(matRow, surfRow, critRow, mixRow, auditionRow);
    return pane;
  }

  private mkSlider(
    name: string,
    min: number,
    max: number,
    step: number,
    onChange: (v: number) => void,
  ) {
    const wrap = document.createElement('label');
    wrap.className = 'flex items-center gap-1.5 text-[11px] text-[#a1a1aa]';
    const lbl = document.createElement('span');
    lbl.textContent = name;
    const input = document.createElement('input');
    input.type = 'range';
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.className = 'w-14 accent-[#f2c96b] cursor-pointer';
    const val = document.createElement('span');
    val.className = 'font-mono tabular-nums text-[#e4e4e7] w-7 text-right';
    input.addEventListener('input', () => {
      const n = parseFloat(input.value);
      val.textContent = n.toFixed(2);
      onChange(n);
    });
    wrap.append(lbl, input, val);
    return { wrap, lbl, input, val };
  }

  private mkSelect(options: Array<[string, string]>, onChange: (val: string) => void): HTMLSelectElement {
    const sel = document.createElement('select');
    sel.className =
      'px-1.5 py-0.5 rounded bg-[#090a0e] border border-white/14 text-[11px] text-[#f4f4f5] focus:outline-none focus:border-[#f2c96b] cursor-pointer';
    for (const [val, label] of options) {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = label;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => onChange(sel.value));
    return sel;
  }

  private matchesShaderFilter(btn: HTMLButtonElement): boolean {
    if (this.shaderFilter === 'all') return true;
    if (this.shaderFilter === 'reworked') return btn.dataset.reworked === 'true';
    if (this.shaderFilter === 'featured') return btn.dataset.featured === 'true';
    return btn.dataset.category === this.shaderFilter;
  }

  private syncShaderFilterVisibility() {
    for (const [id, btn] of this.filterBtns.entries()) {
      const active = id === this.shaderFilter;
      btn.className = active
        ? 'px-2 py-1 rounded-md text-[11px] font-medium bg-white/14 text-[#f4f4f5] whitespace-nowrap shrink-0 cursor-pointer'
        : 'px-2 py-1 rounded-md text-[11px] text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-white/6 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    }
    for (const btn of this.shaderCardBtns.values()) {
      btn.classList.toggle('hidden', !this.matchesShaderFilter(btn));
    }
  }

  private rebuildFocusFaces(dieType: DieType) {
    if (this.lastFocusDieType === dieType) return;
    this.lastFocusDieType = dieType;
    const bp = getPolyhedronBlueprint(dieType);
    let bestIdx = 0;
    let bestVal = -1;
    bp.faces.forEach((f, idx) => {
      if (f.value > bestVal) {
        bestVal = f.value;
        bestIdx = idx;
      }
    });
    this.activeFocusFaceIdx = bestIdx;
    this.focusFaceContainer.innerHTML = '';
    bp.faces.forEach((f, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = f.label;
      b.dataset.faceIdx = String(idx);
      b.className = 'min-w-[24px] h-5 px-1 rounded text-[10px] font-mono tabular-nums transition-colors cursor-pointer';
      b.addEventListener('click', () => {
        this.activeFocusFaceIdx = idx;
        this.highlightFocusFaces();
        this.syncFaceOverrideControls();
        this.actions.onFocusFace(idx);
      });
      this.focusFaceContainer.appendChild(b);
    });
    this.highlightFocusFaces();
  }

  private highlightFocusFaces() {
    const bp = this.lastFocusDieType ? getPolyhedronBlueprint(this.lastFocusDieType) : null;
    const maxVal = bp ? Math.max(...bp.faces.map((f) => f.value)) : 20;
    const children = this.focusFaceContainer.children;
    for (let i = 0; i < children.length; i++) {
      const b = children[i] as HTMLButtonElement;
      const idx = Number(b.dataset.faceIdx);
      const active = idx === this.activeFocusFaceIdx;
      const face = bp?.faces[idx];
      let hasCustom = false;
      if (face && this.latestState && this.lastFocusDieType) {
        const resolved = resolveFaceDisplaySymbol(
          this.lastFocusDieType,
          idx,
          face.value,
          face.label,
          maxVal,
          this.latestState.symbolPack,
          this.latestState.faceOverrides,
        );
        hasCustom = resolved.isCustomDecal;
        b.textContent = resolved.isCustomDecal ? `${face.label}:${resolved.symbol}` : face.label;
      }
      b.className = active
        ? 'min-w-[24px] h-5 px-1 rounded text-[10px] font-mono font-semibold tabular-nums bg-[#f2c96b] text-[#111216] cursor-pointer'
        : hasCustom
          ? 'min-w-[24px] h-5 px-1 rounded text-[10px] font-mono tabular-nums bg-[#f2c96b]/15 border border-[#f2c96b]/35 text-[#f7d787] cursor-pointer'
          : 'min-w-[24px] h-5 px-1 rounded text-[10px] font-mono tabular-nums bg-white/5 text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-white/12 transition-colors cursor-pointer';
    }
  }

  private syncFaceOverrideControls() {
    if (!this.latestState) return;
    const bp = getPolyhedronBlueprint(this.latestState.inspectDieType);
    const face = bp.faces[this.activeFocusFaceIdx] ?? bp.faces[0];
    this.faceOverrideLabel.textContent = `Face ${face.label}:`;
    const curVal = this.latestState.faceOverrides[String(this.activeFocusFaceIdx)] ?? '';
    if (document.activeElement !== this.faceOverrideInput) {
      this.faceOverrideInput.value = curVal;
    }
    const overrideCount = Object.keys(this.latestState.faceOverrides).length;
    this.faceOverrideClearAllBtn.classList.toggle('hidden', overrideCount === 0);
  }

  private syncPicks(state: DockState) {
    const entries = Object.entries(state.matrixRatings);
    const likeCount = entries.filter(([, r]) => r === 'like').length;
    const dislikeCount = entries.filter(([, r]) => r === 'dislike').length;

    this.picksToggleLabel.textContent =
      entries.length > 0 ? `Picks (✓${likeCount} ✕${dislikeCount})` : 'Picks';

    for (const [id, btn] of this.picksFilterBtns.entries()) {
      const active = id === this.picksFilter;
      btn.className = active
        ? 'px-2 py-0.5 rounded text-[11px] font-medium bg-white/14 text-[#f4f4f5] cursor-pointer'
        : 'px-2 py-0.5 rounded text-[11px] text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-white/6 transition-colors cursor-pointer';
    }

    const sig = `${this.picksFilter}|${entries.map(([k, v]) => `${k}:${v}`).join(',')}`;
    if (sig === this.lastPicksSig) return;
    this.lastPicksSig = sig;

    this.picksList.innerHTML = '';
    const filtered = entries.filter(([, r]) => this.picksFilter === 'all' || r === this.picksFilter);
    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'text-[11px] text-[#71717a] py-3 text-center';
      empty.textContent = 'Use ✓ or ✕ on any Matrix row, column, or die to build your shortlist.';
      this.picksList.appendChild(empty);
      return;
    }

    for (const [cellKey, rating] of filtered) {
      const spec = state.matrixRatedCells[cellKey];
      const row = document.createElement('div');
      row.className =
        'flex items-center justify-between gap-2 px-2 py-1 rounded-md bg-white/[0.04] border border-white/8 text-[11px]';

      const left = document.createElement('div');
      left.className = 'flex items-center gap-1.5 min-w-0';

      const mark = document.createElement('span');
      mark.className =
        rating === 'like'
          ? 'text-emerald-400 font-bold shrink-0'
          : 'text-rose-400 font-bold shrink-0';
      mark.textContent = rating === 'like' ? '✓' : '✕';

      const label = document.createElement('span');
      label.className = 'text-[#e4e4e7] truncate';
      label.textContent = spec
        ? `${spec.shaderName} · ${spec.profileName} · ${spec.dieType} · Int ${spec.intensity.toFixed(2)} · Soft ${Math.round(spec.edgeSoftness * 100)}%`
        : cellKey;

      left.append(mark, label);

      const btns = document.createElement('div');
      btns.className = 'flex items-center gap-1 shrink-0';

      if (spec) {
        const applyBtn = document.createElement('button');
        applyBtn.type = 'button';
        applyBtn.textContent = 'Inspect';
        applyBtn.className =
          'px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#f2c96b]/18 text-[#f2c96b] hover:bg-[#f2c96b] hover:text-[#111216] transition-colors cursor-pointer';
        applyBtn.addEventListener('click', () => this.actions.onApplyRatedCell(spec));
        btns.appendChild(applyBtn);
      }

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.textContent = '×';
      delBtn.title = 'Remove rating';
      delBtn.className =
        'w-5 h-5 rounded text-xs text-[#71717a] hover:text-white hover:bg-white/10 transition-colors cursor-pointer';
      delBtn.addEventListener('click', () => this.actions.onRemoveRating(cellKey));
      btns.appendChild(delBtn);

      row.append(left, btns);
      this.picksList.appendChild(row);
    }
  }

  private buildSetsGridPane(): HTMLDivElement {
    const pane = document.createElement('div');
    pane.className = 'space-y-2.5';

    // Row 1: Filter Group + Global Actions
    const topRow = document.createElement('div');
    topRow.className = 'flex flex-wrap items-center justify-between gap-2';

    const groupRow = document.createElement('div');
    groupRow.className = 'flex flex-wrap items-center gap-1';
    const groups: Array<[MatrixFilterGroup, string]> = [
      ['all', `All (${ORC_SHADER_PRESETS.length})`],
      ['reworked', `Reworked (${REWORKED_SHADER_IDS.length})`],
      ['glass-cores', 'Glass'],
      ['craft-matte', 'Craft'],
    ];
    for (const [id, label] of groups) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.testid = `sets-filter-${id}`;
      b.textContent = label;
      b.addEventListener('click', () => this.actions.onSetsGridFilterGroup(id));
      this.setsGroupBtns.set(id, b);
      groupRow.appendChild(b);
    }

    const actionRow = document.createElement('div');
    actionRow.className = 'flex flex-wrap items-center gap-1';

    const tumbleAllBtn = document.createElement('button');
    tumbleAllBtn.type = 'button';
    tumbleAllBtn.dataset.testid = 'sets-card-tumble-all';
    tumbleAllBtn.textContent = '▶ Tumble All Sets';
    tumbleAllBtn.className =
      'px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#f2c96b] text-[#111216] hover:bg-[#f7d787] transition-colors cursor-pointer whitespace-nowrap';
    tumbleAllBtn.addEventListener('click', () => this.actions.onSetsGridTumbleAll());

    const regridBtn = document.createElement('button');
    regridBtn.type = 'button';
    regridBtn.dataset.testid = 'sets-card-regrid';
    regridBtn.textContent = 'Re-Grid';
    regridBtn.className =
      'px-2 py-1 rounded-md text-[11px] bg-white/6 border border-white/10 text-[#d4d4d8] hover:text-white hover:bg-white/12 transition-colors cursor-pointer whitespace-nowrap';
    regridBtn.addEventListener('click', () => this.actions.onSetsGridRegrid());

    this.setsLabelsCardBtn = document.createElement('button');
    this.setsLabelsCardBtn.type = 'button';
    this.setsLabelsCardBtn.dataset.testid = 'sets-card-labels-toggle';
    this.setsLabelsCardBtn.textContent = 'Labels: Off';
    this.setsLabelsCardBtn.addEventListener('click', () => this.actions.onSetsGridToggleLabels());

    this.setsSpinCardBtn = document.createElement('button');
    this.setsSpinCardBtn.type = 'button';
    this.setsSpinCardBtn.dataset.testid = 'sets-card-spin-toggle';
    this.setsSpinCardBtn.textContent = 'Spin';
    this.setsSpinCardBtn.addEventListener('click', () => this.actions.onSetsGridToggleSpin());

    actionRow.append(tumbleAllBtn, regridBtn, this.setsLabelsCardBtn, this.setsSpinCardBtn);
    topRow.append(groupRow, actionRow);

    // Row 2: Serialization & JSON Persistence Toolbar
    const serialBar = document.createElement('div');
    serialBar.className =
      'flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/8';

    this.setsMetaSummary = document.createElement('span');
    this.setsMetaSummary.dataset.testid = 'sets-serial-summary';
    this.setsMetaSummary.className = 'font-mono text-[10px] text-[#a1a1aa] tabular-nums';

    const serialBtns = document.createElement('div');
    serialBtns.className = 'flex items-center gap-1';

    this.setsCopyBtn = document.createElement('button');
    this.setsCopyBtn.type = 'button';
    this.setsCopyBtn.dataset.testid = 'sets-copy-json';
    this.setsCopyBtn.textContent = 'Copy JSON';
    this.setsCopyBtn.className =
      'px-2 py-0.5 rounded text-[11px] font-medium bg-white/8 text-[#e4e4e7] hover:bg-white/15 transition-colors cursor-pointer whitespace-nowrap';
    this.setsCopyBtn.addEventListener('click', async () => {
      const ok = await this.actions.onSetsGridCopyJson();
      this.setsCopyBtn.textContent = ok ? 'Copied JSON' : 'Copy Failed';
      if (this.setsCopyTimer !== null) window.clearTimeout(this.setsCopyTimer);
      this.setsCopyTimer = window.setTimeout(() => {
        this.setsCopyBtn.textContent = 'Copy JSON';
        this.setsCopyTimer = null;
      }, 1500);
    });

    const downloadBtn = document.createElement('button');
    downloadBtn.type = 'button';
    downloadBtn.dataset.testid = 'sets-download-json';
    downloadBtn.textContent = 'Download JSON';
    downloadBtn.className =
      'px-2 py-0.5 rounded text-[11px] font-medium bg-white/8 text-[#e4e4e7] hover:bg-white/15 transition-colors cursor-pointer whitespace-nowrap';
    downloadBtn.addEventListener('click', () => this.actions.onSetsGridDownloadJson());

    const toggleImportBtn = document.createElement('button');
    toggleImportBtn.type = 'button';
    toggleImportBtn.dataset.testid = 'sets-toggle-import';
    toggleImportBtn.textContent = 'Import JSON';
    toggleImportBtn.className =
      'px-2 py-0.5 rounded text-[11px] font-medium bg-[#f2c96b]/15 text-[#f2c96b] hover:bg-[#f2c96b]/25 transition-colors cursor-pointer whitespace-nowrap';
    toggleImportBtn.addEventListener('click', () => {
      this.setsImportWrap.classList.toggle('hidden');
      if (!this.setsImportWrap.classList.contains('hidden')) {
        this.setsImportStatus.textContent = '';
        this.setsImportTextarea.focus();
      }
    });

    serialBtns.append(this.setsCopyBtn, downloadBtn, toggleImportBtn);
    serialBar.append(this.setsMetaSummary, serialBtns);

    // Collapsible JSON Restore Panel
    this.setsImportWrap = document.createElement('div');
    this.setsImportWrap.dataset.testid = 'sets-import-panel';
    this.setsImportWrap.className = 'hidden space-y-1.5 p-2 rounded-lg bg-[#0b0c10] border border-white/10';

    this.setsImportTextarea = document.createElement('textarea');
    this.setsImportTextarea.dataset.testid = 'sets-import-textarea';
    this.setsImportTextarea.rows = 3;
    this.setsImportTextarea.placeholder = 'Paste serialized orc-dice-sets-grid JSON snapshot here...';
    this.setsImportTextarea.className =
      'w-full rounded bg-[#111217] border border-white/10 px-2 py-1.5 font-mono text-[10px] text-[#e4e4e7] focus:outline-none focus:border-[#f2c96b] resize-none';

    const importFooter = document.createElement('div');
    importFooter.className = 'flex items-center justify-between gap-2';

    this.setsImportStatus = document.createElement('span');
    this.setsImportStatus.dataset.testid = 'sets-import-status';
    this.setsImportStatus.className = 'text-[10px] font-mono text-[#a1a1aa] truncate';

    const restoreBtn = document.createElement('button');
    restoreBtn.type = 'button';
    restoreBtn.dataset.testid = 'sets-restore-json-btn';
    restoreBtn.textContent = 'Restore Snapshot';
    restoreBtn.className =
      'px-2.5 py-1 rounded text-[11px] font-semibold bg-[#f2c96b] text-[#111216] hover:bg-[#f7d787] transition-colors cursor-pointer shrink-0';
    restoreBtn.addEventListener('click', () => {
      const res = this.actions.onSetsGridImportJson(this.setsImportTextarea.value);
      this.setsImportStatus.textContent = res.message;
      this.setsImportStatus.className = res.ok
        ? 'text-[10px] font-mono text-emerald-400 truncate'
        : 'text-[10px] font-mono text-rose-400 truncate';
      if (res.ok) {
        this.setsImportTextarea.value = '';
      }
    });

    importFooter.append(this.setsImportStatus, restoreBtn);
    this.setsImportWrap.append(this.setsImportTextarea, importFooter);

    // Hint strip explaining physical 3D button interaction
    const hint = document.createElement('div');
    hint.className = 'text-[10px] text-[#a1a1aa] flex items-center justify-between gap-2';
    hint.textContent =
      'Each set includes all 7 polyhedra (d4–d20) + a brass 3D ▶ push-button on the table. Every roll uses fresh entropy.';

    // Row 3: Scrollable Serialized Sets Index (SET-01 .. SET-48)
    this.setsListEl = document.createElement('div');
    this.setsListEl.dataset.testid = 'sets-serialized-list';
    this.setsListEl.className =
      'max-h-[210px] overflow-y-auto space-y-1 pr-1';

    pane.append(topRow, serialBar, this.setsImportWrap, hint, this.setsListEl);
    return pane;
  }

  private syncSetsGrid(state: DockState) {
    const snap = state.setsGridSnapshot;

    for (const [id, btn] of this.setsGroupBtns.entries()) {
      const active = id === state.setsGridFilterGroup;
      btn.className = active
        ? 'px-2 py-1 rounded-md text-[11px] font-semibold bg-[#f2c96b] text-[#111216] whitespace-nowrap shrink-0 cursor-pointer'
        : 'px-2 py-1 rounded-md text-[11px] bg-white/5 text-[#d4d4d8] hover:bg-white/12 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    }

    this.setsLabelsCardBtn.textContent = state.setsGridShowLabels ? 'Labels: On' : 'Labels: Off';
    this.setsLabelsCardBtn.setAttribute('aria-pressed', String(state.setsGridShowLabels));
    this.setsLabelsCardBtn.className = state.setsGridShowLabels
      ? 'px-2 py-1 rounded-md text-[11px] font-medium bg-[#f2c96b]/20 border border-[#f2c96b] text-[#f2c96b] cursor-pointer whitespace-nowrap'
      : 'px-2 py-1 rounded-md text-[11px] bg-white/5 border border-white/10 text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors cursor-pointer whitespace-nowrap';

    this.setsSpinCardBtn.setAttribute('aria-pressed', String(state.setsGridSpin));
    this.setsSpinCardBtn.className = state.setsGridSpin
      ? 'px-2 py-1 rounded-md text-[11px] font-medium bg-[#f2c96b]/20 border border-[#f2c96b] text-[#f2c96b] cursor-pointer whitespace-nowrap'
      : 'px-2 py-1 rounded-md text-[11px] bg-white/5 border border-white/10 text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors cursor-pointer whitespace-nowrap';

    this.setsMetaSummary.textContent = `Schema v${snap.schemaVersion} · ${snap.layout.totalSets} sets · ${snap.layout.totalDice} dice · ${snap.totalRolls} rolls`;

    if (!state.openCards.has('sets')) return;

    const sig = `${snap.layout.filterGroup}|${snap.totalRolls}|${snap.sets
      .map((s) => `${s.serialId}:${s.rollCount}:${s.rollTotal}:${s.settled ? 1 : 0}:${s.dice.map((d) => d.label).join(',')}`)
      .join(';')}`;
    if (sig === this.lastSetsListSig) return;
    this.lastSetsListSig = sig;

    this.setsListEl.innerHTML = '';
    for (const s of snap.sets) {
      const row = document.createElement('div');
      row.dataset.testid = `sets-row-${s.setIndex}`;
      row.className =
        'flex items-center justify-between gap-2 px-2 py-1 rounded-md bg-white/[0.03] border border-white/8 text-[11px]';

      const left = document.createElement('div');
      left.className = 'flex items-center gap-2 min-w-0 flex-1';

      const serial = document.createElement('span');
      serial.className = 'font-mono text-[10px] font-semibold text-[#f2c96b] shrink-0 w-[44px]';
      serial.textContent = s.serialId;

      const name = document.createElement('span');
      name.className = 'text-[#f4f4f5] font-medium truncate max-w-[132px] shrink-0';
      name.textContent = s.shaderName;
      name.title = `${s.serialId} · ${s.shaderName} (${s.recipeId})`;

      const diceStrip = document.createElement('span');
      diceStrip.className = 'hidden sm:inline font-mono text-[10px] text-[#a1a1aa] truncate tabular-nums';
      diceStrip.textContent = s.dice.map((d) => `${d.dieType}:${d.label}`).join(' ');

      left.append(serial, name, diceStrip);

      const right = document.createElement('div');
      right.className = 'flex items-center gap-1.5 shrink-0';

      const sumBadge = document.createElement('span');
      sumBadge.className = 'font-mono text-[10px] tabular-nums text-[#d4d4d8] min-w-[66px] text-right';
      sumBadge.textContent = s.settled ? `Σ ${s.rollTotal} #${s.rollCount}` : `… #${s.rollCount}`;

      const focusBtn = document.createElement('button');
      focusBtn.type = 'button';
      focusBtn.dataset.testid = `sets-row-focus-${s.setIndex}`;
      focusBtn.textContent = 'Focus';
      focusBtn.className =
        'px-1.5 py-0.5 rounded text-[10px] bg-white/6 text-[#d4d4d8] hover:text-white hover:bg-white/14 transition-colors cursor-pointer';
      focusBtn.addEventListener('click', () => this.actions.onSetsGridFocusSet(s.setIndex));

      const tumbleBtn = document.createElement('button');
      tumbleBtn.type = 'button';
      tumbleBtn.dataset.testid = `sets-row-tumble-${s.setIndex}`;
      tumbleBtn.textContent = '▶ Tumble';
      tumbleBtn.className =
        'px-2 py-0.5 rounded text-[10px] font-semibold bg-[#f2c96b]/18 text-[#f2c96b] hover:bg-[#f2c96b] hover:text-[#111216] transition-colors cursor-pointer whitespace-nowrap';
      tumbleBtn.addEventListener('click', () => this.actions.onSetsGridTumbleSet(s.setIndex));

      right.append(sumBadge, focusBtn, tumbleBtn);
      row.append(left, right);
      this.setsListEl.appendChild(row);
    }
  }

  public sync(state: DockState) {
    this.latestState = state;

    // 1. Show/hide open floating cards & highlight toggle buttons
    for (const [id, card] of this.cardEls.entries()) {
      const isOpen = state.openCards.has(id);
      card.classList.toggle('hidden', !isOpen);
      const btn = this.cardToggleBtns.get(id);
      if (btn) {
        btn.setAttribute('aria-pressed', String(isOpen));
        btn.className = isOpen
          ? 'px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 bg-[#f2c96b] text-[#111216] cursor-pointer'
          : 'px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 text-[#d4d4d8] hover:text-white hover:bg-white/8 transition-colors cursor-pointer';
      }
    }

    // 2. Always-Visible "On Table" Combination Status Bar
    const profObj = MODEL_PROFILES.find((p) => p.id === state.profile);
    const profName = profObj ? profObj.name : state.profile;
    const softPct = `${Math.round(state.edgeSoftness * 100)}%`;

    if (state.mode === 'matrix') {
      if (state.swarmCount > 0) {
        this.onTablePrimary.textContent = `Swarm (${state.swarmCount.toLocaleString()} Instanced)`;
        this.onTableSecondary.textContent = `${state.inspectDieType.toUpperCase()} · 8 Modular Archetypes · WASM Physics`;
        this.barPageControls.classList.add('hidden');
        this.barPageControls.classList.remove('flex');
      } else {
        const rowLabel =
          state.matrixRowAxis === 'shaders'
            ? state.matrixFilterGroup === 'reworked'
              ? 'Reworked Shaders'
              : state.matrixFilterGroup === 'glass-cores'
                ? 'Glass Cores'
                : state.matrixFilterGroup === 'craft-matte'
                  ? 'Craft Matte'
                  : 'All Shaders'
            : state.matrixRowAxis === 'models'
              ? 'All 9 Models'
              : 'Polyhedra';
        const colLabel =
          state.matrixColAxis === 'single'
            ? `${state.matrixGrid.cells.length} Live`
            : state.matrixColAxis === 'intensities'
              ? 'Intensities'
              : state.matrixColAxis === 'models'
                ? 'Models'
                : state.matrixColAxis === 'edge-softness'
                  ? 'Edge Softness'
                  : 'Polyhedra';
        this.onTablePrimary.textContent =
          state.matrixColAxis === 'single' ? `${rowLabel} (${colLabel})` : `${rowLabel} × ${colLabel}`;
        const fixedContext =
          state.matrixRowAxis === 'shaders'
            ? `${state.inspectDieType.toUpperCase()} · ${profName} · Soft ${softPct}`
            : `${state.shader.name} · ${state.inspectDieType.toUpperCase()}`;
        this.onTableSecondary.textContent = fixedContext;

        const showPages = state.matrixGrid.totalPages > 1;
        this.barPageControls.classList.toggle('hidden', !showPages);
        this.barPageControls.classList.toggle('flex', showPages);
        this.barPageText.textContent = `${state.matrixGrid.page + 1}/${state.matrixGrid.totalPages}`;
      }

      this.barMatrixActions.classList.remove('hidden');
      this.barMatrixActions.classList.add('flex');
      this.barSetsActions.classList.add('hidden');
      this.barSetsActions.classList.remove('flex');

      const labelsOn = state.matrixShowLabels && state.swarmCount === 0;
      this.barLabelsBtn.textContent = labelsOn ? 'Labels: On' : 'Labels: Off';
      this.barLabelsBtn.setAttribute('aria-pressed', String(labelsOn));
      this.barLabelsBtn.className = labelsOn
        ? 'px-2 py-0.5 rounded bg-[#f2c96b]/20 border border-[#f2c96b]/60 text-[#f2c96b] text-[11px] font-medium transition-colors cursor-pointer'
        : 'px-2 py-0.5 rounded bg-white/6 border border-white/10 text-[#a1a1aa] hover:text-white hover:bg-white/12 text-[11px] font-medium transition-colors cursor-pointer';

      for (const [cnt, btn] of this.quickSwarmBtns.entries()) {
        const active = state.swarmCount === cnt;
        btn.className = active
          ? 'px-1.5 py-0.5 rounded font-mono text-[10px] font-semibold bg-[#f2c96b] text-[#111216] cursor-pointer'
          : 'px-1.5 py-0.5 rounded font-mono text-[10px] bg-white/6 text-[#a1a1aa] hover:text-white hover:bg-white/14 transition-colors cursor-pointer';
      }
    } else if (state.mode === 'sets-grid') {
      const snap = state.setsGridSnapshot;
      this.onTablePrimary.textContent = `Sets Grid (${snap.layout.totalSets} × 7 = ${snap.layout.totalDice} Dice)`;
      this.onTableSecondary.textContent = `3D ▶ Buttons · Rolls: ${snap.totalRolls}`;
      this.barPageControls.classList.add('hidden');
      this.barPageControls.classList.remove('flex');
      this.barMatrixActions.classList.add('hidden');
      this.barMatrixActions.classList.remove('flex');
      this.barSetsActions.classList.remove('hidden');
      this.barSetsActions.classList.add('flex');

      this.barSetsLabelsBtn.textContent = state.setsGridShowLabels ? 'Labels: On' : 'Labels: Off';
      this.barSetsLabelsBtn.setAttribute('aria-pressed', String(state.setsGridShowLabels));
      this.barSetsLabelsBtn.className = state.setsGridShowLabels
        ? 'px-2 py-0.5 rounded bg-[#f2c96b]/20 border border-[#f2c96b]/60 text-[#f2c96b] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap'
        : 'px-2 py-0.5 rounded bg-white/6 border border-white/10 text-[#a1a1aa] hover:text-white hover:bg-white/12 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap';
    } else {
      const resolvedCore =
        state.interiorCore === 'auto' ? resolveShaderInterior(state.shader.layer).mode : state.interiorCore;
      const activeTheme = getTowerTheme(state.towerTheme);
      const modePrefix = state.mode === 'tower' ? `Tower (${activeTheme.shortLabel}) · ` : '';
      this.onTablePrimary.textContent = `${modePrefix}${state.shader.name} · ${profName}`;
      this.onTableSecondary.textContent = `${state.inspectDieType.toUpperCase()} · Soft ${softPct} · Int ${state.intensity.toFixed(2)} · ${resolvedCore === 'solid' ? 'Solid' : resolvedCore}`;
      this.barPageControls.classList.add('hidden');
      this.barPageControls.classList.remove('flex');
      this.barMatrixActions.classList.add('hidden');
      this.barMatrixActions.classList.remove('flex');
      this.barSetsActions.classList.add('hidden');
      this.barSetsActions.classList.remove('flex');
    }

    // Cinematic Orbit toggle button
    this.orbitBtn.setAttribute('aria-pressed', String(state.cinematicOrbit));
    this.orbitBtn.setAttribute(
      'aria-label',
      state.cinematicOrbit ? 'Stop cinematic camera orbit (O)' : 'Start cinematic camera orbit (O)',
    );
    this.orbitBtnLabel.textContent = state.cinematicOrbit ? 'Orbiting' : 'Orbit';
    this.orbitBtn.className = state.cinematicOrbit
      ? 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#f2c96b] text-[#111216] hover:bg-[#f7d787] transition-colors whitespace-nowrap shrink-0 cursor-pointer'
      : 'inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium text-[#d4d4d8] hover:text-[#f4f4f5] hover:bg-white/8 transition-colors whitespace-nowrap shrink-0 cursor-pointer';

    // Audio icon
    this.audioBtn.innerHTML = '';
    this.audioBtn.appendChild(state.audioEnabled ? iconVolumeOn() : iconVolumeOff());
    this.audioBtn.setAttribute('aria-label', state.audioEnabled ? 'Mute dice audio' : 'Unmute dice audio');

    // 3. Sync Throw card
    if (document.activeElement !== this.notationInput) {
      this.notationInput.value = state.notation;
    }
    for (const [id, btn] of this.throwStyleBtns.entries()) {
      const active = id === state.throwStyle;
      btn.className = active
        ? 'px-2 py-1 rounded-md text-[11px] font-medium bg-white/14 text-[#f4f4f5] whitespace-nowrap shrink-0 cursor-pointer'
        : 'px-2 py-1 rounded-md text-[11px] text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-white/6 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    }
    for (const [mode, btn] of this.loadedModeBtns.entries()) {
      const active = mode === state.loadedLandingMode;
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? mode === 'off'
          ? 'px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/14 text-[#f4f4f5] whitespace-nowrap shrink-0 cursor-pointer'
          : 'px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#f2c96b] text-[#111216] whitespace-nowrap shrink-0 cursor-pointer'
        : 'px-2 py-0.5 rounded-md text-[11px] text-[#a1a1aa] hover:text-[#f4f4f5] bg-white/5 hover:bg-white/10 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    }
    this.loadedCustomInput.classList.toggle('hidden', state.loadedLandingMode !== 'custom');
    if (document.activeElement !== this.loadedCustomInput) {
      this.loadedCustomInput.value = String(state.loadedCustomValue);
    }
    this.scaleInput.value = String(state.throwScale);
    this.scaleVal.textContent = state.throwScale.toFixed(2);
    this.forceInput.value = String(state.throwForce);
    this.forceVal.textContent = state.throwForce.toFixed(2);
    this.spinInput.value = String(state.throwSpin);
    this.spinVal.textContent = state.throwSpin.toFixed(2);
    this.preRollMatBtn.textContent = state.mode === 'tower' ? 'Summon Tower + Drop' : 'Pre-Roll Unfold';
    this.toggleTrayBtn.textContent =
      state.mode === 'tower'
        ? state.trayVisible
          ? 'Hide Tower'
          : 'Show Tower'
        : state.trayVisible
          ? 'Fold Mat'
          : 'Unfold Mat';
    this.toggleTrayBtn.setAttribute('aria-pressed', String(!state.trayVisible));
    this.toggleTrayBtn.className = !state.trayVisible
      ? 'px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#f2c96b]/20 border border-[#f2c96b] text-[#f2c96b] whitespace-nowrap shrink-0 cursor-pointer'
      : 'px-2 py-0.5 rounded-md text-[11px] bg-white/6 border border-transparent text-[#d4d4d8] hover:text-white hover:bg-white/14 whitespace-nowrap shrink-0 transition-colors cursor-pointer';

    this.toggleDiceAppearBtn.textContent = state.diceVisible ? 'Vanish Dice' : 'Appear Dice';
    this.toggleDiceAppearBtn.setAttribute('aria-pressed', String(!state.diceVisible));
    this.toggleDiceAppearBtn.className = !state.diceVisible
      ? 'px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#f2c96b]/20 border border-[#f2c96b] text-[#f2c96b] whitespace-nowrap shrink-0 cursor-pointer'
      : 'px-2 py-0.5 rounded-md text-[11px] bg-white/6 border border-transparent text-[#d4d4d8] hover:text-white hover:bg-white/14 whitespace-nowrap shrink-0 transition-colors cursor-pointer';

    this.appearStyleSelect.value = state.appearEffect;

    // Sync Genre Tower & Mat Theme pills + Pair Theme Die hint
    for (const [id, btn] of this.themeBtns.entries()) {
      const active = id === state.towerTheme;
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'inline-flex items-center justify-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#f2c96b]/18 border border-[#f2c96b] text-[#f4f4f5] min-w-0 cursor-pointer'
        : 'inline-flex items-center justify-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] bg-white/5 border border-white/8 text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-white/10 min-w-0 transition-colors cursor-pointer';
    }
    const activeThemeSpec = getTowerTheme(state.towerTheme);
    const pairedDie = ORC_SHADER_PRESETS.find((s) => s.id === activeThemeSpec.recommendedDiceIds[0]);
    this.pairThemeDieBtn.textContent = pairedDie ? `Pair: ${pairedDie.name}` : 'Pair Theme Die';

    // Sync Velvet Mat Blend Shapes section (visible in Arena & Inspect modes, hidden in Tower mode)
    const showMatMorph = state.mode !== 'tower';
    this.matMorphSection.classList.toggle('hidden', !showMatMorph);
    if (showMatMorph) {
      const m = state.trayMorph;
      this.matOpenFlatInput.value = String(m.openFlat);
      this.matOpenFlatVal.textContent = `${Math.round(m.openFlat * 100)}%`;
      this.matBendCurlInput.value = String(m.bendCurl);
      this.matBendCurlVal.textContent = `${Math.round(m.bendCurl * 100)}%`;
      this.matCornerRelaxInput.value = String(m.cornerRelax);
      this.matCornerRelaxVal.textContent = `${Math.round(m.cornerRelax * 100)}%`;

      const isSnapped = m.openFlat < 0.05 && Math.abs(m.bendCurl) < 0.05 && m.cornerRelax < 0.05;
      const isOpenFlat = m.openFlat > 0.92 && Math.abs(m.bendCurl) < 0.08 && m.cornerRelax < 0.1;
      const isBendFlex = m.openFlat > 0.65 && Math.abs(m.bendCurl) > 0.4;
      const isRelaxed = m.cornerRelax > 0.75 && m.openFlat < 0.6;
      const poseMatch: Record<MatPosePresetId, boolean> = {
        snapped: isSnapped,
        'open-flat': isOpenFlat,
        'bend-flex': isBendFlex,
        relaxed: isRelaxed,
      };
      for (const [pid, btn] of this.matPoseBtns.entries()) {
        const active = poseMatch[pid];
        btn.setAttribute('aria-pressed', String(active));
        btn.className = active
          ? 'px-1.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#f2c96b] text-[#111216] whitespace-nowrap shrink-0 cursor-pointer'
          : 'px-1.5 py-0.5 rounded-md text-[11px] bg-white/6 text-[#d4d4d8] hover:text-white hover:bg-white/14 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      }
    }

    // 4. Sync Shaders card
    this.syncShaderFilterVisibility();
    for (const [id, btn] of this.shaderCardBtns.entries()) {
      const active = id === state.shader.id;
      const hidden = !this.matchesShaderFilter(btn);
      btn.className = `${hidden ? 'hidden ' : ''}flex items-center gap-1.5 px-2 py-1 rounded-md border text-left transition-colors cursor-pointer min-w-0 ${
        active
          ? 'bg-[#f2c96b]/15 border-[#f2c96b] text-[#f4f4f5]'
          : 'bg-white/[0.03] border-white/8 text-[#d4d4d8] hover:bg-white/8 hover:border-white/18'
      }`;
    }
    for (const [id, btn] of this.materialBtns.entries()) {
      const active = id === state.materialOverride.id;
      btn.className = active
        ? 'px-2 py-0.5 rounded text-[11px] font-medium bg-[#f2c96b] text-[#111216] whitespace-nowrap shrink-0 cursor-pointer'
        : 'px-2 py-0.5 rounded text-[11px] text-[#a1a1aa] hover:text-[#f4f4f5] bg-white/5 hover:bg-white/10 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    }
    this.interiorSelect.value = state.interiorCore;
    this.clarityInput.value = String(state.glassClarity);
    this.clarityVal.textContent = state.glassClarity.toFixed(2);
    this.fillInput.value = String(state.interiorFill);
    this.fillVal.textContent = state.interiorFill.toFixed(2);
    this.labelVfxSelect.value = state.labelVfx;
    this.tintInput.value = state.tint;
    this.accentInput.value = state.accent;
    this.glowInput.value = state.glow;
    this.intensityInput.value = String(state.intensity);
    this.intensityVal.textContent = state.intensity.toFixed(2);

    const pLabels = state.shader.paramLabels ?? ['Scale', 'Detail'];
    this.param0Label.textContent = pLabels[0] ?? 'Scale';
    this.param0Input.value = String(state.params[0] ?? 3.0);
    this.param0Val.textContent = (state.params[0] ?? 3.0).toFixed(1);
    this.param0Wrap.classList.toggle('hidden', state.params.length < 1);
    this.param1Label.textContent = pLabels[1] ?? 'Detail';
    this.param1Input.value = String(state.params[1] ?? 0.5);
    this.param1Val.textContent = (state.params[1] ?? 0.5).toFixed(2);
    this.param1Wrap.classList.toggle('hidden', state.params.length < 2);
    this.critSelect.value = state.critSuccessHighlight.id;

    // 5. Sync Models & Edges card
    for (const [dt, btn] of this.dieTypeBtns.entries()) {
      const active = dt === state.inspectDieType;
      btn.className = active
        ? 'px-2 py-0.5 rounded-md text-xs font-mono font-semibold bg-[#f2c96b] text-[#111216] cursor-pointer'
        : 'px-2 py-0.5 rounded-md text-xs font-mono bg-white/5 text-[#d4d4d8] hover:bg-white/12 transition-colors cursor-pointer';
    }
    this.edgeSoftInput.value = String(state.edgeSoftness);
    this.edgeSoftVal.textContent = softPct;
    for (const [pid, btn] of this.profileBtns.entries()) {
      const active = pid === state.profile;
      btn.className = active
        ? 'px-2 py-1 rounded-md text-[11px] font-semibold bg-[#f2c96b] text-[#111216] whitespace-nowrap shrink-0 cursor-pointer'
        : 'px-2 py-1 rounded-md text-[11px] bg-white/5 text-[#d4d4d8] hover:bg-white/12 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    }
    this.decalSelect.value = state.decalStyle;
    this.inkFinishSelect.value = state.inkFinish;
    this.symbolPackSelect.value = state.symbolPack;
    this.numColorInput.value = state.numeralColor;
    this.numOutlineInput.value = state.numeralOutline;
    this.carveInput.value = String(state.numeralDepth);
    this.soundSelect.value = state.sound;
    this.wireBtn.className = state.wireframe
      ? 'px-2 py-0.5 rounded text-[11px] font-medium bg-[#f2c96b]/20 border border-[#f2c96b] text-[#f2c96b] cursor-pointer'
      : 'px-2 py-0.5 rounded text-[11px] bg-white/5 border border-white/10 text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors cursor-pointer';
    this.turnBtn.className = state.turntable
      ? 'px-2 py-0.5 rounded text-[11px] font-medium bg-[#f2c96b]/20 border border-[#f2c96b] text-[#f2c96b] cursor-pointer'
      : 'px-2 py-0.5 rounded text-[11px] bg-white/5 border border-white/10 text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors cursor-pointer';

    for (const [mode, btn] of this.alignModeBtns.entries()) {
      const active = mode === state.inspectAlignMode;
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'px-2 py-0.5 rounded text-[11px] font-medium bg-[#f2c96b]/20 border border-[#f2c96b] text-[#f2c96b] cursor-pointer'
        : 'px-2 py-0.5 rounded text-[11px] bg-white/5 border border-white/10 text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors cursor-pointer';
    }
    this.inspectTopFaceBadge.textContent = `Top +Y: ${state.inspectTopFaceLabel}`;

    this.rebuildFocusFaces(state.inspectDieType);
    this.highlightFocusFaces();
    this.syncFaceOverrideControls();

    // 6. Sync Matrix Grid card
    for (const [val, btn] of this.matrixShowAllBtns.entries()) {
      const active = val === state.matrixShowAll && state.swarmCount === 0;
      btn.className = active
        ? 'px-2.5 py-1 rounded-md text-xs font-semibold bg-[#f2c96b] text-[#111216] whitespace-nowrap shrink-0 cursor-pointer'
        : 'px-2.5 py-1 rounded-md text-xs bg-white/5 text-[#d4d4d8] hover:bg-white/12 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    }
    for (const [cnt, btn] of this.swarmCountBtns.entries()) {
      const active = cnt === state.swarmCount;
      btn.className = active
        ? 'px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-[#f2c96b] text-[#111216] whitespace-nowrap shrink-0 cursor-pointer'
        : 'px-2 py-0.5 rounded-md text-[11px] font-mono bg-white/5 text-[#d4d4d8] hover:bg-white/12 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    }
    for (const [id, btn] of this.matrixRowBtns.entries()) {
      const active = id === state.matrixRowAxis;
      btn.className = active
        ? 'px-2.5 py-1 rounded-md text-xs font-semibold bg-[#f2c96b] text-[#111216] whitespace-nowrap shrink-0 cursor-pointer'
        : 'px-2.5 py-1 rounded-md text-xs bg-white/5 text-[#d4d4d8] hover:bg-white/12 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    }
    for (const [id, btn] of this.matrixColBtns.entries()) {
      const active = id === state.matrixColAxis;
      btn.className = active
        ? 'px-2 py-1 rounded-md text-[11px] font-semibold bg-[#f2c96b] text-[#111216] whitespace-nowrap shrink-0 cursor-pointer'
        : 'px-2 py-1 rounded-md text-[11px] bg-white/5 text-[#d4d4d8] hover:bg-white/12 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    }
    this.matrixGroupWrap.classList.toggle('hidden', state.matrixRowAxis !== 'shaders');
    for (const [id, btn] of this.matrixGroupBtns.entries()) {
      const active = id === state.matrixFilterGroup;
      btn.className = active
        ? 'px-2 py-1 rounded-md text-[11px] font-medium bg-white/16 text-[#f4f4f5] whitespace-nowrap shrink-0 cursor-pointer'
        : 'px-2 py-1 rounded-md text-[11px] text-[#a1a1aa] hover:text-[#f4f4f5] bg-white/5 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    }
    for (const [id, btn] of this.qualityLodBtns.entries()) {
      const active = id === state.qualityLod;
      btn.className = active
        ? 'px-2 py-0.5 rounded text-[11px] font-semibold bg-[#f2c96b] text-[#111216] whitespace-nowrap shrink-0 cursor-pointer'
        : 'px-2 py-0.5 rounded text-[11px] text-[#a1a1aa] hover:text-[#f4f4f5] bg-white/5 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    }
    this.perfStressBtn.className = state.perfStressLoop
      ? 'px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-500/20 border border-emerald-400 text-emerald-300 cursor-pointer'
      : 'px-2 py-0.5 rounded text-[11px] bg-white/5 border border-white/10 text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors cursor-pointer';

    // Matrix page buttons
    this.matrixPageBar.innerHTML = '';
    if (state.swarmCount > 0) {
      const swarmSpan = document.createElement('span');
      swarmSpan.className = 'text-[11px] font-mono text-[#f2c96b]';
      swarmSpan.textContent = `${state.swarmCount.toLocaleString()} instanced dice`;
      this.matrixPageBar.appendChild(swarmSpan);
    } else if (state.matrixGrid.totalPages > 1) {
      for (let p = 0; p < state.matrixGrid.totalPages; p++) {
        const pb = document.createElement('button');
        pb.type = 'button';
        pb.textContent = String(p + 1);
        pb.dataset.testid = `matrix-page-btn-${p}`;
        const active = p === state.matrixGrid.page;
        pb.className = active
          ? 'w-6 h-6 rounded text-xs font-mono font-semibold bg-[#f2c96b] text-[#111216] cursor-pointer'
          : 'w-6 h-6 rounded text-xs font-mono bg-white/6 text-[#a1a1aa] hover:text-white hover:bg-white/14 transition-colors cursor-pointer';
        pb.addEventListener('click', () => this.actions.onMatrixPage(p));
        this.matrixPageBar.appendChild(pb);
      }
    } else {
      const allSpan = document.createElement('span');
      allSpan.className = 'text-[11px] font-mono text-[#a1a1aa]';
      allSpan.textContent = `${state.matrixGrid.cells.length} dice on table`;
      this.matrixPageBar.appendChild(allSpan);
    }

    const cardLabelsOn = state.matrixShowLabels && state.swarmCount === 0;
    this.matrixLabelsCardBtn.textContent = cardLabelsOn ? 'Labels: On' : 'Labels: Off';
    this.matrixLabelsCardBtn.setAttribute('aria-pressed', String(cardLabelsOn));
    this.matrixLabelsCardBtn.className = cardLabelsOn
      ? 'px-2 py-1 rounded-md text-[11px] font-medium bg-[#f2c96b]/20 border border-[#f2c96b] text-[#f2c96b] cursor-pointer'
      : 'px-2 py-1 rounded-md text-[11px] bg-white/5 border border-white/10 text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors cursor-pointer';

    this.matrixSpinBtn.className = state.matrixSpin
      ? 'px-2 py-1 rounded-md text-[11px] font-medium bg-[#f2c96b]/20 border border-[#f2c96b] text-[#f2c96b] cursor-pointer'
      : 'px-2 py-1 rounded-md text-[11px] bg-white/5 border border-white/10 text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors cursor-pointer';

    // 7. Sync SFX Studio card
    const activeMatMeta = DIE_SOUND_PROFILES.find((p) => p.id === state.sound);
    if (activeMatMeta) {
      this.sfxSubtitleEl.textContent = activeMatMeta.tagline;
    }
    for (const [id, btn] of this.sfxMaterialBtns.entries()) {
      const active = id === state.sound;
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#f2c96b] text-[#111216] whitespace-nowrap shrink-0 cursor-pointer'
        : 'px-2 py-0.5 rounded-md text-[11px] bg-white/5 text-[#d4d4d8] hover:bg-white/12 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    }
    for (const [id, btn] of this.sfxSurfaceBtns.entries()) {
      const active = id === state.sfxSurface;
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#f2c96b]/22 border border-[#f2c96b] text-[#f2c96b] whitespace-nowrap shrink-0 cursor-pointer'
        : 'px-2 py-0.5 rounded-md text-[11px] bg-white/5 border border-transparent text-[#d4d4d8] hover:bg-white/12 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    }
    for (const [id, btn] of this.sfxCritThemeBtns.entries()) {
      const active = id === state.sfxCritTheme;
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/16 text-[#f4f4f5] whitespace-nowrap shrink-0 cursor-pointer'
        : 'px-2 py-0.5 rounded-md text-[11px] bg-white/5 text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-white/10 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
    }
    this.sfxMasterInput.value = String(state.sfxMasterVolume);
    this.sfxMasterVal.textContent = state.sfxMasterVolume.toFixed(2);
    this.sfxReverbInput.value = String(state.sfxReverbMix);
    this.sfxReverbVal.textContent = state.sfxReverbMix.toFixed(2);
    this.sfxChatterInput.value = String(state.sfxRollChatter);
    this.sfxChatterVal.textContent = state.sfxRollChatter.toFixed(2);

    // 8. Sync Gigantic Sets Grid card & Picks card
    this.syncSetsGrid(state);
    this.syncPicks(state);
  }

  public updatePerf(stats: PerfStats) {
    const pickedTag = stats.pickedShaderName ? ` · ${stats.pickedShaderName}` : '';
    const drawTag = stats.isSwarm
      ? ` · ${stats.drawCalls} ${stats.drawCalls === 1 ? 'draw' : 'draws'}`
      : '';
    this.barPerfReadout.textContent = `${stats.fps} FPS · ${stats.visibleDice.toLocaleString()}/${stats.totalDice.toLocaleString()}${drawTag} · ${stats.backend}${pickedTag}`;
    const lodLabel = stats.isSwarm ? 'Instanced' : stats.qualityTier === 0 ? 'Fast' : stats.qualityTier === 2 ? 'Ultra' : 'Bal';
    this.matrixPerfDetail.textContent = `${stats.fps} FPS · CPU ${stats.frameMs.toFixed(1)}ms · Phys ${stats.physicsMs.toFixed(1)}ms · ${stats.visibleDice.toLocaleString()}/${stats.totalDice.toLocaleString()} · ${stats.drawCalls} draws · ${lodLabel} · ${stats.backend}`;
  }
}
