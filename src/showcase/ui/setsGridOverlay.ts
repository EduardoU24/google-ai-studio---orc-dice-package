/**
 * Direct DOM Pooled Overlay for the Gigantic Dice Sets Grid (Zero React, Zero Churn).
 *
 * Pointer architecture:
 *  - Root overlay and hover tooltip are `pointer-events-none` so clicking/hovering ANY
 *    physical 3D Tumble push-button or any of the 336 3D dice hits the WebGPU raycaster directly.
 *  - When `showLabels` is toggled ON, compact set header badges float neatly above each
 *    7-die pod with serial code (`SET-01`..`SET-48`), shader name (click to inspect),
 *    live roll total & count, and a quick `▶` tumble trigger.
 */

import type { DieType } from '../../orc-dice-foundry';
import type { SetsGridScreenLayout, SetsGridScreenSet } from '../diceStageEngine';

export interface SetsGridOverlayActions {
  onTumbleSet: (setIndex: number) => void;
  onInspectSet: (shaderId: string, dieType: DieType) => void;
  onFocusSet: (setIndex: number) => void;
}

interface SetLabelSlot {
  wrap: HTMLDivElement;
  serialBtn: HTMLButtonElement;
  nameBtn: HTMLButtonElement;
  totalSpan: HTMLSpanElement;
  tumbleBtn: HTMLButtonElement;
  currentSet: SetsGridScreenSet | null;
  lastVisible: boolean;
  lastSerial: string;
  lastName: string;
  lastTotal: string;
  lastHovered: boolean;
}

export class SetsGridOverlayController {
  private root: HTMLDivElement;
  private hoverTip: HTMLDivElement;
  private hoverSerial: HTMLSpanElement;
  private hoverName: HTMLSpanElement;
  private hoverMeta: HTMLSpanElement;

  private labelPool: SetLabelSlot[] = [];
  private lastLayout: SetsGridScreenLayout | null = null;
  private active = false;
  private showLabels = false;

  constructor(private actions: SetsGridOverlayActions) {
    this.root = document.createElement('div');
    this.root.dataset.testid = 'sets-grid-overlay';
    this.root.className = 'fixed inset-0 z-10 pointer-events-none select-none overflow-hidden hidden';

    // Always-available lightweight hover tooltip for the physical 3D Tumble push-button
    this.hoverTip = document.createElement('div');
    this.hoverTip.dataset.testid = 'sets-3d-btn-tooltip';
    this.hoverTip.className =
      'absolute top-0 left-0 pointer-events-none hidden items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#111217]/94 border border-[#f2c96b]/60 shadow-xl text-[11px]';

    const playGlyph = document.createElement('span');
    playGlyph.className = 'text-[#f2c96b] font-semibold';
    playGlyph.textContent = '▶';

    this.hoverSerial = document.createElement('span');
    this.hoverSerial.className = 'font-mono font-semibold text-[#f2c96b]';

    this.hoverName = document.createElement('span');
    this.hoverName.className = 'text-[#f4f4f5] font-medium whitespace-nowrap';

    this.hoverMeta = document.createElement('span');
    this.hoverMeta.className = 'font-mono text-[10px] text-[#a1a1aa] whitespace-nowrap';

    this.hoverTip.append(playGlyph, this.hoverSerial, this.hoverName, this.hoverMeta);
    this.root.appendChild(this.hoverTip);
  }

  getElement(): HTMLElement {
    return this.root;
  }

  public setState(active: boolean, showLabels: boolean) {
    this.active = active;
    this.showLabels = showLabels;
    this.root.classList.toggle('hidden', !active || !this.lastLayout);
    if (active && this.lastLayout) {
      this.syncNodes();
    }
  }

  public updateLayout(layout: SetsGridScreenLayout | null) {
    this.lastLayout = layout;
    if (!layout || !this.active) {
      this.root.classList.add('hidden');
      return;
    }
    this.root.classList.remove('hidden');
    this.syncNodes();
  }

  private ensureSlot(idx: number): SetLabelSlot {
    while (this.labelPool.length <= idx) {
      const wrap = document.createElement('div');
      wrap.className =
        'absolute top-0 left-0 pointer-events-auto flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#111217]/88 border border-white/12 shadow hidden';

      const serialBtn = document.createElement('button');
      serialBtn.type = 'button';
      serialBtn.className =
        'font-mono text-[9px] font-semibold text-[#f2c96b] hover:underline whitespace-nowrap cursor-pointer';

      const nameBtn = document.createElement('button');
      nameBtn.type = 'button';
      nameBtn.className =
        'text-[10px] font-medium text-[#e4e4e7] hover:text-[#f2c96b] transition-colors whitespace-nowrap max-w-[96px] truncate cursor-pointer';

      const totalSpan = document.createElement('span');
      totalSpan.className =
        'font-mono text-[9px] tabular-nums text-[#a1a1aa] pl-1 border-l border-white/10 whitespace-nowrap';

      const tumbleBtn = document.createElement('button');
      tumbleBtn.type = 'button';
      tumbleBtn.textContent = '▶';
      tumbleBtn.title = 'Tumble this 7-die set';
      tumbleBtn.className =
        'w-4 h-4 rounded bg-[#f2c96b]/18 hover:bg-[#f2c96b] text-[#f2c96b] hover:text-[#111216] text-[9px] font-bold flex items-center justify-center transition-colors cursor-pointer shrink-0';

      wrap.append(serialBtn, nameBtn, totalSpan, tumbleBtn);
      this.root.appendChild(wrap);

      const slot: SetLabelSlot = {
        wrap,
        serialBtn,
        nameBtn,
        totalSpan,
        tumbleBtn,
        currentSet: null,
        lastVisible: false,
        lastSerial: '',
        lastName: '',
        lastTotal: '',
        lastHovered: false,
      };

      serialBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (slot.currentSet) this.actions.onFocusSet(slot.currentSet.setIndex);
      });
      nameBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (slot.currentSet) this.actions.onInspectSet(slot.currentSet.shaderId, 'd20');
      });
      tumbleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (slot.currentSet) this.actions.onTumbleSet(slot.currentSet.setIndex);
      });

      this.labelPool.push(slot);
    }
    return this.labelPool[idx];
  }

  private syncNodes() {
    const layout = this.lastLayout;
    if (!layout) return;

    const viewW = window.innerWidth;
    const viewH = window.innerHeight;

    // 1. Update single 3D button hover tooltip (always active even when Labels are Off)
    const hoveredSet =
      layout.hoveredButtonSetIndex >= 0
        ? layout.sets.find((s) => s.setIndex === layout.hoveredButtonSetIndex) ?? null
        : null;

    if (hoveredSet && hoveredSet.btnVisible) {
      this.hoverTip.classList.remove('hidden');
      this.hoverTip.classList.add('flex');
      this.hoverSerial.textContent = hoveredSet.serialId;
      this.hoverName.textContent = hoveredSet.shaderName;
      this.hoverMeta.textContent =
        hoveredSet.rollCount > 0
          ? `· Sum ${hoveredSet.rollTotal} (#${hoveredSet.rollCount})`
          : '· Click 3D Button to Tumble';

      const tx = Math.max(96, Math.min(viewW - 96, Math.round(hoveredSet.btnX)));
      const ty = Math.max(60, Math.min(viewH - 76, Math.round(hoveredSet.btnY + 20)));
      this.hoverTip.style.transform = `translate3d(${tx}px, ${ty}px, 0) translateX(-50%)`;
    } else {
      this.hoverTip.classList.add('hidden');
      this.hoverTip.classList.remove('flex');
    }

    // 2. Update optional per-set floating labels (default OFF so 336 dice remain unobstructed)
    const count = this.showLabels ? layout.sets.length : 0;
    for (let i = 0; i < count; i++) {
      const s = layout.sets[i];
      const slot = this.ensureSlot(i);
      slot.currentSet = s;

      const labelVisible =
        s.visible &&
        (s.btnHovered || s.radiusPx >= 18) &&
        s.y > 56 &&
        s.y < viewH - 68 &&
        s.x > -40 &&
        s.x < viewW + 40;

      if (labelVisible) {
        if (!slot.lastVisible) {
          slot.wrap.classList.remove('hidden');
          slot.lastVisible = true;
        }
        slot.wrap.dataset.testid = `sets-overlay-badge-${s.setIndex}`;
        slot.tumbleBtn.dataset.testid = `sets-overlay-tumble-${s.setIndex}`;

        if (slot.lastSerial !== s.serialId) {
          slot.serialBtn.textContent = s.serialId;
          slot.serialBtn.title = `Focus camera on ${s.serialId}`;
          slot.lastSerial = s.serialId;
        }
        if (slot.lastName !== s.shaderName) {
          slot.nameBtn.textContent = s.shaderName;
          slot.nameBtn.title = `Inspect ${s.shaderName} (d20)`;
          slot.lastName = s.shaderName;
        }
        const totalText = s.settled ? `${s.rollTotal} (#${s.rollCount})` : '…';
        if (slot.lastTotal !== totalText) {
          slot.totalSpan.textContent = totalText;
          slot.totalSpan.title = s.diceSummary;
          slot.lastTotal = totalText;
        }
        if (slot.lastHovered !== s.btnHovered) {
          slot.wrap.className = s.btnHovered
            ? 'absolute top-0 left-0 pointer-events-auto flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#f2c96b]/20 border border-[#f2c96b] shadow-lg'
            : 'absolute top-0 left-0 pointer-events-auto flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#111217]/88 border border-white/12 shadow';
          slot.lastHovered = s.btnHovered;
        }

        const offsetY = Math.round(Math.min(54, Math.max(24, s.radiusPx * 0.72)));
        const tx = Math.round(s.x);
        const ty = Math.max(58, Math.round(s.y - offsetY));
        slot.wrap.style.transform = `translate3d(${tx}px, ${ty}px, 0) translateX(-50%)`;
      } else if (slot.lastVisible) {
        slot.wrap.classList.add('hidden');
        slot.lastVisible = false;
      }
    }

    for (let i = count; i < this.labelPool.length; i++) {
      const slot = this.labelPool[i];
      if (slot.lastVisible) {
        slot.wrap.classList.add('hidden');
        slot.lastVisible = false;
      }
    }
  }
}
