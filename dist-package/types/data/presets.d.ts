/**
 * OpenRollClient (ORC) compatible Dice, Material, Shader, Decal, Highlight & Throw Schemas.
 * Mirrors the data contracts from openrollclient.com so presets, models, face manifests,
 * and WGSL shaders can be exported and ported cleanly, plus an Antigravity packaging spec
 * to bundle OpenRollClient's own renderer into a reusable @openrollclient/dice-kit package.
 */
export type DieType = 'd4' | 'd6' | 'd8' | 'd10' | 'd100' | 'd12' | 'd20';
export type DieSoundClass = 'resin' | 'wood' | 'bone' | 'stone' | 'obsidian' | 'glass' | 'crystal' | 'metal' | 'clockwork' | 'arcane';
export type ModelProfileId = 'standard' | 'soft-blend' | 'pillow' | 'sharp' | 'relic' | 'tumbled' | 'gemcut' | 'monolith' | 'cathedral';
export type DecalStyleId = 'serif' | 'runic' | 'deco' | 'minimal';
export type InkFinishId = 'auto' | 'enamel' | 'gilded' | 'etched' | 'glowing';
export type InteriorCoreId = 'auto' | 'liquid' | 'nebula-gas' | 'arcane-core' | 'clockwork' | 'glacial-prism' | 'molten-heart' | 'biolum-spores' | 'sauron-eye' | 'black-hole' | 'storm-core' | 'constellation' | 'spider-web' | 'dragon-heart' | 'deep-space' | 'sakura-petals' | 'aurora' | 'phoenix-plume' | 'jellyfish' | 'solid';
export type LabelVfxId = 'auto' | 'none' | 'arcane-pulse' | 'molten-ember' | 'prismatic-holo' | 'electric-arc' | 'void-shimmer';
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
    kind: string;
    color: string;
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
    layer: string;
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
    id: 'pack' | 'matte-resin' | 'polished-metal' | 'clear-glass' | 'brushed-brass' | 'satin-ceramic';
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
    bevelInset: number;
    edgeDrop: number;
    faceRecess: number;
    splitBevelNormals: boolean;
    bevelSteps: number;
    faceDome: number;
    defaultEdgeSoftness: number;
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
export declare const DIE_TYPES: DieType[];
export declare const DIE_SIDES_MAP: Record<DieType, number>;
/**
 * All 17 official OpenRollClient surface shaders + 12 Foundry candidate shaders
 * adhering to the exact ORC `surface:<layer>` contract.
 */
export declare const ORC_SHADER_PRESETS: ORCShaderPreset[];
export declare const ORC_MATERIAL_PRESETS: ORCMaterialPreset[];
export declare const ORC_CRIT_HIGHLIGHTS: ORCCritHighlight[];
export declare const MODEL_PROFILES: ModelProfileSpec[];
export declare const DECAL_STYLES: DecalStyleSpec[];
export declare const INK_FINISHES: InkFinishSpec[];
export declare const THROW_STYLES: ThrowStyleSpec[];
export declare const INTERIOR_CORES: InteriorCoreSpec[];
export declare const LABEL_VFX_PRESETS: LabelVfxSpec[];
export declare const SYMBOL_PACKS: SymbolPackSpec[];
export declare const QUICK_FACE_DECALS: string[];
export declare function resolveShaderInterior(layer: string): {
    mode: Exclude<InteriorCoreId, 'auto'>;
    clarity: number;
    fill: number;
    ior: number;
    viscosity: number;
};
export declare function resolveShaderLabelVfx(layer: string): Exclude<LabelVfxId, 'auto'>;
export declare function resolveFaceDisplaySymbol(dieType: DieType, faceIndex: number, faceValue: number, defaultLabel: string, maxFaceValue: number, symbolPack: SymbolPackId, customOverrides?: Record<string, string>): {
    symbol: string;
    isCustomDecal: boolean;
};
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
export declare function parseDiceNotation(input: string): ParsedDiceExpression;
export declare function serializeOrcDieFingerprint(spec: ORCDieSpec): string;
export declare function computeOrcDieId(spec: ORCDieSpec): string;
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
export declare function buildOrcDieSpec(input: BuildOrcSpecInput): ORCDieSpec;
/**
 * Generates a ready-to-paste Antigravity / agent prompt to extract OpenRollClient's
 * internal dice engine, shaders, and asset loaders into a standalone publishable npm package.
 */
export declare function generateAntigravityPackagingPrompt(): string;
export type ModularShaderArchetypeId = 'optical-vessel' | 'cellular-craft' | 'forged-metal' | 'liquid-metal' | 'ethereal-smoke' | 'veined-mineral' | 'iridescent-prism' | 'arcane-circuit';
export interface ModularShaderArchetypeSpec {
    id: ModularShaderArchetypeId;
    index: number;
    name: string;
    description: string;
    customizableKnobs: string[];
    layers: string[];
}
export declare const MODULAR_SHADER_ARCHETYPES: ModularShaderArchetypeSpec[];
export declare function getShaderArchetype(layer: string): ModularShaderArchetypeSpec;
export declare function getShaderArchetypeIndex(layer: string): number;
