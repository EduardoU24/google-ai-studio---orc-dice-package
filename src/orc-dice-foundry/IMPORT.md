# Importing `@orc/dice-foundry` into OpenRollClient (ORC)

This guide covers copying or linking `src/orc-dice-foundry/` into OpenRollClient (`front/core`) cleanly without pulling in any showcase UI, Rapier physics, or audio code.

---

## 1. Copy the Package into ORC

Copy the self-contained folder into ORC:

```text
src/orc-dice-foundry/  ->  front/src/lib/orc/dice/foundry/
```

(Or install the built artifact produced by `npm run build:package` from `dist-package/`.)

Do **not** copy `src/showcase/` — it is strictly the local preview harness.

---

## 2. Register `FoundryDiceRealizer`

Create the realizer bound to ORC's dice WebGPU canvas and register it with ORC's dice registry in one line:

```ts
import { createFoundryDiceRealizer, EDiceQualityTier } from '@/lib/orc/dice/foundry';

const foundryRealizer = await createFoundryDiceRealizer(diceCanvas, {
  budgetPolicy: { maxHeroCost: 1440, maxHeroInstances: 256, maxTotalInstances: 5000, stealLowestPriority: true },
});

orc.dice.registerRealizer('orc-dice-foundry', foundryRealizer);
```

If ORC already pushes transforms every frame without managed visual instances, use the stateless facade `OrcDiceVisualRenderer.create(diceCanvas)` and call `renderer.renderPoses(camera, poses, instancedBatches)`.

---

## 3. Drive from the ORC Board Frame Loop

`FoundryDiceRealizer` never reads `Date.now()`, `performance.now()`, or `Math.random()`. Pass host-owned deterministic values on every board frame:

```ts
// 1. Sync physics poses (and optional server-authoritative loaded landing blend)
for (const body of orc.dice.activeBodies) {
  foundryRealizer.update(body.id, {
    position: body.position,
    quaternion: body.quaternion,
    agitation: body.angularSpeed * 0.25,
    loadedTargetValue: body.serverResult,
    loadedBlendAlpha: body.settleBlend, // 0 while tumbling -> 1 as die comes to rest
    critStrength: body.critPulse,
  });
}

// 2. Advance deterministic visual clocks (motion = 0 freezes effects cleanly)
foundryRealizer.tick({
  seconds: orc.time.seconds,
  dt: orc.time.dt,
  motion: orc.settings.reducedMotion ? 0 : 1,
  quality: orc.settings.quality === 'low'
    ? EDiceQualityTier.Low
    : orc.settings.quality === 'ultra'
      ? EDiceQualityTier.Ultra
      : EDiceQualityTier.Balanced,
});

// 3. Render with ORC's board camera matrices
foundryRealizer.render({
  viewProj: orc.camera.getViewProj(foundryRealizer.zeroToOneDepth),
  cameraPos: orc.camera.position,
  showTray: false,
  showShadows: true,
});
```

> **Note on async WebGPU pipeline specialization:** Check `foundryRealizer.hasPendingShaders()` inside ORC's on-demand render scheduler so the loop keeps ticking while specialized WGSL volumetric/surface pipelines finish compiling asynchronously via `createRenderPipelineAsync`.

---

## 4. Host-Provided Values Contract

| Host Value | Type | Purpose |
| --- | --- | --- |
| `seconds` | `number` | Monotonic host clock for shader animation & volumetric flows |
| `dt` | `number` | Frame delta seconds for liquid slosh phase & agitation decay |
| `seed` | `number` | Deterministic integer seed per spawned die (from `orc.rng`) |
| `motion` | `number` | `0` freezes animation while keeping dice crisp; `1` = normal |
| `quality` | `EDiceQualityTier` | `Low (0)` / `Balanced (1)` / `Ultra (2)` step/detail scaling |
| `camera.viewProj` | `Float32Array` | Column-major 4×4 matrix matching `realizer.zeroToOneDepth` |
| `camera.cameraPos` | `[number, number, number]` | World camera position for Fresnel & parallax interiors |
| `position` / `quaternion` | `Vec3Tuple` / `Quat` | Transform from ORC's external physics engine or replay track |
| `loadedTargetValue` / `loadedBlendAlpha` | `number` / `0..1` | Shortest-arc visual alignment to land on an authoritative roll result |
| `recipeOrPreset` | `string` | Entry slug (`dice.surface.*`), recipe id (`surface.*`), or preset id |

---

## 5. Catalog Entries & Compatibility

1. Append `DICE_ENTRIES` (`pack: 'orc-dice-foundry'`, slugs `dice.surface.*`) to ORC's dice content registry without modifying existing `orc-official` slugs.
2. Consult `DICE_COMPATIBILITY_MAPPINGS` (`data/compatibility.ts`) when offering upgraded foundry variants for legacy official slugs.
3. Run ORC's content integrity tests alongside `npx --yes tsx --test front/src/lib/orc/dice/foundry/tests/*.test.ts`.
4. Call `foundryRealizer.clearAll()` when clearing a table and `foundryRealizer.dispose()` on board teardown to free all GPU buffers and textures.
