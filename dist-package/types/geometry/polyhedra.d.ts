/**
 * Zero-dependency exact mathematical polyhedral dice geometry generator.
 * Generates interleaved GPU vertex buffers (pos3, norm3, uv2, edgeMask1, tangent4 = 13 f32s)
 * with true beveled chamfers, 3D recessed face plaques (`monolith`), split gemstone facets (`gemcut`),
 * convex-hull vertices for Rapier3D WASM physics, and wireframe edge indices.
 */
import { Quat, Vec3 } from '../math/mat4';
import { DieType, ModelProfileId, ORCFaceManifest } from '../data/presets';
export interface PolyhedronFaceDef {
    vertices: number[];
    value: number;
    label: string;
    normal: Vec3;
    center: Vec3;
    up: Vec3;
}
export interface PolyhedronBlueprint {
    dieType: DieType;
    sides: number;
    radius: number;
    readMode: 'top-face' | 'apex-up';
    vertices: Vec3[];
    faces: PolyhedronFaceDef[];
    packedFaceNormals: Float32Array;
    convexHullVertices: Float32Array;
}
/**
 * Interleaved vertex stride: 13 floats (52 bytes) per vertex:
 *   [0..2]  position (vec3)
 *   [3..5]  normal   (vec3)
 *   [6..7]  uv       (vec2)
 *   [8]     edgeMask (f32)
 *   [9..12] tangent  (vec4: xyz + handedness sign)
 */
export declare const DIE_VERTEX_FLOATS = 13;
export declare const DIE_VERTEX_STRIDE_BYTES: number;
export interface DieMeshData {
    dieType: DieType;
    profile: ModelProfileId;
    vertices: Float32Array;
    vertexCount: number;
    faceVertexCount: number;
    bevelVertexCount: number;
    wireIndices: Uint16Array;
    boundsMin: Vec3;
    boundsMax: Vec3;
}
export declare function getPolyhedronBlueprint(dieType: DieType, radius?: number): PolyhedronBlueprint;
export declare function buildOrcFaceManifest(dieType: DieType, profile?: ModelProfileId, radius?: number): ORCFaceManifest;
export declare function readDieFaceValue(dieType: DieType, quaternion: Quat): {
    value: number;
    label: string;
    faceIndex: number;
};
export declare function quaternionForFaceUp(dieType: DieType, faceIndex: number): Quat;
export declare const ATLAS_COLS = 5;
export declare const ATLAS_ROWS = 4;
/**
 * Generates raw GPU-ready interleaved mesh buffers (zero Three.js) with analytical tangent vectors
 * matching the 5x4 V-carve normal map UV projection.
 */
export declare function createBeveledDieMeshData(dieType: DieType, profileId?: ModelProfileId, radius?: number): DieMeshData;
/**
 * Ultra-low-poly Distance-LOD polyhedron mesh for massive multi-thousand dice swarms.
 * Emits 1 triangle per triangular face (20 tris / 60 verts for D20 — ~26x fewer vertices
 * than beveled profiles!) with exact 5x4 numeral atlas UVs and softly blended corner
 * normals + edgeMask so specular highlights catch every facet cleanly.
 */
export declare function createLowPolySwarmDieMeshData(dieType: DieType, radius?: number): DieMeshData;
