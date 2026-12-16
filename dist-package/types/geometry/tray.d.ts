/**
 * Zero-Three.js Octagonal Mahogany & Felt Dice Tray Geometry Builder.
 * Emits raw interleaved static meshes (pos3, norm3, uv2 = 8 floats/vertex) batched into
 * 3 draw calls (felt floor, walnut wood rails, brushed brass inlay trim & clasps) plus
 * a soft radial contact shadow disc for grounded dice depth.
 */
export declare const TRAY_INNER_RADIUS = 5.4;
export declare const TRAY_WALL_HEIGHT = 1.65;
export declare const TRAY_SIDES = 8;
/** Interleaved vertex stride: pos3, norm3, uv2 (8 floats = 32 bytes) */
export declare const STATIC_VERTEX_FLOATS = 8;
export declare const STATIC_VERTEX_STRIDE_BYTES: number;
export interface StaticMeshData {
    vertices: Float32Array;
    vertexCount: number;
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
export declare function buildTrayGeometryBundle(): TrayGeometryBundle;
