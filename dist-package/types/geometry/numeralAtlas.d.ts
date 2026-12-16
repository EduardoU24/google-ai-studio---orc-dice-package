/**
 * WASM-Accelerated V-Carve Numeral, Emblem & Custom Emoji Atlas Baker (Zero Three.js).
 * Draws glyph, custom decal/emoji, and face ornament masks into offscreen 2D canvases,
 * then runs our compiled WebAssembly `bakeVCarveAtlas` kernel in linear memory to produce
 * raw RGBA byte buffers for direct WebGPU `writeTexture` uploads.
 */
import { FoundryWasmKernel } from '../math/wasmKernel';
import { DecalStyleId, DieType, ModelProfileId, SymbolPackId } from '../data/presets';
export interface RawNumeralAtlas {
    width: number;
    height: number;
    decalRgba: Uint8Array;
    normalRgba: Uint8Array;
}
export declare function bakeNumeralAtlasWasm(wasm: FoundryWasmKernel, dieType: DieType, profileId: ModelProfileId, decalStyle: DecalStyleId, symbolPack?: SymbolPackId, customOverrides?: Record<string, string>): RawNumeralAtlas;
