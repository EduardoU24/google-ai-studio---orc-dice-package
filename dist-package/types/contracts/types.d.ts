/**
 * @orc/dice-foundry — Public Visual Contracts & Type Definitions.
 *
 * Physics-agnostic, UI-agnostic, and audio-agnostic contracts aligned with
 * OpenRollClient (ORC) core realizer and catalog conventions.
 */
export type DieType = 'd4' | 'd6' | 'd8' | 'd10' | 'd100' | 'd12' | 'd20';
export type DieSoundClass = 'resin' | 'wood' | 'bone' | 'stone' | 'obsidian' | 'glass' | 'crystal' | 'metal' | 'clockwork' | 'arcane';
export type ModelProfileId = 'standard' | 'soft-blend' | 'pillow' | 'sharp' | 'relic' | 'tumbled' | 'gemcut' | 'monolith' | 'cathedral';
export type DecalStyleId = 'serif' | 'runic' | 'deco' | 'minimal';
export type InkFinishId = 'auto' | 'enamel' | 'gilded' | 'etched' | 'glowing';
export type InteriorCoreId = 'auto' | 'liquid' | 'nebula-gas' | 'arcane-core' | 'clockwork' | 'glacial-prism' | 'molten-heart' | 'biolum-spores' | 'sauron-eye' | 'black-hole' | 'storm-core' | 'constellation' | 'spider-web' | 'dragon-heart' | 'deep-space' | 'sakura-petals' | 'aurora' | 'phoenix-plume' | 'jellyfish' | 'solid';
export type ResolvedInteriorMode = Exclude<InteriorCoreId, 'auto'>;
export type LabelVfxId = 'auto' | 'none' | 'arcane-pulse' | 'molten-ember' | 'prismatic-holo' | 'electric-arc' | 'void-shimmer';
export type ResolvedLabelVfxId = Exclude<LabelVfxId, 'auto'>;
export type SymbolPackId = 'numerals' | 'crit-emblems' | 'arcane-glyphs' | 'emoji-party';
export type ThrowStyleId = 'tray-toss' | 'tower-drop' | 'power-spin' | 'gentle';
export type ModularShaderArchetypeId = 'optical-vessel' | 'cellular-craft' | 'forged-metal' | 'liquid-metal' | 'ethereal-smoke' | 'veined-mineral' | 'iridescent-prism' | 'arcane-circuit';
export type GpuBackendKind = 'WebGPU';
export declare enum EDiceFamilyFlags {
    None = 0,
    Fire = 1,
    Frost = 2,
    Arcane = 4,
    Nature = 8,
    Shadow = 16,
    Light = 32,
    Storm = 64,
    Metal = 128,
    Stone = 256,
    Volumetric = 512
}
export declare enum EDiceQualityTier {
    Low = 0,
    Balanced = 1,
    Ultra = 2
}
export declare enum EDiceRenderBucket {
    Hero = 0,
    InstancedNear = 1,
    InstancedFar = 2
}
export type DiceLocaleKey = 'en' | 'es' | 'de' | 'fr' | 'zh' | 'jp';
export interface ILocalizedText {
    en: string;
    es: string;
    de: string;
    fr: string;
    zh: string;
    jp: string;
}
export interface Quat {
    x: number;
    y: number;
    z: number;
    w: number;
}
export type Vec3Tuple = readonly [number, number, number];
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
    description: string;
    clarity: number;
    fill: number;
    ior: number;
    viscosity: number;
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
export interface ModularShaderArchetypeSpec {
    id: ModularShaderArchetypeId;
    index: number;
    name: string;
    description: string;
    customizableKnobs: string[];
    layers: string[];
}
export interface IDiceEntry {
    slug: string;
    pack: 'orc-dice-foundry';
    recipeId: string;
    presetId: string;
    layer: string;
    category: 'orc-official' | 'foundry-new';
    name: ILocalizedText;
    desc: ILocalizedText;
    contents: string;
    archetype: ModularShaderArchetypeId;
    interiorMode: ResolvedInteriorMode;
    labelVfx: ResolvedLabelVfxId;
    cost: number;
    priority: number;
    preload: boolean;
    flags: number;
    recommendedSound: DieSoundClass;
}
export interface IDiceRecipe {
    id: string;
    presetId: string;
    layer: string;
    archetype: ModularShaderArchetypeId;
    archetypeIndex: number;
    category: 'orc-official' | 'foundry-new';
    animated: boolean;
    featured: boolean;
    defaultProfile: ModelProfileId;
    defaultDecalStyle: DecalStyleId;
    defaultInkFinish: InkFinishId;
    interiorMode: ResolvedInteriorMode;
    volumetricBucket: number;
    glassClarity: number;
    interiorFill: number;
    ior: number;
    viscosity: number;
    labelVfx: ResolvedLabelVfxId;
    tint: string;
    accent: string;
    glow: string;
    numeralColor: string;
    numeralOutline: string;
    intensity: number;
    params: [number, number, number];
    paramLabels: string[];
    surface: ORCSurfaceSpec;
    cost: number;
    recommendedSound: DieSoundClass;
}
export interface IExistingDiceSnapshotEntry {
    slug: string;
    pack: 'orc-official';
    layer: string;
    name: string;
    sound: DieSoundClass;
    animated: boolean;
    description: string;
}
export interface IDiceCompatibilityMapping {
    legacySlug: string;
    recommendedRecipeId: string;
    variantRecipeIds: string[];
    notes: string;
}
export interface IDiceManifest {
    packId: 'orc-dice-foundry';
    packageName: '@orc/dice-foundry';
    version: string;
    engine: 'webgpu-wasm';
    counts: {
        polyhedra: number;
        modelProfiles: number;
        presets: number;
        entries: number;
        recipes: number;
        officialSnapshotEntries: number;
        compatibilityMappings: number;
        archetypes: number;
        volumetricInteriors: number;
        volumetricShaderBuckets: number;
        labelVfxPresets: number;
        decalStyles: number;
        inkFinishes: number;
        symbolPacks: number;
        locales: number;
    };
    budgets: {
        maxHeroCost: number;
        maxHeroInstances: number;
        maxInstancedDice: number;
        paletteCapacity: number;
        paletteBytes: number;
    };
    dependencies: Record<string, string>;
    peerDependencies: Record<string, string>;
    recommendedFamilyEnumExpansions: string[];
    recipes: string[];
}
export interface PolyhedronFaceDef {
    value: number;
    label: string;
    normal: [number, number, number];
    center: [number, number, number];
    up: [number, number, number];
    right: [number, number, number];
    vertices: [number, number, number][];
}
export interface PolyhedronBlueprint {
    type: DieType;
    sides: number;
    radius: number;
    readMode: 'face-up' | 'apex-up';
    faces: PolyhedronFaceDef[];
    convexHullVertices: Float32Array;
    packedFaceNormals: Float32Array;
}
export interface DieMeshData {
    dieType: DieType;
    profile: ModelProfileId;
    vertices: Float32Array;
    vertexCount: number;
    faceVertexCount: number;
    bevelVertexCount: number;
    wireIndices: Uint16Array;
    boundsMin: [number, number, number];
    boundsMax: [number, number, number];
}
export interface RawNumeralAtlas {
    width: number;
    height: number;
    decalRgba: Uint8Array;
    normalRgba: Uint8Array;
}
export interface TopFaceReading {
    faceIndex: number;
    value: number;
    label: string;
    alignmentDot: number;
}
export interface LoadedDieAlignment {
    faceIndex: number;
    correctionQuat: Quat;
    targetQuat: Quat;
    angleRadians: number;
}
export interface PalettePackOptions {
    materialOverride?: ORCMaterialPreset;
    interiorCoreOverride?: InteriorCoreId;
    glassClarityOverride?: number;
    labelVfxOverride?: LabelVfxId;
    inkFinish?: InkFinishId;
    intensityScale?: number;
}
export interface ResolvedVisualAppearance {
    layerId: number;
    archetypeIndex: number;
    tintLinear: [number, number, number];
    accentLinear: [number, number, number];
    glowLinear: [number, number, number];
    numeralColorLinear: [number, number, number];
    numeralOutlineLinear: [number, number, number];
    surface: ORCSurfaceSpec;
    interiorModeId: number;
    glassClarity: number;
    interiorFill: number;
    ior: number;
    viscosity: number;
    labelVfxId: number;
    inkFinishId: number;
    params: [number, number, number];
    intensity: number;
}
export interface ExternalCameraState {
    viewProj: Float32Array;
    cameraPos: [number, number, number];
    exposure?: number;
    time?: number;
    qualityTier?: 0 | 1 | 2;
    showTray?: boolean;
    showShadows?: boolean;
}
export interface ExternalDieVisualPose {
    dieType: DieType;
    position: Vec3Tuple;
    quaternion: Quat;
    scale?: number;
    preset?: ORCShaderPreset | string;
    profile?: ModelProfileId;
    edgeSoftness?: number;
    decalStyle?: DecalStyleId;
    inkFinish?: InkFinishId;
    symbolPack?: SymbolPackId;
    faceOverrides?: Record<string, string>;
    interiorCore?: InteriorCoreId;
    glassClarity?: number;
    interiorFill?: number;
    labelVfx?: LabelVfxId;
    materialOverride?: ORCMaterialPreset;
    loadedTargetValue?: number;
    loadedBlendAlpha?: number;
    agitation?: number;
    sloshPhase?: number;
    localGravity?: [number, number, number];
    critStrength?: number;
    critColor?: [number, number, number];
    critMode?: 0 | 1;
    dieSeed?: number;
    wireframe?: boolean;
}
export interface VisualRendererOptions {
    presets?: readonly ORCShaderPreset[];
    paletteOptions?: PalettePackOptions;
}
export interface DieDrawCommand {
    meshKey: string;
    atlasKey: string;
    modelMatrix: Float32Array;
    shadowX: number;
    shadowZ: number;
    shadowScale: number;
    shadowAlpha: number;
    shadowGlow: [number, number, number];
    shadowGlowAlpha: number;
    tint: [number, number, number];
    accent: [number, number, number];
    glow: [number, number, number];
    intensity: number;
    layerId: number;
    inkFinish: number;
    params: [number, number, number, number];
    numColor: [number, number, number];
    numOutline: [number, number, number];
    numDepth: number;
    critStrength: number;
    critColor: [number, number, number];
    critMode: number;
    metalness: number;
    roughness: number;
    clearcoat: number;
    transmission: number;
    interiorMode: number;
    glassClarity: number;
    interiorFill: number;
    agitation: number;
    localGravity: [number, number, number];
    labelVfxMode: number;
    worldCenter: [number, number, number];
    dieScale: number;
    sloshPhase: number;
    viscosity: number;
    ior: number;
    dieSeed: number;
    wireframe: boolean;
    /** Appear / disappear transition progress in [0..1] (1 = fully materialized, 0 = vanished). */
    appear?: number;
    /** Style-matched appear shader mode (0..7). */
    appearMode?: number;
    /** Transition direction (+1 = appearing, -1 = disappearing). */
    appearDir?: number;
}
export interface InstancedBatchCommand {
    meshKey: string;
    atlasKey: string;
    instances: Float32Array;
    instanceCount: number;
    drawShadows?: boolean;
}
export interface TrayMorphWeights {
    /** 0 = snapped-up hexagonal dice tray, 1 = completely open flat hexagonal velvet mat. */
    openFlat: number;
    /** -1..+1 smooth cylindrical bend / unroll curl across the flexible leather-velvet mat. */
    bendCurl: number;
    /** 0..1 elevated placement lift with gravity-draped outer rim for placing the mat onto the table. */
    placeLift: number;
    /** 0..1 independent articulation/flare of the 6 pinched corner snap ears & upper walls. */
    cornerRelax: number;
}
export interface RenderSceneFrame {
    viewProj: Float32Array;
    cameraPos: [number, number, number];
    time: number;
    exposure: number;
    showTray: boolean;
    /** When true, renders the architectural 3D Dice Tower & integrated velvet catch tray instead of the hexagonal mat. */
    showTower?: boolean;
    showShadows: boolean;
    qualityTier: number;
    /** Hexagonal velvet tray / Dice Tower pre-roll reveal progress (0 = hidden, 1 = fully unfolded/assembled). */
    trayReveal?: number;
    /** Starlight lock-in flash pulse on the ORC constellation cloth (0..1). */
    trayFlash?: number;
    /** Packed GPU blend-shape weights for the hexagonal velvet mat: [openFlat, bendCurl, placeLift, cornerRelax]. */
    trayMorph?: [number, number, number, number];
    /** Global appear/disappear progress for hardware-instanced swarm dice (0..1). */
    swarmAppear?: number;
    /** Optional explicit appear shader mode override for swarm (-1 = auto per archetype). */
    swarmAppearMode?: number;
    /** Active genre theme ID for the 3D Dice Tower and Hexagonal Velvet Mat. */
    towerTheme?: string;
    dice: DieDrawCommand[];
    diceCount?: number;
    instancedBatches?: InstancedBatchCommand[];
    instancedBatchCount?: number;
}
export interface IDiceSpawnRequest {
    id?: string;
    dieType: DieType;
    /** Recipe id (`surface.dragon-heart`), entry slug (`dice.surface.dragon-heart`), or preset id (`dragon-heart`). */
    recipeOrPreset: string;
    position: Vec3Tuple;
    quaternion: Quat;
    scale?: number;
    seed?: number;
    priority?: number;
    profile?: ModelProfileId;
    edgeSoftness?: number;
    decalStyle?: DecalStyleId;
    inkFinish?: InkFinishId;
    symbolPack?: SymbolPackId;
    faceOverrides?: Record<string, string>;
    interiorCore?: InteriorCoreId;
    glassClarity?: number;
    interiorFill?: number;
    labelVfx?: LabelVfxId;
    materialOverride?: ORCMaterialPreset;
    loadedTargetValue?: number;
    loadedBlendAlpha?: number;
    agitation?: number;
    critStrength?: number;
    critColor?: [number, number, number];
    critMode?: 0 | 1;
    wireframe?: boolean;
}
export interface IDiceUpdatePatch {
    position?: Vec3Tuple;
    quaternion?: Quat;
    scale?: number;
    recipeOrPreset?: string;
    profile?: ModelProfileId;
    edgeSoftness?: number;
    decalStyle?: DecalStyleId;
    inkFinish?: InkFinishId;
    symbolPack?: SymbolPackId;
    faceOverrides?: Record<string, string>;
    interiorCore?: InteriorCoreId;
    glassClarity?: number;
    interiorFill?: number;
    labelVfx?: LabelVfxId;
    materialOverride?: ORCMaterialPreset;
    loadedTargetValue?: number;
    loadedBlendAlpha?: number;
    agitation?: number;
    sloshPhase?: number;
    localGravity?: [number, number, number];
    critStrength?: number;
    critColor?: [number, number, number];
    critMode?: 0 | 1;
    priority?: number;
    wireframe?: boolean;
}
export interface IDiceInstance {
    readonly id: string;
    dieType: DieType;
    recipeId: string;
    presetId: string;
    seed: number;
    position: [number, number, number];
    quaternion: Quat;
    scale: number;
    profile: ModelProfileId;
    edgeSoftness: number;
    decalStyle: DecalStyleId;
    inkFinish: InkFinishId;
    symbolPack: SymbolPackId;
    faceOverrides: Record<string, string>;
    interiorCore: InteriorCoreId;
    glassClarity?: number;
    interiorFill?: number;
    labelVfx: LabelVfxId;
    materialOverride?: ORCMaterialPreset;
    loadedTargetValue?: number;
    loadedBlendAlpha: number;
    agitation: number;
    sloshPhase: number;
    localGravity: [number, number, number];
    critStrength: number;
    critColor: [number, number, number];
    critMode: 0 | 1;
    wireframe: boolean;
    priority: number;
    cost: number;
    bucket: EDiceRenderBucket;
    spawnOrder: number;
}
export interface IDiceBudgetPolicy {
    maxHeroCost: number;
    maxHeroInstances: number;
    maxTotalInstances: number;
    /** When true, exceeding hero budget steals/demotes the lowest-priority oldest hero die to instanced LOD. */
    stealLowestPriority: boolean;
}
export interface IDiceBudgetSnapshot {
    heroCount: number;
    instancedCount: number;
    totalCount: number;
    heroCost: number;
    maxHeroCost: number;
    maxHeroInstances: number;
    maxTotalInstances: number;
    stealCount: number;
}
export interface IDiceDriverTickInput {
    /** Host-supplied monotonic elapsed seconds (deterministic; never calls Date.now/performance.now). */
    seconds: number;
    /** Host-supplied fixed or clamped delta seconds for agitation/settle easing. */
    dt: number;
    /** Motion multiplier: 0 freezes all shader & slosh animation while keeping dice crisp and visible; 1 = normal. */
    motion: number;
    /** Visual quality tier (0 = Low, 1 = Balanced, 2 = Ultra). */
    quality: EDiceQualityTier;
}
export interface IDiceRealizer {
    readonly packId: 'orc-dice-foundry';
    readonly backendKind: GpuBackendKind;
    readonly zeroToOneDepth: boolean;
    spawn(request: IDiceSpawnRequest): IDiceInstance | null;
    update(id: string, patch: IDiceUpdatePatch): boolean;
    despawn(id: string): boolean;
    clearAll(): void;
    tick(input: IDiceDriverTickInput): void;
    render(camera: ExternalCameraState, instancedBatches?: InstancedBatchCommand[]): void;
    getCost(): number;
    getActiveCount(): number;
    getBudgetSnapshot(): IDiceBudgetSnapshot;
    hasPendingShaders(): boolean;
    resize(cssWidth: number, cssHeight: number, dpr?: number): void;
    exportDieGlb(dieType: DieType, profile?: ModelProfileId, recipeOrPreset?: string): ArrayBuffer;
    dispose(): void;
}
