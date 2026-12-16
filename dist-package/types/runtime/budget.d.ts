/**
 * Deterministic Visual Budget Tracker & Steal/Demote Policy for @orc/dice-foundry.
 *
 * Enforces hero shader cost ceilings and instance caps so high-count tabletop
 * throws degrade gracefully from full volumetric hero slots to hardware-instanced
 * LOD batches without frame drops or unbounded GPU memory growth.
 */
import { EDiceRenderBucket, type IDiceBudgetPolicy, type IDiceBudgetSnapshot, type IDiceInstance } from '../contracts/types';
export declare const DEFAULT_BUDGET_POLICY: IDiceBudgetPolicy;
export interface BudgetAllocationResult {
    allowed: boolean;
    bucket: EDiceRenderBucket;
    demotedIds: string[];
    evictedId?: string;
}
export declare class DiceVisualBudgetTracker {
    private policy;
    private stealCount;
    constructor(policy?: Partial<IDiceBudgetPolicy>);
    getPolicy(): IDiceBudgetPolicy;
    setPolicy(patch: Partial<IDiceBudgetPolicy>): void;
    computeSnapshot(instances: Iterable<IDiceInstance>): IDiceBudgetSnapshot;
    /**
     * Decide bucket placement and any required hero demotions or total-cap evictions
     * deterministically based on `(priority asc, spawnOrder asc)`.
     */
    planAllocation(existing: Map<string, IDiceInstance>, incomingCost: number, incomingPriority: number): BudgetAllocationResult;
    resetStats(): void;
    private findLowestPriorityVictim;
}
