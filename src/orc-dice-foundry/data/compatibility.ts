/**
 * Non-destructive compatibility mappings from existing ORC official surface slugs
 * to @orc/dice-foundry recipe IDs and curated variant upgrades.
 *
 * Never mutates `existing-entries.json` or existing ORC pack slugs.
 */

import type { IDiceCompatibilityMapping } from '../contracts/types';

export const DICE_COMPATIBILITY_MAPPINGS: readonly IDiceCompatibilityMapping[] = [
  {
    legacySlug: 'blood-glass',
    recommendedRecipeId: 'surface.blood-glass',
    variantRecipeIds: ['surface.mana-elixir', 'surface.venom-vial'],
    notes: 'Direct volumetric sloshing ruby liquid vessel; mana-elixir and venom-vial provide distinct viscosity variants.',
  },
  {
    legacySlug: 'crystal',
    recommendedRecipeId: 'surface.crystal',
    variantRecipeIds: ['surface.opal-prism', 'surface.stained-cathedral'],
    notes: 'Amethyst crystal heart with orbiting runic rings.',
  },
  {
    legacySlug: 'magma',
    recommendedRecipeId: 'surface.magma',
    variantRecipeIds: ['surface.dragon-heart', 'surface.phoenix-feather'],
    notes: 'Approved porous basalt magma shell with deep ember fissures.',
  },
  {
    legacySlug: 'runestone',
    recommendedRecipeId: 'surface.runestone',
    variantRecipeIds: ['surface.cyber-circuit', 'surface.solar-eclipse'],
    notes: 'Reworked clean Norse slate with glowing cyan carved runes.',
  },
  {
    legacySlug: 'gilded',
    recommendedRecipeId: 'surface.gilded',
    variantRecipeIds: ['surface.obsidian-gold', 'surface.clockwork'],
    notes: 'Reworked 24k satin-brushed solid bullion gold with antique patina.',
  },
  {
    legacySlug: 'clockwork',
    recommendedRecipeId: 'surface.clockwork',
    variantRecipeIds: ['surface.clockwork-atelier'],
    notes: 'Haute-horlogerie skeleton tourbillon; clockwork-atelier adds dual-depth meshing rose-gold gears.',
  },
  {
    legacySlug: 'frost',
    recommendedRecipeId: 'surface.frost',
    variantRecipeIds: ['surface.aurora-borealis', 'surface.opal-prism'],
    notes: 'Glacial refractive prism with frosted rime bevels.',
  },
  {
    legacySlug: 'spectral',
    recommendedRecipeId: 'surface.spectral',
    variantRecipeIds: ['surface.spectral-dagger', 'surface.abyssal-jelly'],
    notes: 'Translucent ectoplasmic veil with drifting volumetric wisps.',
  },
  {
    legacySlug: 'spectral-dagger',
    recommendedRecipeId: 'surface.spectral-dagger',
    variantRecipeIds: ['surface.damascus-steel', 'surface.liquid-mercury'],
    notes: 'Quenched astral Damascus steel with Fresnel edge shimmer.',
  },
  {
    legacySlug: 'abyssal',
    recommendedRecipeId: 'surface.abyssal',
    variantRecipeIds: ['surface.abyssal-veil', 'surface.deep-space', 'surface.black-hole'],
    notes: '3D polyhedral constellation interior; abyssal-veil provides the subtler gossamer variant.',
  },
  {
    legacySlug: 'black-dice',
    recommendedRecipeId: 'surface.black-dice',
    variantRecipeIds: ['surface.shadow', 'surface.obsidian-gold'],
    notes: 'Preserves the sleek stealth obsidian look separated from living Shadow smoke VFX.',
  },
  {
    legacySlug: 'shadow',
    recommendedRecipeId: 'surface.shadow',
    variantRecipeIds: ['surface.black-dice', 'surface.abyssal-veil'],
    notes: 'Dedicated curl-warped billowing ink smoke VFX inside smoked glass.',
  },
  {
    legacySlug: 'rust',
    recommendedRecipeId: 'surface.rust',
    variantRecipeIds: ['surface.damascus-steel'],
    notes: 'Reworked brushed gunmetal steel contrasted against matte terracotta rust pools.',
  },
  {
    legacySlug: 'ooze',
    recommendedRecipeId: 'surface.ooze',
    variantRecipeIds: ['surface.venom-vial', 'surface.faewild-spore'],
    notes: 'Blown optical glass half-filled with sloshing emerald necrotic slime.',
  },
  {
    legacySlug: 'bone',
    recommendedRecipeId: 'surface.bone',
    variantRecipeIds: ['surface.blood-marble', 'surface.porcelain-cobalt'],
    notes: 'Reworked carved skeletal ivory with umber marrow patina and hairline fractures.',
  },
  {
    legacySlug: 'fungal',
    recommendedRecipeId: 'surface.fungal',
    variantRecipeIds: ['surface.faewild-spore', 'surface.jade-dragon'],
    notes: 'Reworked woodland moss & turquoise toadstools; faewild-spore retains the luminous mint spore glass.',
  },
  {
    legacySlug: 'wood',
    recommendedRecipeId: 'surface.wood',
    variantRecipeIds: ['surface.amber-fossil'],
    notes: 'Seamless 3D charred-oak heartwood rings split by arcane violet blight fissures.',
  },
  {
    legacySlug: 'art',
    recommendedRecipeId: 'surface.art',
    variantRecipeIds: ['surface.porcelain-cobalt', 'surface.blood-marble'],
    notes: 'Clean ORC baseline PBR resin finish ready for custom face art and decals.',
  },
];

export function resolveLegacySlugMapping(legacySlug: string): IDiceCompatibilityMapping | undefined {
  return DICE_COMPATIBILITY_MAPPINGS.find((m) => m.legacySlug === legacySlug);
}
