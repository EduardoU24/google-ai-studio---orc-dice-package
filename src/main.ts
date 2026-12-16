/**
 * Direct JS/TS entry point — Zero React, Zero Three.js.
 * Boots WASM physics, custom WASM compute kernel, Direct WebGPU, and direct DOM studio UI.
 */

import './index.css';
import { mountStudioApp } from './showcase/ui/studioApp';

const root = document.getElementById('root');
if (root) {
  mountStudioApp(root);
}
