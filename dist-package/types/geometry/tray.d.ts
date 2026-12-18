/**
 * Zero-Three.js Hexagonal Snap-Corner Royal Plum Velvet & Stitched Leather Dice Tray Builder.
 * Emits raw interleaved static meshes (pos3, norm3, uv2 = 8 floats/vertex) batched into
 * 3 draw calls:
 *  - feltMesh:  Hexagonal dusty-plum velvet floor (with woven ORC logo constellation),
 *               6 outward-flared velvet inner walls & curved pinched-corner velvet folds.
 *  - woodMesh:  Matte black stitched PU-leather outer shell, rolled rim binding,
 *               curved pinched-corner leather cuffs & solid hexagonal base.
 *  - brassMesh: Brushed nickel-silver circular snap fastener buttons at all 6 corners.
 * Plus a soft radial contact shadow disc for grounded dice depth.
 */
export declare const TRAY_INNER_RADIUS = 5.75;
export declare const TRAY_WALL_HEIGHT = 1.62;
export declare const TRAY_SIDES = 6;
/** Wall normal angle offset (PI/6) gives flat back (-Z) & front (+Z) edges and pointed left/right corners. */
export declare const TRAY_WALL_ANGLE_OFFSET: number;
/** Interleaved vertex stride: pos3, norm3, uv2 (8 floats = 32 bytes) */
export declare const STATIC_VERTEX_FLOATS = 8;
export declare const STATIC_VERTEX_STRIDE_BYTES: number;
/** Interleaved GPU blend-shape morph delta stride: dPosFlat(3), dNormFlat(3), dPosCurl(3), dNormCurl(3), dPosLift(3), cornerMask(1) = 16 floats (64 bytes) */
export declare const MORPH_DELTA_FLOATS = 16;
export declare const MORPH_DELTA_STRIDE_BYTES: number;
export declare const DEFAULT_TRAY_MORPH_WEIGHTS: {
    readonly openFlat: 0;
    readonly bendCurl: 0;
    readonly placeLift: 0;
    readonly cornerRelax: 0;
};
export interface StaticMeshData {
    vertices: Float32Array;
    vertexCount: number;
    /** Optional GPU blend-shape morph deltas (16 floats/vertex = 64 bytes/vertex). */
    morphDeltas?: Float32Array;
}
export interface TrayGeometryBundle {
    feltMesh: StaticMeshData;
    woodMesh: StaticMeshData;
    brassMesh: StaticMeshData;
    shadowDiscMesh: StaticMeshData;
    feltTexture: {
        width: number;
        height: number;
        rgba: Uint8Array;
    };
    woodTexture: {
        width: number;
        height: number;
        rgba: Uint8Array;
    };
}
/**
 * Generates the high-resolution (1024x1280) Dusty Royal Plum Velvet cloth texture:
 *  - Top 1024x1024 (v in [0.00..0.80]): Hexagonal royal aubergine velvet floor with
 *    delicate metallic-silk woven ORC Logo Constellation (d20 star-map + O·R·C monogram).
 *  - Bottom 1024x256 (v in [0.80..1.00]): Inner purple velvet wall fabric strip with
 *    recessed base crease, soft corner fold shadow, and crisp perimeter topstitching.
 */
export declare function createVelvetConstellationTexture(): {
    width: number;
    height: number;
    rgba: Uint8Array;
};
export declare function buildTrayGeometryBundle(): TrayGeometryBundle;
