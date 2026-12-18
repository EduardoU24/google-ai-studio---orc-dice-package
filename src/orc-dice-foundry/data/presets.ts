/**
 * OpenRollClient (ORC) compatible Dice, Material, Shader, Decal, Highlight & Throw Schemas.
 * Mirrors the data contracts from openrollclient.com so presets, models, face manifests,
 * and WGSL shaders can be exported and ported cleanly, plus an Antigravity packaging spec
 * to bundle OpenRollClient's own renderer into a reusable @openrollclient/dice-kit package.
 */

export type DieType = 'd4' | 'd6' | 'd8' | 'd10' | 'd100' | 'd12' | 'd20';

export type DieSoundClass =
  | 'resin'
  | 'wood'
  | 'bone'
  | 'stone'
  | 'obsidian'
  | 'glass'
  | 'crystal'
  | 'metal'
  | 'clockwork'
  | 'arcane';

export type ModelProfileId =
  | 'standard'
  | 'soft-blend'
  | 'pillow'
  | 'sharp'
  | 'relic'
  | 'tumbled'
  | 'gemcut'
  | 'monolith'
  | 'cathedral';

export type DecalStyleId = 'serif' | 'runic' | 'deco' | 'minimal';

export type InkFinishId = 'auto' | 'enamel' | 'gilded' | 'etched' | 'glowing';

export type InteriorCoreId =
  | 'auto'
  | 'liquid'
  | 'nebula-gas'
  | 'arcane-core'
  | 'clockwork'
  | 'glacial-prism'
  | 'molten-heart'
  | 'biolum-spores'
  | 'sauron-eye'
  | 'black-hole'
  | 'storm-core'
  | 'constellation'
  | 'spider-web'
  | 'dragon-heart'
  | 'deep-space'
  | 'sakura-petals'
  | 'aurora'
  | 'phoenix-plume'
  | 'jellyfish'
  | 'solid';

export type LabelVfxId =
  | 'auto'
  | 'none'
  | 'arcane-pulse'
  | 'molten-ember'
  | 'prismatic-holo'
  | 'electric-arc'
  | 'void-shimmer';

export type SymbolPackId = 'numerals' | 'crit-emblems' | 'arcane-glyphs' | 'emoji-party';

export type ThrowStyleId = 'tray-toss' | 'tower-drop' | 'power-spin' | 'gentle';

export interface ORCSurfaceSpec {
  metalness: number;
  roughness: number;
  transmission: number;
  ior: number;
  clearcoat: number;
  emissiveStrength: number;
}

export interface ORCEffectSpec {
  kind: string; // e.g. "surface:blood-glass"
  color: string; // hex #rrggbb
  intensity: number;
  params: number[];
}

export interface ORCDieSpec {
  id: string;
  name: string;
  shape: {
    sides: number;
    model: string;
    manifest: string;
  };
  skin: {
    textureId: string;
    texture: string;
    tint: string;
    accent: string;
    faceColors: string[];
  };
  symbols: {
    id: string;
    kind: number;
    atlas: string;
    columns: number;
    rows: number;
    color: string;
    outline: string;
    depth: number;
    vfx?: LabelVfxId;
    faceOverrides?: Record<string, string>;
  };
  surface: ORCSurfaceSpec;
  effects: ORCEffectSpec[];
  flags: number;
  throwScale?: number;
  sound?: DieSoundClass;
}

export interface ORCShaderPreset {
  id: string;
  name: string;
  layer: string; // '' for art, otherwise layer name matching surface:<layer>
  category: 'orc-official' | 'foundry-new';
  featured?: boolean;
  sound: DieSoundClass;
  animated: boolean;
  tint: string;
  accent: string;
  glow: string;
  numeralColor: string;
  numeralOutline: string;
  intensity: number;
  surface: ORCSurfaceSpec;
  params: number[];
  paramLabels: string[];
  description: string;
}

export interface ORCMaterialPreset {
  id:
    | 'pack'
    | 'matte-resin'
    | 'polished-metal'
    | 'clear-glass'
    | 'brushed-brass'
    | 'satin-ceramic';
  name: string;
  surface: ORCSurfaceSpec | null;
}

export interface ORCCritHighlight {
  id: string;
  name: string;
  color: string;
  fx: 'digit-glow' | 'rim-pulse';
  intensity: number;
}

export interface ModelProfileSpec {
  id: ModelProfileId;
  name: string;
  bevelInset: number; // fraction of face radius beveled
  edgeDrop: number; // radial drop on outer bevel vertices
  faceRecess: number; // optional inward recessed plaque step (0 for flush faces)
  splitBevelNormals: boolean; // true for crisp gemstone facet shoulders
  bevelSteps: number; // 1 = flat chamfer, 2-3 = curved multi-ring smooth fillet
  faceDome: number; // 0 = flat face, >0 = gently domed cushion face
  defaultEdgeSoftness: number; // 0..1 shader-level edge normal softening
  numeralScale: number;
  description: string;
}

export interface DecalStyleSpec {
  id: DecalStyleId;
  name: string;
  description: string;
}

export interface InkFinishSpec {
  id: InkFinishId;
  name: string;
  description: string;
}

export interface InteriorCoreSpec {
  id: InteriorCoreId;
  name: string;
  defaultClarity: number;
  defaultFill: number;
  defaultIor: number;
  description: string;
}

export interface LabelVfxSpec {
  id: LabelVfxId;
  name: string;
  description: string;
}

export interface SymbolPackSpec {
  id: SymbolPackId;
  name: string;
  description: string;
}

export interface ThrowStyleSpec {
  id: ThrowStyleId;
  name: string;
  launchHeight: number;
  horizontalSpeed: number;
  downwardSpeed: number;
  angularVelocity: number;
  spread: number;
  description: string;
}

export interface FaceManifestEntry {
  index: number;
  value: number;
  label: string;
  normal: [number, number, number];
  center: [number, number, number];
  up: [number, number, number];
}

export interface ORCFaceManifest {
  version: 1;
  die: DieType;
  sides: number;
  profile: ModelProfileId;
  radius: number;
  readMode: 'top-face' | 'apex-up';
  faces: FaceManifestEntry[];
}

export const DIE_TYPES: DieType[] = ['d4', 'd6', 'd8', 'd10', 'd100', 'd12', 'd20'];

export const DIE_SIDES_MAP: Record<DieType, number> = {
  d4: 4,
  d6: 6,
  d8: 8,
  d10: 10,
  d100: 10,
  d12: 12,
  d20: 20,
};

const mkSurface = (
  metalness: number,
  roughness: number,
  emissiveStrength = 0,
  transmission = 0,
  clearcoat = 0,
  ior = 1.5,
): ORCSurfaceSpec => ({
  metalness,
  roughness,
  transmission,
  ior,
  clearcoat,
  emissiveStrength,
});

/**
 * All 17 official OpenRollClient surface shaders + 12 Foundry candidate shaders
 * adhering to the exact ORC `surface:<layer>` contract.
 */
export const ORC_SHADER_PRESETS: ORCShaderPreset[] = [
  {
    id: 'blood-glass',
    name: 'Blood Glass',
    layer: 'blood-glass',
    category: 'orc-official',
    featured: true,
    sound: 'glass',
    animated: true,
    tint: '#7d0611',
    accent: '#180205',
    glow: '#e6192e',
    numeralColor: '#f7d8be',
    numeralOutline: '#240306',
    intensity: 1.05,
    surface: mkSurface(0.08, 0.07, 1.0, 0.55, 0.85),
    params: [2.2, 0.35],
    paramLabels: ['Vein Frequency', 'Pulse Drift'],
    description: 'Crystal-clear optical glass filled with deep ruby sloshing blood, crisp meniscus, and rising micro-bubbles.',
  },
  {
    id: 'crystal',
    name: 'Cursed Crystal',
    layer: 'crystal',
    category: 'orc-official',
    featured: true,
    sound: 'crystal',
    animated: true,
    tint: '#4c149e',
    accent: '#0f0321',
    glow: '#c96bff',
    numeralColor: '#fcf5ff',
    numeralOutline: '#120224',
    intensity: 1.05,
    surface: mkSurface(0.12, 0.06, 1.0, 0.48, 0.82),
    params: [3.8, 0.5],
    paramLabels: ['Facet Scale', 'Internal Shimmer'],
    description: 'Deep royal amethyst prism housing a sharp levitating octahedral crystal heart and orbiting runic rings.',
  },
  {
    id: 'magma',
    name: 'Magma',
    layer: 'magma',
    category: 'orc-official',
    featured: true,
    sound: 'obsidian',
    animated: true,
    tint: '#1d1a19',
    accent: '#090808',
    glow: '#ff480a',
    numeralColor: '#ffd485',
    numeralOutline: '#120502',
    intensity: 0.95,
    surface: mkSurface(0.0, 0.95, 0.72, 0.0, 0.0),
    params: [2.8, 0.28],
    paramLabels: ['Basalt Scale', 'Crack Sparsity'],
    description: 'Grounded porous matte volcanic basalt (85% solid dark rock) split by sparse, deep-recessed glowing ember fissures.',
  },
  {
    id: 'runestone',
    name: 'Runestone',
    layer: 'runestone',
    category: 'orc-official',
    sound: 'stone',
    animated: true,
    tint: '#58616b',
    accent: '#232830',
    glow: '#5ce1ff',
    numeralColor: '#d9f8ff',
    numeralOutline: '#0a1c26',
    intensity: 0.9,
    surface: mkSurface(0.0, 0.94, 0.85, 0.0, 0.0),
    params: [3.2, 0.35],
    paramLabels: ['Slate Strata', 'Rune Glow'],
    description: 'Clean carved Norse temple slate with warm dusty mineral strata, recessed geometric face borders, and crisp glowing cyan runic numerals.',
  },
  {
    id: 'gilded',
    name: 'Gilded',
    layer: 'gilded',
    category: 'orc-official',
    featured: true,
    sound: 'metal',
    animated: false,
    tint: '#f2c14e',
    accent: '#593b0c',
    glow: '#ffe285',
    numeralColor: '#1a1106',
    numeralOutline: '#ffd978',
    intensity: 0.95,
    surface: mkSurface(0.96, 0.21, 0.06, 0.0, 0.18),
    params: [4.2, 0.45],
    paramLabels: ['Satin Brush', 'Antiquing'],
    description: 'Solid 24k royal bullion gold with directional satin-brushed luster, subtle antique-bronze crevice patina, and deep dark-lacquer numerals.',
  },
  {
    id: 'clockwork',
    name: 'Gilded Clockwork',
    layer: 'clockwork',
    category: 'orc-official',
    featured: true,
    sound: 'clockwork',
    animated: true,
    tint: '#d9ad52',
    accent: '#1c1d22',
    glow: '#ffc25c',
    numeralColor: '#f5dba0',
    numeralOutline: '#120d06',
    intensity: 0.95,
    surface: mkSurface(0.92, 0.24, 0.16, 0.0, 0.32),
    params: [4.5, 0.55],
    paramLabels: ['Balance Scale', 'Beat Tempo'],
    description: 'Haute-horlogerie skeleton tourbillon in a brushed brass bezel with one precision golden balance wheel, ruby pivot, and sweep hand.',
  },
  {
    id: 'frost',
    name: 'Frost',
    layer: 'frost',
    category: 'orc-official',
    sound: 'crystal',
    animated: true,
    tint: '#7cc6f5',
    accent: '#d6f0ff',
    glow: '#7de0ff',
    numeralColor: '#0e2c45',
    numeralOutline: '#e8f8ff',
    intensity: 1.05,
    surface: mkSurface(0.08, 0.14, 1.0, 0.38, 0.65),
    params: [4.8, 0.4],
    paramLabels: ['Rime Scale', 'Hoarfrost Edge'],
    description: 'Glacial ice core with crisp frosted rime edges and sub-surface blue luminescence.',
  },
  {
    id: 'spectral',
    name: 'Spectral',
    layer: 'spectral',
    category: 'orc-official',
    sound: 'arcane',
    animated: true,
    tint: '#4bc9c5',
    accent: '#10373f',
    glow: '#9cf7ff',
    numeralColor: '#e6ffff',
    numeralOutline: '#0d343d',
    intensity: 1.15,
    surface: mkSurface(0.0, 0.28, 1.0, 0.62, 0.25),
    params: [0.42, 0.5],
    paramLabels: ['Wisp Phase', 'Fresnel Rim'],
    description: 'Translucent ectoplasmic turquoise veil with drifting ethereal wisps.',
  },
  {
    id: 'spectral-dagger',
    name: 'Spectral Dagger',
    layer: 'spectral-dagger',
    category: 'orc-official',
    sound: 'metal',
    animated: true,
    tint: '#9fd2df',
    accent: '#274250',
    glow: '#c8f4ff',
    numeralColor: '#0d1e26',
    numeralOutline: '#d4f7ff',
    intensity: 1.15,
    surface: mkSurface(0.78, 0.16, 1.0, 0.4, 0.55),
    params: [5.5, 0.45],
    paramLabels: ['Blade Ripple', 'Edge Glint'],
    description: 'Quenched astral steel etched with Damascus ripples and razor-bright Fresnel edges.',
  },
  {
    id: 'abyssal',
    name: 'Abyssal Void',
    layer: 'abyssal',
    category: 'orc-official',
    featured: true,
    sound: 'arcane',
    animated: true,
    tint: '#060814',
    accent: '#141a38',
    glow: '#88d4ff',
    numeralColor: '#dceeff',
    numeralOutline: '#060a18',
    intensity: 1.05,
    surface: mkSurface(0.18, 0.07, 1.0, 0.45, 0.86),
    params: [3.6, 0.55],
    paramLabels: ['Star Density', 'Orbit Speed'],
    description: 'Deep cosmic indigo glass enclosing a rotating 3D constellation of glowing star nodes and polyhedral dice filaments.',
  },
  {
    id: 'black-dice',
    name: 'Black Dice',
    layer: 'black-dice',
    category: 'orc-official',
    sound: 'obsidian',
    animated: true,
    tint: '#06070a',
    accent: '#151820',
    glow: '#8e9ab2',
    numeralColor: '#98a3b8',
    numeralOutline: '#040507',
    intensity: 0.85,
    surface: mkSurface(0.0, 0.78, 0.45, 0.15, 0.05),
    params: [2.8, 0.42],
    paramLabels: ['Stealth Grain', 'Rim Sheen'],
    description: 'Sleek pitch-black obsidian stealth dice with subtle dark-charcoal depth and quiet silver-slate numerals.',
  },
  {
    id: 'shadow',
    name: 'Shadow',
    layer: 'shadow',
    category: 'orc-official',
    featured: true,
    sound: 'obsidian',
    animated: true,
    tint: '#06060b',
    accent: '#020205',
    glow: '#525770',
    numeralColor: '#c2c8dc',
    numeralOutline: '#020204',
    intensity: 0.95,
    surface: mkSurface(0.0, 0.72, 0.35, 0.32, 0.14),
    params: [3.4, 0.62],
    paramLabels: ['Umbra Tendrils', 'Penumbra Rim'],
    description: 'Light-devouring abyssal umbral shadow with creeping pitch-black ink tendrils, velvety matte darkness, and a whisper-thin cold smoky penumbra.',
  },
  {
    id: 'rust',
    name: 'Rusted Iron',
    layer: 'rust',
    category: 'orc-official',
    sound: 'metal',
    animated: false,
    tint: '#9c3e16',
    accent: '#6c7580',
    glow: '#782c0e',
    numeralColor: '#f0e2cf',
    numeralOutline: '#1c1009',
    intensity: 0.85,
    surface: mkSurface(0.94, 0.25, 0.0, 0.0, 0.0),
    params: [2.4, 0.52],
    paramLabels: ['Oxidation Scale', 'Rust Bloom'],
    description: 'Brushed heavy gunmetal forged steel contrasted starkly against broad matte terracotta-orange rust blooms pooling in pits and edges.',
  },
  {
    id: 'ooze',
    name: 'Necrotic Ooze',
    layer: 'ooze',
    category: 'orc-official',
    sound: 'glass',
    animated: true,
    tint: '#246b1a',
    accent: '#071c05',
    glow: '#88e838',
    numeralColor: '#e6f7c6',
    numeralOutline: '#081805',
    intensity: 1.0,
    surface: mkSurface(0.02, 0.06, 0.85, 0.60, 0.92),
    params: [3.2, 0.55],
    paramLabels: ['Bile Swirl', 'Necrotic Spores'],
    description: 'Crystal-clear blown glass half-filled with translucent dark-emerald necrotic slime, glowing caustic meniscus, and rising toxic spores.',
  },
  {
    id: 'bone',
    name: 'Antique Bone',
    layer: 'bone',
    category: 'orc-official',
    sound: 'bone',
    animated: false,
    tint: '#efe5cc',
    accent: '#4d3721',
    glow: '#f5e8cc',
    numeralColor: '#1f140b',
    numeralOutline: '#f2e8d4',
    intensity: 0.45,
    surface: mkSurface(0.0, 0.78, 0.0, 0.0, 0.0),
    params: [5.5, 0.48],
    paramLabels: ['Marrow Cracks', 'Umber Patina'],
    description: 'Bleached carved skeletal ivory with deep dark-umber marrow patina along joints, branching dark stress fractures, and porous bone edges.',
  },
  {
    id: 'fungal',
    name: 'Forest Fungal',
    layer: 'fungal',
    category: 'orc-official',
    sound: 'wood',
    animated: true,
    tint: '#2f2418',
    accent: '#265924',
    glow: '#35e8cc',
    numeralColor: '#d9fff2',
    numeralOutline: '#121c10',
    intensity: 1.0,
    surface: mkSurface(0.0, 0.90, 0.85, 0.0, 0.0),
    params: [3.0, 0.55],
    paramLabels: ['Toadstool Scale', 'Mycelium Glow'],
    description: 'Moss-draped dark forest bark overgrown with bold glowing turquoise mushroom caps, velvety emerald moss patches, and luminous mycelium veins.',
  },
  {
    id: 'wood',
    name: 'Corrupted Wood',
    layer: 'wood',
    category: 'orc-official',
    sound: 'wood',
    animated: true,
    tint: '#4d311a',
    accent: '#180f08',
    glow: '#b452ff',
    numeralColor: '#efe0ff',
    numeralOutline: '#1a0924',
    intensity: 0.95,
    surface: mkSurface(0.0, 0.88, 0.80, 0.0, 0.0),
    params: [6.8, 0.45],
    paramLabels: ['Timber Rings', 'Blight Fissures'],
    description: 'Seamless 3D gnarled charred-oak heartwood rings split by organic branching bark fissures pulsing with deep arcane violet blight.',
  },
  {
    id: 'art',
    name: 'Pack Art (Clean PBR)',
    layer: '',
    category: 'orc-official',
    sound: 'resin',
    animated: false,
    tint: '#dfd9cf',
    accent: '#b0a798',
    glow: '#ffd85e',
    numeralColor: '#211c17',
    numeralOutline: '#f7f3ec',
    intensity: 0.0,
    surface: mkSurface(0.08, 0.44, 0.0, 0.0, 0.25),
    params: [1.0, 0.0],
    paramLabels: ['Texture Scale', 'Accent Mix'],
    description: 'Clean ORC baseline PBR resin finish ready for custom painted layers and decals.',
  },

  // --- Foundry New Prototype Shaders (12 curated ORC-ready surface:<layer> variants) ---
  {
    id: 'starforged',
    name: 'Starforged Nebula',
    layer: 'starforged',
    category: 'foundry-new',
    sound: 'arcane',
    animated: true,
    tint: '#0e1633',
    accent: '#371a69',
    glow: '#6bd4ff',
    numeralColor: '#f2d996',
    numeralOutline: '#080b19',
    intensity: 1.25,
    surface: mkSurface(0.24, 0.08, 1.0, 0.25, 0.9),
    params: [4.2, 0.55],
    paramLabels: ['Starfield Density', 'Parallax Depth'],
    description: 'View-parallax deep cosmos suspended inside polished astral glass with inlaid gold.',
  },
  {
    id: 'obsidian-gold',
    name: 'Kintsugi Obsidian',
    layer: 'obsidian-gold',
    category: 'foundry-new',
    sound: 'obsidian',
    animated: false,
    tint: '#101217',
    accent: '#21242c',
    glow: '#f2be49',
    numeralColor: '#f5cf70',
    numeralOutline: '#09090c',
    intensity: 0.85,
    surface: mkSurface(0.45, 0.22, 0.45, 0.0, 0.72),
    params: [3.6, 0.28],
    paramLabels: ['Fracture Scale', 'Gold Seam Width'],
    description: 'Volcanic black glass mended with raised liquid-gold kintsugi seams.',
  },
  {
    id: 'opal-prism',
    name: 'Opal Prism',
    layer: 'opal-prism',
    category: 'foundry-new',
    featured: true,
    sound: 'crystal',
    animated: true,
    tint: '#d9e5f2',
    accent: '#8ca9cc',
    glow: '#ff96e4',
    numeralColor: '#261f42',
    numeralOutline: '#ffffff',
    intensity: 1.05,
    surface: mkSurface(0.08, 0.08, 0.72, 0.36, 0.94),
    params: [3.6, 0.92],
    paramLabels: ['Opal Fire', 'Prism Shift'],
    description: 'Milky Australian fire opal & optical prism with seamless view-reactive rainbow thin-film diffraction flashes shifting across turquoise, magenta, gold, and violet.',
  },
  {
    id: 'liquid-mercury',
    name: 'Liquid Mercury',
    layer: 'liquid-mercury',
    category: 'foundry-new',
    featured: true,
    sound: 'metal',
    animated: true,
    tint: '#e6ecf5',
    accent: '#5a687a',
    glow: '#b8dcff',
    numeralColor: '#090d14',
    numeralOutline: '#dfe9f5',
    intensity: 0.85,
    surface: mkSurface(1.0, 0.032, 0.04, 0.0, 0.35),
    params: [3.6, 0.78],
    paramLabels: ['Wave Flow', 'Surface Tension'],
    description: 'Mirror-chrome liquid quicksilver with sleek laser-etched obsidian-black numerals and animated fluid surface tension ripples.',
  },
  {
    id: 'jade-dragon',
    name: 'Imperial Jade',
    layer: 'jade-dragon',
    category: 'foundry-new',
    sound: 'stone',
    animated: false,
    tint: '#217a56',
    accent: '#0b3022',
    glow: '#7de0a8',
    numeralColor: '#f2cb72',
    numeralOutline: '#092117',
    intensity: 0.72,
    surface: mkSurface(0.05, 0.16, 0.45, 0.32, 0.78),
    params: [3.4, 0.52],
    paramLabels: ['Cloud Veining', 'Subsurface Glow'],
    description: 'Carved translucent celadon nephrite jade with misty mineral veins and gilded carving.',
  },
  {
    id: 'damascus-steel',
    name: 'Damascus Forge',
    layer: 'damascus-steel',
    category: 'foundry-new',
    sound: 'metal',
    animated: false,
    tint: '#b5bec9',
    accent: '#232830',
    glow: '#78b0ff',
    numeralColor: '#e8c47a',
    numeralOutline: '#12151a',
    intensity: 0.35,
    surface: mkSurface(0.96, 0.22, 0.1, 0.0, 0.28),
    params: [6.4, 0.58],
    paramLabels: ['Fold Density', 'Etch Contrast'],
    description: 'Pattern-welded folded carbon & nickel steel with blued temper bevel sheen.',
  },
  {
    id: 'biolum-coral',
    name: 'Abyssal Reef',
    layer: 'biolum-coral',
    category: 'foundry-new',
    sound: 'stone',
    animated: true,
    tint: '#131d33',
    accent: '#080c17',
    glow: '#ff4da6',
    numeralColor: '#7fffe8',
    numeralOutline: '#0a1221',
    intensity: 1.25,
    surface: mkSurface(0.08, 0.74, 1.0, 0.0, 0.18),
    params: [4.6, 0.48],
    paramLabels: ['Polyp Scale', 'Biolum Pulse'],
    description: 'Deep ocean basalt encrusted with pulsing magenta & cyan bioluminescent coral.',
  },
  {
    id: 'amber-fossil',
    name: 'Fossilized Amber',
    layer: 'amber-fossil',
    category: 'foundry-new',
    sound: 'resin',
    animated: true,
    tint: '#c76c0c',
    accent: '#3b1502',
    glow: '#ffba42',
    numeralColor: '#fff0c7',
    numeralOutline: '#381503',
    intensity: 1.05,
    surface: mkSurface(0.06, 0.1, 0.85, 0.48, 0.92),
    params: [3.2, 0.44],
    paramLabels: ['Inclusion Scale', 'Honey Depth'],
    description: 'Warm translucent Baltic amber with suspended ancient organic inclusions.',
  },
  {
    id: 'porcelain-cobalt',
    name: 'Porcelain & Cobalt',
    layer: 'porcelain-cobalt',
    category: 'foundry-new',
    sound: 'glass',
    animated: false,
    tint: '#ebe6dc',
    accent: '#1d448f',
    glow: '#4d82e8',
    numeralColor: '#163573',
    numeralOutline: '#f5f2eb',
    intensity: 0.12,
    surface: mkSurface(0.04, 0.12, 0.0, 0.0, 0.95),
    params: [4.2, 0.35],
    paramLabels: ['Glaze Swirl', 'Crackle Craze'],
    description: 'Kiln-fired bone porcelain glazed with cobalt brushwork and hairline crackle.',
  },
  {
    id: 'cyber-circuit',
    name: 'Aether Circuit',
    layer: 'cyber-circuit',
    category: 'foundry-new',
    sound: 'metal',
    animated: true,
    tint: '#161b24',
    accent: '#0a0d12',
    glow: '#2be4ff',
    numeralColor: '#8af0ff',
    numeralOutline: '#09141c',
    intensity: 1.3,
    surface: mkSurface(0.68, 0.34, 1.0, 0.0, 0.35),
    params: [5.2, 0.55],
    paramLabels: ['Trace Grid', 'Signal Speed'],
    description: 'Machined carbon-titanium housing inlaid with live pulsing orthogonal circuit traces.',
  },
  {
    id: 'blood-marble',
    name: 'Carrara & Crimson',
    layer: 'blood-marble',
    category: 'foundry-new',
    sound: 'obsidian',
    animated: false,
    tint: '#e6e1d8',
    accent: '#6e1624',
    glow: '#c92e43',
    numeralColor: '#59111d',
    numeralOutline: '#f7f4ee',
    intensity: 0.15,
    surface: mkSurface(0.04, 0.18, 0.0, 0.0, 0.65),
    params: [3.8, 0.45],
    paramLabels: ['Marble Veins', 'Crimson Drift'],
    description: 'Honed ivory Carrara marble streaked with smoky slate and deep burgundy veins.',
  },
  {
    id: 'solar-eclipse',
    name: 'Solar Eclipse',
    layer: 'solar-eclipse',
    category: 'foundry-new',
    sound: 'stone',
    animated: true,
    tint: '#0c0b10',
    accent: '#29150d',
    glow: '#ff9626',
    numeralColor: '#ffd480',
    numeralOutline: '#1c0c04',
    intensity: 1.35,
    surface: mkSurface(0.28, 0.42, 1.0, 0.0, 0.3),
    params: [3.5, 0.6],
    paramLabels: ['Corona Flame', 'Rim Flare'],
    description: 'Umbral matte black core encircled by a blazing golden solar-corona Fresnel rim.',
  },

  // --- 6 Iconic Showcase Concepts (Eye of Sauron, Singularity, Tempest Bottle, Dragon Heart, Mana Elixir, Venom Vial) ---
  {
    id: 'sauron-eye',
    name: 'Eye of Sauron',
    layer: 'sauron-eye',
    category: 'foundry-new',
    featured: true,
    sound: 'obsidian',
    animated: true,
    tint: '#140c0a',
    accent: '#070404',
    glow: '#ff6408',
    numeralColor: '#ffca6b',
    numeralOutline: '#1c0602',
    intensity: 1.35,
    surface: mkSurface(0.18, 0.14, 1.0, 0.45, 0.78),
    params: [3.8, 0.65],
    paramLabels: ['Iris Flame', 'Slit Dilate'],
    description: 'Charred Mordor obsidian housing a lidless 3D Burning Eye that tracks the viewer with fiery Black Speech edge runes.',
  },
  {
    id: 'black-hole',
    name: 'Singularity',
    layer: 'black-hole',
    category: 'foundry-new',
    featured: true,
    sound: 'arcane',
    animated: true,
    tint: '#06070d',
    accent: '#1a0c04',
    glow: '#ff9c38',
    numeralColor: '#ffe0a8',
    numeralOutline: '#09060c',
    intensity: 1.3,
    surface: mkSurface(0.12, 0.06, 1.0, 0.55, 0.90),
    params: [4.2, 0.6],
    paramLabels: ['Disk Swirl', 'Lensing'],
    description: 'Deep-space optical prism suspending a 3D Gargantua Event Horizon with warped golden relativistic accretion disk.',
  },
  {
    id: 'storm-core',
    name: 'Tempest Bottle',
    layer: 'storm-core',
    category: 'foundry-new',
    featured: true,
    sound: 'arcane',
    animated: true,
    tint: '#121526',
    accent: '#070812',
    glow: '#9c78ff',
    numeralColor: '#e2dcff',
    numeralOutline: '#0a0a1a',
    intensity: 0.45,
    surface: mkSurface(0.04, 0.08, 0.72, 0.56, 0.86),
    params: [3.4, 0.55],
    paramLabels: ['Cloud Churn', 'Bolt Flash'],
    description: 'Seamless smoked storm-glass trapping churning dark thunderclouds illuminated from within by subtle violet-white lightning.',
  },
  {
    id: 'dragon-heart',
    name: 'Dragon Heart',
    layer: 'dragon-heart',
    category: 'foundry-new',
    featured: true,
    sound: 'glass',
    animated: true,
    tint: '#1c0a0c',
    accent: '#090304',
    glow: '#ff3b14',
    numeralColor: '#ffd299',
    numeralOutline: '#1c0402',
    intensity: 1.05,
    surface: mkSurface(0.08, 0.08, 0.95, 0.50, 0.86),
    params: [3.6, 0.55],
    paramLabels: ['Heartbeat Tempo', 'Artery Glow'],
    description: 'Smoked volcanic obsidian glass suspending a living 3D beating fiery Dragon Heart pulsing with molten arterial veins.',
  },
  {
    id: 'mana-elixir',
    name: 'Mana Elixir',
    layer: 'mana-elixir',
    category: 'foundry-new',
    featured: true,
    sound: 'glass',
    animated: true,
    tint: '#0c52d6',
    accent: '#04143d',
    glow: '#38e8ff',
    numeralColor: '#e0f8ff',
    numeralOutline: '#051a3b',
    intensity: 1.15,
    surface: mkSurface(0.06, 0.06, 1.0, 0.62, 0.90),
    params: [2.8, 0.5],
    paramLabels: ['Fizz Rate', 'Aether Glow'],
    description: 'Low-viscosity watery sapphire mana potion that sloshes briskly inside clear crystal with effervescent rising bubbles.',
  },
  {
    id: 'venom-vial',
    name: 'Venom Vial',
    layer: 'venom-vial',
    category: 'foundry-new',
    featured: true,
    sound: 'glass',
    animated: true,
    tint: '#298f0c',
    accent: '#092403',
    glow: '#a2ff2e',
    numeralColor: '#ecffc7',
    numeralOutline: '#0b2104',
    intensity: 1.15,
    surface: mkSurface(0.05, 0.08, 1.0, 0.52, 0.86),
    params: [3.2, 0.6],
    paramLabels: ['Syrup Globules', 'Acid Glow'],
    description: 'High-viscosity syrupy alchemical venom with heavy slow-rolling waves, thick meniscus, and drifting toxic globules.',
  },
  {
    id: 'faewild-spore',
    name: 'Faewild Spore',
    layer: 'faewild-spore',
    category: 'foundry-new',
    featured: true,
    sound: 'glass',
    animated: true,
    tint: '#1d4f44',
    accent: '#0b1e1c',
    glow: '#45ffda',
    numeralColor: '#c9fff3',
    numeralOutline: '#0c2420',
    intensity: 1.05,
    surface: mkSurface(0.04, 0.16, 0.95, 0.42, 0.72),
    params: [5.2, 0.48],
    paramLabels: ['Spore Drift', 'Aether Mist'],
    description: 'Luminous emerald-teal glass suspending drifting bioluminescent mint spores and delicate glowing etheric tendrils.',
  },
  {
    id: 'spider-web',
    name: 'Widow Silk',
    layer: 'spider-web',
    category: 'foundry-new',
    featured: true,
    sound: 'glass',
    animated: true,
    tint: '#11141f',
    accent: '#06070d',
    glow: '#d8e6ff',
    numeralColor: '#edf3ff',
    numeralOutline: '#070912',
    intensity: 1.0,
    surface: mkSurface(0.08, 0.07, 0.75, 0.48, 0.88),
    params: [4.0, 0.6],
    paramLabels: ['Web Rings', 'Dew Glint'],
    description: 'Smoked midnight obsidian glass suspending crisp 3D silver spiderweb silk strands and glistening crystal dewdrop beads.',
  },
  // --- 4 Comparison Variants (Clockwork Atelier, Abyssal Veil, Neon Quicksilver, Widow Silk: Blood Sigil) ---
  {
    id: 'clockwork-atelier',
    name: 'Clockwork Atelier',
    layer: 'clockwork-atelier',
    category: 'foundry-new',
    featured: true,
    sound: 'clockwork',
    animated: true,
    tint: '#e0b768',
    accent: '#0c1324',
    glow: '#ffd27a',
    numeralColor: '#f8e4b8',
    numeralOutline: '#0a0e1a',
    intensity: 0.95,
    surface: mkSurface(0.94, 0.20, 0.14, 0.0, 0.36),
    params: [4.6, 0.55],
    paramLabels: ['Gear Depth', 'Escapement'],
    description: 'Upgraded openworked skeleton tourbillon with dual-depth meshing rose-gold & brass gear trains over a midnight-blue guilloché dial.',
  },
  {
    id: 'abyssal-veil',
    name: 'Abyssal Veil',
    layer: 'abyssal-veil',
    category: 'foundry-new',
    featured: true,
    sound: 'arcane',
    animated: true,
    tint: '#05060d',
    accent: '#0f1326',
    glow: '#9db8e8',
    numeralColor: '#d4ddf0',
    numeralOutline: '#050710',
    intensity: 0.65,
    surface: mkSurface(0.14, 0.07, 0.65, 0.46, 0.84),
    params: [3.2, 0.40],
    paramLabels: ['Filament Fine', 'Star Whisper'],
    description: 'Refined subtle Abyssal Void variant with whisper-thin silver-violet polyhedral constellation filaments and calm starlight readability.',
  },
  {
    id: 'mercury-cyber',
    name: 'Neon Quicksilver',
    layer: 'mercury-cyber',
    category: 'foundry-new',
    featured: true,
    sound: 'metal',
    animated: true,
    tint: '#dce5f2',
    accent: '#4a5a6e',
    glow: '#42ecff',
    numeralColor: '#bdf8ff',
    numeralOutline: '#081822',
    intensity: 1.0,
    surface: mkSurface(1.0, 0.036, 0.45, 0.0, 0.35),
    params: [3.6, 0.78],
    paramLabels: ['Wave Flow', 'Arc Pulse'],
    description: 'Mirror-chrome liquid mercury variant with glowing electric ice-cyan carved numerals for sharp sci-fi readability.',
  },
  {
    id: 'widow-crimson',
    name: 'Widow Silk: Blood Sigil',
    layer: 'widow-crimson',
    category: 'foundry-new',
    featured: true,
    sound: 'glass',
    animated: true,
    tint: '#120d14',
    accent: '#070509',
    glow: '#ff2b4a',
    numeralColor: '#ff7a8a',
    numeralOutline: '#1c0408',
    intensity: 1.05,
    surface: mkSurface(0.08, 0.07, 0.85, 0.48, 0.88),
    params: [4.0, 0.6],
    paramLabels: ['Web Rings', 'Crimson Ink'],
    description: 'Widow Silk variant pairing the suspended 3D silver spiderweb with molten blood-crimson hourglass decal VFX.',
  },
  // --- 6 Brand-New Concepts (Deep Space Stardust + 5 Original Themes) ---
  {
    id: 'deep-space',
    name: 'Deep Space Stardust',
    layer: 'deep-space',
    category: 'foundry-new',
    featured: true,
    sound: 'arcane',
    animated: true,
    tint: '#060814',
    accent: '#180c2e',
    glow: '#78c8ff',
    numeralColor: '#f5e4b8',
    numeralOutline: '#060712',
    intensity: 1.1,
    surface: mkSurface(0.08, 0.06, 0.95, 0.56, 0.90),
    params: [4.4, 0.65],
    paramLabels: ['Nebula Dust', 'Star Parallax'],
    description: 'Multi-depth 3D cosmic void filled with sweeping violet-teal galactic dust lanes, twinkling multi-hue stars, and golden stardust streams.',
  },
  {
    id: 'sakura-glass',
    name: 'Sakura Blossom',
    layer: 'sakura-glass',
    category: 'foundry-new',
    featured: true,
    sound: 'crystal',
    animated: true,
    tint: '#f2b8cc',
    accent: '#592038',
    glow: '#ff8fb8',
    numeralColor: '#fff5f8',
    numeralOutline: '#4a182d',
    intensity: 0.95,
    surface: mkSurface(0.04, 0.07, 0.72, 0.56, 0.90),
    params: [3.6, 0.52],
    paramLabels: ['Petal Drift', 'Pollen Glow'],
    description: 'Crystal-clear rose quartz glass suspending gently tumbling 3D pink cherry-blossom petals and floating golden pollen motes.',
  },
  {
    id: 'aurora-borealis',
    name: 'Aurora Borealis',
    layer: 'aurora-borealis',
    category: 'foundry-new',
    featured: true,
    sound: 'crystal',
    animated: true,
    tint: '#071b24',
    accent: '#150c2e',
    glow: '#3dffb4',
    numeralColor: '#d9fff0',
    numeralOutline: '#071a1c',
    intensity: 1.05,
    surface: mkSurface(0.06, 0.06, 0.95, 0.56, 0.90),
    params: [3.8, 0.60],
    paramLabels: ['Curtain Wave', 'Aurora Shift'],
    description: 'Arctic night-sky crystal encapsulating undulating 3D emerald, cyan, and violet Northern Lights silk curtains.',
  },
  {
    id: 'phoenix-feather',
    name: 'Phoenix Plume',
    layer: 'phoenix-feather',
    category: 'foundry-new',
    featured: true,
    sound: 'glass',
    animated: true,
    tint: '#240c06',
    accent: '#0c0402',
    glow: '#ff9624',
    numeralColor: '#ffe8a8',
    numeralOutline: '#260a02',
    intensity: 1.1,
    surface: mkSurface(0.06, 0.07, 0.95, 0.54, 0.88),
    params: [3.5, 0.58],
    paramLabels: ['Plume Sway', 'Ember Ash'],
    description: 'Smoked amber crystal suspending a swaying luminous golden-scarlet 3D phoenix flame feather surrounded by rising golden ash.',
  },
  {
    id: 'abyssal-jelly',
    name: 'Abyssal Jellyfish',
    layer: 'abyssal-jelly',
    category: 'foundry-new',
    featured: true,
    sound: 'glass',
    animated: true,
    tint: '#061830',
    accent: '#030a1a',
    glow: '#38e4ff',
    numeralColor: '#d4f6ff',
    numeralOutline: '#05152b',
    intensity: 1.05,
    surface: mkSurface(0.04, 0.06, 0.90, 0.58, 0.90),
    params: [3.4, 0.55],
    paramLabels: ['Bell Pulse', 'Tentacle Drift'],
    description: 'Deep midnight-ocean glass enclosing a pulsing translucent bioluminescent cyan-magenta jellyfish with undulating glowing tentacles.',
  },
  {
    id: 'stained-cathedral',
    name: 'Cathedral Glass',
    layer: 'stained-cathedral',
    category: 'foundry-new',
    featured: true,
    sound: 'crystal',
    animated: false,
    tint: '#1d1a21',
    accent: '#0c0b10',
    glow: '#ffbe4d',
    numeralColor: '#fff7de',
    numeralOutline: '#040407',
    intensity: 0.92,
    surface: mkSurface(0.24, 0.16, 0.95, 0.22, 0.60),
    params: [3.6, 0.62],
    paramLabels: ['Pane Scale', 'Sun Backlight'],
    description: 'Dark forged lead-came stained glass holding sunlit ruby, sapphire, emerald, and gold cathedral mosaic jewel panes.',
  },
  // --- 4 Genre Collection Showcase Dice (Horror, Thriller, High Fantasy, Steampunk) ---
  {
    id: 'eldritch-grimoire',
    name: 'Eldritch Grimoire',
    layer: 'eldritch-grimoire',
    category: 'foundry-new',
    featured: true,
    sound: 'obsidian',
    animated: true,
    tint: '#1c0a14',
    accent: '#080308',
    glow: '#ff1f4a',
    numeralColor: '#ff9cb2',
    numeralOutline: '#120208',
    intensity: 1.12,
    surface: mkSurface(0.18, 0.34, 0.92, 0.32, 0.48),
    params: [4.2, 0.56],
    paramLabels: ['Sigil Web', 'Eldritch Pulse'],
    description: 'Horror genre relic: cursed obsidian-bound tome seams pulsing with crimson-violet occult sigils and swirling abyssal miasma.',
  },
  {
    id: 'noir-cipher',
    name: 'Noir Cipher',
    layer: 'noir-cipher',
    category: 'foundry-new',
    featured: true,
    sound: 'metal',
    animated: true,
    tint: '#232a36',
    accent: '#0c1018',
    glow: '#ffb43a',
    numeralColor: '#ffe5a8',
    numeralOutline: '#090c12',
    intensity: 0.95,
    surface: mkSurface(0.88, 0.22, 0.42, 0.0, 0.58),
    params: [4.8, 0.48],
    paramLabels: ['Cipher Grid', 'Rain Sheen'],
    description: 'Thriller genre precision die: rain-slick brushed gunmetal titanium etched with amber detective cipher traces and crimson edge glints.',
  },
  {
    id: 'aether-paladin',
    name: 'Elven Sanctum',
    layer: 'aether-paladin',
    category: 'foundry-new',
    featured: true,
    sound: 'stone',
    animated: true,
    tint: '#e4edf5',
    accent: '#184a3d',
    glow: '#5ee8ff',
    numeralColor: '#f5d072',
    numeralOutline: '#14332b',
    intensity: 1.0,
    surface: mkSurface(0.24, 0.22, 0.78, 0.38, 0.74),
    params: [3.8, 0.52],
    paramLabels: ['Marble Vein', 'Starlight Gold'],
    description: 'High-fantasy heirloom die: carved pale moonstone inlaid with emerald-gold elven filigree and a radiant starlight arcane core.',
  },
  {
    id: 'aether-boiler',
    name: 'Aether Boiler',
    layer: 'aether-boiler',
    category: 'foundry-new',
    featured: true,
    sound: 'clockwork',
    animated: true,
    tint: '#cc7f3a',
    accent: '#24150e',
    glow: '#ff7b1c',
    numeralColor: '#ffe8b8',
    numeralOutline: '#1d0d06',
    intensity: 1.04,
    surface: mkSurface(0.94, 0.26, 0.46, 0.0, 0.32),
    params: [4.6, 0.58],
    paramLabels: ['Rivet Plate', 'Furnace Glow'],
    description: 'Steampunk foundry masterpiece: riveted burnished brass & hammered copper boiler hull revealing glowing furnace-lit clockwork gears.',
  },
  {
    id: 'ethereal-wisp',
    name: 'Ethereal',
    layer: 'ethereal-wisp',
    category: 'foundry-new',
    featured: true,
    sound: 'arcane',
    animated: true,
    tint: '#07080e',
    accent: '#23283b',
    glow: '#a8b8e0',
    numeralColor: '#d0dcff',
    numeralOutline: '#05060c',
    intensity: 1.05,
    surface: mkSurface(0.02, 0.14, 0.75, 0.45, 0.65),
    params: [3.2, 0.58],
    paramLabels: ['Wisp Curl', 'Halo Glow'],
    description: 'Billowing ethereal indigo-silver spirit smoke writhing inside smoked glass with backlit vapor tendrils, drifting astral motes, and a luminous eclipse rim.',
  },
  {
    id: 'mother-of-pearl',
    name: 'Mother of Pearl',
    layer: 'mother-of-pearl',
    category: 'foundry-new',
    featured: true,
    sound: 'glass',
    animated: true,
    tint: '#f6ede8',
    accent: '#dcc4ce',
    glow: '#ffd6ee',
    numeralColor: '#c98874',
    numeralOutline: '#fff9f5',
    intensity: 0.92,
    surface: mkSurface(0.14, 0.16, 0.32, 0.0, 0.94),
    params: [4.2, 0.82],
    paramLabels: ['Nacre Bands', 'Pearl Sheen'],
    description: 'Lustrous warm ivory-blush mother-of-pearl shell with silky lamellar contour bands, pastel rose-aqua-gold iridescence, and rose-gold numerals.',
  },
  {
    id: 'abalone-shell',
    name: 'Abalone Shell',
    layer: 'abalone-shell',
    category: 'foundry-new',
    featured: true,
    sound: 'glass',
    animated: true,
    tint: '#0f5c6e',
    accent: '#18132a',
    glow: '#48f5dd',
    numeralColor: '#f6ecd8',
    numeralOutline: '#0a1420',
    intensity: 1.08,
    surface: mkSurface(0.28, 0.10, 0.45, 0.0, 0.98),
    params: [3.8, 0.90],
    paramLabels: ['Shell Swirl', 'Paua Fire'],
    description: 'Polished Pacific Paua abalone shell with dark organic growth veins framing vivid peacock-teal, royal-violet, emerald, and magenta iridescent nacre swirls.',
  },
  {
    id: 'sakura-pearl',
    name: 'Rose Quartz Pearl',
    layer: 'sakura-pearl',
    category: 'foundry-new',
    featured: true,
    sound: 'crystal',
    animated: true,
    tint: '#f7c2dd',
    accent: '#d6b6f2',
    glow: '#ffe2f5',
    numeralColor: '#c67d6e',
    numeralOutline: '#fff7fb',
    intensity: 1.0,
    surface: mkSurface(0.10, 0.09, 0.56, 0.34, 0.96),
    params: [3.4, 0.88],
    paramLabels: ['Fairy Sheen', 'Diamond Dust'],
    description: 'Dreamy translucent pastel rose-blush & lilac fairy-pearl crystal with gossamer holographic rainbow sheen, shimmering champagne diamond dust, and rose-gold numerals.',
  },
];

export const ORC_MATERIAL_PRESETS: ORCMaterialPreset[] = [
  { id: 'pack', name: 'Pack Material', surface: null },
  {
    id: 'matte-resin',
    name: 'Matte Resin',
    surface: mkSurface(0, 0.72, 0, 0, 0.1, 1.5),
  },
  {
    id: 'polished-metal',
    name: 'Polished Metal',
    surface: mkSurface(0.95, 0.24, 0, 0, 0.35, 1.5),
  },
  {
    id: 'clear-glass',
    name: 'Clear Glass',
    surface: mkSurface(0, 0.12, 0, 0.8, 0.4, 1.48),
  },
  {
    id: 'brushed-brass',
    name: 'Brushed Brass',
    surface: mkSurface(0.92, 0.34, 0.08, 0, 0.2, 1.5),
  },
  {
    id: 'satin-ceramic',
    name: 'Satin Ceramic',
    surface: mkSurface(0.04, 0.22, 0, 0, 0.88, 1.52),
  },
];

export const ORC_CRIT_HIGHLIGHTS: ORCCritHighlight[] = [
  { id: 'gilded', name: 'Gilded', color: '#ffd85e', fx: 'digit-glow', intensity: 1.0 },
  { id: 'ember', name: 'Ember', color: '#ff6a2a', fx: 'digit-glow', intensity: 1.15 },
  { id: 'arcane', name: 'Arcane', color: '#a46bff', fx: 'rim-pulse', intensity: 1.0 },
  { id: 'frost', name: 'Frost', color: '#59c8ff', fx: 'digit-glow', intensity: 0.9 },
  { id: 'venom', name: 'Venom', color: '#54e05a', fx: 'rim-pulse', intensity: 1.1 },
  { id: 'blood', name: 'Blood', color: '#e03434', fx: 'digit-glow', intensity: 1.2 },
];

export const MODEL_PROFILES: ModelProfileSpec[] = [
  {
    id: 'soft-blend',
    name: 'Soft Blend',
    bevelInset: 0.16,
    edgeDrop: 0.036,
    faceRecess: 0,
    splitBevelNormals: false,
    bevelSteps: 3,
    faceDome: 0.0,
    defaultEdgeSoftness: 0.72,
    numeralScale: 0.60,
    description: 'Multi-ring smooth filleted bevels with shader edge-blending for zero harsh polygon seams.',
  },
  {
    id: 'pillow',
    name: 'Pillow Cushion',
    bevelInset: 0.22,
    edgeDrop: 0.058,
    faceRecess: 0,
    splitBevelNormals: false,
    bevelSteps: 3,
    faceDome: 0.036,
    defaultEdgeSoftness: 0.85,
    numeralScale: 0.56,
    description: 'Gently domed cushion faces melting into plush rounded stone & liquid-glass edges.',
  },
  {
    id: 'standard',
    name: 'Standard Bevel',
    bevelInset: 0.12,
    edgeDrop: 0.026,
    faceRecess: 0,
    splitBevelNormals: false,
    bevelSteps: 2,
    faceDome: 0.0,
    defaultEdgeSoftness: 0.42,
    numeralScale: 0.62,
    description: 'Balanced smooth-normal tabletop chamfer matching ORC default dice silhouette.',
  },
  {
    id: 'sharp',
    name: 'Sharp-Edge Resin',
    bevelInset: 0.038,
    edgeDrop: 0.008,
    faceRecess: 0,
    splitBevelNormals: true,
    bevelSteps: 1,
    faceDome: 0.0,
    defaultEdgeSoftness: 0.08,
    numeralScale: 0.68,
    description: 'Crisp artisan handmade resin edges with razor specular highlights.',
  },
  {
    id: 'tumbled',
    name: 'Tumbled Classic',
    bevelInset: 0.24,
    edgeDrop: 0.072,
    faceRecess: 0,
    splitBevelNormals: false,
    bevelSteps: 3,
    faceDome: 0.015,
    defaultEdgeSoftness: 0.68,
    numeralScale: 0.54,
    description: 'Soft-worn vintage tabletop stone edges with generous curved corners.',
  },
  {
    id: 'relic',
    name: 'Heavy Relic',
    bevelInset: 0.19,
    edgeDrop: 0.048,
    faceRecess: 0,
    splitBevelNormals: false,
    bevelSteps: 2,
    faceDome: 0.0,
    defaultEdgeSoftness: 0.34,
    numeralScale: 0.56,
    description: 'Broad architectural chamfers suited for heavy metal & runestone dice.',
  },
  {
    id: 'gemcut',
    name: 'Gemstone Facet',
    bevelInset: 0.16,
    edgeDrop: 0.016,
    faceRecess: 0,
    splitBevelNormals: true,
    bevelSteps: 1,
    faceDome: 0.0,
    defaultEdgeSoftness: 0.05,
    numeralScale: 0.58,
    description: 'Steep jewel-cut shoulder facets engineered to catch crisp studio rim lights.',
  },
  {
    id: 'monolith',
    name: 'Inset Plaque',
    bevelInset: 0.13,
    edgeDrop: 0.022,
    faceRecess: 0.042,
    splitBevelNormals: true,
    bevelSteps: 1,
    faceDome: 0.0,
    defaultEdgeSoftness: 0.15,
    numeralScale: 0.56,
    description: 'Physically recessed 3D face plaques framed by raised forged borders.',
  },
  {
    id: 'cathedral',
    name: 'Cathedral Frame',
    bevelInset: 0.17,
    edgeDrop: 0.032,
    faceRecess: 0.024,
    splitBevelNormals: false,
    bevelSteps: 2,
    faceDome: 0.0,
    defaultEdgeSoftness: 0.28,
    numeralScale: 0.57,
    description: 'Refined gilded-heirloom bezel frame with softened outer shoulders and a subtle inner step.',
  },
];

export const DECAL_STYLES: DecalStyleSpec[] = [
  {
    id: 'serif',
    name: 'Chiseled Serif',
    description: 'Deep V-carved classic tabletop serif numerals with recessed 6/9 orientation pips.',
  },
  {
    id: 'runic',
    name: 'Arcane Runic',
    description: 'Engraved fantasy numerals framed by subtle geometric corner runes & max-face crest.',
  },
  {
    id: 'deco',
    name: 'Artisan Deco',
    description: 'Refined geometric numerals with hairline inlaid filigree borders.',
  },
  {
    id: 'minimal',
    name: 'Precision Milled',
    description: 'Clean CNC-engraved geometric numerals with crisp cavity shading.',
  },
];

export const INK_FINISHES: InkFinishSpec[] = [
  {
    id: 'auto',
    name: 'Adaptive Ink',
    description: 'Automatically matches ink materiality (metallic, mineral, or glowing) to active shader.',
  },
  {
    id: 'enamel',
    name: 'Satin Enamel',
    description: 'Hand-filled satin lacquer pooling naturally inside carved grooves.',
  },
  {
    id: 'gilded',
    name: 'Metal Leaf',
    description: 'Burnished metallic foil inlay catching specular highlights along numeral walls.',
  },
  {
    id: 'etched',
    name: 'Raw Etched',
    description: 'Unpainted frosted sandblasted engraving blended subtly into the die body.',
  },
  {
    id: 'glowing',
    name: 'Rune Core',
    description: 'Subsurface emissive core bleeding light upward through carved channels.',
  },
];

export const THROW_STYLES: ThrowStyleSpec[] = [
  {
    id: 'tray-toss',
    name: 'Tray Toss',
    launchHeight: 4.8,
    horizontalSpeed: 10.5,
    downwardSpeed: -3.2,
    angularVelocity: 13.5,
    spread: 1.35,
    description: 'Natural wrist throw sweeping across the octagonal tray.',
  },
  {
    id: 'tower-drop',
    name: 'Tower Drop',
    launchHeight: 7.4,
    horizontalSpeed: 5.5,
    downwardSpeed: -6.5,
    angularVelocity: 17.0,
    spread: 0.85,
    description: 'Steep high-energy tumble emulating OpenRollClient Dice Tower.',
  },
  {
    id: 'power-spin',
    name: 'Power Spin',
    launchHeight: 4.2,
    horizontalSpeed: 14.2,
    downwardSpeed: -2.4,
    angularVelocity: 24.0,
    spread: 1.5,
    description: 'High-torque fast ricochet off cushioned tray bumpers.',
  },
  {
    id: 'gentle',
    name: 'Gentle Roll',
    launchHeight: 3.1,
    horizontalSpeed: 6.2,
    downwardSpeed: -1.8,
    angularVelocity: 8.0,
    spread: 1.2,
    description: 'Controlled low-arc drop for close-up shader observation.',
  },
];

export const INTERIOR_CORES: InteriorCoreSpec[] = [
  {
    id: 'auto',
    name: 'Shader Auto',
    defaultClarity: 0.84,
    defaultFill: 0.08,
    defaultIor: 1.52,
    description: 'Uses each shader preset’s signature 3D volumetric interior.',
  },
  {
    id: 'liquid',
    name: 'Liquid Core',
    defaultClarity: 0.90,
    defaultFill: 0.08,
    defaultIor: 1.52,
    description: 'Crystal-clear glass with gravity-leveled sloshing liquid, meniscus rim, and rising bubbles.',
  },
  {
    id: 'nebula-gas',
    name: 'Swirling Gas',
    defaultClarity: 0.86,
    defaultFill: 0.22,
    defaultIor: 1.46,
    description: 'Raymarched 3D volumetric ectoplasm, smoke filaments, and suspended stardust.',
  },
  {
    id: 'arcane-core',
    name: 'Arcane Core',
    defaultClarity: 0.84,
    defaultFill: 0.14,
    defaultIor: 1.62,
    description: 'Levitating glowing crystal heart orbited by counter-rotating 3D runic rings.',
  },
  {
    id: 'clockwork',
    name: '3D Clockwork',
    defaultClarity: 0.86,
    defaultFill: 0.05,
    defaultIor: 1.06,
    description: 'Solid brass frame with flat sapphire exhibition crystal showing razor-sharp interlocking brass & steel gears.',
  },
  {
    id: 'glacial-prism',
    name: 'Glacial Prism',
    defaultClarity: 0.85,
    defaultFill: 0.12,
    defaultIor: 1.33,
    description: 'Deep refracting ice fracture sheets and shifting caustic light prisms.',
  },
  {
    id: 'molten-heart',
    name: 'Molten Chamber',
    defaultClarity: 0.90,
    defaultFill: 0.18,
    defaultIor: 1.38,
    description: 'Deep parallax blackbody lava glowing and churning beneath matte normal-mapped volcanic basalt.',
  },
  {
    id: 'biolum-spores',
    name: 'Bio Spores',
    defaultClarity: 0.74,
    defaultFill: 0.18,
    defaultIor: 1.46,
    description: 'Translucent living gel filled with dozens of drifting bioluminescent 3D spore orbs.',
  },
  {
    id: 'sauron-eye',
    name: 'Eye of Sauron',
    defaultClarity: 0.92,
    defaultFill: 0.0,
    defaultIor: 1.24,
    description: '3D raymarched Burning Eye suspended in Mordor obsidian that tracks the viewer with a vertical slit pupil.',
  },
  {
    id: 'black-hole',
    name: 'Event Horizon',
    defaultClarity: 0.94,
    defaultFill: 0.0,
    defaultIor: 1.30,
    description: '3D Gargantua black hole with pitch-black singularity, golden photon ring, and warped accretion disk.',
  },
  {
    id: 'storm-core',
    name: 'Tempest Storm',
    defaultClarity: 0.90,
    defaultFill: 0.16,
    defaultIor: 1.34,
    description: 'Swirling 3D thunderclouds inside smoked glass illuminated by internal branching lightning.',
  },
  {
    id: 'constellation',
    name: 'Dice Constellation',
    defaultClarity: 0.92,
    defaultFill: 0.12,
    defaultIor: 1.32,
    description: 'Rotating 3D starfield constellation of luminous polyhedral nodes and gossamer astral filaments.',
  },
  {
    id: 'spider-web',
    name: 'Widow Silk Web',
    defaultClarity: 0.88,
    defaultFill: 0.10,
    defaultIor: 1.36,
    description: 'Suspended 3D radial silver spiderweb threads studded with glistening crystal dewdrops inside smoked obsidian.',
  },
  {
    id: 'dragon-heart',
    name: 'Beating Dragon Heart',
    defaultClarity: 0.92,
    defaultFill: 0.08,
    defaultIor: 1.28,
    description: 'Living 3D pulsing molten Dragon Heart suspended in smoked obsidian with branching fiery arteries.',
  },
  {
    id: 'deep-space',
    name: 'Deep Space Stardust',
    defaultClarity: 0.94,
    defaultFill: 0.16,
    defaultIor: 1.28,
    description: 'Multi-depth parallax galactic nebula clouds, twinkling stars, and swirling golden stardust streams.',
  },
  {
    id: 'sakura-petals',
    name: 'Sakura Petals',
    defaultClarity: 0.90,
    defaultFill: 0.12,
    defaultIor: 1.34,
    description: 'Gently tumbling 3D cherry-blossom petals and golden pollen motes floating inside rose-quartz crystal.',
  },
  {
    id: 'aurora',
    name: 'Aurora Curtains',
    defaultClarity: 0.92,
    defaultFill: 0.14,
    defaultIor: 1.30,
    description: 'Undulating 3D emerald, cyan, and violet Northern Lights curtains inside Arctic night crystal.',
  },
  {
    id: 'phoenix-plume',
    name: 'Phoenix Plume',
    defaultClarity: 0.92,
    defaultFill: 0.10,
    defaultIor: 1.30,
    description: 'Swaying glowing 3D golden-crimson phoenix feather surrounded by rising ember ash.',
  },
  {
    id: 'jellyfish',
    name: 'Abyssal Jellyfish',
    defaultClarity: 0.92,
    defaultFill: 0.10,
    defaultIor: 1.32,
    description: 'Pulsing translucent bioluminescent deep-sea jellyfish with undulating trailing tentacles.',
  },
  {
    id: 'solid',
    name: 'Solid Core',
    defaultClarity: 0.0,
    defaultFill: 0.0,
    defaultIor: 1.50,
    description: 'Classic solid opaque, matte stone, or cast metal die body without transparent interior.',
  },
];

export const LABEL_VFX_PRESETS: LabelVfxSpec[] = [
  { id: 'auto', name: 'Shader Auto', description: 'Matches numeral VFX to the active shader theme.' },
  { id: 'none', name: 'Static Carved', description: 'Pure physical V-carve ink with no animation.' },
  { id: 'arcane-pulse', name: 'Arcane Pulse', description: 'Breathing etheric radiance and traveling magic wave inside glyphs.' },
  { id: 'molten-ember', name: 'Molten Ember', description: 'Rising white-hot lava heat gradient and ember sparks along strokes.' },
  { id: 'prismatic-holo', name: 'Prismatic Holo', description: 'Iridescent view-reactive holographic foil shift across carved decals.' },
  { id: 'electric-arc', name: 'Lightning Arc', description: 'Crackling high-voltage plasma surges snapping through the numerals.' },
  { id: 'void-shimmer', name: 'Void Shimmer', description: 'Undulating ultraviolet abyssal aura and dark-energy edge corona.' },
];

export const SYMBOL_PACKS: SymbolPackSpec[] = [
  { id: 'numerals', name: 'Classic Numerals', description: 'Standard carved polyhedral numerals.' },
  { id: 'crit-emblems', name: 'Crit Emblems (👑 / 💀)', description: 'Replaces max crit face with a Crown and nat-1 with a Skull.' },
  { id: 'arcane-glyphs', name: 'Arcane Runes', description: 'Replaces key faces with carved celestial & elemental sigils.' },
  { id: 'emoji-party', name: 'Emoji Relics', description: 'Replaces faces with vibrant 3D-carved tabletop emojis while keeping math exact.' },
];

export const QUICK_FACE_DECALS: string[] = [
  '👑', '💀', '🔥', '⚡', '🐉', '💎', '⚔️', '👁️', '🌙', '✨', '🩸', '🍀',
];

export function resolveShaderInterior(layer: string): {
  mode: Exclude<InteriorCoreId, 'auto'>;
  clarity: number;
  fill: number;
  ior: number;
  viscosity: number; // 0.1 = watery thin, 0.4 = blood, 0.85 = thick syrup/venom, 0.96 = near-solid amber
} {
  switch (layer) {
    case 'mana-elixir':
      return { mode: 'liquid', clarity: 0.94, fill: 0.06, ior: 1.48, viscosity: 0.16 };
    case 'blood-glass':
      return { mode: 'liquid', clarity: 0.92, fill: 0.06, ior: 1.50, viscosity: 0.38 };
    case 'ooze':
      return { mode: 'liquid', clarity: 0.94, fill: 0.02, ior: 1.46, viscosity: 0.72 };
    case 'venom-vial':
      return { mode: 'liquid', clarity: 0.88, fill: 0.12, ior: 1.44, viscosity: 0.88 };
    case 'amber-fossil':
      return { mode: 'liquid', clarity: 0.82, fill: 0.24, ior: 1.54, viscosity: 0.96 };
    case 'spectral':
      return { mode: 'nebula-gas', clarity: 0.88, fill: 0.20, ior: 1.44, viscosity: 0.35 };
    case 'spectral-dagger':
      return { mode: 'nebula-gas', clarity: 0.82, fill: 0.18, ior: 1.46, viscosity: 0.35 };
    case 'black-dice':
      return { mode: 'nebula-gas', clarity: 0.78, fill: 0.28, ior: 1.28, viscosity: 0.50 };
    case 'shadow':
      return { mode: 'nebula-gas', clarity: 0.78, fill: 0.36, ior: 1.18, viscosity: 0.48 };
    case 'ethereal-wisp':
      return { mode: 'nebula-gas', clarity: 0.90, fill: 0.32, ior: 1.24, viscosity: 0.42 };
    case 'starforged':
      return { mode: 'nebula-gas', clarity: 0.88, fill: 0.22, ior: 1.48, viscosity: 0.40 };
    case 'crystal':
      return { mode: 'arcane-core', clarity: 0.90, fill: 0.12, ior: 1.46, viscosity: 0.45 };
    case 'abyssal':
      return { mode: 'constellation', clarity: 0.92, fill: 0.12, ior: 1.32, viscosity: 0.40 };
    case 'abyssal-veil':
      return { mode: 'constellation', clarity: 0.90, fill: 0.08, ior: 1.26, viscosity: 0.35 };
    case 'cyber-circuit':
      return { mode: 'arcane-core', clarity: 0.72, fill: 0.14, ior: 1.38, viscosity: 0.40 };
    case 'solar-eclipse':
      return { mode: 'arcane-core', clarity: 0.84, fill: 0.15, ior: 1.44, viscosity: 0.50 };
    case 'clockwork':
      return { mode: 'clockwork', clarity: 0.88, fill: 0.05, ior: 1.04, viscosity: 0.50 };
    case 'clockwork-atelier':
      return { mode: 'clockwork', clarity: 0.90, fill: 0.08, ior: 1.04, viscosity: 0.50 };
    case 'gilded':
      return { mode: 'solid', clarity: 0.0, fill: 0.0, ior: 1.50, viscosity: 0.50 };
    case 'frost':
      return { mode: 'glacial-prism', clarity: 0.84, fill: 0.16, ior: 1.31, viscosity: 0.65 };
    case 'opal-prism':
      return { mode: 'glacial-prism', clarity: 0.72, fill: 0.22, ior: 1.45, viscosity: 0.55 };
    case 'sakura-pearl':
      return { mode: 'glacial-prism', clarity: 0.68, fill: 0.20, ior: 1.46, viscosity: 0.52 };
    case 'mother-of-pearl':
    case 'abalone-shell':
      return { mode: 'solid', clarity: 0.0, fill: 0.0, ior: 1.52, viscosity: 0.50 };
    case 'spider-web':
    case 'widow-crimson':
      return { mode: 'spider-web', clarity: 0.88, fill: 0.10, ior: 1.34, viscosity: 0.45 };
    case 'magma':
      return { mode: 'molten-heart', clarity: 0.86, fill: 0.08, ior: 1.38, viscosity: 0.92 };
    case 'dragon-heart':
      return { mode: 'dragon-heart', clarity: 0.92, fill: 0.08, ior: 1.28, viscosity: 0.55 };
    case 'deep-space':
      return { mode: 'deep-space', clarity: 0.94, fill: 0.16, ior: 1.28, viscosity: 0.35 };
    case 'sakura-glass':
      return { mode: 'sakura-petals', clarity: 0.90, fill: 0.12, ior: 1.34, viscosity: 0.45 };
    case 'aurora-borealis':
      return { mode: 'aurora', clarity: 0.92, fill: 0.14, ior: 1.30, viscosity: 0.38 };
    case 'phoenix-feather':
      return { mode: 'phoenix-plume', clarity: 0.92, fill: 0.10, ior: 1.30, viscosity: 0.40 };
    case 'abyssal-jelly':
      return { mode: 'jellyfish', clarity: 0.92, fill: 0.10, ior: 1.32, viscosity: 0.48 };
    case 'faewild-spore':
      return { mode: 'biolum-spores', clarity: 0.82, fill: 0.20, ior: 1.42, viscosity: 0.62 };
    case 'fungal':
      return { mode: 'solid', clarity: 0.0, fill: 0.0, ior: 1.44, viscosity: 0.75 };
    case 'biolum-coral':
      return { mode: 'biolum-spores', clarity: 0.82, fill: 0.22, ior: 1.44, viscosity: 0.55 };
    case 'jade-dragon':
      return { mode: 'biolum-spores', clarity: 0.62, fill: 0.14, ior: 1.50, viscosity: 0.75 };
    case 'sauron-eye':
      return { mode: 'sauron-eye', clarity: 0.92, fill: 0.0, ior: 1.24, viscosity: 0.45 };
    case 'black-hole':
      return { mode: 'black-hole', clarity: 0.94, fill: 0.0, ior: 1.30, viscosity: 0.40 };
    case 'storm-core':
      return { mode: 'storm-core', clarity: 0.92, fill: 0.16, ior: 1.26, viscosity: 0.35 };
    case 'eldritch-grimoire':
      return { mode: 'nebula-gas', clarity: 0.84, fill: 0.28, ior: 1.32, viscosity: 0.48 };
    case 'aether-paladin':
      return { mode: 'arcane-core', clarity: 0.76, fill: 0.14, ior: 1.48, viscosity: 0.42 };
    case 'aether-boiler':
      return { mode: 'clockwork', clarity: 0.86, fill: 0.08, ior: 1.06, viscosity: 0.50 };
    case 'noir-cipher':
    default:
      return { mode: 'solid', clarity: 0.0, fill: 0.0, ior: 1.50, viscosity: 0.50 };
  }
}

export function resolveShaderLabelVfx(layer: string): Exclude<LabelVfxId, 'auto'> {
  switch (layer) {
    case 'blood-glass':
    case 'mana-elixir':
    case 'runestone':
    case 'crystal':
    case 'spectral':
    case 'biolum-coral':
    case 'faewild-spore':
    case 'spider-web':
    case 'sakura-glass':
    case 'aurora-borealis':
    case 'abyssal-jelly':
    case 'deep-space':
    case 'aether-paladin':
      return 'arcane-pulse';
    case 'magma':
    case 'sauron-eye':
    case 'black-hole':
    case 'dragon-heart':
    case 'solar-eclipse':
    case 'amber-fossil':
    case 'widow-crimson':
    case 'phoenix-feather':
    case 'noir-cipher':
    case 'aether-boiler':
      return 'molten-ember';
    case 'opal-prism':
    case 'mother-of-pearl':
    case 'abalone-shell':
    case 'sakura-pearl':
    case 'frost':
    case 'starforged':
      return 'prismatic-holo';
    case 'storm-core':
    case 'cyber-circuit':
    case 'spectral-dagger':
    case 'mercury-cyber':
      return 'electric-arc';
    case 'abyssal':
    case 'shadow':
    case 'ethereal-wisp':
    case 'venom-vial':
    case 'ooze':
    case 'wood':
    case 'eldritch-grimoire':
      return 'void-shimmer';
    default:
      return 'none';
  }
}

const ARCANE_SIGIL_SET = ['☀', '☠', '☽', '✦', '⚡', '◈', '❖', '☥', '❂', '✧', '✴', '⟐'];
const EMOJI_PARTY_SET = [
  '👑', '💀', '🔥', '⚡', '🐉', '💎', '⚔️', '👁️', '🌙', '✨',
  '🩸', '🍀', '🛡️', '☄️', '🔮', '🦇', '🐍', '❄️', '🌋', '🌟',
];

export function resolveFaceDisplaySymbol(
  dieType: DieType,
  faceIndex: number,
  faceValue: number,
  defaultLabel: string,
  maxFaceValue: number,
  symbolPack: SymbolPackId,
  customOverrides?: Record<string, string>,
): { symbol: string; isCustomDecal: boolean } {
  const custom = customOverrides?.[String(faceIndex)]?.trim();
  if (custom) {
    return { symbol: custom, isCustomDecal: true };
  }

  if (symbolPack === 'numerals') {
    return { symbol: defaultLabel, isCustomDecal: false };
  }

  const isMax = dieType === 'd100' ? defaultLabel === '00' : faceValue === maxFaceValue;
  const isMin = dieType === 'd100' ? defaultLabel === '10' : faceValue === 1;

  if (symbolPack === 'crit-emblems') {
    if (isMax) return { symbol: '👑', isCustomDecal: true };
    if (isMin && dieType !== 'd4') return { symbol: '💀', isCustomDecal: true };
    return { symbol: defaultLabel, isCustomDecal: false };
  }

  if (symbolPack === 'arcane-glyphs') {
    if (isMax) return { symbol: '☀', isCustomDecal: true };
    if (isMin) return { symbol: '☠', isCustomDecal: true };
    if (faceIndex % 3 === 0) {
      return { symbol: ARCANE_SIGIL_SET[faceIndex % ARCANE_SIGIL_SET.length], isCustomDecal: true };
    }
    return { symbol: defaultLabel, isCustomDecal: false };
  }

  // emoji-party: replace all faces with expressive carved emojis!
  if (isMax) return { symbol: '👑', isCustomDecal: true };
  if (isMin) return { symbol: '💀', isCustomDecal: true };
  return {
    symbol: EMOJI_PARTY_SET[(faceIndex + 2) % EMOJI_PARTY_SET.length],
    isCustomDecal: true,
  };
}

export interface ParsedDiceTerm {
  type: DieType;
  count: number;
  keep?: 'kh' | 'kl';
  keepCount?: number;
}

export interface ParsedDiceExpression {
  terms: ParsedDiceTerm[];
  modifier: number;
  normalized: string;
}

/**
 * Parses standard tabletop / OpenRollClient dice notation like:
 * "1d20", "2d20kh1+5", "4d6", "1d100+1d10", "1d4+1d6+1d8+1d10+1d12+1d20"
 */
export function parseDiceNotation(input: string): ParsedDiceExpression {
  const cleaned = input.trim().toLowerCase().replace(/\s+/g, '');
  if (!cleaned) {
    return { terms: [{ type: 'd20', count: 1 }], modifier: 0, normalized: '1d20' };
  }

  const tokenRegex = /([+-]?)(\d*)d(\d+)(k[hl]\d+)?|([+-]?\d+)/g;
  const terms: ParsedDiceTerm[] = [];
  let modifier = 0;
  let match: RegExpExecArray | null;

  const validSides: Record<number, DieType> = {
    4: 'd4',
    6: 'd6',
    8: 'd8',
    10: 'd10',
    12: 'd12',
    20: 'd20',
    100: 'd100',
  };

  while ((match = tokenRegex.exec(cleaned)) !== null) {
    if (match[3]) {
      const sign = match[1] === '-' ? -1 : 1;
      const rawCount = match[2] ? parseInt(match[2], 10) : 1;
      const sides = parseInt(match[3], 10);
      const dieType = validSides[sides];
      if (dieType && sign > 0 && rawCount > 0) {
        const clampedCount = Math.min(rawCount, 12);
        const keepSpec = match[4];
        const term: ParsedDiceTerm = { type: dieType, count: clampedCount };
        if (keepSpec) {
          term.keep = keepSpec.startsWith('kh') ? 'kh' : 'kl';
          term.keepCount = Math.max(1, parseInt(keepSpec.slice(2), 10) || 1);
        }
        terms.push(term);
      }
    } else if (match[5]) {
      const val = parseInt(match[5], 10);
      if (Number.isFinite(val)) modifier += val;
    }
  }

  if (terms.length === 0) {
    terms.push({ type: 'd20', count: 1 });
  }

  // Cap total dice spawned to 16 for crisp physics & visibility
  let running = 0;
  const boundedTerms: ParsedDiceTerm[] = [];
  for (const t of terms) {
    if (running >= 16) break;
    const take = Math.min(t.count, 16 - running);
    boundedTerms.push({ ...t, count: take });
    running += take;
  }

  const parts = boundedTerms.map(
    (t) => `${t.count}${t.type}${t.keep && t.keepCount ? `${t.keep}${t.keepCount}` : ''}`,
  );
  const modStr = modifier === 0 ? '' : modifier > 0 ? `+${modifier}` : `${modifier}`;
  return {
    terms: boundedTerms,
    modifier,
    normalized: `${parts.join('+')}${modStr}`,
  };
}

/**
 * 32-bit FNV-1a hash matching OpenRollClient's deterministic dual-salt die ID format.
 */
function fnv1a32(str: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function serializeOrcDieFingerprint(spec: ORCDieSpec): string {
  const { shape, skin, symbols, surface } = spec;
  return [
    spec.name,
    `${shape.sides}|${shape.model}|${shape.manifest}`,
    `${skin.textureId}|${skin.texture}|${skin.tint}|${skin.accent}|${skin.faceColors.join(',')}`,
    `${symbols.id}|${symbols.kind}|${symbols.atlas}|${symbols.columns}|${symbols.rows}|${symbols.color}|${symbols.outline}|${symbols.depth}`,
    `${surface.metalness}|${surface.roughness}|${surface.transmission}|${surface.ior}|${surface.clearcoat}|${surface.emissiveStrength}`,
    spec.effects.map((e) => `${e.kind}:${e.color}:${e.intensity}:${e.params.join('.')}`).join(';'),
    `${spec.flags}`,
  ].join(' ');
}

export function computeOrcDieId(spec: ORCDieSpec): string {
  const fp = serializeOrcDieFingerprint({ ...spec, id: '' });
  const a = fnv1a32(fp);
  const b = fnv1a32(`${fp} salt`);
  return `${a.toString(36)}${b.toString(36).padStart(7, '0')}`;
}

export interface BuildOrcSpecInput {
  dieType: DieType;
  shader: ORCShaderPreset;
  materialOverride: ORCMaterialPreset;
  tint: string;
  accent: string;
  glow: string;
  intensity: number;
  params: number[];
  numeralColor: string;
  numeralOutline: string;
  numeralDepth: number;
  profile: ModelProfileId;
  decalStyle?: DecalStyleId;
  interiorCore?: InteriorCoreId;
  labelVfx?: LabelVfxId;
  faceOverrides?: Record<string, string>;
  throwScale: number;
  sound: DieSoundClass;
}

export function buildOrcDieSpec(input: BuildOrcSpecInput): ORCDieSpec {
  const surface = input.materialOverride.surface
    ? { ...input.materialOverride.surface, emissiveStrength: input.shader.surface.emissiveStrength }
    : { ...input.shader.surface };

  const effects: ORCEffectSpec[] = [];
  if (input.shader.layer !== '') {
    effects.push({
      kind: `surface:${input.shader.layer}`,
      color: input.glow,
      intensity: Number(input.intensity.toFixed(3)),
      params: input.params.map((p) => Number(p.toFixed(3))),
    });
  }

  const resolvedCore =
    input.interiorCore && input.interiorCore !== 'auto'
      ? input.interiorCore
      : resolveShaderInterior(input.shader.layer).mode;
  if (resolvedCore !== 'solid') {
    effects.push({
      kind: `interior:${resolvedCore}`,
      color: input.glow,
      intensity: Number(input.intensity.toFixed(3)),
      params: [resolveShaderInterior(input.shader.layer).clarity, resolveShaderInterior(input.shader.layer).fill],
    });
  }

  const symbolId = input.decalStyle ? `numerals-${input.decalStyle}` : 'numerals';
  const hasOverrides = input.faceOverrides && Object.keys(input.faceOverrides).length > 0;

  const draft: ORCDieSpec = {
    id: '',
    name: `${input.shader.name} ${input.dieType.toUpperCase()}`,
    shape: {
      sides: DIE_SIDES_MAP[input.dieType],
      model: `/board/dice/foundry/${input.dieType}-${input.profile}.glb`,
      manifest: `/board/dice/foundry/${input.dieType}-${input.profile}-faces.json`,
    },
    skin: {
      textureId: input.shader.id,
      texture: `/board/dice/skins/${input.shader.id}.webp`,
      tint: input.tint,
      accent: input.accent,
      faceColors: [],
    },
    symbols: {
      id: symbolId,
      kind: 0,
      atlas: `/board/dice/symbols/${symbolId}-5x4.webp`,
      columns: 5,
      rows: 4,
      color: input.numeralColor,
      outline: input.numeralOutline,
      depth: Number(input.numeralDepth.toFixed(2)),
      ...(input.labelVfx && input.labelVfx !== 'none' ? { vfx: input.labelVfx } : {}),
      ...(hasOverrides ? { faceOverrides: { ...input.faceOverrides } } : {}),
    },
    surface,
    effects,
    flags: 0,
    throwScale: Number(input.throwScale.toFixed(2)),
    sound: input.sound,
  };

  return {
    ...draft,
    id: computeOrcDieId(draft),
  };
}

/**
 * Generates a ready-to-paste Antigravity / agent prompt to extract OpenRollClient's
 * internal dice engine, shaders, and asset loaders into a standalone publishable npm package.
 */
export function generateAntigravityPackagingPrompt(): string {
  return `Extract OpenRollClient's 3D dice renderer, shader registry, and die specification engine into a standalone, framework-agnostic npm package named \`@openrollclient/dice-kit\` so external builders (like a Dice Foundry or studio web app) can import and run the exact production ORC dice front-end directly.

### 1. Package Structure & Exports (\`packages/dice-kit\`)
Create a clean TypeScript ESM package with zero SvelteKit / app-shell dependencies (peer deps: \`three\` and our physics engine only):
- \`@openrollclient/dice-kit\` (main entry):
  - \`createOrcDiceStage(container: HTMLElement, options: OrcStageOptions)\` — mounts the Three.js dice tray, lighting, physics, and live preview/throw API (\`throw(notation, specs)\`, \`inspect(spec)\`, \`updateSpec(spec)\`, \`setHighlight(crit)\`, \`dispose()\`).
  - \`computeOrcDieId(spec)\`, \`serializeOrcDieSpec(spec)\`, \`parseDiceNotation(expr)\` — deterministic ID & schema helpers (using \`@openrollclient/flags\` for die flags).
- \`@openrollclient/dice-kit/shaders\`:
  - Export the full \`SURFACE_SHADERS\` registry (all \`surface:<layer>\` shaders), \`MATERIAL_PRESETS\`, \`CRIT_HIGHLIGHTS\`, and \`createOrcDieMaterial(spec, textures)\` + \`registerSurfaceShader(layerId, wgslChunk)\` so external tools can prototype and hot-register new shaders at runtime.
- \`@openrollclient/dice-kit/models\`:
  - Export the die geometry / \`faces.json\` manifest loader, face-value reader (\`readFaceUp(manifest, quat)\`), and asset base URL resolver (\`assetBaseUrl: 'https://cdn.openrollclient.com/board/dice'\`).

### 2. Asset & CORS Support
- Serve \`/board/dice/**/*.glb\`, \`faces.json\`, skin textures, and symbol atlases from \`https://cdn.openrollclient.com/board/dice/\` with \`Access-Control-Allow-Origin: *\` and immutable cache headers, AND support passing a custom \`assetBaseUrl\` or in-memory \`Blob\` / \`THREE.BufferGeometry\` override for local prototyping.

### 3. Build, Bundle & Publish Setup
- Bundle with \`tsup\` (or Vite library mode) producing tree-shakeable ESM (\`dist/index.js\`), full \`.d.ts\` declarations, and side-effect-free exports in \`package.json\`.
- Add a \`verify\` script that runs unit tests on die ID determinism, face-manifest reading, and shader compilation, then run \`npm publish --access public\` (or publish to GitHub Packages under \`@OpenRollClient/dice-kit\`).`;
}

// ============================================================================
// MODULAR SHADER ARCHETYPES REGISTRY (48 Presets -> 8 Reusable Shader Families)
// ============================================================================

export type ModularShaderArchetypeId =
  | 'optical-vessel'
  | 'cellular-craft'
  | 'forged-metal'
  | 'liquid-metal'
  | 'ethereal-smoke'
  | 'veined-mineral'
  | 'iridescent-prism'
  | 'arcane-circuit';

export interface ModularShaderArchetypeSpec {
  id: ModularShaderArchetypeId;
  index: number;
  name: string;
  description: string;
  customizableKnobs: string[];
  layers: string[];
}

export const MODULAR_SHADER_ARCHETYPES: ModularShaderArchetypeSpec[] = [
  {
    id: 'optical-vessel',
    index: 0,
    name: 'Optical Glass Vessel',
    description: 'Zero-noise Fresnel glass shell paired with swappable volumetric interiors (liquid, constellation, nebula, web, storm, diorama).',
    customizableKnobs: ['tint', 'accent', 'glow', 'interiorCore', 'glassClarity', 'interiorFill', 'ior'],
    layers: [
      'blood-glass', 'ooze', 'abyssal', 'abyssal-veil', 'black-hole', 'storm-core',
      'dragon-heart', 'mana-elixir', 'venom-vial', 'spider-web', 'widow-crimson',
      'deep-space', 'sakura-glass', 'aurora-borealis', 'phoenix-feather', 'abyssal-jelly',
      'starforged',
    ],
  },
  {
    id: 'cellular-craft',
    index: 1,
    name: 'Cellular & Seam Craft',
    description: 'Voronoi cell/fissure generator parameterized for molten magma basalt, kintsugi gold seams, emerald spore webs, carved bone, and cathedral mullions.',
    customizableKnobs: ['tint', 'accent', 'glow', 'cellScale (p0)', 'seamWidth (p1)', 'roughness', 'metalness'],
    layers: ['crystal', 'magma', 'bone', 'obsidian-gold', 'biolum-coral', 'faewild-spore', 'stained-cathedral', 'eldritch-grimoire'],
  },
  {
    id: 'forged-metal',
    index: 2,
    name: 'Brushed & Forged Metal',
    description: 'Anisotropic brushed/folded metal & horological bezels covering gilded brass, clockwork tourbillons, Damascus steel, rusted iron, and spectral steel.',
    customizableKnobs: ['tint', 'accent', 'glow', 'grainScale (p0)', 'patina/wear (p1)', 'metalness', 'roughness'],
    layers: ['gilded', 'clockwork', 'clockwork-atelier', 'damascus-steel', 'rust', 'spectral-dagger', 'aether-boiler'],
  },
  {
    id: 'liquid-metal',
    index: 3,
    name: 'Liquid Metal',
    description: 'Animated wave-ripple chrome and neon-etched liquid mercury.',
    customizableKnobs: ['tint', 'accent', 'glow', 'rippleFreq (p0)', 'intensity', 'labelVfx'],
    layers: ['liquid-mercury', 'mercury-cyber'],
  },
  {
    id: 'ethereal-smoke',
    index: 4,
    name: 'Ethereal Smoke & Void',
    description: 'Dual-flow shadow wisps and backlit eclipse rims covering Spectral, Shadow VFX, and Black Dice.',
    customizableKnobs: ['tint', 'accent', 'glow', 'wispScale (p0)', 'rimContrast (p1)'],
    layers: ['spectral', 'shadow', 'ethereal-wisp', 'black-dice'],
  },
  {
    id: 'veined-mineral',
    index: 5,
    name: 'Veined Stone, Wood & Ceramic',
    description: 'Domain-warped veining and organic matte relief covering Jade, Cobalt Porcelain, Blood Marble, Runestone, Corrupted Wood, Fungal, and Amber.',
    customizableKnobs: ['tint', 'accent', 'glow', 'veinScale (p0)', 'crackle/relief (p1)', 'roughness', 'clearcoat'],
    layers: ['', 'runestone', 'fungal', 'wood', 'jade-dragon', 'amber-fossil', 'porcelain-cobalt', 'blood-marble', 'aether-paladin'],
  },
  {
    id: 'iridescent-prism',
    index: 6,
    name: 'Iridescent, Pearl & Glacial Prism',
    description: 'View-angle thin-film rainbow dispersion, mother-of-pearl nacre, abalone shell, and glacial ice refraction.',
    customizableKnobs: ['tint', 'accent', 'glow', 'dispersionShift (p0)', 'frostDensity (p1)'],
    layers: ['frost', 'opal-prism', 'mother-of-pearl', 'abalone-shell', 'sakura-pearl'],
  },
  {
    id: 'arcane-circuit',
    index: 7,
    name: 'Arcane & Tech Circuit',
    description: 'Geometric energy traces and high-contrast focal cores (Aether Circuit, Solar Eclipse, Eye of Sauron, Noir Cipher).',
    customizableKnobs: ['tint', 'accent', 'glow', 'gridDensity (p0)', 'pulseSpeed (p1)', 'labelVfx'],
    layers: ['cyber-circuit', 'solar-eclipse', 'sauron-eye', 'noir-cipher'],
  },
];

const LAYER_TO_ARCHETYPE_MAP = new Map<string, ModularShaderArchetypeSpec>();
for (const arch of MODULAR_SHADER_ARCHETYPES) {
  for (const layer of arch.layers) {
    LAYER_TO_ARCHETYPE_MAP.set(layer, arch);
  }
}

export function getShaderArchetype(layer: string): ModularShaderArchetypeSpec {
  return LAYER_TO_ARCHETYPE_MAP.get(layer) ?? MODULAR_SHADER_ARCHETYPES[5];
}

export function getShaderArchetypeIndex(layer: string): number {
  return getShaderArchetype(layer).index;
}



