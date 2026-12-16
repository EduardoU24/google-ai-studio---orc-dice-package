/**
 * Zero-dependency binary glTF 2.0 (.glb) serializer for OpenRollClient dice export.
 * Packs DieMeshData (POSITION, NORMAL, TEXCOORD_0, TANGENT) directly into an aligned
 * glTF 2.0 binary container without Three.js or GLTFExporter.
 */
import { DieMeshData } from './polyhedra';
export declare function buildDieGlbBinary(mesh: DieMeshData, material: {
    baseColorRgb: [number, number, number];
    metallic: number;
    roughness: number;
}): ArrayBuffer;
