/**
 * Pure-data IDiceSurfaceTheme[] catalog converted from every visual look in @orc/dice-foundry.
 * 100% JSON-serializable with zero Three.js, DOM, or runtime dependencies so themes replicate
 * cleanly over the network and plug directly into ORC's Dice Paint Studio.
 */

import { ORC_SHADER_PRESETS, resolveShaderInterior } from '../src/orc-dice-foundry/data/presets';
import type { IDiceSurfaceTheme } from './contracts';

function padParams(params: number[]): number[] {
  return [
    params[0] ?? 0,
    params[1] ?? 0,
    params[2] ?? 0,
    params[3] ?? 0,
  ];
}

/**
 * All 56 visual looks converted into pure-data ORC IDiceSurfaceTheme records.
 * Every surface parameter, hex color, layer key, and numeric knob is preserved 1:1.
 */
export const ORC_SURFACE_THEMES: readonly IDiceSurfaceTheme[] = Object.freeze(
  ORC_SHADER_PRESETS.map((preset) => {
    const theme: IDiceSurfaceTheme = {
      id: preset.id,
      name: preset.name,
      layer: preset.layer,
      tint: preset.tint,
      accent: preset.accent,
      glow: preset.glow,
      intensity: preset.intensity,
      surface: {
        metalness: preset.surface.metalness,
        roughness: preset.surface.roughness,
        transmission: preset.surface.transmission,
        ior: preset.surface.ior,
        clearcoat: preset.surface.clearcoat,
        emissiveStrength: preset.surface.emissiveStrength,
      },
      params: padParams(preset.params),
    };
    return Object.freeze(theme);
  }),
);

/** Quick lookup map by theme id or layer name. */
export const ORC_SURFACE_THEME_BY_ID: ReadonlyMap<string, IDiceSurfaceTheme> = new Map(
  ORC_SURFACE_THEMES.map((t) => [t.id, t]),
);

export const ORC_SURFACE_THEME_BY_LAYER: ReadonlyMap<string, IDiceSurfaceTheme> = new Map(
  ORC_SURFACE_THEMES.map((t) => [t.layer, t]),
);

/** Resolve a theme by id or layer key, falling back cleanly to the first theme. */
export function getOrcSurfaceTheme(idOrLayer: string): IDiceSurfaceTheme {
  return (
    ORC_SURFACE_THEME_BY_ID.get(idOrLayer) ??
    ORC_SURFACE_THEME_BY_LAYER.get(idOrLayer) ??
    ORC_SURFACE_THEMES[0]
  );
}

/**
 * Determine whether a theme naturally uses translucent crystal/glass/spectral rendering
 * (depthWrite = false, renderOrder = 11) based on its optical transmission or volumetric interior.
 */
export function isTranslucentTheme(theme: IDiceSurfaceTheme): boolean {
  if (theme.surface.transmission >= 0.45) return true;
  const interior = resolveShaderInterior(theme.layer);
  return interior.mode !== 'solid' && interior.clarity >= 0.45;
}

/** Recommended default bodyOpacity for translucent themes (0.52..0.92). */
export function getRecommendedBodyOpacity(theme: IDiceSurfaceTheme): number {
  if (!isTranslucentTheme(theme)) return 1.0;
  const t = Math.max(0, Math.min(1, theme.surface.transmission));
  return Number((0.92 - t * 0.34).toFixed(2));
}

/** Recommended numeral ink color per theme for guaranteed readability across dark/glow/crystal finishes. */
export function getThemeNumeralHex(themeId: string): string {
  const found = ORC_SHADER_PRESETS.find((p) => p.id === themeId || p.layer === themeId);
  return found?.numeralColor ?? '#f6eed9';
}

/** Clean formatted JSON serializer for the Parity Workbench inspector & ORC Dice Paint Studio. */
export function serializeOrcTheme(theme: IDiceSurfaceTheme): string {
  return JSON.stringify(theme, null, 2);
}
