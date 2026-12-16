import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DiceDrawCommandPool,
  DiceVisualBudgetTracker,
  EDiceRenderBucket,
  type IDiceInstance,
} from '../index';

function makeInstance(
  id: string,
  cost: number,
  priority: number,
  spawnOrder: number,
  bucket = EDiceRenderBucket.Hero,
): IDiceInstance {
  return {
    id,
    dieType: 'd20',
    recipeId: 'surface.dragon-heart',
    presetId: 'dragon-heart',
    seed: spawnOrder * 17,
    position: [0, 1, 0],
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: 1,
    profile: 'soft-blend',
    edgeSoftness: 0.72,
    decalStyle: 'serif',
    inkFinish: 'auto',
    symbolPack: 'numerals',
    faceOverrides: {},
    interiorCore: 'auto',
    labelVfx: 'auto',
    loadedBlendAlpha: 0,
    agitation: 0.2,
    sloshPhase: 0,
    localGravity: [0, 1, 0],
    critStrength: 0,
    critColor: [1, 0.85, 0.35],
    critMode: 0,
    wireframe: false,
    priority,
    cost,
    bucket,
    spawnOrder,
  };
}

test('DiceVisualBudgetTracker enforces hero cost ceiling and deterministically demotes lowest-priority hero dice', () => {
  const tracker = new DiceVisualBudgetTracker({
    maxHeroCost: 60,
    maxHeroInstances: 3,
    maxTotalInstances: 5,
    stealLowestPriority: true,
  });

  const live = new Map<string, IDiceInstance>();

  // Spawn 2 hero dice of cost 28 (total 56 <= 60)
  const a1 = tracker.planAllocation(live, 28, 50);
  assert.equal(a1.allowed, true);
  assert.equal(a1.bucket, EDiceRenderBucket.Hero);
  live.set('d1', makeInstance('d1', 28, 50, 1, a1.bucket));

  const a2 = tracker.planAllocation(live, 28, 70);
  assert.equal(a2.allowed, true);
  assert.equal(a2.bucket, EDiceRenderBucket.Hero);
  live.set('d2', makeInstance('d2', 28, 70, 2, a2.bucket));

  // Spawn high-priority die (priority 90, cost 28): exceeds 60 -> must demote d1 (lowest priority 50)
  const a3 = tracker.planAllocation(live, 28, 90);
  assert.equal(a3.allowed, true);
  assert.equal(a3.bucket, EDiceRenderBucket.Hero);
  assert.deepEqual(a3.demotedIds, ['d1']);
  live.set('d3', makeInstance('d3', 28, 90, 3, a3.bucket));

  const snap = tracker.computeSnapshot(live.values());
  assert.equal(snap.heroCount, 2);
  assert.equal(snap.instancedCount, 1);
  assert.equal(snap.heroCost, 56);
  assert.ok(snap.heroCost <= snap.maxHeroCost);
  assert.equal(snap.stealCount, 1);

  // Spawn lower-priority die (priority 40, cost 28): cannot steal from priority 70/90 -> goes straight to instanced LOD
  const a4 = tracker.planAllocation(live, 28, 40);
  assert.equal(a4.allowed, true);
  assert.equal(a4.bucket, EDiceRenderBucket.InstancedNear);
  assert.equal(a4.demotedIds.length, 0);
  live.set('d4', makeInstance('d4', 28, 40, 4, a4.bucket));

  // Fill cap to 5 total, then spawn 6th with higher priority -> evicts lowest priority (d4)
  const a5 = tracker.planAllocation(live, 4, 45);
  assert.equal(a5.allowed, true);
  live.set('d5', makeInstance('d5', 4, 45, 5, a5.bucket));

  const a6 = tracker.planAllocation(live, 4, 95);
  assert.equal(a6.allowed, true);
  assert.equal(a6.evictedId, 'd4');
  live.delete(a6.evictedId!);
  live.set('d6', makeInstance('d6', 4, 95, 6, a6.bucket));
  assert.equal(live.size, 5);

  // Clear all returns counts and budget to zero
  live.clear();
  tracker.resetStats();
  const emptySnap = tracker.computeSnapshot(live.values());
  assert.equal(emptySnap.totalCount, 0);
  assert.equal(emptySnap.heroCount, 0);
  assert.equal(emptySnap.heroCost, 0);
  assert.equal(emptySnap.stealCount, 0);
});

test('DiceDrawCommandPool reuses pre-allocated command records with zero leaks across frames', () => {
  const pool = new DiceDrawCommandPool(4, 8);
  pool.beginFrame();
  const c0 = pool.acquireHeroCommand();
  const c1 = pool.acquireHeroCommand();
  assert.ok(c0 && c1 && c0 !== c1);
  assert.equal(pool.getActiveHeroCount(), 2);

  assert.equal(pool.pushInstancedSlot(1, 2, 3, 1, 0, 0, 0, 1, 5, 0.72, 1.1, 0), true);
  assert.equal(pool.getActiveInstanceCount(), 1);
  assert.equal(pool.instanceBuffer[0], 1);
  assert.equal(pool.instanceBuffer[8], 5);

  // Next frame reuses exact same object references
  pool.beginFrame();
  assert.equal(pool.getActiveHeroCount(), 0);
  assert.equal(pool.getActiveInstanceCount(), 0);
  const c0Again = pool.acquireHeroCommand();
  assert.equal(c0Again, c0, 'zero-allocation slot reuse');

  pool.clear();
  assert.equal(pool.getActiveHeroCount(), 0);
  assert.equal(pool.getActiveInstanceCount(), 0);
});
