# `@orc/dice-foundry`

Reusable, physics-agnostic, UI-agnostic, and audio-agnostic 3D dice visuals package built for **[OpenRollClient](https://openrollclient.com)** (`packId: "orc-dice-foundry"`).

It contains **only visual dice concerns** — polyhedral geometry, procedural V-carve numeral/decal/normal atlas baking, modular WGSL PBR + volumetric shaders, hardware-instanced multi-thousand-die pipelines, loaded-die visual alignment utilities, visual draw budgets, and the `FoundryDiceRealizer` runtime. Physics, roll authority, networking, audio, and UI belong in host applications or separate ORC packages.

---

## Package Counts

| Category | Count | Details |
| --- | ---: | --- |
| Polyhedra | **7** | `d4`, `d6`, `d8`, `d10`, `d100`, `d12`, `d20` |
| Bevel & Edge Profiles | **9** | `standard`, `soft-blend`, `pillow`, `sharp`, `relic`, `tumbled`, `gemcut`, `monolith`, `cathedral` |
| Procedural Recipes / Presets | **48** | 18 official ORC surfaces + 30 Foundry originals (`surface.<id>`) |
| Localized Catalog Entries | **48** | `dice.surface.<id>` across **6 locales** (`en`, `es`, `de`, `fr`, `zh`, `jp`) |
| Modular Shader Archetypes | **8** | `optical-vessel`, `cellular-craft`, `forged-metal`, `liquid-metal`, `ethereal-smoke`, `veined-mineral`, `iridescent-prism`, `arcane-circuit` |
| Volumetric Interiors | **19** | `solid` + 18 3D raymarched interiors across **5** async-specialized WGSL shader buckets |
| Label VFX / Decals / Inks / Symbols | **6 / 4 / 5 / 4** | Animated numeral VFX, engraving styles, ink finishes, symbol packs |
| Runtime Dependencies | **0** | Pure TypeScript + native WebGPU (WGSL) + inline WASM kernel (`@webgpu/types` optional peer) |

---

## Folder Layout

```text
src/orc-dice-foundry/
  README.md                  # Package overview & API summary
  IMPORT.md                  # Step-by-step integration into OpenRollClient front/core
  AGENTS.md                  # Instructions for AI agents, OpenRollClient context, privacy & license
  manifest.json              # Machine-readable package metadata, counts, budgets, recipes
  package.json               # Standalone ESM package definition (zero runtime deps)
  index.ts                   # Public barrel (zero React, DOM UI, physics, or audio)
  contracts/types.ts         # ORC-aligned contracts, enums, realizer & pose interfaces
  data/
    existing-entries.json    # Read-only snapshot of the 18 official ORC entries
    presets.ts               # Canonical presets, profiles, archetypes, ORC die spec builder
    recipes.ts               # All 48 dice recipes as pure data
    entries.ts               # All 48 localized IDiceEntry records (6 locales)
    compatibility.ts         # Non-destructive legacy ORC slug -> recipe mappings
    catalog.ts               # Typed lookups, filters, catalog validation, manifest builder
  geometry/                  # Polyhedra + LOD meshes, tray buffers, WASM V-carve atlas, GLB 2.0
  math/                      # Deterministic mat4/quat/ray/frustum, orientation & loaded-die tools, inline WASM
  shaders/                   # Direct WGSL PBR + modular 5-bucket volumetric + instanced shaders & palette compiler
  runtime/                   # Budget tracker, zero-alloc pool, deterministic driver, pure WebGPU backend, realizer
  tests/                     # data, deterministic, budget, and program invariant suites
```

---

## Running & Building (In This Repo)

```bash
# Run all package unit & invariant tests
npx --yes tsx --test src/orc-dice-foundry/tests/*.test.ts

# Build standalone @orc/dice-foundry ESM bundle + TypeScript declarations
npm run build:package

# Run the interactive showcase viewer (src/showcase/, excluded from package)
npm run dev
```

---

## Quick Usage

```ts
import {
  createFoundryDiceRealizer,
  EDiceQualityTier,
  quaternionForValueUp,
} from '@orc/dice-foundry';

const realizer = await createFoundryDiceRealizer(canvas);
realizer.resize(canvas.clientWidth, canvas.clientHeight, window.devicePixelRatio);

realizer.spawn({
  id: 'hero-d20',
  dieType: 'd20',
  recipeOrPreset: 'surface.dragon-heart',
  position: [0, 0.8, 0],
  quaternion: quaternionForValueUp('d20', 20),
  loadedTargetValue: 20,
  loadedBlendAlpha: 1,
});

// Inside host render loop with host-owned clock & camera:
realizer.tick({ seconds: hostSeconds, dt: hostDt, motion: 1, quality: EDiceQualityTier.Balanced });
realizer.render({ viewProj, cameraPos });
```

See **`IMPORT.md`** for exact OpenRollClient integration steps and **`AGENTS.md`** for AI-agent rules, privacy, and licensing.

---

## License & Privacy

**Open-source for non-commercial use only** under the **OpenRollClient Special License**.
See **`AGENTS.md`** and **[openrollclient.com/privacy](https://openrollclient.com/privacy)** for full privacy and usage terms.
