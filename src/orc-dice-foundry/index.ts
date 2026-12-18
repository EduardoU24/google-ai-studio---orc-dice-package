/**
 * @orc/dice-foundry — Public Package Barrel.
 *
 * Physics-agnostic, UI-agnostic, audio-agnostic 3D dice visuals package for
 * OpenRollClient (https://openrollclient.com).
 *
 * License: OpenRollClient Special Non-Commercial License (see AGENTS.md &
 * https://openrollclient.com/privacy). Open-source for non-commercial use only.
 *
 * Explicitly EXCLUDES React, DOM UI chrome, physics engines (Rapier / swarm),
 * audio, and showcase/viewer harnesses.
 */

// 1. Contracts & Enums
export {
  EDiceFamilyFlags,
  EDiceQualityTier,
  EDiceRenderBucket,
} from './contracts/types';
export type {
  DecalStyleId,
  DecalStyleSpec,
  DiceLocaleKey,
  DieDrawCommand,
  DieMeshData,
  DieSoundClass,
  DieType,
  ExternalCameraState,
  ExternalDieVisualPose,
  GpuBackendKind,
  IDiceBudgetPolicy,
  IDiceBudgetSnapshot,
  IDiceCompatibilityMapping,
  IDiceDriverTickInput,
  IDiceEntry,
  IDiceInstance,
  IDiceManifest,
  IDiceRealizer,
  IDiceRecipe,
  IDiceSpawnRequest,
  IDiceUpdatePatch,
  IExistingDiceSnapshotEntry,
  ILocalizedText,
  InkFinishId,
  InkFinishSpec,
  InstancedBatchCommand,
  InteriorCoreId,
  InteriorCoreSpec,
  LabelVfxId,
  LabelVfxSpec,
  LoadedDieAlignment,
  ModelProfileId,
  ModelProfileSpec,
  ModularShaderArchetypeId,
  ModularShaderArchetypeSpec,
  ORCCritHighlight,
  ORCDieSpec,
  ORCEffectSpec,
  ORCMaterialPreset,
  ORCShaderPreset,
  ORCSurfaceSpec,
  PalettePackOptions,
  PolyhedronBlueprint,
  PolyhedronFaceDef,
  Quat,
  RawNumeralAtlas,
  RenderSceneFrame,
  ResolvedInteriorMode,
  ResolvedLabelVfxId,
  ResolvedVisualAppearance,
  SymbolPackId,
  SymbolPackSpec,
  ThrowStyleId,
  TopFaceReading,
  TrayMorphWeights,
  Vec3Tuple,
  VisualRendererOptions,
} from './contracts/types';

// 2. Data, Entries, Recipes, Compatibility & Catalog
export {
  DECAL_STYLES,
  DIE_SIDES_MAP,
  DIE_TYPES,
  INK_FINISHES,
  INTERIOR_CORES,
  LABEL_VFX_PRESETS,
  MODEL_PROFILES,
  MODULAR_SHADER_ARCHETYPES,
  ORC_CRIT_HIGHLIGHTS,
  ORC_MATERIAL_PRESETS,
  ORC_SHADER_PRESETS,
  QUICK_FACE_DECALS,
  SYMBOL_PACKS,
  THROW_STYLES,
  buildOrcDieSpec,
  computeOrcDieId,
  generateAntigravityPackagingPrompt,
  getShaderArchetype,
  getShaderArchetypeIndex,
  parseDiceNotation,
  resolveFaceDisplaySymbol,
  resolveShaderInterior,
  resolveShaderLabelVfx,
  serializeOrcDieFingerprint,
} from './data/presets';
export type {
  BuildOrcSpecInput,
  FaceManifestEntry,
  ORCFaceManifest,
  ParsedDiceExpression,
  ParsedDiceTerm,
  ThrowStyleSpec,
} from './data/presets';

export { DICE_RECIPES, DICE_RECIPE_BY_ID, DICE_RECIPE_BY_PRESET_ID, computeRecipeVisualCost } from './data/recipes';
export { DICE_ENTRIES, DICE_ENTRY_BY_SLUG } from './data/entries';
export { DICE_COMPATIBILITY_MAPPINGS, resolveLegacySlugMapping } from './data/compatibility';
export {
  DEFAULT_BUDGETS,
  EXISTING_ORC_ENTRIES,
  PACKAGE_NAME,
  PACKAGE_VERSION,
  PACK_ID,
  buildDiceManifest,
  filterEntriesByArchetype,
  filterEntriesByFamily,
  filterFeaturedRecipes,
  filterVolumetricEntries,
  getEntryBySlug,
  getRecipeById,
  resolveDiceRecipe,
  resolveShaderPreset,
  validateDiceCatalog,
} from './data/catalog';
export type { CatalogValidationReport } from './data/catalog';
export {
  TOWER_THEMES,
  TOWER_THEME_BY_ID,
  getTowerTheme,
} from './data/towerThemes';
export type { TowerThemeId, TowerThemeSpec } from './data/towerThemes';

// 3. Geometry, Procedural Atlas & GLB Export
export {
  ATLAS_COLS,
  ATLAS_ROWS,
  DIE_VERTEX_FLOATS,
  DIE_VERTEX_STRIDE_BYTES,
  buildOrcFaceManifest,
  createBeveledDieMeshData,
  createLowPolySwarmDieMeshData,
  getPolyhedronBlueprint,
  readDieFaceValue,
} from './geometry/polyhedra';
export {
  DEFAULT_TRAY_MORPH_WEIGHTS,
  MORPH_DELTA_FLOATS,
  MORPH_DELTA_STRIDE_BYTES,
  STATIC_VERTEX_FLOATS,
  STATIC_VERTEX_STRIDE_BYTES,
  TRAY_INNER_RADIUS,
  TRAY_SIDES,
  TRAY_WALL_ANGLE_OFFSET,
  TRAY_WALL_HEIGHT,
  buildTrayGeometryBundle,
} from './geometry/tray';
export type { StaticMeshData, TrayGeometryBundle } from './geometry/tray';
export { TOWER_DIMS, buildTowerGeometryBundle } from './geometry/tower';
export type { TowerBaffleSpec } from './geometry/tower';
export { bakeNumeralAtlasWasm } from './geometry/numeralAtlas';
export { buildDieGlbBinary } from './geometry/glbExporter';

// 4. Math, Orientation, Loaded-Die Alignment & WASM Kernel
export {
  extractFrustumPlanes,
  hexToLinearRgb,
  isSphereInFrustum,
  mat4Invert,
  mat4LookAt,
  mat4Multiply,
  mat4Perspective,
  quatFromAxisAngle,
  quatFromEulerXYZ,
  quatFromUnitVectors,
  quatMultiply,
  quatNormalize,
  quatSlerp,
  rayPlaneYIntersect,
  raySphereIntersect,
  unprojectScreenRay,
} from './math/mat4';
export {
  blendLoadedDieRotation,
  composeVisualMatrix4,
  computeLoadedDieAlignment,
  findFaceIndexForValue,
  getFaceTowardDirection,
  getLocalUpVectorForFace,
  getTopFaceFromQuaternion,
  quaternionForFaceToward,
  quaternionForFaceUp,
  quaternionForFaceUpWithYaw,
  quaternionForValueToward,
  quaternionForValueUp,
} from './math/orientation';
export {
  SWARM_BODY_FLOATS,
  SWARM_MAX_CAPACITY,
  getFoundryWasmKernel,
} from './math/wasmKernel';
export type { FoundryWasmKernel } from './math/wasmKernel';

// 5. Shaders & Modular Palette Compiler (Pure WebGPU WGSL)
export {
  DICE_WGSL,
  DICE_WGSL_MINIMAL,
  INK_FINISH_INDEX_MAP,
  INTERIOR_MODE_INDEX_MAP,
  LABEL_VFX_INDEX_MAP,
  LAYER_INDEX_MAP,
  SHADOW_WGSL,
  SOLID_ONLY_SURFACE_LAYERS,
  SURFACE_SHADER_BUCKETS,
  TRAY_WGSL,
  VOLUMETRIC_SHADER_BUCKETS,
  WIRE_WGSL,
  buildDiceWgsl,
  generatePortableShaderSnippet,
  getSurfaceShaderBucket,
  getVolumetricShaderBucket,
} from './shaders/pbrShaders';
export {
  APPEAR_EFFECT_INDEX_MAP,
  DICE_APPEAR_EFFECTS,
  getDiceAppearEffectSpec,
  resolveDieAppearEffect,
} from './shaders/appearEffects';
export type {
  DiceAppearEffectId,
  DiceAppearEffectSpec,
  ResolvedDiceAppearEffectId,
} from './shaders/appearEffects';
export {
  INSTANCED_DICE_WGSL,
  INSTANCED_SHADOW_WGSL,
  INSTANCE_STRIDE_BYTES,
  INSTANCE_STRIDE_FLOATS,
  MAX_PALETTE_ENTRIES,
  PALETTE_BUFFER_FLOATS,
  PALETTE_STRIDE_FLOATS,
  PALETTE_STRIDE_VEC4,
} from './shaders/instancedShaders';
export {
  createCustomVisualPreset,
  packShaderPaletteBuffer,
  resolveDieVisualAppearance,
} from './shaders/palette';

// 6. Runtime: Budget, Pool, Driver, Pure WebGPU Backend & Realizer Factory
export { DEFAULT_BUDGET_POLICY, DiceVisualBudgetTracker } from './runtime/budget';
export type { BudgetAllocationResult } from './runtime/budget';
export { DiceDrawCommandPool, createEmptyDieDrawCommand } from './runtime/pool';
export { DiceVisualDriver, computeLocalUpVector, seededRange, seededUnit } from './runtime/driver';
export { WebGPURequiredError, createFoundryGpuBackend, dieAtlasKey, dieMeshKey } from './runtime/gpuBackend';
export type { FoundryGpuBackend } from './runtime/gpuBackend';
export {
  FoundryDiceRealizer,
  OrcDiceVisualRenderer,
  createFoundryDiceRealizer,
} from './runtime/realizer';
export type { FoundryDiceRealizerOptions } from './runtime/realizer';
