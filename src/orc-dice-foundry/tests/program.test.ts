import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DICE_APPEAR_EFFECTS,
  DICE_WGSL,
  DICE_WGSL_MINIMAL,
  DIE_TYPES,
  DIE_VERTEX_FLOATS,
  INSTANCED_DICE_WGSL,
  INSTANCED_SHADOW_WGSL,
  INTERIOR_CORES,
  INTERIOR_MODE_INDEX_MAP,
  LABEL_VFX_INDEX_MAP,
  LABEL_VFX_PRESETS,
  LAYER_INDEX_MAP,
  MODEL_PROFILES,
  MODULAR_SHADER_ARCHETYPES,
  MORPH_DELTA_FLOATS,
  ORC_SHADER_PRESETS,
  PALETTE_BUFFER_FLOATS,
  PALETTE_STRIDE_FLOATS,
  SHADOW_WGSL,
  SOLID_ONLY_SURFACE_LAYERS,
  SURFACE_SHADER_BUCKETS,
  TOWER_DIMS,
  TOWER_THEMES,
  TOWER_THEME_BY_ID,
  TRAY_WGSL,
  VOLUMETRIC_SHADER_BUCKETS,
  WIRE_WGSL,
  WebGPURequiredError,
  buildDiceWgsl,
  buildDieGlbBinary,
  buildTowerGeometryBundle,
  buildTrayGeometryBundle,
  createBeveledDieMeshData,
  createCustomVisualPreset,
  createLowPolySwarmDieMeshData,
  generatePortableShaderSnippet,
  getShaderArchetype,
  getShaderArchetypeIndex,
  getSurfaceShaderBucket,
  getTowerTheme,
  getVolumetricShaderBucket,
  packShaderPaletteBuffer,
  resolveDieAppearEffect,
} from '../index';

function assertBalancedWgsl(name: string, src: string): void {
  let curly = 0;
  let paren = 0;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    const next = src[i + 1];
    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (ch === '/' && next === '/') {
      inLineComment = true;
      i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i++;
      continue;
    }
    if (ch === '{') curly++;
    else if (ch === '}') curly--;
    else if (ch === '(') paren++;
    else if (ch === ')') paren--;

    assert.ok(curly >= 0, `${name}: unexpected closing '}' at index ${i}`);
    assert.ok(paren >= 0, `${name}: unexpected closing ')' at index ${i}`);
  }

  assert.equal(curly, 0, `${name}: unbalanced curly braces (delta=${curly})`);
  assert.equal(paren, 0, `${name}: unbalanced parentheses (delta=${paren})`);
  assert.ok(src.includes('@vertex') && src.includes('fn vs_main'), `${name}: must define @vertex fn vs_main`);
  assert.ok(src.includes('@fragment') && src.includes('fn fs_main'), `${name}: must define @fragment fn fs_main`);

  // Verify zero non-WGSL shader syntax tokens leaked into WGSL
  for (const forbidden of ['#version', 'gl_Position', 'dFdx(', 'dFdy(', 'textureLod(']) {
    assert.equal(src.includes(forbidden), false, `${name}: must not contain forbidden token ${forbidden}`);
  }

  // Verify zero W3C WGSL 1.0 reserved words appear as identifiers in code
  const wgslReserved = new Set([
    'NULL', 'Self', 'abstract', 'active', 'alignas', 'alignof', 'as', 'asm', 'asm_fragment',
    'async', 'attribute', 'auto', 'await', 'become', 'binding_array', 'cast', 'catch', 'class',
    'co_await', 'co_return', 'co_yield', 'coherent', 'column_major', 'common', 'compile',
    'compile_fragment', 'concept', 'const_cast', 'consteval', 'constexpr', 'constinit', 'crate',
    'debugger', 'decltype', 'delete', 'demote', 'demote_to_helper', 'do', 'dynamic_cast', 'enum',
    'explicit', 'export', 'extends', 'extern', 'external', 'fallthrough', 'filter', 'final',
    'finally', 'friend', 'from', 'fxgroup', 'get', 'goto', 'groupshared', 'highp', 'impl',
    'implements', 'import', 'inline', 'instanceof', 'interface', 'layout', 'lowp', 'macro',
    'macro_rules', 'match', 'mediump', 'meta', 'mod', 'module', 'move', 'mut', 'mutable',
    'namespace', 'new', 'nil', 'noexcept', 'noinline', 'nointerpolation', 'non_coherent',
    'noncoherent', 'noperspective', 'null', 'nullptr', 'of', 'operator', 'package', 'packoffset',
    'partition', 'pass', 'patch', 'pixelfragment', 'precise', 'precision', 'premerge', 'priv',
    'protected', 'pub', 'public', 'readonly', 'ref', 'regardless', 'register', 'reinterpret_cast',
    'require', 'resource', 'restrict', 'self', 'set', 'shared', 'sizeof', 'smooth', 'snorm',
    'static', 'static_assert', 'static_cast', 'std', 'subroutine', 'super', 'target', 'template',
    'this', 'thread_local', 'throw', 'trait', 'try', 'type', 'typedef', 'typeid', 'typename',
    'typeof', 'union', 'unless', 'unorm', 'unsafe', 'unsized', 'use', 'using', 'varying',
    'virtual', 'volatile', 'wgsl', 'where', 'with', 'writeonly', 'yield',
  ]);
  const codeWithoutComments = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const identRe = /\b([A-Za-z_][A-Za-z0-9_]*)\b/g;
  let idMatch: RegExpExecArray | null;
  while ((idMatch = identRe.exec(codeWithoutComments)) !== null) {
    assert.equal(
      wgslReserved.has(idMatch[1]),
      false,
      `${name}: must not use WGSL reserved keyword "${idMatch[1]}"`,
    );
  }

  // Verify zero inverted smoothstep(hi, lo, ...)
  const invertedSmoothstep = /smoothstep\(\s*(-?[0-9]+\.[0-9]+)\s*,\s*(-?[0-9]+\.[0-9]+)\s*,/g;
  let m: RegExpExecArray | null;
  while ((m = invertedSmoothstep.exec(src)) !== null) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    assert.ok(a < b, `${name}: smoothstep(${a}, ${b}, ...) must have edge0 < edge1`);
  }
}

test('all 56 presets map uniquely into LAYER_INDEX_MAP and cover 8 modular shader archetypes', () => {
  assert.equal(MODULAR_SHADER_ARCHETYPES.length, 8);
  const seenLayers = new Set<number>();

  for (const preset of ORC_SHADER_PRESETS) {
    const layerIdx = LAYER_INDEX_MAP[preset.layer];
    assert.ok(typeof layerIdx === 'number', `preset ${preset.id} mapped in LAYER_INDEX_MAP`);
    assert.equal(seenLayers.has(layerIdx), false, `unique layer index ${layerIdx} for ${preset.id}`);
    seenLayers.add(layerIdx);

    const arch = getShaderArchetype(preset.layer);
    const archIdx = getShaderArchetypeIndex(preset.layer);
    assert.ok(arch && archIdx >= 0 && archIdx < 8);
    assert.ok(arch.layers.includes(preset.layer));
  }

  for (const core of INTERIOR_CORES) {
    if (core.id === 'auto') continue;
    assert.ok(typeof INTERIOR_MODE_INDEX_MAP[core.id] === 'number', `interior ${core.id} mapped`);
  }
  for (const vfx of LABEL_VFX_PRESETS) {
    if (vfx.id === 'auto') continue;
    assert.ok(typeof LABEL_VFX_INDEX_MAP[vfx.id] === 'number', `labelVfx ${vfx.id} mapped`);
  }
});

test('custom preset derivation and 6 KB uniform palette packing produce finite GPU buffers', () => {
  const custom = createCustomVisualPreset('magma', {
    id: 'magma-custom',
    tint: '#ff4400',
    surface: { roughness: 0.2 },
  });
  assert.equal(custom.id, 'magma-custom');
  assert.equal(custom.surface.roughness, 0.2);

  const palette = packShaderPaletteBuffer(ORC_SHADER_PRESETS);
  assert.equal(palette.length, PALETTE_BUFFER_FLOATS);
  for (let i = 0; i < ORC_SHADER_PRESETS.length; i++) {
    const o = i * PALETTE_STRIDE_FLOATS;
    assert.ok(Number.isFinite(palette[o]) && Number.isFinite(palette[o + 7]));
    assert.ok(palette[o + 7] >= 0 && palette[o + 7] < 8);
    assert.ok(Math.abs(palette[o + 3] - ORC_SHADER_PRESETS[i].intensity) < 1e-5);
  }
});

test('pure WebGPU WGSL shaders pass static structural, uniformity, and modular specialization checks', () => {
  for (const [name, src] of [
    ['DICE_WGSL', DICE_WGSL],
    ['DICE_WGSL_MINIMAL', DICE_WGSL_MINIMAL],
    ['TRAY_WGSL', TRAY_WGSL],
    ['SHADOW_WGSL', SHADOW_WGSL],
    ['WIRE_WGSL', WIRE_WGSL],
    ['INSTANCED_DICE_WGSL', INSTANCED_DICE_WGSL],
    ['INSTANCED_SHADOW_WGSL', INSTANCED_SHADOW_WGSL],
  ] as const) {
    assertBalancedWgsl(name, src);
  }

  // Uniformity-safe texture sampling in non-uniform branches of instanced WGSL
  assert.ok(INSTANCED_DICE_WGSL.includes('textureSampleLevel(normalTex'));
  // 1-tap Mikkelsen surface-gradient relief stays inside uniform `if (baseRelief > 0.001)` guard
  assert.ok(DICE_WGSL.includes('if (baseRelief > 0.001)'));
  assert.ok(DICE_WGSL.includes('dpdx(hC)') && DICE_WGSL.includes('dpdy(hC)'));
  // Minimal fallback omits heavy Voronoi/volumetric loops
  assert.equal(DICE_WGSL_MINIMAL.includes('orcVoronoi3'), false);
  assert.equal(DICE_WGSL_MINIMAL.includes('evalVolumetricInterior'), false);

  // Fast base solid WGSL build strips volumetric interior, relief, and Voronoi completely
  const solid0 = buildDiceWgsl(0, 0, 0, 0);
  assertBalancedWgsl('buildDiceWgsl(0,0,0,0)', solid0);
  assert.equal(solid0.includes('fn evalVolumetricInterior'), false, 'solid0 strips volumetric interior');
  assert.equal(solid0.includes('fn evalSurfaceHeight'), false, 'solid0 strips surface relief');
  assert.equal(solid0.includes('fn orcVoronoi3'), false, 'solid0 strips orcVoronoi3');
  assert.ok(solid0.length < DICE_WGSL.length * 0.35, 'solid0 is drastically smaller than uber DICE_WGSL');

  // Verify all 5 surface buckets and all 5 volumetric buckets specialize cleanly
  assert.equal(SURFACE_SHADER_BUCKETS.length, 5);
  for (let b = 0; b < SURFACE_SHADER_BUCKETS.length; b++) {
    const [sLo, sHi] = SURFACE_SHADER_BUCKETS[b];
    const wgsl = buildDiceWgsl(0, 0, sLo, sHi, false);
    assertBalancedWgsl(`surface-bucket-${b}[${sLo}..${sHi}]`, wgsl);
    assert.equal(wgsl.includes('fn evalVolumetricInterior'), false);
    assert.ok(wgsl.length < DICE_WGSL.length * 0.5, `surface bucket ${b} trims dead code`);
  }
  for (let layer = 0; layer <= 55; layer++) {
    const bucket = getSurfaceShaderBucket(layer);
    assert.ok(bucket >= 0 && bucket < SURFACE_SHADER_BUCKETS.length);
    const [lo, hi] = SURFACE_SHADER_BUCKETS[bucket];
    assert.ok(layer >= lo && layer <= hi);
  }

  assert.equal(VOLUMETRIC_SHADER_BUCKETS.length, 5);
  for (let b = 1; b < VOLUMETRIC_SHADER_BUCKETS.length; b++) {
    const [vLo, vHi] = VOLUMETRIC_SHADER_BUCKETS[b];
    const wgsl = buildDiceWgsl(vLo, vHi, 0, 55, true);
    assertBalancedWgsl(`vol-bucket-${b}[${vLo}..${vHi}]`, wgsl);
    assert.ok(wgsl.includes('fn evalVolumetricInterior'));
    // Solid-only surface layers (e.g., magma/runestone/bone/wood) must be omitted in volSurfOnly mode
    for (const solidLayer of SOLID_ONLY_SURFACE_LAYERS) {
      assert.equal(
        new RegExp(`\\blayer\\s*==\\s*${solidLayer}\\b`).test(wgsl),
        false,
        `vol-bucket-${b} strips solid-only layer ${solidLayer}`,
      );
    }
  }
  for (let mode = 0; mode <= 18; mode++) {
    const bucket = getVolumetricShaderBucket(mode);
    assert.ok(bucket >= 0 && bucket < VOLUMETRIC_SHADER_BUCKETS.length);
    const [lo, hi] = VOLUMETRIC_SHADER_BUCKETS[bucket];
    assert.ok(mode >= lo && mode <= hi);
  }

  // Exact single-preset specialization (e.g. dragon-heart layer 33, mode 10)
  const exact = buildDiceWgsl(10, 10, 33, 33, false);
  assertBalancedWgsl('exact-dragon-heart', exact);
  assert.ok(/\bmode\s*==\s*10\b/.test(exact), 'exact build keeps volumetric mode 10');
  assert.equal(/\bmode\s*==\s*1\b/.test(exact), false, 'exact build strips unrelated volumetric mode 1');
  assert.equal(exact.includes('fn evalMagmaBasalt'), false, 'exact build dead-code-strips unused evalMagmaBasalt');

  // Portable snippet and WebGPURequiredError contract
  const snippet = generatePortableShaderSnippet(ORC_SHADER_PRESETS[0], '#5a000d', '#1c0104', '#ff2a40', 0.8, [3, 0.4]);
  assert.ok(snippet.includes('WebGPU WGSL'));
  const err = new WebGPURequiredError('No adapter');
  assert.equal(err.name, 'WebGPURequiredError');
  assert.equal(err.message, 'No adapter');
});

test('beveled geometry builder (9 profiles x 7 polyhedra), low-poly LOD, and binary GLB 2.0 export succeed', () => {
  assert.equal(MODEL_PROFILES.length, 9);
  for (const profile of MODEL_PROFILES) {
    for (const dieType of DIE_TYPES) {
      const mesh = createBeveledDieMeshData(dieType, profile.id, 1.0);
      assert.ok(mesh.vertexCount > 0);
      assert.equal(mesh.vertices.length, mesh.vertexCount * DIE_VERTEX_FLOATS);
      assert.ok(mesh.faceVertexCount > 0 && mesh.bevelVertexCount > 0);
    }
  }

  const d20Lod = createLowPolySwarmDieMeshData('d20', 1.0);
  assert.equal(d20Lod.vertexCount, 60, 'D20 low-poly LOD has exactly 20 triangles = 60 vertices');

  const d20 = createBeveledDieMeshData('d20', 'soft-blend', 1.0);
  const glb = buildDieGlbBinary(d20, { baseColorRgb: [0.5, 0.2, 0.2], metallic: 0.1, roughness: 0.3 });
  const dv = new DataView(glb);
  assert.equal(dv.getUint32(0, true), 0x46546c67, 'glTF magic');
  assert.equal(dv.getUint32(4, true), 2, 'glTF v2');
  assert.equal(dv.getUint32(8, true), glb.byteLength);
  assert.equal(dv.getUint32(16, true), 0x4e4f534a, 'JSON chunk');
});

test('all 56 presets resolve to 8 style-matched appear/disappear shader modes and AAA Gyroid SDF WGSL paths', () => {
  assert.equal(DICE_APPEAR_EFFECTS.length, 8);
  const modeSet = new Set<number>();
  for (const eff of DICE_APPEAR_EFFECTS) {
    assert.ok(eff.shaderMode >= 0 && eff.shaderMode < 8);
    assert.ok(eff.appearDurationSec > 0.3 && eff.appearDurationSec < 2.5);
    assert.ok(eff.disappearDurationSec > 0.2 && eff.disappearDurationSec < 2.5);
    modeSet.add(eff.shaderMode);
  }
  assert.equal(modeSet.size, 8, 'all 8 appear effects use distinct shaderMode indices');

  const usedEffects = new Set<string>();
  for (const preset of ORC_SHADER_PRESETS) {
    const resolvedId = resolveDieAppearEffect(preset.layer);
    const spec = DICE_APPEAR_EFFECTS.find((e) => e.id === resolvedId);
    assert.ok(spec && spec.shaderMode >= 0 && spec.shaderMode < 8);
    usedEffects.add(resolvedId);
  }
  assert.equal(usedEffects.size, 8, 'all 8 appear shader modes are represented across the 56 presets');

  assert.ok(DICE_WGSL.includes('appearCtrl'), 'DICE_WGSL supports per-die appearCtrl uniform');
  assert.ok(DICE_WGSL.includes('fn orcGyroid3'), 'DICE_WGSL uses fast analytical 3D Gyroid SDF');
  assert.ok(DICE_WGSL.includes('if (trans < 0.04)'), 'DICE_WGSL uses early transmittance raymarch exit');
  assert.ok(INSTANCED_DICE_WGSL.includes('swarmAppear'), 'INSTANCED_DICE_WGSL supports swarmAppear uniform');
  assert.ok(INSTANCED_DICE_WGSL.includes('fn instGyroid3'), 'INSTANCED_DICE_WGSL uses fast analytical Gyroid SDF');
  assert.ok(TRAY_WGSL.includes('trayAnim'), 'TRAY_WGSL supports mat/tower trayAnim uniform');
  assert.ok(TRAY_WGSL.includes('trayMorph'), 'TRAY_WGSL supports GPU blend-shape trayMorph uniform');
  assert.ok(TRAY_WGSL.includes('fn trayGyroid3'), 'TRAY_WGSL uses fast analytical Gyroid velvet weave');
  assert.ok(TRAY_WGSL.includes('themeGlow: vec4<f32>'), 'TRAY_WGSL exposes 48-byte themed material uniforms');
});

test('reworked Frost, Spectral Dagger, Cathedral Glass, Opal Prism, and opaque Blend-Shape Velvet Mat invariants hold', () => {
  // 1. Frost (layer 3, mode 5) & Spectral Dagger (layer 6, mode 2) must never execute heavy orcVoronoi3
  const frostWgsl = buildDiceWgsl(5, 5, 3, 3, false);
  assertBalancedWgsl('exact-frost', frostWgsl);
  assert.equal(frostWgsl.includes('orcVoronoi3('), false, 'Frost must not use Voronoi cell-wall fishnet');

  const spectralWgsl = buildDiceWgsl(2, 2, 6, 6, false);
  assertBalancedWgsl('exact-spectral-dagger', spectralWgsl);
  assert.equal(spectralWgsl.includes('orcVoronoi3('), false, 'Spectral Dagger must not call heavy orcVoronoi3');

  // 2. Cathedral Glass (layer 47) uses face-projected stained glass rose/quarry helper
  const cathedralWgsl = buildDiceWgsl(0, 0, 47, 47, false);
  assertBalancedWgsl('exact-cathedral-glass', cathedralWgsl);
  assert.ok(cathedralWgsl.includes('evalCathedralWindow('), 'Cathedral Glass uses evalCathedralWindow');

  // 3. Opal Prism (layer 19, mode 5) uses thin-film iridescence and zero voxel floor(q) seams
  const opalWgsl = buildDiceWgsl(5, 5, 19, 19, false);
  assertBalancedWgsl('exact-opal-prism', opalWgsl);
  assert.ok(opalWgsl.includes('evalThinFilmIrid('), 'Opal Prism uses thin-film iridescence');
  assert.equal(opalWgsl.includes('floor(q)'), false, 'Opal Prism must not have voxel floor(q) seams');

  // 4. Velvet Mat fragment shader stays opaque (discard strictly gated to isTower or reveal <= 0.002)
  const fsStart = TRAY_WGSL.indexOf('fn fs_main');
  const fsBody = TRAY_WGSL.slice(fsStart).replace(/\/\/.*$/gm, '');
  const discardMatches = [...fsBody.matchAll(/\bdiscard\s*;/g)];
  assert.ok(discardMatches.length <= 2, 'TRAY_WGSL has at most 2 discard guards (hidden <=0.002 and tower summon)');
  const revealBlockIdx = fsBody.indexOf('if (reveal < 0.998)');
  assert.ok(revealBlockIdx > 0, 'TRAY_WGSL reveal block found');
  const towerIfIdx = fsBody.indexOf('if (isTower)', revealBlockIdx);
  const matElseIdx = fsBody.indexOf('} else {', towerIfIdx);
  const matElseEnd = fsBody.indexOf('if (flash > 0.01)', matElseIdx);
  assert.ok(matElseIdx > towerIfIdx && matElseEnd > matElseIdx);
  const matBranch = fsBody.slice(matElseIdx, matElseEnd);
  assert.equal(/\bdiscard\b/.test(matBranch), false, 'Velvet mat branch must never discard opaque fragments');

  // 5. Velvet Mat geometry bundle bakes watertight finite 16-float GPU blend shapes and flattens walls at openFlat=1
  const tray = buildTrayGeometryBundle();
  for (const [label, mesh] of [
    ['feltMesh', tray.feltMesh],
    ['woodMesh', tray.woodMesh],
    ['brassMesh', tray.brassMesh],
  ] as const) {
    assert.ok(mesh.morphDeltas, `${label} includes baked morphDeltas`);
    assert.equal(
      mesh.morphDeltas.length,
      mesh.vertexCount * MORPH_DELTA_FLOATS,
      `${label} morphDeltas length = vertexCount * 16`,
    );
    for (let i = 0; i < mesh.morphDeltas.length; i++) {
      assert.ok(Number.isFinite(mesh.morphDeltas[i]), `${label} morphDeltas[${i}] is finite`);
    }
  }
  // Check that elevated inner velvet wall vertices fold smoothly down near y ≈ 0 when openFlat = 1
  let checkedWallVerts = 0;
  const feltVerts = tray.feltMesh.vertices;
  const feltDeltas = tray.feltMesh.morphDeltas!;
  for (let v = 0; v < tray.feltMesh.vertexCount; v++) {
    const baseY = feltVerts[v * 8 + 1];
    if (baseY > 0.8) {
      const flatY = baseY + feltDeltas[v * MORPH_DELTA_FLOATS + 1];
      assert.ok(Math.abs(flatY) < 0.25, `velvet wall vertex ${v} unfolds flat near y=0 (got ${flatY.toFixed(3)})`);
      checkedWallVerts++;
    }
  }
  assert.ok(checkedWallVerts > 100, `verified ${checkedWallVerts} subdivided velvet wall vertices unfold flat`);
});

test('3D Dice Tower geometry bundle enforces jam-free architectural clearances and valid meshes', () => {
  const tower = buildTowerGeometryBundle();
  assert.ok(tower.feltMesh.vertexCount > 100, 'tower felt mesh has substantial vertices');
  assert.ok(tower.woodMesh.vertexCount > 200, 'tower frame mesh has substantial vertices');
  assert.ok(tower.brassMesh.vertexCount > 60, 'tower hardware mesh has substantial vertices');
  assert.equal(tower.feltMesh.vertices.length, tower.feltMesh.vertexCount * 8);
  assert.equal(tower.woodMesh.vertices.length, tower.woodMesh.vertexCount * 8);
  assert.equal(tower.brassMesh.vertices.length, tower.brassMesh.vertexCount * 8);

  for (const [label, arr] of [
    ['feltMesh', tower.feltMesh.vertices],
    ['woodMesh', tower.woodMesh.vertices],
    ['brassMesh', tower.brassMesh.vertices],
  ] as const) {
    for (let i = 0; i < arr.length; i += 8) {
      assert.ok(Number.isFinite(arr[i]) && Number.isFinite(arr[i + 1]) && Number.isFinite(arr[i + 2]), `${label} finite pos`);
      const nLen = Math.hypot(arr[i + 3], arr[i + 4], arr[i + 5]);
      assert.ok(nLen > 0.9 && nLen < 1.1, `${label} unit normal`);
    }
  }

  // Jam-free architectural clearance invariants (exceeding max d20 diameter ~2.12 at 1.06x scale)
  const shaftWidth = TOWER_DIMS.shaftHalfW * 2;
  const shaftDepth = TOWER_DIMS.shaftZFront - TOWER_DIMS.shaftZBack;
  assert.ok(shaftWidth >= 4.6, `shaft clear width (${shaftWidth}) must allow multi-die tumble side-by-side`);
  assert.ok(shaftDepth >= 4.0, `shaft clear depth (${shaftDepth}) must allow generous drop slots`);
  assert.ok(TOWER_DIMS.exitArchHeight >= 2.8, `exit arch height (${TOWER_DIMS.exitArchHeight}) must clear tumbling d20`);
  assert.ok(TOWER_DIMS.exitArchHalfW * 2 >= 4.4, 'exit arch width prevents side-by-side wedge');

  assert.equal(TOWER_DIMS.baffles.length, 3, 'tower has 3 staggered interior baffles');
  const [b0, b1, b2] = TOWER_DIMS.baffles;
  assert.ok(b0.y0 > b1.y0 && b1.y0 > b2.y0, 'baffles descend monotonically');
  assert.equal(b0.anchor, 'back');
  assert.equal(b1.anchor, 'front');
  assert.equal(b2.anchor, 'back');

  // Drop-slot gap from each upper baffle lip to opposite wall >= 2.25
  const slot0 = TOWER_DIMS.shaftZFront - b0.z1;
  const slot1 = b1.z1 - TOWER_DIMS.shaftZBack;
  assert.ok(slot0 >= 2.25, `baffle 0 drop slot (${slot0.toFixed(2)}) must exceed d20 diameter`);
  assert.ok(slot1 >= 2.25, `baffle 1 drop slot (${slot1.toFixed(2)}) must exceed d20 diameter`);
  // Zero horizontal Z-overlap between upper baffles 0 & 1
  assert.ok(b0.z1 < b1.z1, `upper baffles must have zero Z-overlap (b0.z1=${b0.z1}, b1.z1=${b1.z1})`);
  // Steep self-clearing slope >= 38 deg on every baffle
  for (let i = 0; i < TOWER_DIMS.baffles.length; i++) {
    const b = TOWER_DIMS.baffles[i];
    const slopeDeg = (Math.atan2(Math.abs(b.y0 - b.y1), Math.abs(b.z1 - b.z0)) * 180) / Math.PI;
    assert.ok(slopeDeg >= 38, `baffle ${i} slope (${slopeDeg.toFixed(1)}°) must be >= 38° for self-clearing`);
  }
});

test('6 genre TOWER_THEMES registry entries have distinct patternIds and valid paired dice', () => {
  assert.equal(TOWER_THEMES.length, 6, '6 genre tower & mat themes');
  assert.equal(TOWER_THEME_BY_ID.size, 6);
  const presetIds = new Set(ORC_SHADER_PRESETS.map((p) => p.id));
  const patternIds = new Set<number>();

  for (const theme of TOWER_THEMES) {
    assert.equal(patternIds.has(theme.patternId), false, `unique patternId ${theme.patternId}`);
    patternIds.add(theme.patternId);
    assert.ok(theme.recommendedDiceIds.length >= 2, `${theme.id} provides recommended dice`);
    for (const dieId of theme.recommendedDiceIds) {
      assert.ok(presetIds.has(dieId), `${theme.id} recommended die "${dieId}" exists in ORC_SHADER_PRESETS`);
    }
  }
  assert.equal(getTowerTheme('unknown-theme').id, 'royal-velvet');
  assert.equal(getTowerTheme('eldritch-horror').patternId, 1);
  assert.equal(getTowerTheme('steampunk-brass').patternId, 4);
});

test('WebGPU bind group layouts grant VERTEX | FRAGMENT visibility and 48-byte TrayUniforms buffer size', async () => {
  const { readFileSync } = await import('node:fs');
  const { resolve } = await import('node:path');
  const gpuSrc = readFileSync(resolve(process.cwd(), 'src/orc-dice-foundry/runtime/gpuBackend.ts'), 'utf8');
  const instVsSection = INSTANCED_DICE_WGSL.slice(
    INSTANCED_DICE_WGSL.indexOf('fn vs_main'),
    INSTANCED_DICE_WGSL.indexOf('fn fs_main'),
  );
  if (instVsSection.includes('palette.')) {
    const palBlock = gpuSrc.slice(gpuSrc.indexOf('const paletteBgl'), gpuSrc.indexOf('const dicePipelineLayout'));
    assert.ok(
      palBlock.includes('GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT'),
      'paletteBgl must include GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT when vs_main reads palette',
    );
  }
  const trayMatBlock = gpuSrc.slice(gpuSrc.indexOf('const makeTrayMatBg'), gpuSrc.indexOf('const defaultTheme'));
  assert.ok(trayMatBlock.includes('size: 48'), 'makeTrayMatBg must allocate 48-byte uniform buffer for TrayUniforms');
});

test('volumetric interior WGSL never multiplies time t by agitation (zero phase whiplash while rolling)', () => {
  const volStart = DICE_WGSL.indexOf('fn evalVolumetricInterior');
  const volEnd = DICE_WGSL.indexOf('// @VOL_SECTION_END');
  assert.ok(volStart > 0 && volEnd > volStart, 'evalVolumetricInterior section found');
  const volSrc = DICE_WGSL.slice(volStart, volEnd);

  // Never multiply elapsed time `t` by a parenthesized or select() expression containing `agitation`
  const whiplashPatterns = [
    /\bt\s*\*\s*\([^;\n]*\bagitation\b/g,
    /\bt\s*\*\s*select\([^;\n]*\bagitation\b/g,
    /\bswirlSpeed\s*=\s*[^;\n]*\bagitation\b/g,
    /\bt\s*\*\s*bSpeed\s*\+\s*agitation\b/g,
  ];
  for (const rx of whiplashPatterns) {
    const match = volSrc.match(rx);
    assert.equal(match, null, `volumetric WGSL must not multiply time by agitation: matched ${match?.[0]}`);
  }

  // Camera-facing volumetric interiors must use worldZLoc fallback instead of die-local vec3(0, 0, 1)
  assert.ok(volSrc.includes('let worldZLoc = normalize('), 'worldZLoc fallback defined');
  assert.equal(
    /select\(\s*gravUp\s*,\s*vec3<f32>\(0\.0,\s*0\.0,\s*1\.0\)/.test(volSrc),
    false,
    'camera-aligned interiors must not snap to die-local +Z pole while tumbling',
  );
});

