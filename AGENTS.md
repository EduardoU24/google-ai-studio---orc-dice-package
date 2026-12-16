# AGENTS.md — `@orc/dice-foundry` & OpenRollClient Guide for AI Agents

This document is the public specification for AI coding agents, automated tooling, and developers working with **`@orc/dice-foundry`** or browsing this published web package.

---

## 1. What OpenRollClient Is

**[OpenRollClient (openrollclient.com)](https://openrollclient.com)** is an open-source virtual tabletop (VTT) and 3D dice client ecosystem designed for tabletop RPG players, game masters, and community builders. It separates core table simulation, physics, roll authority, VFX, and dice visuals into modular, deterministic packages.

---

## 2. What `@orc/dice-foundry` Is

**`@orc/dice-foundry`** (`src/orc-dice-foundry/`) is the standalone, reusable **3D Dice Visuals** package for OpenRollClient (`packId: "orc-dice-foundry"`).

### What This Package OWNS
- **7 Polyhedral Dice Blueprints** (`d4`, `d6`, `d8`, `d10`, `d100`, `d12`, `d20`) with exact face normals, convex hull vertices, `faces.json` manifests, **9 beveled profiles**, and ultra-compact low-poly instanced LOD meshes (`geometry/polyhedra.ts`).
- **Procedural V-Carve Numeral, Symbol & Normal Atlas Baking** accelerated by an inline zero-dependency WebAssembly kernel (`geometry/numeralAtlas.ts`, `math/wasmKernel.ts`) + zero-dependency binary glTF 2.0 export (`geometry/glbExporter.ts`).
- **48 Procedural Dice Recipes & Localized Entries** (`data/recipes.ts`, `data/entries.ts`) across **6 locales** (`en`, `es`, `de`, `fr`, `zh`, `jp`), organized into **8 Modular Shader Archetypes** (`optical-vessel`, `cellular-craft`, `forged-metal`, `liquid-metal`, `ethereal-smoke`, `veined-mineral`, `iridescent-prism`, `arcane-circuit`) and **19 volumetric interior modes**.
- **Direct WebGPU (WGSL) Shaders & Hardware Instancing** (`shaders/pbrShaders.ts`, `shaders/instancedShaders.ts`, `shaders/palette.ts`, `runtime/gpuBackend.ts`) capable of rendering thousands of dice via a 6 KB uniform palette buffer, with modular async WGSL pipeline specialization (`buildDiceWgsl` + `createRenderPipelineAsync`) for fast startup and high frame rates.
- **Pure Visual Orientation & Loaded-Die Alignment** (`math/orientation.ts`): orient any face/value straight up (+Y) or toward a camera, read top face values from any quaternion, and compute shortest-arc `blendLoadedDieRotation` corrections for server-authoritative rolls.
- **Managed Realizer Runtime** (`runtime/realizer.ts`, `runtime/budget.ts`, `runtime/pool.ts`, `runtime/driver.ts`): `FoundryDiceRealizer` (`IDiceRealizer`) with deterministic tick inputs, hero/instanced budget enforcement, and zero-allocation draw pools.

### What This Package EXPLICITLY EXCLUDES
- **No physics engines** (Rapier, Cannon, Jolt, PhysX, or swarm physics live outside the package).
- **No roll logic, RNG authority, or networking** (the host owns dice outcomes and feeds poses/seeds).
- **No React, Svelte, Vue, or DOM UI chrome** (all interactive studio/viewer code lives strictly in `src/showcase/`).
- **No audio / SFX engines** (presets carry only a `recommendedSound` hint string; audio belongs in the host).

---

## 3. Hard Rules for AI Agents Editing This Package

1. **Strict Package Boundary**:
   - Exported package code lives **only** inside `src/orc-dice-foundry/`.
   - Showcase viewer, physics sandbox, audio foley, matrix grid, and DOM UI live **only** inside `src/showcase/`.
   - Never import from `src/showcase/` inside `src/orc-dice-foundry/`.
2. **Zero Forbidden Runtime APIs Inside `src/orc-dice-foundry/`**:
   - No `Math.random()`, `Date.now()`, or `performance.now()` — all clocks and seeds must be injected by the host.
   - No `as any`, `as unknown`, or double type casts — use strict TypeScript and runtime type guards.
   - No React imports, no Three.js imports, no external CDN/network fetches, and no telemetry/analytics calls.
3. **Shader & GPU Portability Rules**:
   - Never use inverted `smoothstep(hi, lo, x)`; always write `1.0 - smoothstep(lo, hi, x)`.
   - Use `textureSampleLevel` inside non-uniform WGSL control flow, and keep `dpdx`/`dpdy` derivative calls strictly inside uniform control flow.
   - Keep volumetric interiors and surface layers grouped in `VOLUMETRIC_SHADER_BUCKETS` / `SURFACE_SHADER_BUCKETS` via `buildDiceWgsl(...)` so specialized pipelines strip unused dead code and compile rapidly via `createRenderPipelineAsync`.
4. **Non-Destructive Catalog Convention**:
   - Never mutate `data/existing-entries.json` (the 18 read-only `orc-official` baseline slugs).
   - New recipes use `surface.<kebab-name>` and entries use `dice.surface.<kebab-name>` with `pack: "orc-dice-foundry"` and natural translations in all 6 locales (`en`, `es`, `de`, `fr`, `zh`, `jp`).
5. **Required Verification Before Finishing Any Change**:
   - `npx --yes tsx --test src/orc-dice-foundry/tests/*.test.ts` (all 4 test suites must pass)
   - `npm run build:package` (standalone bundle + `.d.ts` must build cleanly)
   - `npm run lint` (`tsc --noEmit` must pass with 0 errors)

---

## 4. Machine-Readable Package Files

When consuming this published web package programmatically or via an AI agent:
- **Public Agent Guide**: `/AGENTS.md` (this file)
- **Package Manifest**: `src/orc-dice-foundry/manifest.json` (or downloadable from the UI Export Bundle modal)
- **Localized Catalog Entries**: `DICE_ENTRIES` (`src/orc-dice-foundry/data/entries.ts`)
- **Procedural Recipes**: `DICE_RECIPES` (`src/orc-dice-foundry/data/recipes.ts`)
- **Integration Guide**: `src/orc-dice-foundry/IMPORT.md`

---

## 5. Privacy, Usage & OpenRollClient Special License

### Privacy Policy (`https://openrollclient.com/privacy`)
- `@orc/dice-foundry` runs **100% locally in the browser** via native WebGPU (WGSL) and inline WebAssembly.
- It collects **zero personal data**, emits **zero telemetry or analytics**, makes **zero external network requests**, and stores **no cookies or tracking identifiers**.
- Full privacy terms for the OpenRollClient ecosystem are published at **[https://openrollclient.com/privacy](https://openrollclient.com/privacy)**.

### License — Open-Source, Non-Commercial Use Only (OpenRollClient Special License)
- This package, its procedural shaders, geometry generators, textures/atlases, recipes, and catalog data are **open source for non-commercial use only**, governed by the **OpenRollClient Special License**.
- **Permitted**: Studying, inspecting, running, modifying, and integrating this package into personal, community, educational, or open-source **non-commercial** tabletop projects, with attribution to **OpenRollClient (`https://openrollclient.com`)** and retention of this license and privacy notice.
- **Not Permitted Without Written Permission**: Commercial use, sale, paid licensing, SaaS/commercial VTT monetization, or redistribution inside commercial products or paid asset packs.
- For commercial licensing inquiries, attribution guidelines, or legal & privacy details, refer to **[https://openrollclient.com](https://openrollclient.com)** and **[https://openrollclient.com/privacy](https://openrollclient.com/privacy)**.
