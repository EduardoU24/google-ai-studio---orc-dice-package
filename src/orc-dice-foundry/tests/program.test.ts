import test from 'node:test';
import assert from 'node:assert/strict';
import {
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
  ORC_SHADER_PRESETS,
  PALETTE_BUFFER_FLOATS,
  PALETTE_STRIDE_FLOATS,
  SHADOW_WGSL,
  SOLID_ONLY_SURFACE_LAYERS,
  SURFACE_SHADER_BUCKETS,
  TRAY_WGSL,
  VOLUMETRIC_SHADER_BUCKETS,
  WIRE_WGSL,
  WebGPURequiredError,
  buildDiceWgsl,
  buildDieGlbBinary,
  createBeveledDieMeshData,
  createCustomVisualPreset,
  createLowPolySwarmDieMeshData,
  generatePortableShaderSnippet,
  getShaderArchetype,
  getShaderArchetypeIndex,
  getSurfaceShaderBucket,
  getVolumetricShaderBucket,
  packShaderPaletteBuffer,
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

test('all 48 presets map uniquely into LAYER_INDEX_MAP and cover 8 modular shader archetypes', () => {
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
  for (let layer = 0; layer <= 47; layer++) {
    const bucket = getSurfaceShaderBucket(layer);
    assert.ok(bucket >= 0 && bucket < SURFACE_SHADER_BUCKETS.length);
    const [lo, hi] = SURFACE_SHADER_BUCKETS[bucket];
    assert.ok(layer >= lo && layer <= hi);
  }

  assert.equal(VOLUMETRIC_SHADER_BUCKETS.length, 5);
  for (let b = 1; b < VOLUMETRIC_SHADER_BUCKETS.length; b++) {
    const [vLo, vHi] = VOLUMETRIC_SHADER_BUCKETS[b];
    const wgsl = buildDiceWgsl(vLo, vHi, 0, 47, true);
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
