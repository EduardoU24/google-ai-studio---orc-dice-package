/**
 * Side-by-Side / Toggle ORC Parity Workbench UI Controller.
 *
 * Provides clean, uncluttered tabletop controls for visual & architectural parity verification:
 *  - View mode toggle: Side-by-Side Split | ORC TSL Only | Original Only
 *  - All 8 ORC polyhedra (d4, d6, d8, d10, d12, d20, d100, coin)
 *  - Chamfered Procedural vs. Standard UV toggle + Translucent mode + Reduced Motion toggle
 *  - All 56 IDiceSurfaceTheme themes + live Theme JSON inspector & Copy button
 *  - Event-driven playback scrubber (0..1), Play/Pause, Re-Roll, Timescale (0.1x–2.0x),
 *    manual Ground/Wall/Die impact triggers + Strength slider, Roll Fade test slider,
 *    and Normal / Crit / Fumble settle triggers.
 */

import {
  EDiceStinger,
  ORC_POLYHEDRA,
  ORC_SURFACE_THEMES,
  serializeOrcTheme,
  type OrcGeometryMode,
  type OrcPolyhedronKind,
  type TDiceImpactSurface,
} from '../../../orc-portable';
import type { OrcParityStageState } from '../parityStage';

export type ParityViewMode = 'split' | 'tsl' | 'original';

export interface ParityWorkbenchCallbacks {
  onViewModeChange: (mode: ParityViewMode) => void;
  onPolyhedronChange: (kind: OrcPolyhedronKind) => void;
  onGeometryModeChange: (mode: OrcGeometryMode) => void;
  onThemeChange: (themeId: string) => void;
  onTranslucentChange: (enabled: boolean) => void;
  onReducedMotionChange: (enabled: boolean) => void;
  onPlayPauseToggle: () => void;
  onReroll: () => void;
  onProgressScrub: (progress01: number) => void;
  onTimescaleChange: (scale: number) => void;
  onImpactStrengthChange: (strength: number) => void;
  onTriggerImpact: (surface: TDiceImpactSurface) => void;
  onTriggerSettle: (stinger: EDiceStinger) => void;
  onRollFadeChange: (opacity01: number) => void;
  getThemeJson: () => string;
}

export class ParityWorkbenchController {
  readonly root: HTMLElement;
  private readonly jsonDrawer: HTMLElement;
  private readonly jsonPre: HTMLPreElement;
  private readonly copyJsonBtn: HTMLButtonElement;
  private readonly dockBody: HTMLElement;
  private readonly collapseBtn: HTMLButtonElement;

  private readonly viewBtns = new Map<ParityViewMode, HTMLButtonElement>();
  private readonly polyBtns = new Map<OrcPolyhedronKind, HTMLButtonElement>();
  private readonly geomBtns = new Map<OrcGeometryMode, HTMLButtonElement>();
  private readonly themeSelect: HTMLSelectElement;
  private readonly translucentBtn: HTMLButtonElement;
  private readonly reducedBtn: HTMLButtonElement;
  private readonly playPauseBtn: HTMLButtonElement;
  private readonly scrubInput: HTMLInputElement;
  private readonly scrubLabel: HTMLSpanElement;
  private readonly scaleInput: HTMLInputElement;
  private readonly scaleLabel: HTMLSpanElement;
  private readonly strengthInput: HTMLInputElement;
  private readonly strengthLabel: HTMLSpanElement;
  private readonly fadeInput: HTMLInputElement;
  private readonly fadeLabel: HTMLSpanElement;
  private readonly backendBadge: HTMLSpanElement;

  private viewMode: ParityViewMode = 'split';
  private collapsed = false;
  private jsonOpen = false;
  private readonly cb: ParityWorkbenchCallbacks;

  constructor(callbacks: ParityWorkbenchCallbacks) {
    this.cb = callbacks;

    this.root = document.createElement('div');
    this.root.dataset.testid = 'parity-workbench';
    this.root.className =
      'fixed inset-x-0 bottom-3 z-25 hidden flex-col items-center gap-2 px-4 pointer-events-none';

    // Collapsible JSON Theme Inspector Drawer (anchored right so the center 3D die stays unobstructed)
    this.jsonDrawer = document.createElement('div');
    this.jsonDrawer.dataset.testid = 'parity-json-drawer';
    this.jsonDrawer.className =
      'hidden self-end mr-4 w-full max-w-md rounded-xl bg-[#11131a] border border-white/14 shadow-2xl p-3 pointer-events-auto';

    const jsonHead = document.createElement('div');
    jsonHead.className = 'flex items-center justify-between gap-2 pb-2 mb-2 border-b border-white/10';
    const jsonTitle = document.createElement('span');
    jsonTitle.className = 'text-xs font-semibold text-[#f4f4f5]';
    jsonTitle.textContent = 'Serializable ORC IDiceSurfaceTheme JSON';

    const jsonBtns = document.createElement('div');
    jsonBtns.className = 'flex items-center gap-2';
    this.copyJsonBtn = document.createElement('button');
    this.copyJsonBtn.type = 'button';
    this.copyJsonBtn.dataset.testid = 'parity-copy-json';
    this.copyJsonBtn.textContent = 'Copy JSON';
    this.copyJsonBtn.className =
      'px-2.5 py-1 rounded text-[11px] font-semibold bg-[#f2c96b] text-[#111216] hover:bg-[#f7d787] cursor-pointer';
    const closeJsonBtn = document.createElement('button');
    closeJsonBtn.type = 'button';
    closeJsonBtn.textContent = 'Close';
    closeJsonBtn.className =
      'px-2 py-1 rounded text-[11px] font-medium bg-white/8 text-[#d4d4d8] hover:bg-white/14 cursor-pointer';
    closeJsonBtn.addEventListener('click', () => this.toggleJson(false));

    this.copyJsonBtn.addEventListener('click', () => {
      const txt = this.cb.getThemeJson();
      if (navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(txt).then(() => {
          this.copyJsonBtn.textContent = 'Copied';
          window.setTimeout(() => {
            this.copyJsonBtn.textContent = 'Copy JSON';
          }, 1400);
        });
      }
    });

    jsonBtns.append(this.copyJsonBtn, closeJsonBtn);
    jsonHead.append(jsonTitle, jsonBtns);

    this.jsonPre = document.createElement('pre');
    this.jsonPre.dataset.testid = 'parity-json-pre';
    this.jsonPre.className =
      'max-h-52 overflow-auto rounded-lg bg-[#090a0f] border border-white/8 p-2.5 text-[11px] font-mono text-[#e4e4e7] leading-relaxed';
    this.jsonDrawer.append(jsonHead, this.jsonPre);

    // Main Bottom Dock Card (solid surface, zero backdrop-filter!)
    const dock = document.createElement('div');
    dock.className =
      'w-full max-w-6xl rounded-xl bg-[#11131a]/96 border border-white/12 shadow-2xl px-3.5 py-2.5 pointer-events-auto';

    // Top row of dock: View Mode + Theme Picker + Backend Status + JSON + Collapse
    const topRow = document.createElement('div');
    topRow.className = 'flex flex-wrap items-center justify-between gap-2.5';

    const viewGroup = document.createElement('div');
    viewGroup.className = 'flex items-center gap-1 bg-[#0a0b10] p-0.5 rounded-lg border border-white/10';
    for (const [m, label] of [
      ['split', 'Side-by-Side Split'],
      ['tsl', 'ORC TSL Only'],
      ['original', 'Original Only'],
    ] as [ParityViewMode, string][]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.testid = `parity-view-${m}`;
      btn.textContent = label;
      btn.addEventListener('click', () => this.cb.onViewModeChange(m));
      this.viewBtns.set(m, btn);
      viewGroup.appendChild(btn);
    }

    const themeGroup = document.createElement('div');
    themeGroup.className = 'flex items-center gap-1.5';
    const prevThemeBtn = document.createElement('button');
    prevThemeBtn.type = 'button';
    prevThemeBtn.dataset.testid = 'parity-theme-prev';
    prevThemeBtn.textContent = '‹';
    prevThemeBtn.title = 'Previous Theme (Q / ←)';
    prevThemeBtn.className =
      'px-2 py-1 rounded bg-white/8 hover:bg-white/15 text-xs font-mono text-[#e4e4e7] cursor-pointer';
    prevThemeBtn.addEventListener('click', () => {
      const idx = ORC_SURFACE_THEMES.findIndex((t) => t.id === this.themeSelect.value);
      const next = (idx - 1 + ORC_SURFACE_THEMES.length) % ORC_SURFACE_THEMES.length;
      this.cb.onThemeChange(ORC_SURFACE_THEMES[next].id);
    });

    this.themeSelect = document.createElement('select');
    this.themeSelect.dataset.testid = 'parity-theme-select';
    this.themeSelect.setAttribute('aria-label', 'ORC Surface Theme');
    this.themeSelect.className =
      'bg-[#0a0b10] border border-white/12 rounded-md px-2.5 py-1 text-xs text-[#f4f4f5] max-w-[200px] cursor-pointer';
    for (const t of ORC_SURFACE_THEMES) {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = `${t.name}`;
      this.themeSelect.appendChild(opt);
    }
    this.themeSelect.addEventListener('change', () => this.cb.onThemeChange(this.themeSelect.value));

    const nextThemeBtn = document.createElement('button');
    nextThemeBtn.type = 'button';
    nextThemeBtn.dataset.testid = 'parity-theme-next';
    nextThemeBtn.textContent = '›';
    nextThemeBtn.title = 'Next Theme (E / →)';
    nextThemeBtn.className =
      'px-2 py-1 rounded bg-white/8 hover:bg-white/15 text-xs font-mono text-[#e4e4e7] cursor-pointer';
    nextThemeBtn.addEventListener('click', () => {
      const idx = ORC_SURFACE_THEMES.findIndex((t) => t.id === this.themeSelect.value);
      const next = (idx + 1) % ORC_SURFACE_THEMES.length;
      this.cb.onThemeChange(ORC_SURFACE_THEMES[next].id);
    });

    themeGroup.append(prevThemeBtn, this.themeSelect, nextThemeBtn);

    const rightControls = document.createElement('div');
    rightControls.className = 'flex items-center gap-2';

    this.backendBadge = document.createElement('span');
    this.backendBadge.dataset.testid = 'parity-backend-badge';
    this.backendBadge.className = 'text-[11px] font-mono text-[#a1a1aa]';
    this.backendBadge.textContent = 'TSL · Init';

    const jsonBtn = document.createElement('button');
    jsonBtn.type = 'button';
    jsonBtn.dataset.testid = 'parity-json-btn';
    jsonBtn.textContent = 'Theme JSON';
    jsonBtn.className =
      'px-2.5 py-1 rounded-md text-[11px] font-medium bg-white/8 text-[#f4f4f5] hover:bg-white/14 cursor-pointer';
    jsonBtn.addEventListener('click', () => this.toggleJson(!this.jsonOpen));

    this.collapseBtn = document.createElement('button');
    this.collapseBtn.type = 'button';
    this.collapseBtn.dataset.testid = 'parity-collapse-btn';
    this.collapseBtn.textContent = 'Hide Controls';
    this.collapseBtn.className =
      'px-2.5 py-1 rounded-md text-[11px] font-medium bg-white/6 text-[#a1a1aa] hover:text-[#f4f4f5] cursor-pointer';
    this.collapseBtn.addEventListener('click', () => {
      this.collapsed = !this.collapsed;
      this.dockBody.classList.toggle('hidden', this.collapsed);
      this.collapseBtn.textContent = this.collapsed ? 'Show Controls' : 'Hide Controls';
    });

    rightControls.append(this.backendBadge, jsonBtn, this.collapseBtn);
    topRow.append(viewGroup, themeGroup, rightControls);

    // Collapsible Workbench Controls Body
    this.dockBody = document.createElement('div');
    this.dockBody.className = 'mt-2.5 pt-2.5 border-t border-white/8 space-y-2';

    // Row 2: Polyhedra + Geometry Mode + Translucent + Reduced Motion
    const row2 = document.createElement('div');
    row2.className = 'flex flex-wrap items-center justify-between gap-2';

    const polyGroup = document.createElement('div');
    polyGroup.className = 'flex flex-wrap items-center gap-1';
    for (const kind of ORC_POLYHEDRA) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.testid = `parity-poly-${kind}`;
      btn.textContent = kind.toUpperCase();
      btn.addEventListener('click', () => this.cb.onPolyhedronChange(kind));
      this.polyBtns.set(kind, btn);
      polyGroup.appendChild(btn);
    }

    const geomFlags = document.createElement('div');
    geomFlags.className = 'flex flex-wrap items-center gap-1.5';

    for (const [gm, label] of [
      ['chamfered', 'Chamfered'],
      ['standard-uv', 'Standard UV'],
    ] as [OrcGeometryMode, string][]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.testid = `parity-geom-${gm}`;
      btn.textContent = label;
      btn.addEventListener('click', () => this.cb.onGeometryModeChange(gm));
      this.geomBtns.set(gm, btn);
      geomFlags.appendChild(btn);
    }

    this.translucentBtn = document.createElement('button');
    this.translucentBtn.type = 'button';
    this.translucentBtn.dataset.testid = 'parity-translucent';
    this.translucentBtn.textContent = 'Translucent';
    this.translucentBtn.addEventListener('click', () => {
      const next = this.translucentBtn.dataset.active !== 'true';
      this.cb.onTranslucentChange(next);
    });

    this.reducedBtn = document.createElement('button');
    this.reducedBtn.type = 'button';
    this.reducedBtn.dataset.testid = 'parity-reduced-motion';
    this.reducedBtn.textContent = 'Reduced Motion';
    this.reducedBtn.addEventListener('click', () => {
      const next = this.reducedBtn.dataset.active !== 'true';
      this.cb.onReducedMotionChange(next);
    });

    geomFlags.append(this.translucentBtn, this.reducedBtn);
    row2.append(polyGroup, geomFlags);

    // Row 3: Playback Scrubber + Timescale + Impact Triggers + Stingers + Roll Fade
    const row3 = document.createElement('div');
    row3.className = 'flex flex-wrap items-center justify-between gap-2.5 text-[11px]';

    const playGroup = document.createElement('div');
    playGroup.className = 'flex items-center gap-2';

    const rerollBtn = document.createElement('button');
    rerollBtn.type = 'button';
    rerollBtn.dataset.testid = 'parity-reroll';
    rerollBtn.textContent = 'Re-Roll';
    rerollBtn.className =
      'px-2.5 py-1 rounded font-semibold bg-[#f2c96b] text-[#111216] hover:bg-[#f7d787] cursor-pointer';
    rerollBtn.addEventListener('click', () => this.cb.onReroll());

    this.playPauseBtn = document.createElement('button');
    this.playPauseBtn.type = 'button';
    this.playPauseBtn.dataset.testid = 'parity-play-pause';
    this.playPauseBtn.textContent = 'Play';
    this.playPauseBtn.className =
      'px-2.5 py-1 rounded font-medium bg-white/10 text-[#f4f4f5] hover:bg-white/16 cursor-pointer';
    this.playPauseBtn.addEventListener('click', () => this.cb.onPlayPauseToggle());

    const scrubWrap = document.createElement('label');
    scrubWrap.className = 'flex items-center gap-1.5 text-[#a1a1aa]';
    scrubWrap.textContent = 'Scrub';
    this.scrubInput = document.createElement('input');
    this.scrubInput.type = 'range';
    this.scrubInput.min = '0';
    this.scrubInput.max = '1';
    this.scrubInput.step = '0.01';
    this.scrubInput.value = '0.7';
    this.scrubInput.dataset.testid = 'parity-scrub';
    this.scrubInput.className = 'w-24 accent-[#f2c96b] cursor-pointer';
    this.scrubInput.addEventListener('input', () => {
      this.cb.onProgressScrub(parseFloat(this.scrubInput.value));
    });
    this.scrubLabel = document.createElement('span');
    this.scrubLabel.className = 'font-mono tabular-nums text-[#e4e4e7] w-8';
    scrubWrap.append(this.scrubInput, this.scrubLabel);

    const scaleWrap = document.createElement('label');
    scaleWrap.className = 'flex items-center gap-1.5 text-[#a1a1aa]';
    scaleWrap.textContent = 'Speed';
    this.scaleInput = document.createElement('input');
    this.scaleInput.type = 'range';
    this.scaleInput.min = '0.1';
    this.scaleInput.max = '2.0';
    this.scaleInput.step = '0.1';
    this.scaleInput.value = '1.0';
    this.scaleInput.dataset.testid = 'parity-timescale';
    this.scaleInput.className = 'w-16 accent-[#f2c96b] cursor-pointer';
    this.scaleInput.addEventListener('input', () => {
      this.cb.onTimescaleChange(parseFloat(this.scaleInput.value));
    });
    this.scaleLabel = document.createElement('span');
    this.scaleLabel.className = 'font-mono tabular-nums text-[#e4e4e7] w-7';
    scaleWrap.append(this.scaleInput, this.scaleLabel);

    playGroup.append(rerollBtn, this.playPauseBtn, scrubWrap, scaleWrap);

    const vfxGroup = document.createElement('div');
    vfxGroup.className = 'flex flex-wrap items-center gap-1.5';

    for (const [surf, label] of [
      ['ground', 'Ground'],
      ['wall', 'Wall'],
      ['die', 'Die'],
    ] as [TDiceImpactSurface, string][]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.testid = `parity-impact-${surf}`;
      btn.textContent = `${label} Hit`;
      btn.className =
        'px-2 py-1 rounded bg-white/8 hover:bg-white/16 text-[#e4e4e7] font-medium cursor-pointer';
      btn.addEventListener('click', () => this.cb.onTriggerImpact(surf));
      vfxGroup.appendChild(btn);
    }

    const strWrap = document.createElement('label');
    strWrap.className = 'flex items-center gap-1 text-[#a1a1aa]';
    strWrap.textContent = 'Str';
    this.strengthInput = document.createElement('input');
    this.strengthInput.type = 'range';
    this.strengthInput.min = '0.3';
    this.strengthInput.max = '2.5';
    this.strengthInput.step = '0.1';
    this.strengthInput.value = '1.4';
    this.strengthInput.dataset.testid = 'parity-strength';
    this.strengthInput.className = 'w-14 accent-[#f2c96b] cursor-pointer';
    this.strengthInput.addEventListener('input', () => {
      this.cb.onImpactStrengthChange(parseFloat(this.strengthInput.value));
    });
    this.strengthLabel = document.createElement('span');
    this.strengthLabel.className = 'font-mono tabular-nums text-[#e4e4e7] w-6';
    strWrap.append(this.strengthInput, this.strengthLabel);

    const settleNormal = document.createElement('button');
    settleNormal.type = 'button';
    settleNormal.dataset.testid = 'parity-settle-normal';
    settleNormal.textContent = 'Normal';
    settleNormal.className =
      'px-2 py-1 rounded bg-white/8 hover:bg-white/16 text-[#e4e4e7] font-medium cursor-pointer';
    settleNormal.addEventListener('click', () => this.cb.onTriggerSettle(EDiceStinger.None));

    const settleCrit = document.createElement('button');
    settleCrit.type = 'button';
    settleCrit.dataset.testid = 'parity-settle-crit';
    settleCrit.textContent = 'Crit';
    settleCrit.className =
      'px-2 py-1 rounded bg-[#f2c96b]/20 border border-[#f2c96b]/45 text-[#fde68a] hover:bg-[#f2c96b]/30 font-semibold cursor-pointer';
    settleCrit.addEventListener('click', () => this.cb.onTriggerSettle(EDiceStinger.Crit));

    const settleFumble = document.createElement('button');
    settleFumble.type = 'button';
    settleFumble.dataset.testid = 'parity-settle-fumble';
    settleFumble.textContent = 'Fumble';
    settleFumble.className =
      'px-2 py-1 rounded bg-[#ef4444]/20 border border-[#ef4444]/45 text-[#fca5a5] hover:bg-[#ef4444]/30 font-semibold cursor-pointer';
    settleFumble.addEventListener('click', () => this.cb.onTriggerSettle(EDiceStinger.Fumble));

    const fadeWrap = document.createElement('label');
    fadeWrap.className = 'flex items-center gap-1 text-[#a1a1aa]';
    fadeWrap.textContent = 'Fade';
    this.fadeInput = document.createElement('input');
    this.fadeInput.type = 'range';
    this.fadeInput.min = '0';
    this.fadeInput.max = '1';
    this.fadeInput.step = '0.05';
    this.fadeInput.value = '1';
    this.fadeInput.dataset.testid = 'parity-fade';
    this.fadeInput.className = 'w-14 accent-[#f2c96b] cursor-pointer';
    this.fadeInput.addEventListener('input', () => {
      this.cb.onRollFadeChange(parseFloat(this.fadeInput.value));
    });
    this.fadeLabel = document.createElement('span');
    this.fadeLabel.className = 'font-mono tabular-nums text-[#e4e4e7] w-7';
    fadeWrap.append(this.fadeInput, this.fadeLabel);

    vfxGroup.append(strWrap, settleNormal, settleCrit, settleFumble, fadeWrap);
    row3.append(playGroup, vfxGroup);

    this.dockBody.append(row2, row3);
    dock.append(topRow, this.dockBody);
    this.root.append(this.jsonDrawer, dock);
  }

  setVisible(visible: boolean): void {
    this.root.classList.toggle('hidden', !visible);
    this.root.classList.toggle('flex', visible);
    if (!visible) {
      this.toggleJson(false);
    }
  }

  setViewMode(mode: ParityViewMode): void {
    this.viewMode = mode;
    this.updateViewButtons();
  }

  private toggleJson(open: boolean): void {
    this.jsonOpen = open;
    this.jsonDrawer.classList.toggle('hidden', !open);
    if (open) {
      this.jsonPre.textContent = this.cb.getThemeJson();
    }
  }

  private updateViewButtons(): void {
    for (const [m, btn] of this.viewBtns.entries()) {
      const active = m === this.viewMode;
      btn.className = active
        ? 'px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#f2c96b] text-[#111216] cursor-pointer'
        : 'px-2.5 py-1 rounded-md text-[11px] font-medium text-[#a1a1aa] hover:text-[#f4f4f5] cursor-pointer';
    }
  }

  sync(state: OrcParityStageState): void {
    this.updateViewButtons();

    for (const [kind, btn] of this.polyBtns.entries()) {
      const active = kind === state.polyhedron;
      btn.className = active
        ? 'px-2 py-0.5 rounded text-[11px] font-semibold bg-[#f2c96b] text-[#111216] cursor-pointer'
        : 'px-2 py-0.5 rounded text-[11px] font-medium bg-white/7 text-[#d4d4d8] hover:bg-white/14 cursor-pointer';
    }

    for (const [gm, btn] of this.geomBtns.entries()) {
      const active = gm === state.geometryMode;
      btn.className = active
        ? 'px-2 py-0.5 rounded text-[11px] font-semibold bg-[#e4e4e7] text-[#111216] cursor-pointer'
        : 'px-2 py-0.5 rounded text-[11px] font-medium bg-white/7 text-[#a1a1aa] hover:text-[#f4f4f5] cursor-pointer';
    }

    const setToggleStyle = (btn: HTMLButtonElement, active: boolean) => {
      btn.dataset.active = String(active);
      btn.className = active
        ? 'px-2 py-0.5 rounded text-[11px] font-semibold bg-[#38bdf8]/22 border border-[#38bdf8]/50 text-[#bae6fd] cursor-pointer'
        : 'px-2 py-0.5 rounded text-[11px] font-medium bg-white/7 text-[#a1a1aa] hover:text-[#f4f4f5] cursor-pointer';
    };
    setToggleStyle(this.translucentBtn, state.translucent);
    setToggleStyle(this.reducedBtn, state.reducedMotion);

    this.themeSelect.value = state.themeId;
    this.playPauseBtn.textContent = state.playing ? 'Pause' : 'Play';
    this.scrubInput.value = state.progress.toFixed(2);
    this.scrubLabel.textContent = `${Math.round(state.progress * 100)}%`;
    this.scaleInput.value = state.timescale.toFixed(1);
    this.scaleLabel.textContent = `${state.timescale.toFixed(1)}x`;
    this.strengthInput.value = state.impactStrength.toFixed(1);
    this.strengthLabel.textContent = state.impactStrength.toFixed(1);
    this.fadeInput.value = state.rollFade.toFixed(2);
    this.fadeLabel.textContent = `${Math.round(state.rollFade * 100)}%`;

    const backendLabel =
      state.backend === 'webgpu'
        ? 'TSL · WebGPU'
        : state.backend === 'webgl2'
          ? 'TSL · WebGL2'
          : state.backend === 'error'
            ? 'TSL · Error'
            : 'TSL · Init';
    this.backendBadge.textContent = `${backendLabel} · Result ${state.resultLabel}`;

    if (this.jsonOpen) {
      this.jsonPre.textContent = this.cb.getThemeJson();
    }
  }
}

export { serializeOrcTheme };
