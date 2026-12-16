import path from 'path';
import { defineConfig } from 'vite';

/**
 * Standalone library build for `@orc/dice-foundry`.
 * Bundles ONLY `src/orc-dice-foundry/` (contracts, data, catalog, geometry,
 * math/orientation, inline WASM kernel, WGSL/GLSL shaders, palette compiler,
 * budget/pool/driver, GPU backend, and FoundryDiceRealizer).
 *
 * Strictly excludes `src/showcase/` (DOM UI, Rapier physics, swarm sandbox, audio)
 * and all test files.
 */
export default defineConfig({
  build: {
    outDir: 'dist-package',
    emptyOutDir: true,
    sourcemap: true,
    lib: {
      entry: path.resolve(import.meta.dirname, 'src/orc-dice-foundry/index.ts'),
      name: 'OrcDiceFoundry',
      formats: ['es'],
      fileName: () => 'index.js',
    },
    rollupOptions: {
      external: ['@dimforge/rapier3d-compat'],
    },
  },
});
