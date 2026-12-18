/**
 * App-only Matrix Comparison Grid Layout Builder for the Dice Foundry Showcase.
 * Excluded from the @orc/dice-foundry runtime package export.
 */

import {
  DIE_SIDES_MAP,
  DIE_TYPES,
  MODEL_PROFILES,
  ORC_SHADER_PRESETS,
  resolveShaderInterior,
  type DieType,
  type ModelProfileId,
  type ORCShaderPreset,
} from '../orc-dice-foundry/data/presets';

export type MatrixRowAxis = 'shaders' | 'models' | 'polyhedra';
export type MatrixColAxis = 'single' | 'intensities' | 'models' | 'edge-softness' | 'polyhedra';
export type MatrixFilterGroup = 'reworked' | 'all' | 'glass-cores' | 'craft-matte';
export type MatrixRating = 'like' | 'dislike';

export const REWORKED_SHADER_IDS: string[] = [
  // Page 1: Major Material Reworks
  'dragon-heart',
  'runestone',
  'gilded',
  'rust',
  // Page 2: Clockwork & Abyssal Variants Side-by-Side
  'clockwork',
  'clockwork-atelier',
  'abyssal',
  'abyssal-veil',
  // Page 3: Black Dice vs New Shadow VFX + Ooze + Bone
  'black-dice',
  'shadow',
  'ooze',
  'bone',
  // Page 4: Fungal, Wood, Opal & Seamless Tempest Bottle
  'fungal',
  'wood',
  'opal-prism',
  'storm-core',
  // Page 5: Mercury & Widow Silk Decal-VFX Variants
  'liquid-mercury',
  'mercury-cyber',
  'spider-web',
  'widow-crimson',
  // Page 6: New Concepts (Deep Space Stardust + Sakura + Aurora + Phoenix)
  'deep-space',
  'sakura-glass',
  'aurora-borealis',
  'phoenix-feather',
  // Page 7: New Concepts (Jellyfish + Cathedral Glass) + Approved Classics
  'abyssal-jelly',
  'stained-cathedral',
  'magma',
  'faewild-spore',
  // Page 8: Reworked Frost, Spectral Dagger, Noir Cipher & Ethereal
  'frost',
  'spectral-dagger',
  'noir-cipher',
  'ethereal-wisp',
  // Page 9: Pearl, Shell & Prismatic Collection
  'mother-of-pearl',
  'abalone-shell',
  'sakura-pearl',
];

export interface MatrixAxisHeader {
  id: string;
  label: string;
  sublabel?: string;
}

export interface MatrixCellSpec {
  cellKey: string;
  rowIdx: number;
  colIdx: number;
  shaderId: string;
  shaderName: string;
  profile: ModelProfileId;
  profileName: string;
  dieType: DieType;
  intensity: number;
  edgeSoftness: number;
}

export interface MatrixGridLayout {
  rows: MatrixAxisHeader[];
  cols: MatrixAxisHeader[];
  cells: MatrixCellSpec[];
  page: number;
  totalPages: number;
  totalRowCount: number;
  showAll: boolean;
  isGallery: boolean;
  gridRows: number;
  gridCols: number;
}

export const MATRIX_INTENSITY_STEPS: number[] = [0.4, 0.85, 1.3, 1.8];
export const MATRIX_EDGE_STEPS: number[] = [0.0, 0.35, 0.7, 1.0];
export const MATRIX_MODEL_COLS: ModelProfileId[] = ['soft-blend', 'pillow', 'standard', 'sharp'];
export const MATRIX_POLY_COLS: DieType[] = ['d6', 'd8', 'd12', 'd20'];

export function getMatrixShadersForGroup(group: MatrixFilterGroup): ORCShaderPreset[] {
  if (group === 'reworked') {
    const order = new Map(REWORKED_SHADER_IDS.map((id, i) => [id, i]));
    return ORC_SHADER_PRESETS.filter((s) => order.has(s.id)).sort(
      (a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99),
    );
  }
  if (group === 'glass-cores') {
    return ORC_SHADER_PRESETS.filter((s) => resolveShaderInterior(s.layer).mode !== 'solid');
  }
  if (group === 'craft-matte') {
    return ORC_SHADER_PRESETS.filter((s) => resolveShaderInterior(s.layer).mode === 'solid');
  }
  return ORC_SHADER_PRESETS;
}

export function buildMatrixGrid(options: {
  rowAxis: MatrixRowAxis;
  colAxis: MatrixColAxis;
  filterGroup: MatrixFilterGroup;
  page: number;
  rowsPerPage?: number;
  showAll?: boolean;
  galleryCols?: number;
  activeShaderId: string;
  activeProfile: ModelProfileId;
  activeDieType: DieType;
  activeIntensity: number;
  activeEdgeSoftness: number;
}): MatrixGridLayout {
  const showAll = Boolean(options.showAll);
  const rowsPerPage = Math.max(1, Math.min(5, options.rowsPerPage ?? 4));
  const baseShader =
    ORC_SHADER_PRESETS.find((s) => s.id === options.activeShaderId) ?? ORC_SHADER_PRESETS[0];
  const baseProfileSpec =
    MODEL_PROFILES.find((p) => p.id === options.activeProfile) ?? MODEL_PROFILES[0];

  // Build full row list
  let allRows: Array<{
    id: string;
    label: string;
    sublabel?: string;
    shader?: ORCShaderPreset;
    profile?: ModelProfileId;
    dieType?: DieType;
  }> = [];

  if (options.rowAxis === 'shaders') {
    const list = getMatrixShadersForGroup(options.filterGroup);
    allRows = list.map((s) => ({
      id: s.id,
      label: s.name,
      sublabel: resolveShaderInterior(s.layer).mode === 'solid' ? 'Solid' : resolveShaderInterior(s.layer).mode,
      shader: s,
    }));
  } else if (options.rowAxis === 'models') {
    allRows = MODEL_PROFILES.map((p) => ({
      id: p.id,
      label: p.name,
      sublabel: `Soft ${Math.round(p.defaultEdgeSoftness * 100)}%`,
      profile: p.id,
    }));
  } else {
    allRows = DIE_TYPES.map((d) => ({
      id: d,
      label: d.toUpperCase(),
      sublabel: `${DIE_SIDES_MAP[d]} faces`,
      dieType: d,
    }));
  }

  // Gallery mode ('single' column axis): pack all items cleanly into an N-column showcase table!
  if (options.colAxis === 'single') {
    const galleryCols = Math.max(
      2,
      Math.min(
        8,
        options.galleryCols ?? (allRows.length <= 9 ? Math.min(5, allRows.length) : allRows.length <= 28 ? 7 : 8),
      ),
    );
    const itemsPerPage = showAll ? allRows.length : galleryCols * 4;
    const totalPages = showAll ? 1 : Math.max(1, Math.ceil(allRows.length / itemsPerPage));
    const safePage = showAll ? 0 : Math.max(0, Math.min(totalPages - 1, options.page));
    const visibleItems = showAll
      ? allRows
      : allRows.slice(safePage * itemsPerPage, (safePage + 1) * itemsPerPage);
    const gridRows = Math.max(1, Math.ceil(visibleItems.length / galleryCols));

    const cells: MatrixCellSpec[] = [];
    for (let i = 0; i < visibleItems.length; i++) {
      const item = visibleItems[i];
      const r = Math.floor(i / galleryCols);
      const c = i % galleryCols;
      const shader = item.shader ?? baseShader;
      const profile = item.profile ?? baseProfileSpec.id;
      const profileSpec = MODEL_PROFILES.find((m) => m.id === profile) ?? baseProfileSpec;
      const dieType = item.dieType ?? options.activeDieType;
      const intensity = item.shader ? shader.intensity : options.activeIntensity;
      const edgeSoftness = item.profile ? profileSpec.defaultEdgeSoftness : options.activeEdgeSoftness;
      const cellKey = `${shader.id}|${profile}|${dieType}|${intensity.toFixed(2)}|${edgeSoftness.toFixed(2)}`;
      cells.push({
        cellKey,
        rowIdx: r,
        colIdx: c,
        shaderId: shader.id,
        shaderName: shader.name,
        profile,
        profileName: profileSpec.name,
        dieType,
        intensity,
        edgeSoftness,
      });
    }

    return {
      rows: visibleItems.map((r) => ({ id: r.id, label: r.label, sublabel: r.sublabel })),
      cols: [{ id: 'gallery', label: 'All Dice', sublabel: `${visibleItems.length} live` }],
      cells,
      page: safePage,
      totalPages,
      totalRowCount: allRows.length,
      showAll,
      isGallery: true,
      gridRows,
      gridCols: Math.min(galleryCols, Math.max(1, visibleItems.length)),
    };
  }

  const totalPages = showAll ? 1 : Math.max(1, Math.ceil(allRows.length / rowsPerPage));
  const safePage = showAll ? 0 : Math.max(0, Math.min(totalPages - 1, options.page));
  const pageRows = showAll
    ? allRows
    : allRows.slice(safePage * rowsPerPage, (safePage + 1) * rowsPerPage);

  // Build columns (avoid duplicating identical row/col axis by auto-falling back to intensities)
  const effectiveColAxis: MatrixColAxis =
    (options.rowAxis === 'models' && options.colAxis === 'models') ||
    (options.rowAxis === 'polyhedra' && options.colAxis === 'polyhedra')
      ? 'intensities'
      : options.colAxis;

  let colDefs: Array<{
    id: string;
    label: string;
    sublabel?: string;
    intensity?: number;
    profile?: ModelProfileId;
    edgeSoftness?: number;
    dieType?: DieType;
  }> = [];

  if (effectiveColAxis === 'intensities') {
    colDefs = MATRIX_INTENSITY_STEPS.map((v) => ({
      id: `int-${v.toFixed(2)}`,
      label: `Int ${v.toFixed(2)}`,
      sublabel: v <= 0.5 ? 'Subtle' : v <= 1.0 ? 'Balanced' : v <= 1.4 ? 'Rich' : 'Max',
      intensity: v,
    }));
  } else if (effectiveColAxis === 'models') {
    colDefs = MATRIX_MODEL_COLS.map((pid) => {
      const p = MODEL_PROFILES.find((m) => m.id === pid) ?? MODEL_PROFILES[0];
      return {
        id: pid,
        label: p.name,
        sublabel: `${p.bevelSteps}x bevel`,
        profile: pid,
        edgeSoftness: p.defaultEdgeSoftness,
      };
    });
  } else if (effectiveColAxis === 'edge-softness') {
    colDefs = MATRIX_EDGE_STEPS.map((e) => ({
      id: `edge-${e.toFixed(2)}`,
      label: `Soft ${Math.round(e * 100)}%`,
      sublabel: e === 0 ? 'Crisp' : e >= 0.95 ? 'Full Blend' : 'Blended',
      edgeSoftness: e,
    }));
  } else {
    colDefs = MATRIX_POLY_COLS.map((d) => ({
      id: d,
      label: d.toUpperCase(),
      sublabel: `${DIE_SIDES_MAP[d]} sides`,
      dieType: d,
    }));
  }

  const cells: MatrixCellSpec[] = [];
  for (let r = 0; r < pageRows.length; r++) {
    const row = pageRows[r];
    for (let c = 0; c < colDefs.length; c++) {
      const col = colDefs[c];
      const shader = row.shader ?? baseShader;
      const profile = col.profile ?? row.profile ?? baseProfileSpec.id;
      const profileSpec = MODEL_PROFILES.find((m) => m.id === profile) ?? baseProfileSpec;
      const dieType = col.dieType ?? row.dieType ?? options.activeDieType;
      const intensity = col.intensity ?? (row.shader ? shader.intensity : options.activeIntensity);
      const edgeSoftness =
        col.edgeSoftness ??
        (row.profile ? profileSpec.defaultEdgeSoftness : options.activeEdgeSoftness);
      const cellKey = `${shader.id}|${profile}|${dieType}|${intensity.toFixed(2)}|${edgeSoftness.toFixed(2)}`;
      cells.push({
        cellKey,
        rowIdx: r,
        colIdx: c,
        shaderId: shader.id,
        shaderName: shader.name,
        profile,
        profileName: profileSpec.name,
        dieType,
        intensity,
        edgeSoftness,
      });
    }
  }

  return {
    rows: pageRows.map((r) => ({ id: r.id, label: r.label, sublabel: r.sublabel })),
    cols: colDefs.map((c) => ({ id: c.id, label: c.label, sublabel: c.sublabel })),
    cells,
    page: safePage,
    totalPages,
    totalRowCount: allRows.length,
    showAll,
    isGallery: false,
    gridRows: pageRows.length,
    gridCols: colDefs.length,
  };
}

