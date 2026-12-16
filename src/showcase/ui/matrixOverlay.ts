/**
 * Direct DOM Pooled Matrix Overlay (Zero React, Zero Virtual DOM, Zero Per-Frame DOM Churn).
 *
 * Uses pre-created pooled DOM nodes positioned with GPU-composited `transform: translate3d(...)`
 * so 60fps camera orbiting, WASD flying, and 48–192 live physics dice stay silky smooth.
 *
 * Pointer architecture:
 *  - Root overlay and dice areas are `pointer-events-none` so clicking/dragging ANY die
 *    directly grabs its 3D Rapier rigid body with zero obstruction.
 *  - Only compact floating labels tucked below each die (and paged row/col headers) are `pointer-events-auto`.
 */

import { MatrixScreenCell, MatrixScreenLayout, MatrixScreenPoint } from '../diceStageEngine';
import { MatrixCellSpec, MatrixRating } from '../matrixGrid';

export interface MatrixOverlayActions {
  onToggleCellRating: (cell: MatrixCellSpec, rating: MatrixRating) => void;
  onBulkRowRating: (rowIdx: number, rating: MatrixRating) => void;
  onBulkColRating: (colIdx: number, rating: MatrixRating) => void;
  onInspectCell: (cell: MatrixCellSpec) => void;
}

interface CellNodeSlot {
  wrap: HTMLDivElement;
  nameBtn: HTMLButtonElement;
  likeBtn: HTMLButtonElement;
  dislikeBtn: HTMLButtonElement;
  ring: HTMLDivElement;
  currentCell: MatrixCellSpec | null;
  lastVisible: boolean;
  lastRingVisible: boolean;
  lastLabel: string;
  lastRating: string;
  lastPicked: boolean;
  lastCompact: boolean;
}

interface AxisHeaderSlot {
  wrap: HTMLDivElement;
  title: HTMLSpanElement;
  sub: HTMLSpanElement;
  likeBtn: HTMLButtonElement;
  dislikeBtn: HTMLButtonElement;
  index: number;
  lastVisible: boolean;
  lastLabel: string;
  lastSub: string;
  lastStatus: string;
}

export class MatrixOverlayController {
  private root: HTMLDivElement;
  private lastLayout: MatrixScreenLayout | null = null;
  private lastRatings: Record<string, MatrixRating> = {};
  private visible = false;

  private cellPool: CellNodeSlot[] = [];
  private rowPool: AxisHeaderSlot[] = [];
  private colPool: AxisHeaderSlot[] = [];

  constructor(private actions: MatrixOverlayActions) {
    this.root = document.createElement('div');
    this.root.dataset.testid = 'matrix-overlay';
    this.root.className = 'fixed inset-0 z-10 pointer-events-none select-none overflow-hidden hidden';
  }

  getElement(): HTMLElement {
    return this.root;
  }

  public setVisible(visible: boolean) {
    this.visible = visible;
    this.root.classList.toggle('hidden', !visible || !this.lastLayout);
  }

  public updateLayout(layout: MatrixScreenLayout | null, ratings: Record<string, MatrixRating>) {
    this.lastLayout = layout;
    this.lastRatings = ratings;
    if (!layout || !this.visible) {
      this.root.classList.add('hidden');
      return;
    }
    this.root.classList.remove('hidden');
    this.syncNodes();
  }

  public updateRatings(ratings: Record<string, MatrixRating>) {
    this.lastRatings = ratings;
    if (this.lastLayout && this.visible) {
      this.syncNodes();
    }
  }

  private ensureCellSlot(idx: number): CellNodeSlot {
    while (this.cellPool.length <= idx) {
      const slotIdx = this.cellPool.length;
      const ring = document.createElement('div');
      ring.className =
        'absolute top-0 left-0 rounded-xl border pointer-events-none hidden';

      const wrap = document.createElement('div');
      wrap.className =
        'absolute top-0 left-0 pointer-events-auto flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#111217]/86 border border-white/10 shadow hidden';

      const nameBtn = document.createElement('button');
      nameBtn.type = 'button';
      nameBtn.className =
        'text-[10px] font-medium text-[#e4e4e7] hover:text-[#f2c96b] transition-colors whitespace-nowrap max-w-[106px] truncate cursor-pointer';

      const likeBtn = document.createElement('button');
      likeBtn.type = 'button';
      likeBtn.textContent = '✓';
      likeBtn.className =
        'w-4 h-4 rounded text-[9px] font-semibold flex items-center justify-center cursor-pointer';

      const dislikeBtn = document.createElement('button');
      dislikeBtn.type = 'button';
      dislikeBtn.textContent = '✕';
      dislikeBtn.className =
        'w-4 h-4 rounded text-[9px] font-semibold flex items-center justify-center cursor-pointer';

      wrap.append(nameBtn, likeBtn, dislikeBtn);
      this.root.append(ring, wrap);

      const slot: CellNodeSlot = {
        wrap,
        nameBtn,
        likeBtn,
        dislikeBtn,
        ring,
        currentCell: null,
        lastVisible: false,
        lastRingVisible: false,
        lastLabel: '',
        lastRating: '',
        lastPicked: false,
        lastCompact: false,
      };

      nameBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (slot.currentCell) this.actions.onInspectCell(slot.currentCell);
      });
      likeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (slot.currentCell) this.actions.onToggleCellRating(slot.currentCell, 'like');
      });
      dislikeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (slot.currentCell) this.actions.onToggleCellRating(slot.currentCell, 'dislike');
      });

      wrap.dataset.slot = String(slotIdx);
      this.cellPool.push(slot);
    }
    return this.cellPool[idx];
  }

  private ensureAxisSlot(pool: AxisHeaderSlot[], idx: number, kind: 'row' | 'col'): AxisHeaderSlot {
    while (pool.length <= idx) {
      const slotIndex = pool.length;
      const wrap = document.createElement('div');
      wrap.dataset.testid = kind === 'col' ? `matrix-col-header-${slotIndex}` : `matrix-row-header-${slotIndex}`;
      wrap.className =
        kind === 'col'
          ? 'absolute top-0 left-0 pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#111217]/92 border border-white/10 shadow-lg hidden'
          : 'absolute top-0 left-0 pointer-events-auto flex items-center justify-end gap-1.5 px-2.5 py-1 rounded-lg bg-[#111217]/92 border border-white/10 shadow-lg w-[164px] hidden';

      const textCol = document.createElement('div');
      textCol.className =
        kind === 'col'
          ? 'flex flex-col leading-tight'
          : 'flex flex-col items-end text-right leading-tight min-w-0 flex-1';

      const title = document.createElement('span');
      title.className = 'text-[11px] font-semibold text-[#f4f4f5] whitespace-nowrap truncate max-w-[120px]';

      const sub = document.createElement('span');
      sub.className = 'text-[9px] font-mono text-[#a1a1aa] whitespace-nowrap truncate max-w-[120px]';

      textCol.append(title, sub);

      const btnGroup = document.createElement('div');
      btnGroup.className = 'flex items-center gap-0.5 pl-1 border-l border-white/10 shrink-0';

      const likeBtn = document.createElement('button');
      likeBtn.type = 'button';
      likeBtn.textContent = '✓';
      likeBtn.dataset.testid = kind === 'col' ? `matrix-col-like-${slotIndex}` : `matrix-row-like-${slotIndex}`;

      const dislikeBtn = document.createElement('button');
      dislikeBtn.type = 'button';
      dislikeBtn.textContent = '✕';
      dislikeBtn.dataset.testid = kind === 'col' ? `matrix-col-dislike-${slotIndex}` : `matrix-row-dislike-${slotIndex}`;

      btnGroup.append(likeBtn, dislikeBtn);
      wrap.append(textCol, btnGroup);
      this.root.appendChild(wrap);

      const slot: AxisHeaderSlot = {
        wrap,
        title,
        sub,
        likeBtn,
        dislikeBtn,
        index: slotIndex,
        lastVisible: false,
        lastLabel: '',
        lastSub: '',
        lastStatus: '',
      };

      likeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (kind === 'col') this.actions.onBulkColRating(slot.index, 'like');
        else this.actions.onBulkRowRating(slot.index, 'like');
      });
      dislikeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (kind === 'col') this.actions.onBulkColRating(slot.index, 'dislike');
        else this.actions.onBulkRowRating(slot.index, 'dislike');
      });

      pool.push(slot);
    }
    return pool[idx];
  }

  private styleRateBtn(btn: HTMLButtonElement, kind: MatrixRating, active: boolean) {
    btn.setAttribute('aria-pressed', String(active));
    if (kind === 'like') {
      btn.className = active
        ? 'w-4 h-4 rounded text-[9px] font-bold flex items-center justify-center bg-emerald-500 text-[#090a0e] cursor-pointer'
        : 'w-4 h-4 rounded text-[9px] font-semibold flex items-center justify-center text-[#a1a1aa] hover:text-emerald-300 hover:bg-emerald-500/15 transition-colors cursor-pointer';
    } else {
      btn.className = active
        ? 'w-4 h-4 rounded text-[9px] font-bold flex items-center justify-center bg-rose-500 text-white cursor-pointer'
        : 'w-4 h-4 rounded text-[9px] font-semibold flex items-center justify-center text-[#a1a1aa] hover:text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer';
    }
  }

  private syncNodes() {
    const layout = this.lastLayout;
    if (!layout) return;

    const viewW = window.innerWidth;
    const viewH = window.innerHeight;
    const isDense = layout.grid.isGallery || layout.cells.length > 20;
    const showHeaders = !isDense && layout.rows.length <= 6 && layout.cols.length <= 6;

    // 1. Sync Column Headers (only in Paged comparison mode)
    const activeCols = showHeaders ? layout.cols.length : 0;
    for (let c = 0; c < activeCols; c++) {
      const col = layout.cols[c];
      const slot = this.ensureAxisSlot(this.colPool, c, 'col');
      const status = this.computeAxisStatus(layout.cells, 'col', c);
      this.updateAxisSlot(slot, col, status, 'col', viewW, viewH);
    }
    for (let c = activeCols; c < this.colPool.length; c++) {
      const slot = this.colPool[c];
      if (slot.lastVisible) {
        slot.wrap.classList.add('hidden');
        slot.lastVisible = false;
      }
    }

    // 2. Sync Row Headers (only in Paged comparison mode)
    const activeRows = showHeaders ? layout.rows.length : 0;
    for (let r = 0; r < activeRows; r++) {
      const row = layout.rows[r];
      const slot = this.ensureAxisSlot(this.rowPool, r, 'row');
      const status = this.computeAxisStatus(layout.cells, 'row', r);
      this.updateAxisSlot(slot, row, status, 'row', viewW, viewH);
    }
    for (let r = activeRows; r < this.rowPool.length; r++) {
      const slot = this.rowPool[r];
      if (slot.lastVisible) {
        slot.wrap.classList.add('hidden');
        slot.lastVisible = false;
      }
    }

    // 3. Sync Pooled Cell Labels & Rating Rings
    const count = layout.cells.length;
    for (let i = 0; i < count; i++) {
      const sc = layout.cells[i];
      const cell = sc.cell;
      const slot = this.ensureCellSlot(i);
      slot.currentCell = cell;

      const rating: MatrixRating | '' = (this.lastRatings[cell.cellKey] as MatrixRating | undefined) ?? '';
      // Hide cell labels when off-screen or zoomed way out on huge grids (unless picked or rated)
      const labelVisible =
        sc.visible &&
        (sc.picked ||
          rating !== '' ||
          sc.radiusPx >= (count > 80 ? 28 : 20)) &&
        sc.y + sc.radiusPx < viewH - 58 &&
        sc.y > 54;

      if (labelVisible) {
        if (!slot.lastVisible) {
          slot.wrap.classList.remove('hidden');
          slot.lastVisible = true;
        }
        slot.wrap.dataset.testid = `matrix-cell-${cell.rowIdx}-${cell.colIdx}`;
        slot.likeBtn.dataset.testid = `matrix-cell-like-${cell.rowIdx}-${cell.colIdx}`;
        slot.dislikeBtn.dataset.testid = `matrix-cell-dislike-${cell.rowIdx}-${cell.colIdx}`;
        slot.nameBtn.dataset.testid = `matrix-cell-inspect-${cell.rowIdx}-${cell.colIdx}`;

        const compact = isDense && sc.radiusPx < 40;
        const desiredLabel = isDense ? cell.shaderName : 'Inspect';
        if (slot.lastLabel !== desiredLabel) {
          slot.nameBtn.textContent = desiredLabel;
          slot.nameBtn.title = `Inspect ${cell.shaderName} (${cell.profileName} · ${cell.dieType.toUpperCase()} · Int ${cell.intensity.toFixed(2)})`;
          slot.lastLabel = desiredLabel;
        }
        if (slot.lastCompact !== compact || slot.lastRating !== rating || slot.lastPicked !== sc.picked) {
          slot.likeBtn.classList.toggle('hidden', compact && rating !== 'like');
          slot.dislikeBtn.classList.toggle('hidden', compact && rating !== 'dislike');
          this.styleRateBtn(slot.likeBtn, 'like', rating === 'like');
          this.styleRateBtn(slot.dislikeBtn, 'dislike', rating === 'dislike');
          slot.wrap.className = sc.picked
            ? 'absolute top-0 left-0 pointer-events-auto flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-[#f2c96b]/22 border border-[#f2c96b] shadow-lg'
            : 'absolute top-0 left-0 pointer-events-auto flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#111217]/84 border border-white/10 shadow';
          slot.lastCompact = compact;
          slot.lastRating = rating;
          slot.lastPicked = sc.picked;
        }

        const offsetY = Math.round(Math.min(52, Math.max(18, sc.radiusPx * 0.84)));
        const tx = Math.round(sc.x);
        const ty = Math.min(viewH - 68, Math.round(sc.y + offsetY));
        slot.wrap.style.transform = `translate3d(${tx}px, ${ty}px, 0) translateX(-50%)`;
      } else if (slot.lastVisible) {
        slot.wrap.classList.add('hidden');
        slot.lastVisible = false;
      }

      // Rating or grabbed ring
      const ringVisible = sc.visible && (rating !== '' || sc.picked);
      if (ringVisible) {
        if (!slot.lastRingVisible) {
          slot.ring.classList.remove('hidden');
          slot.lastRingVisible = true;
        }
        const boxSize = Math.round(Math.min(126, Math.max(44, sc.radiusPx * 1.92)));
        slot.ring.className = sc.picked
          ? 'absolute top-0 left-0 rounded-xl border border-[#f2c96b]/80 bg-[#f2c96b]/[0.06] pointer-events-none'
          : rating === 'like'
            ? 'absolute top-0 left-0 rounded-xl border border-emerald-400/55 bg-emerald-500/[0.04] pointer-events-none'
            : 'absolute top-0 left-0 rounded-xl border border-rose-400/40 bg-[#0a0b0e]/40 pointer-events-none';
        slot.ring.style.width = `${boxSize}px`;
        slot.ring.style.height = `${boxSize}px`;
        slot.ring.style.transform = `translate3d(${Math.round(sc.x - boxSize * 0.5)}px, ${Math.round(sc.y - boxSize * 0.5)}px, 0)`;
      } else if (slot.lastRingVisible) {
        slot.ring.classList.add('hidden');
        slot.lastRingVisible = false;
      }
    }

    // Hide any unused pooled cell slots
    for (let i = count; i < this.cellPool.length; i++) {
      const slot = this.cellPool[i];
      if (slot.lastVisible) {
        slot.wrap.classList.add('hidden');
        slot.lastVisible = false;
      }
      if (slot.lastRingVisible) {
        slot.ring.classList.add('hidden');
        slot.lastRingVisible = false;
      }
    }
  }

  private computeAxisStatus(
    cells: MatrixScreenCell[],
    axis: 'row' | 'col',
    idx: number,
  ): MatrixRating | '' {
    let first: MatrixRating | null = null;
    let found = 0;
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i].cell;
      if ((axis === 'row' ? c.rowIdx : c.colIdx) !== idx) continue;
      found++;
      const r = this.lastRatings[c.cellKey];
      if (!r) return '';
      if (first === null) first = r;
      else if (first !== r) return '';
    }
    return found > 0 && first ? first : '';
  }

  private updateAxisSlot(
    slot: AxisHeaderSlot,
    pt: MatrixScreenPoint,
    status: MatrixRating | '',
    kind: 'row' | 'col',
    viewW: number,
    viewH: number,
  ) {
    if (!pt.visible) {
      if (slot.lastVisible) {
        slot.wrap.classList.add('hidden');
        slot.lastVisible = false;
      }
      return;
    }

    if (!slot.lastVisible) {
      slot.wrap.classList.remove('hidden');
      slot.lastVisible = true;
    }
    if (slot.lastLabel !== pt.label) {
      slot.title.textContent = pt.label;
      slot.title.title = pt.label;
      slot.lastLabel = pt.label;
    }
    const subText = pt.sublabel ?? '';
    if (slot.lastSub !== subText) {
      slot.sub.textContent = subText;
      slot.sub.classList.toggle('hidden', subText.length === 0);
      slot.lastSub = subText;
    }
    if (slot.lastStatus !== status) {
      this.styleRateBtn(slot.likeBtn, 'like', status === 'like');
      this.styleRateBtn(slot.dislikeBtn, 'dislike', status === 'dislike');
      slot.lastStatus = status;
    }

    if (kind === 'col') {
      const tx = Math.max(70, Math.min(viewW - 70, Math.round(pt.x)));
      const ty = Math.max(58, Math.min(viewH - 180, Math.round(pt.y - 14)));
      slot.wrap.style.transform = `translate3d(${tx}px, ${ty}px, 0) translateX(-50%)`;
    } else {
      const anchorRight = Math.max(174, Math.min(Math.round(pt.x + 12), Math.round(viewW * 0.28)));
      const tx = Math.max(10, anchorRight - 166);
      const ty = Math.max(66, Math.min(viewH - 80, Math.round(pt.y)));
      slot.wrap.style.transform = `translate3d(${tx}px, ${ty}px, 0) translateY(-50%)`;
    }
  }
}
