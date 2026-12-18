/**
 * Deterministic Host-Driven Visual Driver for @orc/dice-foundry.
 *
 * Advances shader clock, liquid slosh phase, agitation decay, and local-space
 * gravity projection strictly from host-injected `seconds`, `dt`, `motion`,
 * and `quality`. Zero `Date.now`, zero `performance.now`, zero `Math.random`.
 */

import {
  EDiceQualityTier,
  type IDiceDriverTickInput,
  type IDiceInstance,
  type Quat,
} from '../contracts/types';

/**
 * Deterministic PCG hash mapping an integer seed into `[0, 1)`.
 */
export function seededUnit(seed: number): number {
  let x = (Math.imul(seed | 0, 747796405) + 2891336453) | 0;
  x = Math.imul(((x >>> ((x >>> 28) + 4)) ^ x) | 0, 277803737);
  x = (x >>> 22) ^ x;
  return (x >>> 0) / 4294967296;
}

/**
 * Deterministic seeded variation in `[min, max]`.
 */
export function seededRange(seed: number, min: number, max: number): number {
  return min + (max - min) * seededUnit(seed);
}

/**
 * Rotate world +Y (`[0, 1, 0]`) into a die's local space using the inverse of `q`
 * so volumetric liquids and buoyant interiors always align cleanly with world gravity.
 */
export function computeLocalUpVector(q: Quat, out: [number, number, number]): [number, number, number] {
  // Inverse unit quaternion conjugate: (-x, -y, -z, w) applied to (0, 1, 0)
  const x = -q.x;
  const y = -q.y;
  const z = -q.z;
  const w = q.w;
  const tx = 2 * -z;
  const ty = 0;
  const tz = 2 * x;
  out[0] = w * tx + (y * tz - z * ty);
  out[1] = 1 + w * ty + (z * tx - x * tz);
  out[2] = w * tz + (x * ty - y * tx);
  return out;
}

export class DiceVisualDriver {
  private visualSeconds = 0;
  private quality: EDiceQualityTier = EDiceQualityTier.Balanced;
  private motion = 1;

  getVisualTime(): number {
    return this.visualSeconds;
  }

  getQuality(): EDiceQualityTier {
    return this.quality;
  }

  getMotion(): number {
    return this.motion;
  }

  reset(): void {
    this.visualSeconds = 0;
    this.quality = EDiceQualityTier.Balanced;
    this.motion = 1;
  }

  /**
   * Deterministically advance all active die visual states from host-supplied
   * frame inputs. When `motion === 0`, shader clock and slosh phases hold still
   * while dice remain fully visible and responsive to external pose updates.
   */
  tick(instances: Iterable<IDiceInstance>, input: IDiceDriverTickInput): void {
    const clampedMotion = Math.max(0, Math.min(4, input.motion));
    const safeDt = Math.max(0, Math.min(0.1, input.dt));
    this.motion = clampedMotion;
    this.quality = input.quality;

    if (clampedMotion === 0) {
      // Freeze clock at its deterministic value; still keep local gravity aligned to pose
      for (const inst of instances) {
        computeLocalUpVector(inst.quaternion, inst.localGravity);
      }
      return;
    }

    this.visualSeconds = Math.max(0, input.seconds * clampedMotion);
    const decay = Math.exp(-safeDt * 1.65 * clampedMotion);

    for (const inst of instances) {
      computeLocalUpVector(inst.quaternion, inst.localGravity);
      const baseRestAgitation = 0.14 + seededUnit(inst.seed ^ 0x51f15e) * 0.06;
      inst.agitation = baseRestAgitation + Math.max(0, inst.agitation - baseRestAgitation) * decay;
      inst.sloshPhase = (inst.sloshPhase + safeDt * clampedMotion * (1.35 + Math.min(inst.agitation, 1.0) * 1.05)) % (Math.PI * 200);
    }
  }
}
