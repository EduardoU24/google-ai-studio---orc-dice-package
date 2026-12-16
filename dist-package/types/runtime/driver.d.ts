/**
 * Deterministic Host-Driven Visual Driver for @orc/dice-foundry.
 *
 * Advances shader clock, liquid slosh phase, agitation decay, and local-space
 * gravity projection strictly from host-injected `seconds`, `dt`, `motion`,
 * and `quality`. Zero `Date.now`, zero `performance.now`, zero `Math.random`.
 */
import { EDiceQualityTier, type IDiceDriverTickInput, type IDiceInstance, type Quat } from '../contracts/types';
/**
 * Deterministic PCG hash mapping an integer seed into `[0, 1)`.
 */
export declare function seededUnit(seed: number): number;
/**
 * Deterministic seeded variation in `[min, max]`.
 */
export declare function seededRange(seed: number, min: number, max: number): number;
/**
 * Rotate world +Y (`[0, 1, 0]`) into a die's local space using the inverse of `q`
 * so volumetric liquids and buoyant interiors always align cleanly with world gravity.
 */
export declare function computeLocalUpVector(q: Quat, out: [number, number, number]): [number, number, number];
export declare class DiceVisualDriver {
    private visualSeconds;
    private quality;
    private motion;
    getVisualTime(): number;
    getQuality(): EDiceQualityTier;
    getMotion(): number;
    reset(): void;
    /**
     * Deterministically advance all active die visual states from host-supplied
     * frame inputs. When `motion === 0`, shader clock and slosh phases hold still
     * while dice remain fully visible and responsive to external pose updates.
     */
    tick(instances: Iterable<IDiceInstance>, input: IDiceDriverTickInput): void;
}
