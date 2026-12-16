/**
 * Fixed-Capacity Draw Command & Instance Buffer Pool for @orc/dice-foundry.
 *
 * Pre-allocates reusable `DieDrawCommand` records and instanced `Float32Array`
 * staging buffers so steady-state frames perform zero heap allocations.
 */
import type { DieDrawCommand } from '../contracts/types';
export declare function createEmptyDieDrawCommand(): DieDrawCommand;
export declare class DiceDrawCommandPool {
    readonly capacity: number;
    readonly commands: DieDrawCommand[];
    readonly instanceCapacity: number;
    readonly instanceBuffer: Float32Array;
    private activeHeroCount;
    private activeInstanceCount;
    constructor(heroCapacity?: number, instanceCapacity?: number);
    beginFrame(): void;
    acquireHeroCommand(): DieDrawCommand | null;
    getActiveHeroCount(): number;
    pushInstancedSlot(px: number, py: number, pz: number, scale: number, qx: number, qy: number, qz: number, qw: number, paletteIndex: number, edgeSoftness: number, seed: number, critStrength: number): boolean;
    getActiveInstanceCount(): number;
    clear(): void;
}
