/**
 * Zero-Allocation WASM + Spatial-Hash Swarm Simulation Engine
 * Scales smoothly from 250 to 5,000+ live colliding dice with:
 *  - Native WebAssembly (`stepSwarmBodies`) rigid-body gravity, bounce, rolling & sleep
 *  - O(N) uniform spatial-grid pairwise sphere collisions (pre-allocated Int32Arrays, zero GC)
 *  - Interactive ray picking, lifting, flinging & plowing waves through thousands of dice
 *  - Dual-Bucket Distance Geometry LOD + 6-plane frustum culling directly into GPU instance buffers
 */

import { isSphereInFrustum, raySphereIntersect } from '../orc-dice-foundry';
import { FoundryWasmKernel, SWARM_BODY_FLOATS, SWARM_MAX_CAPACITY } from '../orc-dice-foundry';
import { DieType, ORC_SHADER_PRESETS } from '../orc-dice-foundry';
import { getPolyhedronBlueprint, quaternionForFaceUp } from '../orc-dice-foundry';

export const INSTANCE_STRIDE_FLOATS = 12; // 3 x vec4<f32> = 48 bytes per GPU instance
export const INSTANCE_STRIDE_BYTES = INSTANCE_STRIDE_FLOATS * 4;

export interface SwarmFramePack {
  nearCount: number;
  farCount: number;
  totalVisible: number;
  totalDice: number;
  nearInstances: Float32Array;
  farInstances: Float32Array;
}

const HASH_SIZE = 4096; // Power of 2 for bitmasking
const HASH_MASK = HASH_SIZE - 1;

export class DiceSwarmEngine {
  private count = 0;
  private dieType: DieType = 'd20';
  private arenaBound = 64;
  private awake = false;

  // Per-die static metadata (zero per-frame heap allocations)
  private presetIndices = new Uint16Array(SWARM_MAX_CAPACITY);
  private seeds = new Float32Array(SWARM_MAX_CAPACITY);
  private homeX = new Float32Array(SWARM_MAX_CAPACITY);
  private homeY = new Float32Array(SWARM_MAX_CAPACITY);
  private homeZ = new Float32Array(SWARM_MAX_CAPACITY);
  private homeQx = 0;
  private homeQy = 0;
  private homeQz = 0;
  private homeQw = 1;
  private baseScale = 0.64;
  private baseRadius = 0.64;

  // Spatial hash buckets for O(N) pairwise collisions
  private cellHead = new Int32Array(HASH_SIZE);
  private bodyNext = new Int32Array(SWARM_MAX_CAPACITY);

  // Dual-bucket GPU instance buffers (Near = full beveled mesh, Far = 20-tri low-poly LOD mesh)
  private nearInstances = new Float32Array(SWARM_MAX_CAPACITY * INSTANCE_STRIDE_FLOATS);
  private farInstances = new Float32Array(SWARM_MAX_CAPACITY * INSTANCE_STRIDE_FLOATS);
  private framePackScratch: SwarmFramePack;

  private grabbedIndex = -1;
  private hoveredIndex = -1;
  private dragTargetX = 0;
  private dragTargetY = 2.0;
  private dragTargetZ = 0;

  constructor() {
    this.framePackScratch = {
      nearCount: 0,
      farCount: 0,
      totalVisible: 0,
      totalDice: 0,
      nearInstances: this.nearInstances,
      farInstances: this.farInstances,
    };
  }

  getCount(): number {
    return this.count;
  }

  isAwake(): boolean {
    return this.awake || this.grabbedIndex >= 0;
  }

  getArenaBound(): number {
    return this.arenaBound;
  }

  getGrabbedIndex(): number {
    return this.grabbedIndex;
  }

  getHoveredIndex(): number {
    return this.hoveredIndex;
  }

  getPresetIndex(dieIdx: number): number {
    if (dieIdx < 0 || dieIdx >= this.count) return 0;
    return this.presetIndices[dieIdx];
  }

  getDiePosition(wasm: FoundryWasmKernel, dieIdx: number, out: [number, number, number]): boolean {
    if (dieIdx < 0 || dieIdx >= this.count) return false;
    const o = dieIdx * SWARM_BODY_FLOATS;
    out[0] = wasm.swarmBodies[o];
    out[1] = wasm.swarmBodies[o + 1];
    out[2] = wasm.swarmBodies[o + 2];
    return true;
  }

  /**
   * Populate `targetCount` dice across a neat centered grid covering all 48 shaders evenly.
   * Returns recommended camera framing distance & pitch for the entire swarm.
   */
  public populate(
    wasm: FoundryWasmKernel,
    targetCount: number,
    dieType: DieType,
    presetCount = ORC_SHADER_PRESETS.length,
  ): { dist: number; pitch: number; bound: number; cols: number; rows: number } {
    const n = Math.max(1, Math.min(targetCount, SWARM_MAX_CAPACITY));
    this.count = n;
    this.dieType = dieType;
    this.grabbedIndex = -1;
    this.hoveredIndex = -1;

    const bp = getPolyhedronBlueprint(dieType, 1.0);
    const q0 = quaternionForFaceUp(dieType, 0);
    this.homeQx = q0.x;
    this.homeQy = q0.y;
    this.homeQz = q0.z;
    this.homeQw = q0.w;

    const scale = n >= 4000 ? 0.56 : n >= 1000 ? 0.60 : 0.66;
    const spacing = scale * 2.42;
    this.baseScale = scale;
    this.baseRadius = bp.radius * scale;
    const restY = this.baseRadius * 0.78;

    // 16:10 landscape aspect ratio grid so the entire carpet fits cleanly on desktop screens
    const cols = Math.ceil(Math.sqrt(n * 1.45));
    const rows = Math.ceil(n / cols);
    const halfX = ((cols - 1) * spacing) * 0.5;
    const halfZ = ((rows - 1) * spacing) * 0.5;
    this.arenaBound = Math.max(44, Math.max(halfX, halfZ) + 14);

    const buf = wasm.swarmBodies;
    const safePresets = Math.max(1, presetCount);

    for (let i = 0; i < n; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const wx = -halfX + col * spacing;
      const wz = -halfZ + row * spacing;
      const o = i * SWARM_BODY_FLOATS;

      this.homeX[i] = wx;
      this.homeY[i] = restY;
      this.homeZ[i] = wz;
      // Cycle cleanly through all 48 shaders in diagonal ribbons so every region sparkles with variety
      this.presetIndices[i] = (col + row * 7) % safePresets;
      this.seeds[i] = 1.13 + ((i * 0.6180339) % 1.0) * 19.0;

      // Slight per-die yaw variation for visual richness
      const yaw = ((i * 2.39996) % (Math.PI * 2)) * 0.12;
      const halfY = yaw * 0.5;
      const sy = Math.sin(halfY);
      const cy = Math.cos(halfY);
      // q = qYaw * q0
      const qx = cy * q0.x + sy * q0.z;
      const qy = cy * q0.y + sy * q0.w;
      const qz = cy * q0.z - sy * q0.x;
      const qw = cy * q0.w - sy * q0.y;

      buf[o] = wx;
      buf[o + 1] = restY;
      buf[o + 2] = wz;
      buf[o + 3] = scale;
      buf[o + 4] = qx;
      buf[o + 5] = qy;
      buf[o + 6] = qz;
      buf[o + 7] = qw;
      buf[o + 8] = 0;
      buf[o + 9] = 0;
      buf[o + 10] = 0;
      buf[o + 11] = this.baseRadius;
      buf[o + 12] = 0;
      buf[o + 13] = 0;
      buf[o + 14] = 0;
      buf[o + 15] = 0; // sleeping initially
    }

    this.awake = false;
    const span = Math.max(halfX * 1.18, halfZ * 1.32);
    const dist = Math.max(16, Math.min(185, span * 2.05));
    return { dist, pitch: 0.78, bound: this.arenaBound, cols, rows };
  }

  public tumbleAll(wasm: FoundryWasmKernel): void {
    const buf = wasm.swarmBodies;
    const n = this.count;
    for (let i = 0; i < n; i++) {
      const o = i * SWARM_BODY_FLOATS;
      const px = buf[o];
      const pz = buf[o + 2];
      // Deterministic fast pseudo-random launch with gentle radial swirl
      const h1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
      const h2 = Math.sin(i * 78.233 + 4.56) * 43758.5453;
      const h3 = Math.sin(i * 45.164 + 7.89) * 43758.5453;
      const r1 = h1 - Math.floor(h1) - 0.5;
      const r2 = h2 - Math.floor(h2);
      const r3 = h3 - Math.floor(h3) - 0.5;

      const radialLen = Math.hypot(px, pz) || 1;
      buf[o + 8] = r1 * 8.5 - (pz / radialLen) * 1.6;
      buf[o + 9] = 6.5 + r2 * 9.5;
      buf[o + 10] = r3 * 8.5 + (px / radialLen) * 1.6;
      buf[o + 12] = r1 * 18.0;
      buf[o + 13] = (r2 - 0.5) * 16.0;
      buf[o + 14] = r3 * 18.0;
      buf[o + 15] = 1.0; // wake
    }
    this.awake = true;
  }

  public regridAll(wasm: FoundryWasmKernel): void {
    const buf = wasm.swarmBodies;
    const n = this.count;
    this.grabbedIndex = -1;
    for (let i = 0; i < n; i++) {
      const o = i * SWARM_BODY_FLOATS;
      buf[o] = this.homeX[i];
      buf[o + 1] = this.homeY[i];
      buf[o + 2] = this.homeZ[i];
      buf[o + 4] = this.homeQx;
      buf[o + 5] = this.homeQy;
      buf[o + 6] = this.homeQz;
      buf[o + 7] = this.homeQw;
      buf[o + 8] = 0;
      buf[o + 9] = 0;
      buf[o + 10] = 0;
      buf[o + 12] = 0;
      buf[o + 13] = 0;
      buf[o + 14] = 0;
      buf[o + 15] = 0;
    }
    this.awake = false;
  }

  public pickAtRay(
    wasm: FoundryWasmKernel,
    ox: number,
    oy: number,
    oz: number,
    dx: number,
    dy: number,
    dz: number,
  ): number {
    const buf = wasm.swarmBodies;
    const n = this.count;
    const pickR = this.baseRadius * 1.32;
    let bestIdx = -1;
    let bestT = Infinity;

    for (let i = 0; i < n; i++) {
      const o = i * SWARM_BODY_FLOATS;
      const t = raySphereIntersect(ox, oy, oz, dx, dy, dz, buf[o], buf[o + 1], buf[o + 2], pickR);
      if (t > 0 && t < bestT) {
        bestT = t;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  public setHovered(idx: number): boolean {
    if (this.hoveredIndex === idx) return false;
    this.hoveredIndex = idx;
    return true;
  }

  public beginGrab(wasm: FoundryWasmKernel, idx: number, targetY: number): void {
    if (idx < 0 || idx >= this.count) return;
    this.grabbedIndex = idx;
    this.hoveredIndex = idx;
    const o = idx * SWARM_BODY_FLOATS;
    this.dragTargetX = wasm.swarmBodies[o];
    this.dragTargetY = targetY;
    this.dragTargetZ = wasm.swarmBodies[o + 2];
    wasm.swarmBodies[o + 15] = 1.0;
    this.awake = true;
  }

  public updateGrabTarget(x: number, y: number, z: number): void {
    const lim = this.arenaBound - 1;
    this.dragTargetX = Math.max(-lim, Math.min(lim, x));
    this.dragTargetY = Math.max(0.8, Math.min(12.0, y));
    this.dragTargetZ = Math.max(-lim, Math.min(lim, z));
  }

  public endGrab(wasm: FoundryWasmKernel): void {
    if (this.grabbedIndex >= 0) {
      const o = this.grabbedIndex * SWARM_BODY_FLOATS;
      const buf = wasm.swarmBodies;
      const spd = Math.hypot(buf[o + 8], buf[o + 9], buf[o + 10]);
      if (spd > 28) {
        const k = 28 / spd;
        buf[o + 8] *= k;
        buf[o + 9] *= k;
        buf[o + 10] *= k;
      }
      this.grabbedIndex = -1;
      this.awake = true;
    }
  }

  /**
   * Advances all swarm dice by `dt`:
   *  1. Spring-pulls grabbed die (and wakes nearby dice it plows through)
   *  2. Calls native WASM `stepSwarmBodies` (gravity, bounce, walls, quaternion step, sleep)
   *  3. Runs O(N) spatial-hash pairwise collision resolution
   */
  public step(wasm: FoundryWasmKernel, dt: number): number {
    if (!this.awake && this.grabbedIndex < 0) return 0;
    const n = this.count;
    const buf = wasm.swarmBodies;

    if (this.grabbedIndex >= 0 && this.grabbedIndex < n) {
      const o = this.grabbedIndex * SWARM_BODY_FLOATS;
      const ex = this.dragTargetX - buf[o];
      const ey = this.dragTargetY - buf[o + 1];
      const ez = this.dragTargetZ - buf[o + 2];
      const vx = Math.max(-28, Math.min(28, ex * 16.0));
      const vy = Math.max(-20, Math.min(20, ey * 15.0));
      const vz = Math.max(-28, Math.min(28, ez * 16.0));
      buf[o + 8] = vx;
      buf[o + 9] = vy;
      buf[o + 10] = vz;
      buf[o + 12] = vz * 0.4;
      buf[o + 13] = 1.2;
      buf[o + 14] = -vx * 0.4;
      buf[o + 15] = 1.0;
    }

    // 1. Native WASM rigid-body step
    const clampedDt = Math.min(dt, 0.033);
    const awakeCount = wasm.stepSwarmBodies(n, clampedDt, -30.0, this.arenaBound, 0.40, 0.84);

    // 2. O(N) Spatial-Hash pairwise collision resolution (only when awake!)
    if (awakeCount > 0 || this.grabbedIndex >= 0) {
      this.resolveSpatialCollisions(buf, n);
    }

    this.awake = awakeCount > 0 || this.grabbedIndex >= 0;
    return awakeCount;
  }

  private resolveSpatialCollisions(buf: Float32Array, n: number): void {
    const minDist = this.baseRadius * 1.72;
    const minDistSq = minDist * minDist;
    const invCell = 1 / (minDist * 1.15);
    const floorMinY = this.baseRadius * 0.78;

    this.cellHead.fill(-1);

    // Insert all dice into spatial hash grid
    for (let i = 0; i < n; i++) {
      const o = i * SWARM_BODY_FLOATS;
      const cx = Math.floor(buf[o] * invCell);
      const cz = Math.floor(buf[o + 2] * invCell);
      const h = ((cx * 73856093) ^ (cz * 19349663)) & HASH_MASK;
      this.bodyNext[i] = this.cellHead[h];
      this.cellHead[h] = i;
    }

    // Resolve collisions for awake bodies against 3x3 XZ neighborhood
    for (let i = 0; i < n; i++) {
      const oi = i * SWARM_BODY_FLOATS;
      if (buf[oi + 15] <= 0.5) continue;

      const xi = buf[oi];
      const yi = buf[oi + 1];
      const zi = buf[oi + 2];
      const cx = Math.floor(xi * invCell);
      const cz = Math.floor(zi * invCell);

      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          const h = (((cx + dx) * 73856093) ^ ((cz + dz) * 19349663)) & HASH_MASK;
          let j = this.cellHead[h];
          while (j !== -1) {
            if (j !== i) {
              const oj = j * SWARM_BODY_FLOATS;
              const jAwake = buf[oj + 15] > 0.5;
              if (!jAwake || j > i) {
                const rx = xi - buf[oj];
                const ry = yi - buf[oj + 1];
                const rz = zi - buf[oj + 2];
                const d2 = rx * rx + ry * ry + rz * rz;
                if (d2 > 1e-6 && d2 < minDistSq) {
                  const dist = Math.sqrt(d2);
                  const invDist = 1 / dist;
                  const nx = rx * invDist;
                  const ny = ry * invDist;
                  const nz = rz * invDist;
                  const overlap = (minDist - dist) * 0.5;

                  buf[oi] += nx * overlap;
                  buf[oi + 1] = Math.max(floorMinY, buf[oi + 1] + ny * overlap);
                  buf[oi + 2] += nz * overlap;

                  buf[oj] -= nx * overlap;
                  buf[oj + 1] = Math.max(floorMinY, buf[oj + 1] - ny * overlap);
                  buf[oj + 2] -= nz * overlap;

                  const rvx = buf[oi + 8] - buf[oj + 8];
                  const rvy = buf[oi + 9] - buf[oj + 9];
                  const rvz = buf[oi + 10] - buf[oj + 10];
                  const vn = rvx * nx + rvy * ny + rvz * nz;
                  if (vn < 0) {
                    const imp = -0.66 * vn;
                    buf[oi + 8] += nx * imp;
                    buf[oi + 9] += ny * imp;
                    buf[oi + 10] += nz * imp;
                    buf[oj + 8] -= nx * imp;
                    buf[oj + 9] -= ny * imp;
                    buf[oj + 10] -= nz * imp;
                    buf[oj + 12] += (nz * imp) * 1.4;
                    buf[oj + 14] -= (nx * imp) * 1.4;
                    if (!jAwake && Math.abs(vn) > 0.35) {
                      buf[oj + 15] = 1.0; // wake neighbor on collision!
                    }
                  }
                }
              }
            }
            j = this.bodyNext[j];
          }
        }
      }
    }
  }

  /**
   * 6-plane frustum culling + Dual-Bucket Distance Geometry LOD packer.
   * Writes visible dice directly into pre-allocated GPU instance buffers with zero allocations.
   */
  public packVisibleInstances(
    wasm: FoundryWasmKernel,
    frustumPlanes: Float32Array,
    camX: number,
    camY: number,
    camZ: number,
    nearLodDist: number,
    edgeSoftness: number,
    spinAngle: number,
  ): SwarmFramePack {
    const buf = wasm.swarmBodies;
    const n = this.count;
    const cullR = this.baseRadius * 1.25;
    const nearDistSq = nearLodDist * nearLodDist;

    let nearCount = 0;
    let farCount = 0;

    const doSpin = Math.abs(spinAngle) > 1e-4;
    const sy = doSpin ? Math.sin(spinAngle * 0.5) : 0;
    const cy = doSpin ? Math.cos(spinAngle * 0.5) : 1;

    for (let i = 0; i < n; i++) {
      const o = i * SWARM_BODY_FLOATS;
      const px = buf[o];
      const py = buf[o + 1];
      const pz = buf[o + 2];

      if (!isSphereInFrustum(frustumPlanes, px, py, pz, cullR)) {
        continue;
      }

      let qx = buf[o + 4];
      let qy = buf[o + 5];
      let qz = buf[o + 6];
      let qw = buf[o + 7];

      if (doSpin && buf[o + 15] <= 0.5) {
        // Apply gentle turntable Y-spin on sleeping dice without mutating physics state
        const nx = cy * qx + sy * qz;
        const ny = cy * qy + sy * qw;
        const nz = cy * qz - sy * qx;
        const nw = cy * qw - sy * qy;
        qx = nx;
        qy = ny;
        qz = nz;
        qw = nw;
      }

      const ddx = px - camX;
      const ddy = py - camY;
      const ddz = pz - camZ;
      const distSq = ddx * ddx + ddy * ddy + ddz * ddz;

      const isPicked = i === this.grabbedIndex ? 1.0 : i === this.hoveredIndex ? 0.45 : 0.0;
      const useNear = distSq < nearDistSq || i === this.grabbedIndex;
      const dst = useNear ? this.nearInstances : this.farInstances;
      const idx = useNear ? nearCount++ : farCount++;
      const out = idx * INSTANCE_STRIDE_FLOATS;

      dst[out] = px;
      dst[out + 1] = py;
      dst[out + 2] = pz;
      dst[out + 3] = buf[o + 3]; // scale
      dst[out + 4] = qx;
      dst[out + 5] = qy;
      dst[out + 6] = qz;
      dst[out + 7] = qw;
      dst[out + 8] = this.presetIndices[i];
      dst[out + 9] = this.seeds[i];
      dst[out + 10] = isPicked;
      dst[out + 11] = edgeSoftness;
    }

    const pack = this.framePackScratch;
    pack.nearCount = nearCount;
    pack.farCount = farCount;
    pack.totalVisible = nearCount + farCount;
    pack.totalDice = n;
    return pack;
  }
}
