import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DICE_COMPATIBILITY_MAPPINGS,
  DICE_ENTRIES,
  DICE_RECIPES,
  EXISTING_ORC_ENTRIES,
  INTERIOR_CORES,
  LABEL_VFX_PRESETS,
  ORC_MATERIAL_PRESETS,
  ORC_SHADER_PRESETS,
  PACK_ID,
  buildDiceManifest,
  buildOrcDieSpec,
  buildOrcFaceManifest,
  filterEntriesByArchetype,
  filterFeaturedRecipes,
  filterVolumetricEntries,
  generateAntigravityPackagingPrompt,
  getEntryBySlug,
  getRecipeById,
  parseDiceNotation,
  resolveDiceRecipe,
  resolveFaceDisplaySymbol,
  resolveLegacySlugMapping,
  resolveShaderInterior,
  resolveShaderLabelVfx,
  validateDiceCatalog,
} from '../index';

test('catalog validation passes with 56 unique recipes, 56 namespaced entries, and 6 populated locales', () => {
  const report = validateDiceCatalog();
  assert.equal(report.valid, true, `catalog errors: ${report.errors.join('; ')}`);

  assert.equal(ORC_SHADER_PRESETS.length, 56, '56 shader presets');
  assert.equal(DICE_RECIPES.length, 56, '56 dice recipes');
  assert.equal(DICE_ENTRIES.length, 56, '56 localized catalog entries');
  assert.equal(EXISTING_ORC_ENTRIES.length, 18, '18 read-only orc-official snapshot entries');
  assert.equal(DICE_COMPATIBILITY_MAPPINGS.length, 18, '18 non-destructive legacy mappings');

  const officialSlugs = new Set(EXISTING_ORC_ENTRIES.map((e) => e.slug));
  for (const entry of DICE_ENTRIES) {
    assert.equal(entry.pack, PACK_ID);
    assert.ok(entry.slug.startsWith('dice.surface.'), `${entry.slug} uses dice.surface.* namespace`);
    assert.equal(officialSlugs.has(entry.slug), false, `${entry.slug} never collides with official slugs`);
    assert.ok(entry.contents.includes('WGSL'), `${entry.slug} has CueNotes contents`);
    assert.ok(getRecipeById(entry.recipeId), `${entry.slug} recipe exists`);
    assert.equal(getEntryBySlug(entry.slug)?.slug, entry.slug);
    assert.equal(resolveDiceRecipe(entry.slug)?.id, entry.recipeId);
    assert.equal(resolveDiceRecipe(entry.presetId)?.id, entry.recipeId);

    for (const loc of ['en', 'es', 'de', 'fr', 'zh', 'jp'] as const) {
      assert.ok(entry.name[loc].trim().length > 0, `${entry.slug} name.${loc}`);
      assert.ok(entry.desc[loc].trim().length > 0, `${entry.slug} desc.${loc}`);
    }
  }

  for (const existing of EXISTING_ORC_ENTRIES) {
    assert.equal(existing.pack, 'orc-official');
    const mapping = resolveLegacySlugMapping(existing.slug);
    assert.ok(mapping, `compatibility mapping exists for official slug ${existing.slug}`);
    assert.ok(getRecipeById(mapping.recommendedRecipeId), `recommended recipe exists for ${existing.slug}`);
  }

  assert.ok(filterFeaturedRecipes().length >= 20, 'at least 20 featured showcase recipes');
  assert.ok(filterVolumetricEntries().length >= 25, 'volumetric interior recipes present');
  assert.ok(filterEntriesByArchetype('optical-vessel').length >= 10, 'optical-vessel entries filterable');
});

test('manifest.json on disk matches buildDiceManifest() counts and recipe list exactly', () => {
  const manifestPath = path.resolve(import.meta.dirname, '..', 'manifest.json');
  const onDisk = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const live = buildDiceManifest();
  assert.deepEqual(onDisk, live, 'manifest.json matches generated metadata');
});

test('volumetric interior resolution, label VFX, symbol packs, and ORC die spec export remain deterministic', () => {
  assert.equal(INTERIOR_CORES.filter((c) => c.id !== 'auto').length, 19);
  assert.equal(LABEL_VFX_PRESETS.filter((v) => v.id !== 'auto').length, 6);

  assert.equal(resolveShaderInterior('blood-glass').mode, 'liquid');
  assert.equal(resolveShaderInterior('mana-elixir').mode, 'liquid');
  assert.equal(resolveShaderInterior('venom-vial').mode, 'liquid');
  assert.equal(resolveShaderInterior('dragon-heart').mode, 'dragon-heart');
  assert.equal(resolveShaderInterior('abyssal').mode, 'constellation');
  assert.equal(resolveShaderInterior('abyssal-veil').mode, 'constellation');
  assert.equal(resolveShaderInterior('deep-space').mode, 'deep-space');
  assert.equal(resolveShaderInterior('sakura-glass').mode, 'sakura-petals');
  assert.equal(resolveShaderInterior('aurora-borealis').mode, 'aurora');
  assert.equal(resolveShaderInterior('phoenix-feather').mode, 'phoenix-plume');
  assert.equal(resolveShaderInterior('abyssal-jelly').mode, 'jellyfish');
  assert.equal(resolveShaderInterior('stained-cathedral').mode, 'solid');
  assert.equal(resolveShaderInterior('eldritch-grimoire').mode, 'nebula-gas');
  assert.equal(resolveShaderInterior('noir-cipher').mode, 'solid');
  assert.equal(resolveShaderInterior('aether-paladin').mode, 'arcane-core');
  assert.equal(resolveShaderInterior('aether-boiler').mode, 'clockwork');
  assert.equal(resolveShaderInterior('ethereal-wisp').mode, 'nebula-gas');
  assert.equal(resolveShaderInterior('opal-prism').mode, 'glacial-prism');
  assert.equal(resolveShaderInterior('sakura-pearl').mode, 'glacial-prism');
  assert.equal(resolveShaderInterior('mother-of-pearl').mode, 'solid');
  assert.equal(resolveShaderInterior('abalone-shell').mode, 'solid');
  for (const id of ['ethereal-wisp', 'mother-of-pearl', 'abalone-shell', 'sakura-pearl']) {
    assert.ok(ORC_SHADER_PRESETS.some((p) => p.id === id), `preset ${id} exists`);
    assert.ok(resolveDiceRecipe(id), `recipe ${id} resolves`);
  }

  assert.ok(resolveShaderInterior('mana-elixir').viscosity < resolveShaderInterior('blood-glass').viscosity);
  assert.ok(resolveShaderInterior('blood-glass').viscosity < resolveShaderInterior('venom-vial').viscosity);
  assert.ok(resolveShaderInterior('venom-vial').viscosity < resolveShaderInterior('amber-fossil').viscosity);

  assert.equal(resolveShaderLabelVfx('liquid-mercury'), 'none');
  assert.equal(resolveShaderLabelVfx('mercury-cyber'), 'electric-arc');
  assert.equal(resolveShaderLabelVfx('widow-crimson'), 'molten-ember');
  assert.equal(resolveShaderLabelVfx('eldritch-grimoire'), 'void-shimmer');
  assert.equal(resolveShaderLabelVfx('noir-cipher'), 'molten-ember');
  assert.equal(resolveShaderLabelVfx('aether-paladin'), 'arcane-pulse');
  assert.equal(resolveShaderLabelVfx('aether-boiler'), 'molten-ember');

  const critMax = resolveFaceDisplaySymbol('d20', 0, 20, '20', 20, 'crit-emblems');
  assert.equal(critMax.symbol, '👑');
  assert.equal(critMax.isCustomDecal, true);

  const customOverride = resolveFaceDisplaySymbol('d20', 5, 11, '11', 20, 'numerals', { '5': '🐉' });
  assert.equal(customOverride.symbol, '🐉');
  assert.equal(customOverride.isCustomDecal, true);

  const manifest = buildOrcFaceManifest('d20', 'monolith', 1.0);
  assert.equal(manifest.version, 1);
  assert.equal(manifest.sides, 20);
  assert.equal(manifest.faces.length, 20);

  const parsed = parseDiceNotation('2d20+1d8+5');
  assert.equal(parsed.terms.length, 2);
  assert.equal(parsed.modifier, 5);

  const specA = buildOrcDieSpec({
    dieType: 'd20',
    profile: 'monolith',
    decalStyle: 'runic',
    interiorCore: 'liquid',
    labelVfx: 'molten-ember',
    faceOverrides: { '0': '👑' },
    shader: ORC_SHADER_PRESETS[21],
    materialOverride: ORC_MATERIAL_PRESETS[0],
    tint: '#217a56',
    accent: '#0b3022',
    glow: '#7de0a8',
    intensity: 0.72,
    params: [3.4, 0.52],
    numeralColor: '#f2cb72',
    numeralOutline: '#092117',
    numeralDepth: 0.78,
    throwScale: 1.0,
    sound: 'stone',
  });
  assert.ok(specA.id.length >= 10 && /^[0-9a-z]+$/.test(specA.id), 'deterministic base-36 ORC ID');
  assert.equal(specA.symbols.vfx, 'molten-ember');
  assert.ok(specA.effects.some((e) => e.kind === 'interior:liquid'));
  assert.ok(generateAntigravityPackagingPrompt().includes('@openrollclient/dice-kit'));
});
