/**
 * Event-Driven ORC Dice Playback & Instanced Bucket Adapter (`OrcDicePlaybackAdapter`).
 *
 * Completely decoupled from live Three.js physics:
 *  - Consumes pre-solved 60 Hz `IDiceSimFrame[]` trajectories (`dt = 1/120`, `gravity = -22`, `groundY = 0`),
 *    discrete `IDiceImpact[]` contacts (`ground` | `wall` | `die` with approach speed `strength`),
 *    `settleSeconds`, `EDiceStinger` (`None` | `Crit` | `Fumble`), `seed`, `timescale`, and `reducedMotion`.
 *  - Renders all dice in a single instanced bucket (`InstancedMesh`) updating exact ORC GPU attributes:
 *      `aDieState` (opacity alpha-hash, glyphGlow, bodyDim, rimStrength)
 *      `aDieGlow`  (glowColor.rgb, projectedNumeralAngle)
 *      `aDieRead`  (die-local read axis xyz, readMode + 2 * numeralCell)
 *  - Drives `OrcDiceFxInstances` + `OrcDiceVfxRealizer` on impact crossings, throw trails, and settles.
 *  - Also includes `createDeterministicThrowTrack(...)` so the Parity Workbench can play, scrub (`0..1`),
 *    slow-mo (`0.1x..2.0x`), and test every polyhedron and stinger deterministically without a physics worker.
 */

import * as THREE from 'three/webgpu';
import {
  DIE_GLOW_ATTRIBUTE,
  DIE_READ_ATTRIBUTE,
  DIE_STATE_ATTRIBUTE,
  EDiceStinger,
  type IDiceImpact,
  type IDicePlaybackOptions,
  type IDicePlaybackSample,
  type IDicePlaybackTrack,
  type IDiceSimFrame,
  type IDiceSurfaceTheme,
  type OrcPolyhedronKind,
  type TDiceImpactSurface,
} from './contracts';
import { getLocalReadAxisForFace, getOrcPolyhedronSpec } from './geometry';
import type { OrcDiceFxInstances, OrcDiceVfxRealizer } from './dice-vfx';

// ---------------------------------------------------------------------------
// 1. Pure Deterministic Frame Sampling & Pre-Solved Throw Track Generator
// ---------------------------------------------------------------------------

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function slerpQuat(
  a: [number, number, number, number],
  b: [number, number, number, number],
  t: number,
): [number, number, number, number] {
  let [ax, ay, az, aw] = a;
  let [bx, by, bz, bw] = b;
  let cosHalf = ax * bx + ay * by + az * bz + aw * bw;
  if (cosHalf < 0) {
    bx = -bx;
    by = -by;
    bz = -bz;
    bw = -bw;
    cosHalf = -cosHalf;
  }
  if (cosHalf >= 0.9995) {
    const rx = ax + (bx - ax) * t;
    const ry = ay + (by - ay) * t;
    const rz = az + (bz - az) * t;
    const rw = aw + (bw - aw) * t;
    const inv = 1 / (Math.hypot(rx, ry, rz, rw) || 1);
    return [rx * inv, ry * inv, rz * inv, rw * inv];
  }
  const halfTheta = Math.acos(Math.min(1, Math.max(-1, cosHalf)));
  const sinHalf = Math.sqrt(Math.max(1e-8, 1 - cosHalf * cosHalf));
  const ratioA = Math.sin((1 - t) * halfTheta) / sinHalf;
  const ratioB = Math.sin(t * halfTheta) / sinHalf;
  return [
    ax * ratioA + bx * ratioB,
    ay * ratioA + by * ratioB,
    az * ratioA + bz * ratioB,
    aw * ratioA + bw * ratioB,
  ];
}

/** Pure math sampler for a pre-solved 60 Hz `IDicePlaybackTrack` at any timestamp. */
export function sampleSimFrame(
  track: IDicePlaybackTrack,
  timeSeconds: number,
  fadeStartAfterSettle = 4.5,
  fadeDuration = 0.85,
): IDicePlaybackSample {
  const frames = track.frames;
  const fps = track.frameRateHz ?? 60;
  const scale = track.scale ?? 1.0;

  if (frames.length === 0) {
    return {
      position: [0, 0.72, 0],
      quaternion: [0, 0, 0, 1],
      scale,
      settled: true,
      timeSinceSettle: Math.max(0, timeSeconds - track.settleSeconds),
      rollFade: 1,
      speed: 0,
      stinger: track.stinger,
    };
  }

  const clampedTime = Math.max(0, timeSeconds);
  const fPos = clampedTime * fps;
  const i0 = Math.min(frames.length - 1, Math.floor(fPos));
  const i1 = Math.min(frames.length - 1, i0 + 1);
  const frac = i0 === i1 ? 0 : fPos - i0;

  const f0 = frames[i0];
  const f1 = frames[i1];
  const px = f0.p[0] + (f1.p[0] - f0.p[0]) * frac;
  const py = f0.p[1] + (f1.p[1] - f0.p[1]) * frac;
  const pz = f0.p[2] + (f1.p[2] - f0.p[2]) * frac;
  const q = slerpQuat(f0.q, f1.q, frac);

  const dx = (f1.p[0] - f0.p[0]) * fps;
  const dy = (f1.p[1] - f0.p[1]) * fps;
  const dz = (f1.p[2] - f0.p[2]) * fps;
  const speed = Math.hypot(dx, dy, dz);

  const settled = clampedTime >= track.settleSeconds;
  const timeSinceSettle = Math.max(0, clampedTime - track.settleSeconds);

  let rollFade = 1;
  if (settled && Number.isFinite(fadeStartAfterSettle) && timeSinceSettle > fadeStartAfterSettle) {
    const fadeT = (timeSinceSettle - fadeStartAfterSettle) / Math.max(0.05, fadeDuration);
    rollFade = Math.max(0, 1 - fadeT);
  }

  return {
    position: [px, py, pz],
    quaternion: q,
    scale,
    settled,
    timeSinceSettle,
    rollFade,
    speed,
    stinger: track.stinger,
  };
}

/** Compute resting quaternion that aligns a die-local `readAxis` straight to world +Y, with optional yaw. */
export function computeRestingQuaternionForAxis(
  readAxis: [number, number, number],
  yawRadians = 0,
): [number, number, number, number] {
  const from = new THREE.Vector3(readAxis[0], readAxis[1], readAxis[2]).normalize();
  const to = new THREE.Vector3(0, 1, 0);
  const qAlign = new THREE.Quaternion().setFromUnitVectors(from, to);
  const qYaw = new THREE.Quaternion().setFromAxisAngle(to, yawRadians);
  qAlign.premultiply(qYaw);
  qAlign.normalize();
  return [qAlign.x, qAlign.y, qAlign.z, qAlign.w];
}

export interface CreateDeterministicThrowOptions {
  kind: OrcPolyhedronKind;
  seed: number;
  stinger?: EDiceStinger;
  resultFaceIndex?: number;
  scale?: number;
  restOffset?: [number, number];
}

/**
 * Generates an ORC-format pre-solved 60 Hz playback track using exact ORC headless constants:
 * `dt = 1/120`, `gravity = -22`, `groundY = 0`, recording discrete `ground` / `wall` / `die`
 * impacts and settling cleanly onto `resultFaceIndex`!
 */
export function createDeterministicThrowTrack(
  options: CreateDeterministicThrowOptions,
): IDicePlaybackTrack {
  const rng = mulberry32(options.seed);
  const spec = getOrcPolyhedronSpec(options.kind);
  const scale = options.scale ?? 1.0;

  let chosenFaceIndex: number;
  if (options.resultFaceIndex !== undefined) {
    chosenFaceIndex = ((options.resultFaceIndex % spec.faces.length) + spec.faces.length) % spec.faces.length;
  } else if (options.stinger === EDiceStinger.Crit) {
    let bestIdx = 0;
    let bestVal = -Infinity;
    for (const f of spec.faces) {
      if (f.value > bestVal) {
        bestVal = f.value;
        bestIdx = f.faceIndex;
      }
    }
    chosenFaceIndex = bestIdx;
  } else if (options.stinger === EDiceStinger.Fumble) {
    let minIdx = 0;
    let minVal = Infinity;
    for (const f of spec.faces) {
      if (f.value < minVal) {
        minVal = f.value;
        minIdx = f.faceIndex;
      }
    }
    chosenFaceIndex = minIdx;
  } else {
    chosenFaceIndex = Math.floor(rng() * spec.faces.length);
  }

  const targetFace = getLocalReadAxisForFace(options.kind, chosenFaceIndex);
  const restYaw = (rng() - 0.5) * Math.PI * 0.75;
  const targetQuat = computeRestingQuaternionForAxis(targetFace.readAxis, restYaw);

  // Resting height above groundY = 0
  const restY = (options.kind === 'coin' ? 0.14 : options.kind === 'd4' ? 0.52 : 0.72) * scale;
  const restX = options.restOffset?.[0] ?? 0;
  const restZ = options.restOffset?.[1] ?? 0;

  // Headless 120 Hz ballistic solve -> decimated to 60 Hz frames
  const dt = 1 / 120;
  const gravity = -22;
  const wallLimit = 2.65;
  const totalSeconds = 2.6;
  const totalSteps = Math.round(totalSeconds / dt);

  let px = restX - 2.35 + (rng() - 0.5) * 0.45;
  let py = 2.75 + rng() * 0.65;
  let pz = restZ - 1.35 + (rng() - 0.5) * 0.45;

  let vx = 3.25 + (rng() - 0.5) * 0.55;
  let vy = -1.2 - rng() * 0.9;
  let vz = 1.95 + (rng() - 0.5) * 0.45;

  // Spin axis & angular velocity
  const spinAxis = new THREE.Vector3(0.75 + rng(), 0.5 + rng(), -0.65 + rng()).normalize();
  let spinSpeed = 11.5 + rng() * 5.0;
  const liveQuat = new THREE.Quaternion(targetQuat[0], targetQuat[1], targetQuat[2], targetQuat[3]);
  const deltaQ = new THREE.Quaternion();

  const rawFrames: IDiceSimFrame[] = [];
  const impacts: IDiceImpact[] = [];
  let settleSeconds = 1.65;
  let settledFound = false;

  for (let step = 0; step <= totalSteps; step++) {
    const t = step * dt;

    if (!settledFound) {
      vy += gravity * dt;
      px += vx * dt;
      py += vy * dt;
      pz += vz * dt;

      // Ground plane collision (groundY = 0)
      if (py <= restY) {
        const approach = Math.abs(vy);
        py = restY;
        if (approach > 0.72) {
          impacts.push({
            timeSeconds: Number(t.toFixed(4)),
            strength: Number(Math.min(2.6, approach / 4.2).toFixed(3)),
            surface: 'ground',
          });
          vy = approach * 0.44;
          vx *= 0.72;
          vz *= 0.72;
          spinSpeed *= 0.64;
        } else {
          vy = 0;
          vx *= 0.88;
          vz *= 0.88;
          spinSpeed *= 0.84;
        }
      }

      // Arena wall bounce for realistic multi-surface impact events
      if (Math.abs(px) > wallLimit) {
        const approach = Math.abs(vx);
        px = Math.sign(px) * wallLimit;
        vx = -vx * 0.58;
        if (approach > 0.6) {
          impacts.push({
            timeSeconds: Number(t.toFixed(4)),
            strength: Number(Math.min(2.2, approach / 3.8).toFixed(3)),
            surface: 'wall',
          });
        }
      }
      if (Math.abs(pz) > wallLimit) {
        const approach = Math.abs(vz);
        pz = Math.sign(pz) * wallLimit;
        vz = -vz * 0.58;
        if (approach > 0.6) {
          impacts.push({
            timeSeconds: Number(t.toFixed(4)),
            strength: Number(Math.min(2.2, approach / 3.8).toFixed(3)),
            surface: 'wall',
          });
        }
      }

      // Gentle pull toward center rest area while rolling so die finishes neatly framed
      if (py <= restY + 0.02) {
        vx += (restX - px) * 0.45 * dt;
        vz += (restZ - pz) * 0.45 * dt;
      }

      deltaQ.setFromAxisAngle(spinAxis, spinSpeed * dt);
      liveQuat.premultiply(deltaQ).normalize();

      // Check settle condition
      const linSpeed = Math.hypot(vx, vy, vz);
      if (t > 0.95 && py <= restY + 0.005 && linSpeed < 0.28 && spinSpeed < 0.85) {
        settledFound = true;
        settleSeconds = Number(t.toFixed(4));
      }
    }

    // Record 60 Hz frame (every 2nd 120 Hz step)
    if (step % 2 === 0) {
      rawFrames.push({
        p: [px, py, pz],
        q: [liveQuat.x, liveQuat.y, liveQuat.z, liveQuat.w],
      });
    }
  }

  if (!settledFound) {
    settleSeconds = 1.75;
  }

  // Smoothly blend final 0.42s before settleSeconds onto the exact winning face orientation
  // (mirrors ORC's loaded-die settle alignment without popping)
  const blendWindow = 0.44;
  const settleFrameIdx = Math.min(rawFrames.length - 1, Math.round(settleSeconds * 60));
  const restFinalPos = rawFrames[settleFrameIdx].p;

  for (let i = 0; i < rawFrames.length; i++) {
    const t = i / 60;
    if (t >= settleSeconds) {
      rawFrames[i] = {
        p: [restFinalPos[0], restY, restFinalPos[2]],
        q: [...targetQuat],
      };
    } else if (t > settleSeconds - blendWindow) {
      const alpha = (t - (settleSeconds - blendWindow)) / blendWindow;
      const smooth = alpha * alpha * (3 - 2 * alpha);
      rawFrames[i].q = slerpQuat(rawFrames[i].q, targetQuat, smooth);
    }
  }

  return {
    kind: options.kind,
    frames: rawFrames,
    frameRateHz: 60,
    impacts,
    settleSeconds,
    resultFaceIndex: targetFace.faceIndex,
    resultLabel: targetFace.label,
    resultCell: targetFace.numeralCell,
    readAxis: targetFace.readAxis,
    readMode: targetFace.readMode,
    stinger: options.stinger ?? EDiceStinger.None,
    scale,
  };
}

// ---------------------------------------------------------------------------
// 2. Instanced Bucket Playback Adapter (`OrcDicePlaybackAdapter`)
// ---------------------------------------------------------------------------

export interface OrcDicePlaybackAdapterOptions {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  maxDice?: number;
  fxInstances?: OrcDiceFxInstances;
  vfxRealizer?: OrcDiceVfxRealizer;
  theme: IDiceSurfaceTheme;
}

const CRIT_GLOW_HEX = '#ffd85c';
const FUMBLE_GLOW_HEX = '#ff384c';

export class OrcDicePlaybackAdapter {
  readonly mesh: THREE.InstancedMesh;
  readonly maxDice: number;

  private readonly dieStateData: Float32Array;
  private readonly dieGlowData: Float32Array;
  private readonly dieReadData: Float32Array;
  private readonly dieStateAttr: THREE.InstancedBufferAttribute;
  private readonly dieGlowAttr: THREE.InstancedBufferAttribute;
  private readonly dieReadAttr: THREE.InstancedBufferAttribute;

  private readonly fx?: OrcDiceFxInstances;
  private readonly vfx?: OrcDiceVfxRealizer;
  private theme: IDiceSurfaceTheme;

  private options: IDicePlaybackOptions = {
    tracks: [],
    seed: 1337,
    timescale: 1.0,
    reducedMotion: false,
    fadeStartAfterSettle: Infinity,
    fadeDuration: 0.85,
  };

  private currentTime = 0;
  private totalDuration = 2.6;
  private playing = true;
  private manualFadeOverride: number | null = null;
  private trailCooldown = 0;
  private firedImpactKeys = new Set<string>();
  private firedSettleIndices = new Set<number>();

  private readonly tmpPos = new THREE.Vector3();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpScale = new THREE.Vector3();
  private readonly tmpMat = new THREE.Matrix4();
  private readonly tmpColor = new THREE.Color();

  constructor(cfg: OrcDicePlaybackAdapterOptions) {
    this.maxDice = Math.max(1, cfg.maxDice ?? 16);
    this.fx = cfg.fxInstances;
    this.vfx = cfg.vfxRealizer;
    this.theme = cfg.theme;

    this.dieStateData = new Float32Array(this.maxDice * 4);
    this.dieGlowData = new Float32Array(this.maxDice * 4);
    this.dieReadData = new Float32Array(this.maxDice * 4);

    this.dieStateAttr = new THREE.InstancedBufferAttribute(this.dieStateData, 4);
    this.dieGlowAttr = new THREE.InstancedBufferAttribute(this.dieGlowData, 4);
    this.dieReadAttr = new THREE.InstancedBufferAttribute(this.dieReadData, 4);

    this.attachAttributesToGeometry(cfg.geometry);

    this.mesh = new THREE.InstancedMesh(cfg.geometry, cfg.material, this.maxDice);
    this.mesh.name = 'OrcDiceInstancedBucket';
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = cfg.material.transparent ? 11 : 0;
  }

  private attachAttributesToGeometry(geometry: THREE.BufferGeometry): void {
    geometry.setAttribute(DIE_STATE_ATTRIBUTE, this.dieStateAttr);
    geometry.setAttribute(DIE_GLOW_ATTRIBUTE, this.dieGlowAttr);
    geometry.setAttribute(DIE_READ_ATTRIBUTE, this.dieReadAttr);
  }

  setGeometry(geometry: THREE.BufferGeometry): void {
    this.attachAttributesToGeometry(geometry);
    this.mesh.geometry = geometry;
  }

  setMaterial(material: THREE.Material, renderOrder?: number): void {
    this.mesh.material = material;
    this.mesh.renderOrder = renderOrder ?? (material.transparent ? 11 : 0);
  }

  setTheme(theme: IDiceSurfaceTheme): void {
    this.theme = theme;
  }

  loadPlayback(options: IDicePlaybackOptions): void {
    this.options = {
      ...options,
      fadeStartAfterSettle: options.fadeStartAfterSettle ?? Infinity,
      fadeDuration: options.fadeDuration ?? 0.85,
    };
    this.currentTime = 0;
    this.manualFadeOverride = null;
    this.firedImpactKeys.clear();
    this.firedSettleIndices.clear();
    this.vfx?.clear();

    let maxDur = 2.2;
    for (const tr of this.options.tracks) {
      const fps = tr.frameRateHz ?? 60;
      const trackDur = Math.max(tr.settleSeconds + 1.0, tr.frames.length / fps);
      if (trackDur > maxDur) maxDur = trackDur;
    }
    this.totalDuration = maxDur;
    this.mesh.count = Math.min(this.maxDice, this.options.tracks.length);

    this.applyStateAtTime(0, 0, false);
  }

  setPlaying(playing: boolean): void {
    this.playing = playing;
  }

  isPlaying(): boolean {
    return this.playing;
  }

  setTimescale(timescale: number): void {
    this.options.timescale = Math.max(0.05, Math.min(3.0, timescale));
  }

  setReducedMotion(reducedMotion: boolean): void {
    this.options.reducedMotion = reducedMotion;
  }

  setManualFade(opacity: number | null): void {
    this.manualFadeOverride = opacity === null ? null : Math.max(0, Math.min(1, opacity));
    this.applyStateAtTime(this.currentTime, 0, false);
  }

  getTime(): number {
    return this.currentTime;
  }

  getDuration(): number {
    return this.totalDuration;
  }

  getProgress(): number {
    return this.totalDuration > 0 ? Math.max(0, Math.min(1, this.currentTime / this.totalDuration)) : 0;
  }

  /** Scrub playback directly to normalized progress in [0, 1]. */
  setProgress(progress01: number): void {
    const clamped = Math.max(0, Math.min(1, progress01));
    const nextTime = clamped * this.totalDuration;
    this.setTime(nextTime);
  }

  /** Jump playback to an exact timestamp (cleanly resetting impact triggers when scrubbing backward). */
  setTime(timeSeconds: number): void {
    const prev = this.currentTime;
    const clamped = Math.max(0, Math.min(this.totalDuration, timeSeconds));
    if (clamped < prev) {
      this.firedImpactKeys.clear();
      this.firedSettleIndices.clear();
      this.vfx?.clear();
    }
    this.currentTime = clamped;
    this.applyStateAtTime(this.currentTime, 0, false);
  }

  /** Manually inject a discrete ORC impact event (`ground` | `wall` | `die`) for Workbench verification. */
  triggerImpact(surface: TDiceImpactSurface, strength = 1.4, dieIndex = 0): string {
    if (!this.vfx) return '';
    const track = this.options.tracks[dieIndex];
    const sample = track
      ? sampleSimFrame(track, this.currentTime, this.options.fadeStartAfterSettle, this.options.fadeDuration)
      : null;
    const pos: [number, number, number] = sample
      ? [sample.position[0], surface === 'ground' ? 0.04 : sample.position[1], sample.position[2]]
      : [0, surface === 'ground' ? 0.04 : 0.75, 0];

    const kind =
      surface === 'ground'
        ? 'impact-ground'
        : surface === 'wall'
          ? 'impact-wall'
          : 'impact-die';

    return this.vfx.spawn({
      kind,
      position: pos,
      color: this.theme.glow,
      secondaryColor: this.theme.accent,
      strength,
      seed: this.options.seed ^ Math.round(this.currentTime * 1000) ^ (strength * 100),
      reducedMotion: this.options.reducedMotion,
    });
  }

  /** Jump to settled pose with the chosen stinger (`None` | `Crit` | `Fumble`) and trigger its celebration VFX. */
  triggerSettle(stinger: EDiceStinger, dieIndex = 0): void {
    const track = this.options.tracks[dieIndex];
    if (!track) return;
    track.stinger = stinger;
    this.currentTime = Math.min(this.totalDuration, track.settleSeconds + 0.05);
    this.firedSettleIndices.delete(dieIndex);
    this.vfx?.clear();
    this.applyStateAtTime(this.currentTime, 0.016, true);
  }

  /** Advance playback by `dtSeconds` (respecting `timescale` and `reducedMotion`). */
  tick(dtSeconds: number): void {
    const scaledDt = Math.max(0, dtSeconds) * this.options.timescale;
    const prevTime = this.currentTime;

    if (this.playing) {
      this.currentTime = Math.min(this.totalDuration, this.currentTime + scaledDt);
    }

    this.applyStateAtTime(this.currentTime, dtSeconds, this.playing && this.currentTime >= prevTime);
  }

  private applyStateAtTime(timeSec: number, wallDt: number, fireEvents: boolean): void {
    const count = Math.min(this.maxDice, this.options.tracks.length);
    this.mesh.count = count;

    this.fx?.beginFrame();

    for (let i = 0; i < count; i++) {
      const track = this.options.tracks[i];
      const sample = sampleSimFrame(
        track,
        timeSec,
        this.options.fadeStartAfterSettle,
        this.options.fadeDuration,
      );

      // 1. Update instance transform matrix
      this.tmpPos.set(sample.position[0], sample.position[1], sample.position[2]);
      this.tmpQuat.set(sample.quaternion[0], sample.quaternion[1], sample.quaternion[2], sample.quaternion[3]);
      this.tmpScale.setScalar(sample.scale);
      this.tmpMat.compose(this.tmpPos, this.tmpQuat, this.tmpScale);
      this.mesh.setMatrixAt(i, this.tmpMat);

      // 2. Compute exact ORC per-die GPU attributes: aDieState, aDieGlow, aDieRead
      const opacity = this.manualFadeOverride !== null ? this.manualFadeOverride : sample.rollFade;
      const settlePulse = sample.settled
        ? Math.min(1, sample.timeSinceSettle / 0.22) *
          (this.options.reducedMotion ? 0.9 : 0.85 + 0.15 * Math.sin(sample.timeSinceSettle * 5.2))
        : 0;

      let glyphGlow = sample.settled ? settlePulse * 0.95 : 0;
      let bodyDim = sample.settled ? Math.min(1, sample.timeSinceSettle / 0.35) * 0.42 : 0;
      let rimStrength = 0;
      let glowHex = track.glowColor ?? this.theme.glow;

      if (sample.settled && track.stinger === EDiceStinger.Crit) {
        glowHex = CRIT_GLOW_HEX;
        glyphGlow = settlePulse * 1.45;
        bodyDim = Math.min(1, sample.timeSinceSettle / 0.3) * 0.55;
        rimStrength = settlePulse * (this.options.reducedMotion ? 0.65 : 1.05);
      } else if (sample.settled && track.stinger === EDiceStinger.Fumble) {
        glowHex = FUMBLE_GLOW_HEX;
        glyphGlow = settlePulse * 1.25;
        bodyDim = Math.min(1, sample.timeSinceSettle / 0.3) * 0.65;
        rimStrength = settlePulse * (this.options.reducedMotion ? 0.55 : 0.95);
      }

      const o4 = i * 4;
      this.dieStateData[o4] = opacity;
      this.dieStateData[o4 + 1] = glyphGlow;
      this.dieStateData[o4 + 2] = bodyDim;
      this.dieStateData[o4 + 3] = rimStrength;

      this.tmpColor.set(glowHex);
      this.dieGlowData[o4] = this.tmpColor.r;
      this.dieGlowData[o4 + 1] = this.tmpColor.g;
      this.dieGlowData[o4 + 2] = this.tmpColor.b;
      this.dieGlowData[o4 + 3] = 0; // projectedNumeralAngle

      this.dieReadData[o4] = track.readAxis[0];
      this.dieReadData[o4 + 1] = track.readAxis[1];
      this.dieReadData[o4 + 2] = track.readAxis[2];
      // Exact ORC packing: w = readMode (0 or 1) + 2 * numeralCell
      this.dieReadData[o4 + 3] = track.readMode + 2 * track.resultCell;

      // 3. Fire discrete impact & settle VFX bursts on timestamp crossing
      if (fireEvents && this.vfx) {
        for (let k = 0; k < track.impacts.length; k++) {
          const imp = track.impacts[k];
          const key = `${i}:${k}`;
          if (timeSec >= imp.timeSeconds && !this.firedImpactKeys.has(key)) {
            this.firedImpactKeys.add(key);
            const impKind =
              imp.surface === 'ground'
                ? 'impact-ground'
                : imp.surface === 'wall'
                  ? 'impact-wall'
                  : 'impact-die';
            this.vfx.spawn({
              kind: impKind,
              position: [
                sample.position[0],
                imp.surface === 'ground' ? 0.04 : sample.position[1],
                sample.position[2],
              ],
              color: this.theme.glow,
              secondaryColor: this.theme.accent,
              strength: imp.strength,
              seed: this.options.seed + i * 97 + k * 31,
              reducedMotion: this.options.reducedMotion,
            });
          }
        }

        if (sample.settled && !this.firedSettleIndices.has(i)) {
          this.firedSettleIndices.add(i);
          const settleKind =
            track.stinger === EDiceStinger.Crit
              ? 'crit'
              : track.stinger === EDiceStinger.Fumble
                ? 'fumble'
                : 'settle';
          this.vfx.spawn({
            kind: settleKind,
            position: sample.position,
            color: glowHex,
            secondaryColor:
              track.stinger === EDiceStinger.Crit
                ? '#fff4c2'
                : track.stinger === EDiceStinger.Fumble
                  ? '#ff98a4'
                  : this.theme.accent,
            strength: track.stinger === EDiceStinger.None ? 1.0 : 1.75,
            seed: this.options.seed + i * 313,
            reducedMotion: this.options.reducedMotion,
            numeralCell: track.resultCell,
          });
        }

        // Subtle fast-motion trail halo while flying through air
        if (!sample.settled && !this.options.reducedMotion && sample.speed > 2.2) {
          this.trailCooldown -= wallDt;
          if (this.trailCooldown <= 0) {
            this.trailCooldown = 0.045;
            this.fx?.pushHalo(
              sample.position[0],
              sample.position[1],
              sample.position[2],
              0.72 * sample.scale,
              this.tmpColor.r,
              this.tmpColor.g,
              this.tmpColor.b,
              0.38,
            );
          }
        }
      }

      // 4. Persistent subtle glow halo beneath settled Crit/Fumble die
      if (sample.settled && this.fx && opacity > 0.08) {
        const pulse = this.options.reducedMotion ? 0.85 : 0.78 + 0.22 * Math.sin(sample.timeSinceSettle * 3.8);
        if (track.stinger !== EDiceStinger.None) {
          this.fx.pushRing(
            sample.position[0],
            0.015,
            sample.position[2],
            2.45 * sample.scale,
            this.tmpColor.r,
            this.tmpColor.g,
            this.tmpColor.b,
            0.34 * pulse * opacity,
          );
          this.fx.pushHalo(
            sample.position[0],
            sample.position[1] + 0.12,
            sample.position[2],
            1.75 * sample.scale,
            this.tmpColor.r,
            this.tmpColor.g,
            this.tmpColor.b,
            0.28 * pulse * opacity,
          );
        }
      }
    }

    this.mesh.instanceMatrix.needsUpdate = true;
    this.dieStateAttr.needsUpdate = true;
    this.dieGlowAttr.needsUpdate = true;
    this.dieReadAttr.needsUpdate = true;

    this.vfx?.update(wallDt, this.options.timescale);
    this.fx?.commitFrame();
  }

  /** Read back current `aDieState` tuple for deterministic unit-test inspection. */
  getDieState(index = 0): [number, number, number, number] {
    const o = index * 4;
    return [
      this.dieStateData[o],
      this.dieStateData[o + 1],
      this.dieStateData[o + 2],
      this.dieStateData[o + 3],
    ];
  }

  /** Read back current `aDieRead` tuple for deterministic unit-test inspection. */
  getDieRead(index = 0): [number, number, number, number] {
    const o = index * 4;
    return [
      this.dieReadData[o],
      this.dieReadData[o + 1],
      this.dieReadData[o + 2],
      this.dieReadData[o + 3],
    ];
  }

  /** Read back current `aDieGlow` tuple for deterministic unit-test inspection. */
  getDieGlow(index = 0): [number, number, number, number] {
    const o = index * 4;
    return [
      this.dieGlowData[o],
      this.dieGlowData[o + 1],
      this.dieGlowData[o + 2],
      this.dieGlowData[o + 3],
    ];
  }

  dispose(): void {
    this.vfx?.clear();
    this.firedImpactKeys.clear();
    this.firedSettleIndices.clear();
    this.mesh.dispose();
  }
}
