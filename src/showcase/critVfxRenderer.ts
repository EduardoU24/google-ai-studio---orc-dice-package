/**
 * Screen-Projected Critical Max / Critical Min VFX Simulation & Additive 2D Canvas Renderer.
 *
 * Decoupled architecture:
 *  - `CritVfxSystem`: 100% pure deterministic simulation (zero DOM/Canvas deps, unit-testable in Node)
 *    managing multi-layered bursts: shockwave rings, god-rays, forked lightning bolts, runic sigil
 *    mandalas, ground fracture cracks, flying petals/shards/sparks, and die-anchored callout crests.
 *  - `CritVfxCanvasRenderer`: Thin high-DPI 2D canvas overlay (`pointer-events-none`) that projects
 *    each burst's 3D world anchor onto screen space every frame and composites rich additive glows
 *    right over the exact 3D die that rolled Crit Max (Nat 20) or Crit Min (Nat 1).
 */

import {
  type CritVfxStyleId,
  getCritVfxStyleSpec,
} from './customDecalSets';

export interface CritVfxParticle {
  x: number; // local screen-offset px (scaled by zoom factor)
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'spark' | 'petal' | 'shard' | 'smoke' | 'star' | 'rune';
  gravity: number;
  drag: number;
}

export interface CritVfxBoltSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  branch: boolean;
}

export interface CritVfxCrackLine {
  points: Array<{ x: number; y: number }>;
  width: number;
}

export interface CritVfxBurst {
  id: number;
  kind: 'max' | 'min';
  styleId: CritVfxStyleId;
  worldPos: [number, number, number] | null; // null = viewport center showcase preview
  fallbackScreenPos: [number, number]; // normalized 0..1 when worldPos is null or offscreen
  decalSymbol: string;
  bannerText: string;
  dieLabel: string;
  primaryColor: string;
  secondaryColor: string;
  coreColor: string;
  age: number;
  duration: number;
  seed: number;
  particles: CritVfxParticle[];
  bolts: CritVfxBoltSegment[];
  cracks: CritVfxCrackLine[];
}

export interface SpawnCritBurstOptions {
  kind: 'max' | 'min';
  styleId: CritVfxStyleId;
  worldPos?: [number, number, number] | null;
  fallbackScreenPos?: [number, number];
  decalSymbol?: string;
  bannerText?: string;
  dieLabel?: string;
  seed?: number;
}

function makePrng(seed: number): () => number {
  let s = (seed >>> 0) || 0x9e3779b9;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Pure deterministic Critical VFX simulation manager (Node unit-testable, zero DOM).
 */
export class CritVfxSystem {
  private bursts: CritVfxBurst[] = [];
  private nextId = 1;

  public spawnBurst(opts: SpawnCritBurstOptions): CritVfxBurst {
    const spec = getCritVfxStyleSpec(opts.styleId);
    const id = this.nextId++;
    const seed = ((opts.seed ?? id * 2654435761) >>> 0) || 1;
    const rng = makePrng(seed);
    const isMax = opts.kind === 'max';

    const particles: CritVfxParticle[] = [];
    const bolts: CritVfxBoltSegment[] = [];
    const cracks: CritVfxCrackLine[] = [];

    const count = isMax ? 46 : 36;
    for (let i = 0; i < count; i++) {
      const angle = rng() * Math.PI * 2;
      const speed = isMax ? 68 + rng() * 240 : 42 + rng() * 175;

      let shape: CritVfxParticle['shape'] = 'spark';
      let gravity = 120;
      let drag = 0.94;
      let size = 3 + rng() * 5.5;
      let vx = Math.cos(angle) * speed;
      let vy = Math.sin(angle) * speed - (isMax ? 65 + rng() * 90 : 25);

      if (opts.styleId === 'sakura-bloom') {
        shape = i % 3 === 0 ? 'star' : 'petal';
        gravity = -38;
        drag = 0.965;
        size = 5 + rng() * 6;
      } else if (opts.styleId === 'arcane-nova' || opts.styleId === 'golden-halo') {
        shape = i % 4 === 0 ? 'rune' : 'star';
        gravity = -45;
        drag = 0.95;
        size = 3.5 + rng() * 5;
      } else if (opts.styleId === 'frost-nova' || opts.styleId === 'frost-fracture') {
        shape = 'shard';
        gravity = isMax ? 55 : 210;
        drag = 0.955;
        size = 4 + rng() * 6.5;
      } else if (opts.styleId === 'void-shatter') {
        shape = i % 2 === 0 ? 'shard' : 'smoke';
        // Implode slightly inward before shattering outward
        vx = Math.cos(angle) * speed * (i % 3 === 0 ? -0.65 : 1.0);
        vy = Math.sin(angle) * speed * (i % 3 === 0 ? -0.65 : 1.0);
        gravity = -18;
        drag = 0.93;
        size = 5 + rng() * 8;
      } else if (opts.styleId === 'abyssal-crack' || opts.styleId === 'ember-scorch') {
        shape = i % 3 === 0 ? 'smoke' : 'spark';
        gravity = shape === 'smoke' ? -72 : 145;
        drag = shape === 'smoke' ? 0.96 : 0.92;
        size = shape === 'smoke' ? 10 + rng() * 14 : 2.5 + rng() * 4.5;
      } else if (opts.styleId === 'lightning-strike') {
        shape = 'spark';
        gravity = 90;
        drag = 0.91;
        size = 2.5 + rng() * 4.5;
      }

      const colorRoll = rng();
      const color =
        colorRoll < 0.25
          ? spec.coreColor
          : colorRoll < 0.72
            ? spec.primaryColor
            : spec.secondaryColor;

      particles.push({
        x: (rng() - 0.5) * 18,
        y: (rng() - 0.5) * 18,
        vx,
        vy,
        size,
        rotation: rng() * Math.PI * 2,
        vRot: (rng() - 0.5) * 9.5,
        life: 0,
        maxLife: 0.75 + rng() * 1.15,
        color,
        shape,
        gravity,
        drag,
      });
    }

    // Generate forked plasma lightning bolt from top of viewport to die for lightning-strike
    if (opts.styleId === 'lightning-strike') {
      const steps = 11;
      let cx = (rng() - 0.5) * 90;
      let cy = -340;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const nx = t === 1 ? 0 : cx * (1 - t * 0.45) + (rng() - 0.5) * 58;
        const ny = -340 * (1 - t);
        bolts.push({
          x1: cx,
          y1: cy,
          x2: nx,
          y2: ny,
          width: 4.5 - t * 1.4,
          branch: false,
        });
        if (s >= 2 && s <= steps - 2 && rng() > 0.35) {
          const bDir = rng() > 0.5 ? 1 : -1;
          const bx1 = nx + bDir * (28 + rng() * 46);
          const by1 = ny + (24 + rng() * 42);
          bolts.push({ x1: nx, y1: ny, x2: bx1, y2: by1, width: 2.0, branch: true });
          bolts.push({
            x1: bx1,
            y1: by1,
            x2: bx1 + bDir * (16 + rng() * 28),
            y2: by1 + (16 + rng() * 28),
            width: 1.1,
            branch: true,
          });
        }
        cx = nx;
        cy = ny;
      }
    }

    // Generate jagged radial fracture lines for ground-crack / frost-fracture / void-shatter
    if (!isMax) {
      const numCracks = opts.styleId === 'frost-fracture' ? 8 : 6;
      for (let c = 0; c < numCracks; c++) {
        const baseAngle = (c / numCracks) * Math.PI * 2 + (rng() - 0.5) * 0.45;
        const pts: Array<{ x: number; y: number }> = [{ x: 0, y: 0 }];
        let dist = 0;
        let ang = baseAngle;
        const segs = 5;
        for (let k = 1; k <= segs; k++) {
          dist += 22 + rng() * 24;
          ang += (rng() - 0.5) * 0.52;
          pts.push({
            x: Math.cos(ang) * dist,
            y: Math.sin(ang) * dist * 0.64, // perspective tabletop foreshortening
          });
        }
        cracks.push({
          points: pts,
          width: 2.8 - (c % 2) * 0.6,
        });
      }
    }

    const burst: CritVfxBurst = {
      id,
      kind: opts.kind,
      styleId: opts.styleId,
      worldPos: opts.worldPos ? [opts.worldPos[0], opts.worldPos[1], opts.worldPos[2]] : null,
      fallbackScreenPos: opts.fallbackScreenPos ?? [0.5, 0.46],
      decalSymbol: opts.decalSymbol ?? (isMax ? '👑' : '💀'),
      bannerText: opts.bannerText ?? (isMax ? 'CRITICAL MAX!' : 'CRITICAL MIN!'),
      dieLabel: opts.dieLabel ?? (isMax ? 'NAT 20' : 'NAT 1'),
      primaryColor: spec.primaryColor,
      secondaryColor: spec.secondaryColor,
      coreColor: spec.coreColor,
      age: 0,
      duration: isMax ? 2.45 : 2.35,
      seed,
      particles,
      bolts,
      cracks,
    };

    // Cap simultaneous bursts to 16 so huge Sets Grid cascades stay 60fps
    if (this.bursts.length >= 16) {
      this.bursts.shift();
    }
    this.bursts.push(burst);
    return burst;
  }

  public step(rawDt: number): number {
    const dt = Math.min(0.05, Math.max(0, rawDt));
    if (dt <= 0) return this.bursts.length;

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.age += dt;
      if (b.age >= b.duration) {
        this.bursts.splice(i, 1);
        continue;
      }

      const dragStep = Math.pow(0.95, dt * 60);
      for (let pIdx = 0; pIdx < b.particles.length; pIdx++) {
        const p = b.particles[pIdx];
        p.life += dt;
        const pDrag = Math.pow(p.drag, dt * 60);
        p.vx *= pDrag;
        p.vy = p.vy * pDrag + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.vRot * dt * dragStep;
      }
    }

    return this.bursts.length;
  }

  public clear() {
    this.bursts.length = 0;
  }

  public getActiveBursts(): readonly CritVfxBurst[] {
    return this.bursts;
  }

  public getActiveCount(): number {
    return this.bursts.length;
  }
}

export type WorldToScreenProjector = (
  wx: number,
  wy: number,
  wz: number,
  cssW: number,
  cssH: number,
) => { x: number; y: number; inFront: boolean };

/**
 * Full-screen high-DPI Canvas 2D additive VFX overlay layered over the WebGPU stage.
 */
export class CritVfxCanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private system = new CritVfxSystem();
  private rafId: number | null = null;
  private lastTs = 0;
  private projector: WorldToScreenProjector | null = null;
  private cssW = 1;
  private cssH = 1;
  private onResizeBound: () => void;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.dataset.testid = 'crit-vfx-canvas';
    this.canvas.dataset.activeBursts = '0';
    this.canvas.dataset.lastStyle = '';
    this.canvas.dataset.lastKind = '';
    this.canvas.className = 'fixed inset-0 z-15 pointer-events-none block w-full h-full';
    this.ctx = this.canvas.getContext('2d');
    this.onResizeBound = () => this.resize();
    window.addEventListener('resize', this.onResizeBound);
    this.resize();
  }

  public getElement(): HTMLCanvasElement {
    return this.canvas;
  }

  public setProjector(fn: WorldToScreenProjector | null) {
    this.projector = fn;
  }

  public resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.cssW = Math.max(1, window.innerWidth);
    this.cssH = Math.max(1, window.innerHeight);
    this.canvas.width = Math.round(this.cssW * dpr);
    this.canvas.height = Math.round(this.cssH * dpr);
    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  public spawnBurst(opts: SpawnCritBurstOptions): CritVfxBurst {
    const b = this.system.spawnBurst(opts);
    this.canvas.dataset.activeBursts = String(this.system.getActiveCount());
    this.canvas.dataset.lastStyle = b.styleId;
    this.canvas.dataset.lastKind = b.kind;
    this.drawFrame();
    this.ensureLoop();
    return b;
  }

  public clear() {
    this.system.clear();
    this.canvas.dataset.activeBursts = '0';
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.cssW, this.cssH);
    }
  }

  public dispose() {
    window.removeEventListener('resize', this.onResizeBound);
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private ensureLoop() {
    if (this.rafId !== null) return;
    this.lastTs = performance.now();
    const tick = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      const remaining = this.system.step(dt);
      this.canvas.dataset.activeBursts = String(remaining);
      this.drawFrame();
      if (remaining > 0) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private drawFrame() {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.cssW, this.cssH);

    const bursts = this.system.getActiveBursts();
    if (bursts.length === 0) return;

    for (let i = 0; i < bursts.length; i++) {
      const b = bursts[i];
      let sx = this.cssW * b.fallbackScreenPos[0];
      let sy = this.cssH * b.fallbackScreenPos[1];
      if (b.worldPos && this.projector) {
        const proj = this.projector(
          b.worldPos[0],
          b.worldPos[1],
          b.worldPos[2],
          this.cssW,
          this.cssH,
        );
        if (proj.inFront) {
          sx = Math.max(70, Math.min(this.cssW - 70, proj.x));
          sy = Math.max(90, Math.min(this.cssH - 95, proj.y));
        }
      }
      this.drawBurst(ctx, b, sx, sy);
    }
  }

  private drawBurst(ctx: CanvasRenderingContext2D, b: CritVfxBurst, sx: number, sy: number) {
    const t = Math.min(1, b.age / b.duration);
    const fadeOut = t < 0.72 ? 1.0 : Math.max(0, 1 - (t - 0.72) / 0.28);
    const flash = Math.exp(-b.age * 7.2);
    const isMax = b.kind === 'max';

    ctx.save();
    ctx.translate(sx, sy);

    // 1. Additive Radial Core Aura & Shockwave Rings
    ctx.globalCompositeOperation = 'lighter';
    const auraR = (isMax ? 145 : 120) * (0.45 + 0.8 * Math.min(1, t * 2.2));
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, auraR);
    grad.addColorStop(0, b.coreColor);
    grad.addColorStop(0.28, b.primaryColor);
    grad.addColorStop(0.68, b.secondaryColor);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = (0.34 + flash * 0.56) * fadeOut;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Twin expanding shockwave rings (foreshortened slightly for tabletop perspective)
    for (let rIdx = 0; rIdx < 2; rIdx++) {
      const rt = Math.max(0, Math.min(1, (b.age - rIdx * 0.14) / 0.92));
      if (rt > 0 && rt < 1) {
        const ease = 1 - Math.pow(1 - rt, 3);
        const rx = (24 + ease * (isMax ? 170 : 140));
        const ry = rx * (isMax ? 0.82 : 0.64);
        ctx.globalAlpha = (1 - rt) * (rIdx === 0 ? 0.9 : 0.55);
        ctx.strokeStyle = rIdx === 0 ? b.coreColor : b.primaryColor;
        ctx.lineWidth = (1 - rt) * (rIdx === 0 ? 5.5 : 3.2);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // 2. Archetype Signature Geometry
    if (b.styleId === 'solar-burst' || b.styleId === 'crimson-flare') {
      const rays = b.styleId === 'solar-burst' ? 16 : 12;
      ctx.save();
      ctx.rotate(b.age * (b.styleId === 'crimson-flare' ? 1.3 : 0.45));
      for (let k = 0; k < rays; k++) {
        const ang = (k / rays) * Math.PI * 2;
        const len = (95 + (k % 2) * 58) * (0.4 + Math.min(1, b.age * 3.5) * 0.75);
        ctx.globalAlpha = (0.28 + flash * 0.5) * fadeOut;
        ctx.fillStyle = k % 2 === 0 ? b.primaryColor : b.secondaryColor;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang - 0.055) * len, Math.sin(ang - 0.055) * len);
        ctx.lineTo(Math.cos(ang + 0.055) * len, Math.sin(ang + 0.055) * len);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (b.styleId === 'golden-halo') {
      // Ascending golden light pillars + filigree ring
      const pillarH = 190 * Math.min(1, b.age * 4.0);
      const pGrad = ctx.createLinearGradient(0, 20, 0, -pillarH);
      pGrad.addColorStop(0, b.primaryColor);
      pGrad.addColorStop(0.45, b.secondaryColor);
      pGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.52 * fadeOut;
      ctx.fillStyle = pGrad;
      ctx.fillRect(-38, -pillarH, 76, pillarH + 20);
      ctx.globalAlpha = 0.85 * fadeOut;
      ctx.strokeStyle = b.coreColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, -10, 74 + b.age * 16, 26 + b.age * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (b.styleId === 'arcane-nova' || b.styleId === 'frost-nova') {
      // Counter-rotating geometric runic/crystal mandala
      const radius = 64 + Math.min(1, b.age * 2.4) * 44;
      const sides = b.styleId === 'frost-nova' ? 6 : 8;
      for (let layer = 0; layer < 2; layer++) {
        ctx.save();
        ctx.rotate(b.age * (layer === 0 ? 0.9 : -1.25));
        ctx.globalAlpha = 0.72 * fadeOut;
        ctx.strokeStyle = layer === 0 ? b.primaryColor : b.secondaryColor;
        ctx.lineWidth = layer === 0 ? 2.4 : 1.6;
        ctx.beginPath();
        const r = radius * (layer === 0 ? 1.0 : 0.72);
        for (let s = 0; s <= sides; s++) {
          const a = (s / sides) * Math.PI * 2;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    } else if (b.styleId === 'lightning-strike' && b.bolts.length > 0 && b.age < 0.72) {
      const boltAlpha = Math.max(0, 1 - b.age / 0.72) * (0.65 + 0.35 * Math.sin(b.age * 70));
      for (let pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass === 0 ? b.primaryColor : b.coreColor;
        ctx.globalAlpha = boltAlpha * (pass === 0 ? 0.6 : 0.98);
        ctx.lineCap = 'round';
        for (let k = 0; k < b.bolts.length; k++) {
          const seg = b.bolts[k];
          ctx.lineWidth = seg.width * (pass === 0 ? 3.2 : 1.0);
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();
        }
      }
    } else if (!isMax && b.cracks.length > 0) {
      // Jagged glowing fracture cracks on the tabletop
      const reveal = Math.min(1, b.age * 5.2);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let c = 0; c < b.cracks.length; c++) {
        const crack = b.cracks[c];
        const maxPt = Math.max(2, Math.ceil(crack.points.length * reveal));
        for (let pass = 0; pass < 2; pass++) {
          ctx.strokeStyle = pass === 0 ? b.primaryColor : b.coreColor;
          ctx.globalAlpha = (pass === 0 ? 0.75 : 0.9) * fadeOut;
          ctx.lineWidth = crack.width * (pass === 0 ? 2.4 : 0.9);
          ctx.beginPath();
          for (let k = 0; k < maxPt; k++) {
            const pt = crack.points[k];
            if (k === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.stroke();
        }
      }
    }

    // 3. Particles (sparks, petals, shards, smoke, runes, stars)
    for (let pIdx = 0; pIdx < b.particles.length; pIdx++) {
      const p = b.particles[pIdx];
      const pt = p.life / p.maxLife;
      if (pt >= 1) continue;
      const pAlpha = Math.sin(Math.min(1, pt * 5) * Math.PI * 0.5) * (1 - pt);

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalCompositeOperation = p.shape === 'smoke' ? 'source-over' : 'lighter';
      ctx.globalAlpha = pAlpha * (p.shape === 'smoke' ? 0.42 : 0.92);
      ctx.fillStyle = p.color;

      if (p.shape === 'petal') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.15, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'shard') {
        ctx.beginPath();
        ctx.moveTo(0, -p.size * 1.25);
        ctx.lineTo(p.size * 0.65, 0);
        ctx.lineTo(0, p.size * 1.1);
        ctx.lineTo(-p.size * 0.55, 0);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'star' || p.shape === 'rune') {
        ctx.beginPath();
        const rOut = p.size * 1.15;
        const rIn = p.size * 0.35;
        for (let k = 0; k < 8; k++) {
          const r = k % 2 === 0 ? rOut : rIn;
          const a = (k / 8) * Math.PI * 2;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'smoke') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (0.7 + pt * 1.1), 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Luminous streak spark
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.5, p.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 4. Crisp Floating Crit Callout Crest above the die
    const pop = Math.min(1, b.age / 0.22);
    const popScale = 0.72 + (1 - Math.pow(1 - pop, 3)) * 0.28;
    const riseY = -58 - b.age * 24;

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = fadeOut;
    ctx.save();
    ctx.translate(0, riseY);
    ctx.scale(popScale, popScale);

    const badgeText = `${b.decalSymbol}  ${b.dieLabel} · ${b.bannerText}`;
    ctx.font = '700 13px ui-sans-serif, system-ui, -apple-system, sans-serif';
    const textW = ctx.measureText(badgeText).width;
    const padX = 14;
    const boxW = Math.max(140, textW + padX * 2);
    const boxH = 30;

    ctx.fillStyle = isMax ? 'rgba(17, 18, 23, 0.92)' : 'rgba(22, 10, 14, 0.94)';
    ctx.strokeStyle = b.primaryColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-boxW * 0.5, -boxH * 0.5, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = b.coreColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, 0, 0.5);
    ctx.restore();

    ctx.restore();
  }
}
