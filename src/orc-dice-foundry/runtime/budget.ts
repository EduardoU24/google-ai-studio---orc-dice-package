/**
 * Deterministic Visual Budget Tracker & Steal/Demote Policy for @orc/dice-foundry.
 *
 * Enforces hero shader cost ceilings and instance caps so high-count tabletop
 * throws degrade gracefully from full volumetric hero slots to hardware-instanced
 * LOD batches without frame drops or unbounded GPU memory growth.
 */

import {
  EDiceRenderBucket,
  type IDiceBudgetPolicy,
  type IDiceBudgetSnapshot,
  type IDiceInstance,
} from '../contracts/types';
import { DEFAULT_BUDGETS } from '../data/catalog';

export const DEFAULT_BUDGET_POLICY: IDiceBudgetPolicy = {
  maxHeroCost: DEFAULT_BUDGETS.maxHeroCost,
  maxHeroInstances: DEFAULT_BUDGETS.maxHeroInstances,
  maxTotalInstances: DEFAULT_BUDGETS.maxInstancedDice,
  stealLowestPriority: true,
};

export interface BudgetAllocationResult {
  allowed: boolean;
  bucket: EDiceRenderBucket;
  demotedIds: string[];
  evictedId?: string;
}

export class DiceVisualBudgetTracker {
  private policy: IDiceBudgetPolicy;
  private stealCount = 0;

  constructor(policy: Partial<IDiceBudgetPolicy> = {}) {
    this.policy = { ...DEFAULT_BUDGET_POLICY, ...policy };
  }

  getPolicy(): IDiceBudgetPolicy {
    return { ...this.policy };
  }

  setPolicy(patch: Partial<IDiceBudgetPolicy>): void {
    this.policy = { ...this.policy, ...patch };
  }

  computeSnapshot(instances: Iterable<IDiceInstance>): IDiceBudgetSnapshot {
    let heroCount = 0;
    let instancedCount = 0;
    let heroCost = 0;
    for (const inst of instances) {
      if (inst.bucket === EDiceRenderBucket.Hero) {
        heroCount++;
        heroCost += inst.cost;
      } else {
        instancedCount++;
      }
    }
    return {
      heroCount,
      instancedCount,
      totalCount: heroCount + instancedCount,
      heroCost,
      maxHeroCost: this.policy.maxHeroCost,
      maxHeroInstances: this.policy.maxHeroInstances,
      maxTotalInstances: this.policy.maxTotalInstances,
      stealCount: this.stealCount,
    };
  }

  /**
   * Decide bucket placement and any required hero demotions or total-cap evictions
   * deterministically based on `(priority asc, spawnOrder asc)`.
   */
  planAllocation(
    existing: Map<string, IDiceInstance>,
    incomingCost: number,
    incomingPriority: number,
  ): BudgetAllocationResult {
    const demotedIds: string[] = [];
    let evictedId: string | undefined;

    // 1. Check total instance cap
    if (existing.size >= this.policy.maxTotalInstances) {
      if (!this.policy.stealLowestPriority) {
        return { allowed: false, bucket: EDiceRenderBucket.InstancedFar, demotedIds };
      }
      const victim = this.findLowestPriorityVictim(existing.values(), incomingPriority, false);
      if (!victim) {
        return { allowed: false, bucket: EDiceRenderBucket.InstancedFar, demotedIds };
      }
      evictedId = victim.id;
      this.stealCount++;
    }

    // 2. Check hero bucket cost & count
    const heroCandidates: IDiceInstance[] = [];
    let heroCost = 0;
    for (const inst of existing.values()) {
      if (inst.id === evictedId) continue;
      if (inst.bucket === EDiceRenderBucket.Hero) {
        heroCandidates.push(inst);
        heroCost += inst.cost;
      }
    }

    const fitsHeroDirectly =
      heroCandidates.length + 1 <= this.policy.maxHeroInstances &&
      heroCost + incomingCost <= this.policy.maxHeroCost;

    if (fitsHeroDirectly) {
      return { allowed: true, bucket: EDiceRenderBucket.Hero, demotedIds, evictedId };
    }

    // 3. Try demoting lower-priority (or equal-priority older) hero dice to instanced LOD
    if (this.policy.stealLowestPriority && incomingCost <= this.policy.maxHeroCost && this.policy.maxHeroInstances > 0) {
      heroCandidates.sort((a, b) =>
        a.priority !== b.priority ? a.priority - b.priority : a.spawnOrder - b.spawnOrder,
      );

      let projectedCost = heroCost;
      let projectedCount = heroCandidates.length;
      const toDemote: IDiceInstance[] = [];

      for (const candidate of heroCandidates) {
        if (candidate.priority > incomingPriority) break;
        toDemote.push(candidate);
        projectedCost -= candidate.cost;
        projectedCount -= 1;
        if (
          projectedCount + 1 <= this.policy.maxHeroInstances &&
          projectedCost + incomingCost <= this.policy.maxHeroCost
        ) {
          for (const d of toDemote) {
            d.bucket = EDiceRenderBucket.InstancedNear;
            demotedIds.push(d.id);
            this.stealCount++;
          }
          return { allowed: true, bucket: EDiceRenderBucket.Hero, demotedIds, evictedId };
        }
      }
    }

    // 4. Otherwise place cleanly in the hardware-instanced LOD bucket
    return {
      allowed: true,
      bucket: EDiceRenderBucket.InstancedNear,
      demotedIds,
      evictedId,
    };
  }

  resetStats(): void {
    this.stealCount = 0;
  }

  private findLowestPriorityVictim(
    items: Iterable<IDiceInstance>,
    incomingPriority: number,
    strictlyLowerOnly: boolean,
  ): IDiceInstance | null {
    let best: IDiceInstance | null = null;
    for (const inst of items) {
      if (strictlyLowerOnly ? inst.priority >= incomingPriority : inst.priority > incomingPriority) {
        continue;
      }
      if (
        !best ||
        inst.priority < best.priority ||
        (inst.priority === best.priority && inst.spawnOrder < best.spawnOrder)
      ) {
        best = inst;
      }
    }
    return best;
  }
}
