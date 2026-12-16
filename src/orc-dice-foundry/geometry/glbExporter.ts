/**
 * Zero-dependency binary glTF 2.0 (.glb) serializer for OpenRollClient dice export.
 * Packs DieMeshData (POSITION, NORMAL, TEXCOORD_0, TANGENT) directly into an aligned
 * glTF 2.0 binary container without Three.js or GLTFExporter.
 */

import { DIE_VERTEX_FLOATS, DieMeshData } from './polyhedra';

export function buildDieGlbBinary(
  mesh: DieMeshData,
  material: {
    baseColorRgb: [number, number, number];
    metallic: number;
    roughness: number;
  },
): ArrayBuffer {
  const count = mesh.vertexCount;
  const pos = new Float32Array(count * 3);
  const norm = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const tan = new Float32Array(count * 4);

  const src = mesh.vertices;
  for (let i = 0; i < count; i++) {
    const o = i * DIE_VERTEX_FLOATS;
    pos[i * 3] = src[o];
    pos[i * 3 + 1] = src[o + 1];
    pos[i * 3 + 2] = src[o + 2];

    norm[i * 3] = src[o + 3];
    norm[i * 3 + 1] = src[o + 4];
    norm[i * 3 + 2] = src[o + 5];

    uv[i * 2] = src[o + 6];
    uv[i * 2 + 1] = src[o + 7];

    tan[i * 4] = src[o + 9];
    tan[i * 4 + 1] = src[o + 10];
    tan[i * 4 + 2] = src[o + 11];
    tan[i * 4 + 3] = src[o + 12];
  }

  const posBytes = pos.byteLength;
  const normBytes = norm.byteLength;
  const uvBytes = uv.byteLength;
  const tanBytes = tan.byteLength;

  const binUnpadded = posBytes + normBytes + uvBytes + tanBytes;
  const binLength = (binUnpadded + 3) & ~3;
  const binChunk = new Uint8Array(binLength);
  let cursor = 0;
  binChunk.set(new Uint8Array(pos.buffer), cursor);
  const offPos = cursor;
  cursor += posBytes;
  binChunk.set(new Uint8Array(norm.buffer), cursor);
  const offNorm = cursor;
  cursor += normBytes;
  binChunk.set(new Uint8Array(uv.buffer), cursor);
  const offUv = cursor;
  cursor += uvBytes;
  binChunk.set(new Uint8Array(tan.buffer), cursor);
  const offTan = cursor;

  const gltfJson = {
    asset: {
      version: '2.0',
      generator: 'ORC Dice Foundry (Direct WebGPU/WASM)',
    },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ name: `${mesh.dieType}_${mesh.profile}`, mesh: 0 }],
    materials: [
      {
        name: 'orc_die_surface',
        pbrMetallicRoughness: {
          baseColorFactor: [
            material.baseColorRgb[0],
            material.baseColorRgb[1],
            material.baseColorRgb[2],
            1.0,
          ],
          metallicFactor: Number(material.metallic.toFixed(3)),
          roughnessFactor: Number(material.roughness.toFixed(3)),
        },
      },
    ],
    meshes: [
      {
        name: `${mesh.dieType}_${mesh.profile}`,
        primitives: [
          {
            attributes: {
              POSITION: 0,
              NORMAL: 1,
              TEXCOORD_0: 2,
              TANGENT: 3,
            },
            material: 0,
            mode: 4,
          },
        ],
      },
    ],
    buffers: [{ byteLength: binLength }],
    bufferViews: [
      { buffer: 0, byteOffset: offPos, byteLength: posBytes, target: 34962 },
      { buffer: 0, byteOffset: offNorm, byteLength: normBytes, target: 34962 },
      { buffer: 0, byteOffset: offUv, byteLength: uvBytes, target: 34962 },
      { buffer: 0, byteOffset: offTan, byteLength: tanBytes, target: 34962 },
    ],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        count,
        type: 'VEC3',
        min: mesh.boundsMin,
        max: mesh.boundsMax,
      },
      { bufferView: 1, componentType: 5126, count, type: 'VEC3' },
      { bufferView: 2, componentType: 5126, count, type: 'VEC2' },
      { bufferView: 3, componentType: 5126, count, type: 'VEC4' },
    ],
  };

  const encoder = new TextEncoder();
  const jsonRaw = encoder.encode(JSON.stringify(gltfJson));
  const jsonLength = (jsonRaw.length + 3) & ~3;
  const totalLength = 12 + 8 + jsonLength + 8 + binLength;

  const out = new ArrayBuffer(totalLength);
  const dv = new DataView(out);
  const u8 = new Uint8Array(out);

  // Header
  dv.setUint32(0, 0x46546c67, true); // 'glTF'
  dv.setUint32(4, 2, true); // version 2
  dv.setUint32(8, totalLength, true);

  // JSON chunk
  dv.setUint32(12, jsonLength, true);
  dv.setUint32(16, 0x4e4f534a, true); // 'JSON'
  u8.set(jsonRaw, 20);
  for (let i = jsonRaw.length; i < jsonLength; i++) u8[20 + i] = 0x20; // space pad

  // BIN chunk
  const binHeaderOffset = 20 + jsonLength;
  dv.setUint32(binHeaderOffset, binLength, true);
  dv.setUint32(binHeaderOffset + 4, 0x004e4942, true); // 'BIN\0'
  u8.set(binChunk, binHeaderOffset + 8);

  return out;
}
