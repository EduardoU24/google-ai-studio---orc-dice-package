/**
 * Direct DOM Export Bundle, Package JSON & AI Agents Guide Modal (Zero React).
 * Supports inspecting, copying, and downloading:
 *  - AGENTS.md & OpenRollClient Special License / Privacy guide
 *  - Package manifest.json, entries.json (48 localized), recipes.json (48 procedural)
 *  - ORC Die Spec JSON, faces.json orientation manifest, WGSL snippet, and Binary .glb
 */

import {
  DICE_ENTRIES,
  DICE_RECIPES,
  buildDiceManifest,
  buildOrcDieSpec,
  buildOrcFaceManifest,
  generatePortableShaderSnippet,
  type DecalStyleId,
  type DieSoundClass,
  type DieType,
  type InteriorCoreId,
  type LabelVfxId,
  type ModelProfileId,
  type ORCMaterialPreset,
  type ORCShaderPreset,
} from '../../orc-dice-foundry';
import agentsMdRaw from '../../orc-dice-foundry/AGENTS.md?raw';
import importMdRaw from '../../orc-dice-foundry/IMPORT.md?raw';
import { iconCheck, iconClose, iconCopy, iconDownload } from './icons';

export interface ExportModalContext {
  dieType: DieType;
  profile: ModelProfileId;
  decalStyle: DecalStyleId;
  interiorCore: InteriorCoreId;
  labelVfx: LabelVfxId;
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
  throwScale: number;
  sound: DieSoundClass;
  onExportGlb: () => ArrayBuffer;
}

export type ExportTab =
  | 'agents'
  | 'manifest-pkg'
  | 'entries-pkg'
  | 'recipes-pkg'
  | 'import-guide'
  | 'spec'
  | 'faces'
  | 'shader'
  | 'glb';

export class ExportModalController {
  private overlay: HTMLDivElement;
  private titleEl: HTMLHeadingElement;
  private subtitleEl: HTMLParagraphElement;
  private tabButtons = new Map<ExportTab, HTMLButtonElement>();
  private licenseBanner: HTMLDivElement;
  private descEl: HTMLParagraphElement;
  private preEl: HTMLPreElement;
  private glbPanel: HTMLDivElement;
  private glbInfoEl: HTMLParagraphElement;
  private copyBtn: HTMLButtonElement;
  private downloadBtn: HTMLButtonElement;

  private activeTab: ExportTab = 'manifest-pkg';
  private isOpen = false;
  private ctx: ExportModalContext | null = null;
  private copyResetTimer = 0;

  constructor(private onClose: () => void) {
    this.overlay = document.createElement('div');
    this.overlay.className =
      'fixed inset-0 z-50 hidden items-center justify-center bg-black/75 p-4';
    this.overlay.setAttribute('role', 'dialog');
    this.overlay.setAttribute('aria-modal', 'true');
    this.overlay.setAttribute('aria-label', 'Export Package, AI Agent Guide and License');

    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });

    const card = document.createElement('div');
    card.className =
      'w-full max-w-4xl max-h-[82vh] flex flex-col rounded-xl bg-[#121318] border border-white/15 shadow-2xl overflow-hidden';

    // Header
    const header = document.createElement('div');
    header.className = 'flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-white/8';

    const titleWrap = document.createElement('div');
    this.titleEl = document.createElement('h2');
    this.titleEl.className = 'text-lg font-semibold text-[#f4f4f5] tracking-tight';
    this.titleEl.textContent = '@orc/dice-foundry — Export & AI Agent Guide';
    this.subtitleEl = document.createElement('p');
    this.subtitleEl.className = 'text-xs text-[#a1a1aa] mt-0.5 font-mono';
    titleWrap.append(this.titleEl, this.subtitleEl);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className =
      'p-1.5 rounded-lg text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-white/8 transition-colors cursor-pointer';
    closeBtn.setAttribute('aria-label', 'Close export modal');
    closeBtn.appendChild(iconClose());
    closeBtn.addEventListener('click', () => this.close());

    header.append(titleWrap, closeBtn);

    // Toolbar row: tabs + copy/download actions
    const toolbar = document.createElement('div');
    toolbar.className =
      'flex flex-wrap items-center justify-between gap-3 px-6 py-3 border-b border-white/8 bg-[#0e0f14]';

    const tabList = document.createElement('div');
    tabList.className = 'flex flex-wrap items-center gap-1';
    tabList.setAttribute('role', 'tablist');
    tabList.setAttribute('aria-label', 'Package and export views');

    const tabs: Array<[ExportTab, string]> = [
      ['agents', 'AGENTS.md & License'],
      ['manifest-pkg', 'manifest.json'],
      ['entries-pkg', 'entries.json'],
      ['recipes-pkg', 'recipes.json'],
      ['import-guide', 'IMPORT.md'],
      ['spec', 'Die Spec'],
      ['faces', 'faces.json'],
      ['shader', 'Shader'],
      ['glb', '.glb Mesh'],
    ];

    for (const [id, label] of tabs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.textContent = label;
      btn.className =
        'px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer';
      btn.addEventListener('click', () => {
        this.activeTab = id;
        this.renderBody();
      });
      this.tabButtons.set(id, btn);
      tabList.appendChild(btn);
    }

    const actions = document.createElement('div');
    actions.className = 'flex items-center gap-2 shrink-0';

    this.copyBtn = document.createElement('button');
    this.copyBtn.type = 'button';
    this.copyBtn.className =
      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-white/8 text-[#f4f4f5] hover:bg-white/14 transition-colors whitespace-nowrap shrink-0 cursor-pointer';
    this.copyBtn.addEventListener('click', () => this.handleCopy());

    this.downloadBtn = document.createElement('button');
    this.downloadBtn.type = 'button';
    this.downloadBtn.className =
      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#f2c96b] text-[#111216] hover:bg-[#f7d787] transition-colors whitespace-nowrap shrink-0 cursor-pointer';
    this.downloadBtn.append(iconDownload(), document.createTextNode('Download'));
    this.downloadBtn.addEventListener('click', () => this.handleDownload());

    actions.append(this.copyBtn, this.downloadBtn);
    toolbar.append(tabList, actions);

    // Body
    const body = document.createElement('div');
    body.className = 'flex-1 overflow-y-auto px-6 py-4 space-y-3 min-h-0';

    // OpenRollClient License & Privacy callout banner (visible on AGENTS.md & License tab)
    this.licenseBanner = document.createElement('div');
    this.licenseBanner.className =
      'hidden rounded-lg bg-[#161822] border border-[#f2c96b]/25 px-4 py-3.5 space-y-2 text-xs text-[#e4e4e7]';

    const bannerTitle = document.createElement('div');
    bannerTitle.className = 'flex flex-wrap items-center justify-between gap-2';
    const bannerHeading = document.createElement('span');
    bannerHeading.className = 'font-semibold text-[#f2c96b]';
    bannerHeading.textContent = 'OpenRollClient Special License · Open-Source (Non-Commercial Use Only)';

    const linksWrap = document.createElement('div');
    linksWrap.className = 'flex flex-wrap items-center gap-3 font-mono text-[11px]';

    const makeExtLink = (href: string, label: string) => {
      const a = document.createElement('a');
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = label;
      a.className = 'text-[#f2c96b] underline decoration-[#f2c96b]/40 hover:decoration-[#f2c96b]';
      return a;
    };

    linksWrap.append(
      makeExtLink('https://openrollclient.com', 'openrollclient.com'),
      makeExtLink('https://openrollclient.com/privacy', 'openrollclient.com/privacy'),
      makeExtLink('/AGENTS.md', '/AGENTS.md'),
    );
    bannerTitle.append(bannerHeading, linksWrap);

    const bannerDesc = document.createElement('p');
    bannerDesc.className = 'text-[#c4c4cc] leading-relaxed';
    bannerDesc.textContent =
      'Published as part of the OpenRollClient ecosystem (openrollclient.com). This package runs 100% locally in WebGPU + WGSL + WASM with zero tracking or telemetry, and is open source strictly for non-commercial use under the OpenRollClient Special License. Review openrollclient.com/privacy for full privacy and licensing terms.';

    this.licenseBanner.append(bannerTitle, bannerDesc);

    this.descEl = document.createElement('p');
    this.descEl.className = 'text-xs text-[#a1a1aa] leading-relaxed';

    this.preEl = document.createElement('pre');
    this.preEl.className =
      'p-4 rounded-lg bg-[#090a0d] border border-white/8 text-[12px] leading-relaxed font-mono text-[#e4e4e7] overflow-x-auto whitespace-pre-wrap break-words select-text';

    this.glbPanel = document.createElement('div');
    this.glbPanel.className =
      'hidden p-6 rounded-lg bg-[#090a0d] border border-white/8 text-center space-y-4';
    this.glbInfoEl = document.createElement('p');
    this.glbInfoEl.className = 'text-xs text-[#a1a1aa] max-w-md mx-auto leading-relaxed';
    const glbBtn = document.createElement('button');
    glbBtn.type = 'button';
    glbBtn.className =
      'inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold bg-[#f2c96b] text-[#111216] hover:bg-[#f7d787] transition-colors cursor-pointer';
    glbBtn.append(iconDownload(), document.createTextNode('Download Binary .glb'));
    glbBtn.addEventListener('click', () => this.handleDownload());
    this.glbPanel.append(this.glbInfoEl, glbBtn);

    body.append(this.licenseBanner, this.descEl, this.preEl, this.glbPanel);
    card.append(header, toolbar, body);
    this.overlay.appendChild(card);
    this.setCopyLabel(false);
  }

  getElement(): HTMLElement {
    return this.overlay;
  }

  open(ctx: ExportModalContext, initialTab: ExportTab = 'manifest-pkg') {
    this.ctx = ctx;
    this.activeTab = initialTab;
    this.isOpen = true;
    this.overlay.classList.remove('hidden');
    this.overlay.classList.add('flex');
    this.renderBody();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.overlay.classList.add('hidden');
    this.overlay.classList.remove('flex');
    this.onClose();
  }

  isVisible(): boolean {
    return this.isOpen;
  }

  getActiveTab(): ExportTab {
    return this.activeTab;
  }

  private setCopyLabel(copied: boolean) {
    this.copyBtn.innerHTML = '';
    this.copyBtn.append(copied ? iconCheck() : iconCopy(), document.createTextNode(copied ? 'Copied' : 'Copy'));
  }

  private getActiveText(): { text: string; filename: string; desc: string; mime: string } {
    const c = this.ctx!;

    if (this.activeTab === 'agents') {
      return {
        text: agentsMdRaw,
        filename: 'AGENTS.md',
        desc: 'Public AI agent specification (also served at /AGENTS.md): explains @orc/dice-foundry, OpenRollClient (openrollclient.com), package boundaries, privacy (openrollclient.com/privacy), and the OpenRollClient Special Non-Commercial License.',
        mime: 'text/markdown;charset=utf-8',
      };
    }

    if (this.activeTab === 'manifest-pkg') {
      return {
        text: JSON.stringify(buildDiceManifest(), null, 2),
        filename: 'orc-dice-foundry-manifest.json',
        desc: 'Machine-readable package manifest for @orc/dice-foundry: counts (7 polyhedra, 9 profiles, 48 presets/recipes/entries, 8 archetypes, 19 interiors), draw budgets, and zero runtime dependencies.',
        mime: 'application/json;charset=utf-8',
      };
    }

    if (this.activeTab === 'entries-pkg') {
      return {
        text: JSON.stringify(DICE_ENTRIES, null, 2),
        filename: 'orc-dice-foundry-entries.json',
        desc: 'All 48 ORC-compatible catalog entries (dice.surface.*) localized in 6 languages (en, es, de, fr, zh, jp) with visual cost, priority, and family flags.',
        mime: 'application/json;charset=utf-8',
      };
    }

    if (this.activeTab === 'recipes-pkg') {
      return {
        text: JSON.stringify(DICE_RECIPES, null, 2),
        filename: 'orc-dice-foundry-recipes.json',
        desc: 'All 48 pure-data dice visual recipes mapping each surface preset to its Modular Shader Archetype, volumetric interior core, specialized WGSL pipeline bucket, and PBR surface spec.',
        mime: 'application/json;charset=utf-8',
      };
    }

    if (this.activeTab === 'import-guide') {
      return {
        text: importMdRaw,
        filename: 'IMPORT.md',
        desc: 'Exact step-by-step integration guide for dropping src/orc-dice-foundry/ into OpenRollClient front/core and registering FoundryDiceRealizer.',
        mime: 'text/markdown;charset=utf-8',
      };
    }

    if (this.activeTab === 'spec') {
      const spec = buildOrcDieSpec({
        dieType: c.dieType,
        profile: c.profile,
        decalStyle: c.decalStyle,
        interiorCore: c.interiorCore,
        labelVfx: c.labelVfx,
        faceOverrides: c.faceOverrides,
        shader: c.shader,
        materialOverride: c.materialOverride,
        tint: c.tint,
        accent: c.accent,
        glow: c.glow,
        intensity: c.intensity,
        params: c.params,
        numeralColor: c.numeralColor,
        numeralOutline: c.numeralOutline,
        numeralDepth: c.numeralDepth,
        throwScale: c.throwScale,
        sound: c.sound,
      });
      return {
        text: JSON.stringify(spec, null, 2),
        filename: `${c.dieType}-${c.shader.id}-spec.json`,
        desc: 'Deterministic OpenRollClient die specification ready to drop into ORC packs or network sync.',
        mime: 'application/json;charset=utf-8',
      };
    }

    if (this.activeTab === 'faces') {
      const manifest = buildOrcFaceManifest(c.dieType, c.profile, 1.0);
      return {
        text: JSON.stringify(manifest, null, 2),
        filename: `${c.dieType}-${c.profile}-faces.json`,
        desc: 'Exact outward face normals, centroids, and up-vectors matching OpenRollClient orientation face readout.',
        mime: 'application/json;charset=utf-8',
      };
    }

    return {
      text: generatePortableShaderSnippet(c.shader, c.tint, c.accent, c.glow, c.intensity, c.params),
      filename: `${c.shader.id}-shader.ts`,
      desc: 'Portable shader registration entry and Direct WebGPU WGSL uniform layout contract.',
      mime: 'text/plain;charset=utf-8',
    };
  }

  private renderBody() {
    if (!this.ctx) return;
    const c = this.ctx;
    this.subtitleEl.textContent =
      this.activeTab === 'agents'
        ? 'Public AI Agent Instructions · openrollclient.com · Non-Commercial Open-Source License'
        : `${c.dieType.toUpperCase()} · ${c.profile} profile · ${c.decalStyle} engraving · ${c.shader.name} (surface:${c.shader.layer || 'art'})`;

    for (const [id, btn] of this.tabButtons.entries()) {
      const active = id === this.activeTab;
      btn.setAttribute('aria-selected', String(active));
      btn.className = active
        ? 'px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 bg-[#f2c96b] text-[#111216] cursor-pointer'
        : 'px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-white/6 transition-colors cursor-pointer';
    }

    this.licenseBanner.classList.toggle('hidden', this.activeTab !== 'agents');

    if (this.activeTab === 'glb') {
      this.descEl.textContent =
        'Export the active beveled polyhedron geometry as a zero-dependency binary glTF 2.0 (.glb) mesh with analytical tangents and 5x4 atlas UVs.';
      this.preEl.classList.add('hidden');
      this.glbPanel.classList.remove('hidden');
      this.copyBtn.classList.add('hidden');
      this.glbInfoEl.textContent = `Ready to serialize ${c.dieType.toUpperCase()} (${c.profile} bevel profile) directly into binary glTF 2.0 (.glb) with POSITION, NORMAL, TEXCOORD_0, and TANGENT attributes.`;
    } else {
      const { text, desc } = this.getActiveText();
      this.descEl.textContent = desc;
      this.preEl.textContent = text;
      this.preEl.classList.remove('hidden');
      this.glbPanel.classList.add('hidden');
      this.copyBtn.classList.remove('hidden');
    }
  }

  private async handleCopy() {
    if (!this.ctx || this.activeTab === 'glb') return;
    const { text } = this.getActiveText();
    try {
      await navigator.clipboard.writeText(text);
      this.setCopyLabel(true);
      window.clearTimeout(this.copyResetTimer);
      this.copyResetTimer = window.setTimeout(() => this.setCopyLabel(false), 1800);
    } catch {
      // clipboard blocked in sandbox
    }
  }

  private handleDownload() {
    if (!this.ctx) return;
    const c = this.ctx;
    if (this.activeTab === 'glb') {
      const bin = c.onExportGlb();
      this.triggerBlobDownload(new Blob([bin], { type: 'model/gltf-binary' }), `${c.dieType}-${c.profile}.glb`);
      return;
    }
    const { text, filename, mime } = this.getActiveText();
    this.triggerBlobDownload(new Blob([text], { type: mime }), filename);
  }

  private triggerBlobDownload(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
}
