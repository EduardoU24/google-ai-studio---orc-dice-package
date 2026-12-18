/**
 * Pure Direct WebGPU Renderer (`navigator.gpu`, WGSL pipelines, dynamic UBOs,
 * modular async pipeline specialization, and hardware-instanced multi-thousand-die swarms).
 *
 * Zero Three.js. Pure WebGPU 1.0 + WGSL. Zero per-frame heap allocations during rendering.
 */

import {
  DieDrawCommand,
  DieType,
  GpuBackendKind,
  InstancedBatchCommand,
  RenderSceneFrame,
} from '../contracts/types';
import { RawNumeralAtlas } from '../geometry/numeralAtlas';
import { DIE_VERTEX_STRIDE_BYTES, DieMeshData } from '../geometry/polyhedra';
import {
  MORPH_DELTA_FLOATS,
  MORPH_DELTA_STRIDE_BYTES,
  STATIC_VERTEX_STRIDE_BYTES,
  StaticMeshData,
  TrayGeometryBundle,
} from '../geometry/tray';
import {
  DICE_WGSL_MINIMAL,
  SHADOW_WGSL,
  SOLID_ONLY_SURFACE_LAYERS,
  SURFACE_SHADER_BUCKETS,
  TRAY_WGSL,
  VOLUMETRIC_SHADER_BUCKETS,
  WIRE_WGSL,
  buildDiceWgsl,
  getSurfaceShaderBucket,
  getVolumetricShaderBucket,
} from '../shaders/pbrShaders';
import { getTowerTheme } from '../data/towerThemes';
import { hexToLinearRgb } from '../math/mat4';
import {
  INSTANCED_DICE_WGSL,
  INSTANCED_SHADOW_WGSL,
  INSTANCE_STRIDE_BYTES,
  INSTANCE_STRIDE_FLOATS,
  MAX_INSTANCED_DICE,
  PALETTE_BUFFER_FLOATS,
} from '../shaders/instancedShaders';

export type { DieDrawCommand, GpuBackendKind, InstancedBatchCommand, RenderSceneFrame };

export class WebGPURequiredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WebGPURequiredError';
  }
}

export interface FoundryGpuBackend {
  readonly kind: GpuBackendKind;
  readonly zeroToOneDepth: boolean;
  readonly isSoftware: boolean;
  readonly sampleCount: number;
  resize: (cssWidth: number, cssHeight: number, dpr: number) => void;
  uploadDieMesh: (key: string, mesh: DieMeshData) => void;
  uploadAtlas: (key: string, atlas: RawNumeralAtlas) => void;
  uploadShaderPalette: (paletteData: Float32Array) => void;
  hasMesh: (key: string) => boolean;
  hasAtlas: (key: string) => boolean;
  isFramePending?: () => boolean;
  hasPendingShaders?: () => boolean;
  render: (frame: RenderSceneFrame) => void;
  dispose: () => void;
}

const MAX_DICE_SLOTS = 512;
const DIE_UNIFORM_STRIDE = 512; // 272 bytes DieUniforms aligned to WebGPU 256-byte dynamic offset stride
const SHADOW_UNIFORM_STRIDE = 256;

interface AdapterWithOptionalMeta extends GPUAdapter {
  readonly isFallbackAdapter?: boolean;
}

function detectSoftwareAdapter(adapter: AdapterWithOptionalMeta, wasFallbackRequest: boolean): boolean {
  if (wasFallbackRequest || adapter.isFallbackAdapter === true) return true;
  const info = adapter.info;
  if (!info) return false;
  const blob = `${info.vendor ?? ''} ${info.architecture ?? ''} ${info.device ?? ''} ${info.description ?? ''}`.toLowerCase();
  return /swiftshader|llvmpipe|softpipe|lavapipe|warp|microsoft basic render|cpu|software/.test(blob);
}

// ============================================================================
// PURE DIRECT WEBGPU BACKEND
// ============================================================================

export async function createFoundryGpuBackend(
  canvas: HTMLCanvasElement,
  tray: TrayGeometryBundle,
  tower?: TrayGeometryBundle,
): Promise<FoundryGpuBackend> {
  if (typeof navigator === 'undefined' || !navigator.gpu) {
    throw new WebGPURequiredError(
      'WebGPU is required to run ORC Dice Foundry. Please open this app in a WebGPU-enabled browser (Chrome 113+, Edge 113+, Safari 18+, or Firefox Nightly with WebGPU enabled).',
    );
  }

  let adapter: AdapterWithOptionalMeta | null = null;
  let wasFallbackRequest = false;
  try {
    adapter = (await navigator.gpu.requestAdapter({
      powerPreference: 'high-performance',
    })) as AdapterWithOptionalMeta | null;
    if (!adapter) {
      adapter = (await navigator.gpu.requestAdapter()) as AdapterWithOptionalMeta | null;
    }
    if (!adapter) {
      adapter = (await navigator.gpu.requestAdapter({
        forceFallbackAdapter: true,
      })) as AdapterWithOptionalMeta | null;
      wasFallbackRequest = Boolean(adapter);
    }
  } catch (err) {
    throw new WebGPURequiredError(
      `WebGPU adapter negotiation failed: ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  if (!adapter) {
    throw new WebGPURequiredError(
      'No WebGPU GPU adapter is available on this device or browser session. Enable hardware acceleration or switch to a WebGPU-capable browser.',
    );
  }

  const isSoftware = detectSoftwareAdapter(adapter, wasFallbackRequest);

  let device: GPUDevice;
  try {
    device = await adapter.requestDevice();
  } catch (err) {
    throw new WebGPURequiredError(
      `Failed to initialize WebGPU device: ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  const format = navigator.gpu.getPreferredCanvasFormat();
  let sampleCount = isSoftware ? 1 : 4;

  // Bind group layouts
  const sceneBgl = device.createBindGroupLayout({
    entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } }],
  });

  const dieUniformBgl = device.createBindGroupLayout({
    entries: [
      {
        binding: 0,
        visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
        buffer: { type: 'uniform', hasDynamicOffset: true },
      },
    ],
  });

  const atlasBgl = device.createBindGroupLayout({
    entries: [
      { binding: 0, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } },
      { binding: 1, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
      { binding: 2, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
    ],
  });

  const trayMatBgl = device.createBindGroupLayout({
    entries: [
      { binding: 0, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } },
      { binding: 1, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } },
      { binding: 2, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
    ],
  });

  const shadowBgl = device.createBindGroupLayout({
    entries: [
      {
        binding: 0,
        visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
        buffer: { type: 'uniform', hasDynamicOffset: true },
      },
    ],
  });

  const paletteBgl = device.createBindGroupLayout({
    entries: [
      {
        binding: 0,
        visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
        buffer: { type: 'uniform' },
      },
    ],
  });

  const dicePipelineLayout = device.createPipelineLayout({
    bindGroupLayouts: [sceneBgl, dieUniformBgl, atlasBgl],
  });

  const dieVertexLayout: GPUVertexBufferLayout = {
    arrayStride: DIE_VERTEX_STRIDE_BYTES,
    attributes: [
      { shaderLocation: 0, offset: 0, format: 'float32x3' },
      { shaderLocation: 1, offset: 12, format: 'float32x3' },
      { shaderLocation: 2, offset: 24, format: 'float32x2' },
      { shaderLocation: 3, offset: 32, format: 'float32' },
      { shaderLocation: 4, offset: 36, format: 'float32x4' },
    ],
  };

  const instanceVertexLayout: GPUVertexBufferLayout = {
    arrayStride: INSTANCE_STRIDE_BYTES,
    stepMode: 'instance',
    attributes: [
      { shaderLocation: 5, offset: 0, format: 'float32x4' },
      { shaderLocation: 6, offset: 16, format: 'float32x4' },
      { shaderLocation: 7, offset: 32, format: 'float32x4' },
    ],
  };

  const instanceShadowLayout: GPUVertexBufferLayout = {
    arrayStride: INSTANCE_STRIDE_BYTES,
    stepMode: 'instance',
    attributes: [{ shaderLocation: 5, offset: 0, format: 'float32x4' }],
  };

  const staticVertexLayout: GPUVertexBufferLayout = {
    arrayStride: STATIC_VERTEX_STRIDE_BYTES,
    attributes: [
      { shaderLocation: 0, offset: 0, format: 'float32x3' },
      { shaderLocation: 1, offset: 12, format: 'float32x3' },
      { shaderLocation: 2, offset: 24, format: 'float32x2' },
    ],
  };

  const morphVertexLayout: GPUVertexBufferLayout = {
    arrayStride: MORPH_DELTA_STRIDE_BYTES,
    attributes: [
      { shaderLocation: 3, offset: 0, format: 'float32x3' },
      { shaderLocation: 4, offset: 12, format: 'float32x3' },
      { shaderLocation: 5, offset: 24, format: 'float32x3' },
      { shaderLocation: 6, offset: 36, format: 'float32x3' },
      { shaderLocation: 7, offset: 48, format: 'float32x4' },
    ],
  };

  // Validate and build a dice render pipeline asynchronously (zero frame hitch!)
  const tryCompileDicePipelineAsync = async (
    label: string,
    wgslCode: string,
    msaaCount: number,
  ): Promise<GPURenderPipeline | null> => {
    device.pushErrorScope('validation');
    try {
      const mod = device.createShaderModule({ label, code: wgslCode });
      const info = await mod.getCompilationInfo();
      const errMsg = info.messages.find((m) => m.type === 'error');
      if (errMsg) {
        console.warn(`[ORC Foundry WebGPU] ${label} WGSL error (${errMsg.lineNum}:${errMsg.linePos}): ${errMsg.message}`);
        await device.popErrorScope();
        return null;
      }
      const pipeline = await device.createRenderPipelineAsync({
        label,
        layout: dicePipelineLayout,
        vertex: { module: mod, entryPoint: 'vs_main', buffers: [dieVertexLayout] },
        fragment: { module: mod, entryPoint: 'fs_main', targets: [{ format }] },
        primitive: { topology: 'triangle-list', frontFace: 'ccw', cullMode: 'back' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
        multisample: { count: msaaCount },
      });
      const valErr = await device.popErrorScope();
      if (valErr) {
        console.warn(`[ORC Foundry WebGPU] ${label} pipeline validation error: ${valErr.message}`);
        return null;
      }
      return pipeline;
    } catch (err) {
      await device.popErrorScope().catch(() => null);
      console.warn(`[ORC Foundry WebGPU] ${label} pipeline build failed:`, err);
      return null;
    }
  };

  // Compile tiny startup modules in parallel (fast <15ms boot!)
  const trayMod = device.createShaderModule({ label: 'tray-wgsl', code: TRAY_WGSL });
  const shadowMod = device.createShaderModule({ label: 'shadow-wgsl', code: SHADOW_WGSL });
  const wireMod = device.createShaderModule({ label: 'wire-wgsl', code: WIRE_WGSL });
  const instancedDiceMod = device.createShaderModule({ label: 'instanced-dice-wgsl', code: INSTANCED_DICE_WGSL });
  const instancedShadowMod = device.createShaderModule({ label: 'instanced-shadow-wgsl', code: INSTANCED_SHADOW_WGSL });

  const coreMods: Array<[string, GPUShaderModule]> = [
    ['tray-wgsl', trayMod],
    ['shadow-wgsl', shadowMod],
    ['wire-wgsl', wireMod],
    ['instanced-dice-wgsl', instancedDiceMod],
    ['instanced-shadow-wgsl', instancedShadowMod],
  ];
  const modInfos = await Promise.all(coreMods.map(([, mod]) => mod.getCompilationInfo()));
  for (let i = 0; i < modInfos.length; i++) {
    const err = modInfos[i].messages.find((m) => m.type === 'error');
    if (err) {
      throw new Error(
        `WebGPU ${coreMods[i][0]} WGSL compile error (${err.lineNum}:${err.linePos}): ${err.message}`,
      );
    }
  }

  const buildCorePipelines = async (msaaCount: number) => {
    device.pushErrorScope('validation');
    const [
      baseSolid,
      wirePipeline,
      trayPipeline,
      shadowPipeline,
      instancedDicePipeline,
      instancedShadowPipeline,
    ] = await Promise.all([
      tryCompileDicePipelineAsync('dice-solid-base', buildDiceWgsl(0, 0, 0, 0, false), msaaCount).then(
        (p) => p ?? tryCompileDicePipelineAsync('dice-minimal-fallback', DICE_WGSL_MINIMAL, msaaCount),
      ),
      device.createRenderPipelineAsync({
        label: 'wire-pipeline',
        layout: device.createPipelineLayout({ bindGroupLayouts: [sceneBgl, dieUniformBgl] }),
        vertex: {
          module: wireMod,
          entryPoint: 'vs_main',
          buffers: [{ arrayStride: DIE_VERTEX_STRIDE_BYTES, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }] }],
        },
        fragment: {
          module: wireMod,
          entryPoint: 'fs_main',
          targets: [
            {
              format,
              blend: {
                color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha', operation: 'add' },
                alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
              },
            },
          ],
        },
        primitive: { topology: 'line-list' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less-equal' },
        multisample: { count: msaaCount },
      }),
      device.createRenderPipelineAsync({
        label: 'tray-pipeline',
        layout: device.createPipelineLayout({ bindGroupLayouts: [sceneBgl, trayMatBgl] }),
        vertex: { module: trayMod, entryPoint: 'vs_main', buffers: [staticVertexLayout, morphVertexLayout] },
        fragment: { module: trayMod, entryPoint: 'fs_main', targets: [{ format }] },
        primitive: { topology: 'triangle-list', frontFace: 'ccw', cullMode: 'back' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
        multisample: { count: msaaCount },
      }),
      device.createRenderPipelineAsync({
        label: 'shadow-pipeline',
        layout: device.createPipelineLayout({ bindGroupLayouts: [sceneBgl, shadowBgl] }),
        vertex: { module: shadowMod, entryPoint: 'vs_main', buffers: [staticVertexLayout] },
        fragment: {
          module: shadowMod,
          entryPoint: 'fs_main',
          targets: [
            {
              format,
              blend: {
                color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha', operation: 'add' },
                alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
              },
            },
          ],
        },
        primitive: { topology: 'triangle-list', frontFace: 'ccw', cullMode: 'none' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less-equal' },
        multisample: { count: msaaCount },
      }),
      device.createRenderPipelineAsync({
        label: 'instanced-dice-pipeline',
        layout: device.createPipelineLayout({ bindGroupLayouts: [sceneBgl, paletteBgl, atlasBgl] }),
        vertex: { module: instancedDiceMod, entryPoint: 'vs_main', buffers: [dieVertexLayout, instanceVertexLayout] },
        fragment: { module: instancedDiceMod, entryPoint: 'fs_main', targets: [{ format }] },
        primitive: { topology: 'triangle-list', frontFace: 'ccw', cullMode: 'back' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
        multisample: { count: msaaCount },
      }),
      device.createRenderPipelineAsync({
        label: 'instanced-shadow-pipeline',
        layout: device.createPipelineLayout({ bindGroupLayouts: [sceneBgl] }),
        vertex: { module: instancedShadowMod, entryPoint: 'vs_main', buffers: [staticVertexLayout, instanceShadowLayout] },
        fragment: {
          module: instancedShadowMod,
          entryPoint: 'fs_main',
          targets: [
            {
              format,
              blend: {
                color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha', operation: 'add' },
                alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
              },
            },
          ],
        },
        primitive: { topology: 'triangle-list', frontFace: 'ccw', cullMode: 'none' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less-equal' },
        multisample: { count: msaaCount },
      }),
    ]);
    const err = await device.popErrorScope();
    if (err || !baseSolid) {
      return { ok: false as const, error: err?.message ?? 'baseSolid pipeline creation failed' };
    }
    return {
      ok: true as const,
      baseSolid,
      wirePipeline,
      trayPipeline,
      shadowPipeline,
      instancedDicePipeline,
      instancedShadowPipeline,
    };
  };

  let core = await buildCorePipelines(sampleCount);
  if (!core.ok && sampleCount > 1) {
    sampleCount = 1;
    core = await buildCorePipelines(1);
  }
  if (!core.ok) {
    throw new Error(`WebGPU pipeline initialization failed: ${core.error}`);
  }

  const {
    baseSolid: baseSolidPipeline,
    wirePipeline,
    trayPipeline,
    shadowPipeline,
    instancedDicePipeline,
    instancedShadowPipeline,
  } = core;

  // Modular async WebGPU dice pipeline cache (4 solid surface buckets + 4 volumetric buckets + 4-tier fallback)
  const dicePipelineCache = new Map<string, { pipeline: GPURenderPipeline; id: number }>();
  const inFlightPipelines = new Set<string>();
  let nextPipelineId = 1;
  let disposed = false;

  const registerCachedPipeline = (key: string, pipeline: GPURenderPipeline): number => {
    const existing = dicePipelineCache.get(key);
    if (existing) return existing.id;
    const id = nextPipelineId++;
    dicePipelineCache.set(key, { pipeline, id });
    return id;
  };

  const baseSolidId = registerCachedPipeline('s:0', baseSolidPipeline);

  const scheduleDicePipelineCompile = (
    cacheKey: string,
    layerId: number,
    interiorMode: number,
    surfBucket: number,
    volBucket: number,
    needsExactLayerInVol: boolean,
  ): void => {
    if (disposed || inFlightPipelines.has(cacheKey) || dicePipelineCache.has(cacheKey)) return;
    inFlightPipelines.add(cacheKey);

    void (async () => {
      try {
        // Tier 1: Compact specialized surface or volumetric bucket
        let pipeline: GPURenderPipeline | null = null;
        if (volBucket === 0) {
          const [sLo, sHi] = SURFACE_SHADER_BUCKETS[surfBucket];
          pipeline = await tryCompileDicePipelineAsync(
            `dice-solid-b${surfBucket}`,
            buildDiceWgsl(0, 0, sLo, sHi, false),
            sampleCount,
          );
        } else if (needsExactLayerInVol) {
          const [vLo, vHi] = VOLUMETRIC_SHADER_BUCKETS[volBucket];
          pipeline = await tryCompileDicePipelineAsync(
            `dice-vol-b${volBucket}-l${layerId}`,
            buildDiceWgsl(vLo, vHi, layerId, layerId, false),
            sampleCount,
          );
        } else {
          const [vLo, vHi] = VOLUMETRIC_SHADER_BUCKETS[volBucket];
          pipeline = await tryCompileDicePipelineAsync(
            `dice-vol-b${volBucket}`,
            buildDiceWgsl(vLo, vHi, 0, 55, true),
            sampleCount,
          );
        }

        // Tier 2: Single-die exact specialization (1 surface + 1 volumetric mode)
        if (!pipeline && !disposed) {
          pipeline = await tryCompileDicePipelineAsync(
            `dice-exact-l${layerId}-m${interiorMode}`,
            buildDiceWgsl(interiorMode, interiorMode, layerId, layerId, false),
            sampleCount,
          );
        }

        // Tier 3: Surface-only specialization (if volumetric raymarch hit driver limit)
        if (!pipeline && !disposed && interiorMode > 0) {
          pipeline = await tryCompileDicePipelineAsync(
            `dice-surf-only-l${layerId}`,
            buildDiceWgsl(0, 0, layerId, layerId, false),
            sampleCount,
          );
        }

        if (!disposed) {
          registerCachedPipeline(cacheKey, pipeline ?? baseSolidPipeline);
        }
      } finally {
        inFlightPipelines.delete(cacheKey);
      }
    })();
  };

  const resolveDicePipeline = (
    layerIdRaw: number,
    interiorModeRaw: number,
  ): { pipeline: GPURenderPipeline; id: number } => {
    const layerId = Math.max(0, Math.min(55, Math.round(layerIdRaw)));
    const interiorMode = Math.max(0, Math.min(18, Math.round(interiorModeRaw)));
    const volBucket = getVolumetricShaderBucket(interiorMode);

    if (volBucket === 0) {
      const surfBucket = getSurfaceShaderBucket(layerId);
      const key = `s:${surfBucket}`;
      const hit = dicePipelineCache.get(key);
      if (hit) return hit;
      scheduleDicePipelineCompile(key, layerId, 0, surfBucket, 0, false);
      return { pipeline: baseSolidPipeline, id: baseSolidId };
    }

    const needsExactLayerInVol = SOLID_ONLY_SURFACE_LAYERS.has(layerId);
    const key = needsExactLayerInVol ? `v:${volBucket}:l:${layerId}` : `v:${volBucket}`;
    const hit = dicePipelineCache.get(key);
    if (hit) return hit;
    scheduleDicePipelineCompile(key, layerId, interiorMode, 0, volBucket, needsExactLayerInVol);
    return { pipeline: baseSolidPipeline, id: baseSolidId };
  };

  const ctx = canvas.getContext('webgpu');
  if (!ctx) {
    throw new WebGPURequiredError('Failed to acquire WebGPU canvas rendering context.');
  }
  ctx.configure({ device, format, alphaMode: 'opaque' });

  // Samplers
  const clampSampler = device.createSampler({
    magFilter: 'linear',
    minFilter: 'linear',
    addressModeU: 'clamp-to-edge',
    addressModeV: 'clamp-to-edge',
  });
  const repeatSampler = device.createSampler({
    magFilter: 'linear',
    minFilter: 'linear',
    addressModeU: 'repeat',
    addressModeV: 'repeat',
  });

  // Zero-alloc helper for writing TypedArray slices to GPU buffers
  let sabCopyScratch = new Uint8Array(0);
  const writeBufferSlice = (
    buf: GPUBuffer,
    dstByteOffset: number,
    view: ArrayBufferView,
    elementOffset = 0,
    elementCount?: number,
  ): void => {
    const bpe =
      'BYTES_PER_ELEMENT' in view && typeof view.BYTES_PER_ELEMENT === 'number'
        ? view.BYTES_PER_ELEMENT
        : 1;
    const startByte = view.byteOffset + elementOffset * bpe;
    const byteLength =
      elementCount !== undefined
        ? Math.min(elementCount * bpe, Math.max(0, view.byteLength - elementOffset * bpe))
        : Math.max(0, view.byteLength - elementOffset * bpe);
    if (byteLength <= 0) return;

    if (view.buffer instanceof ArrayBuffer) {
      device.queue.writeBuffer(buf, dstByteOffset, view.buffer, startByte, byteLength);
      return;
    }
    if (sabCopyScratch.byteLength < byteLength) {
      sabCopyScratch = new Uint8Array(byteLength);
    }
    sabCopyScratch.set(new Uint8Array(view.buffer, startByte, byteLength), 0);
    device.queue.writeBuffer(buf, dstByteOffset, sabCopyScratch.buffer, 0, byteLength);
  };

  const uploadRgbaTex = (w: number, h: number, rgba: Uint8Array): GPUTexture => {
    const tex = device.createTexture({
      size: [w, h, 1],
      format: 'rgba8unorm',
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
    });
    const src =
      rgba.buffer instanceof ArrayBuffer
        ? new Uint8Array(rgba.buffer, rgba.byteOffset, rgba.byteLength)
        : new Uint8Array(rgba);
    device.queue.writeTexture(
      { texture: tex },
      src,
      { bytesPerRow: w * 4, rowsPerImage: h },
      [w, h, 1],
    );
    return tex;
  };

  const createStaticVb = (data: Float32Array): GPUBuffer => {
    const buf = device.createBuffer({
      size: Math.max(16, (data.byteLength + 3) & ~3),
      usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
    });
    writeBufferSlice(buf, 0, data);
    return buf;
  };

  const createMorphVb = (mesh: StaticMeshData): GPUBuffer => {
    const data = mesh.morphDeltas ?? new Float32Array(mesh.vertexCount * MORPH_DELTA_FLOATS);
    return createStaticVb(data);
  };

  // Upload tray meshes, blend-shape morph targets & textures once (+ optional 3D Dice Tower)
  const feltVb = createStaticVb(tray.feltMesh.vertices);
  const woodVb = createStaticVb(tray.woodMesh.vertices);
  const brassVb = createStaticVb(tray.brassMesh.vertices);
  const feltMorphVb = createMorphVb(tray.feltMesh);
  const woodMorphVb = createMorphVb(tray.woodMesh);
  const brassMorphVb = createMorphVb(tray.brassMesh);
  const shadowVb = createStaticVb(tray.shadowDiscMesh.vertices);

  const towerFeltVb = tower ? createStaticVb(tower.feltMesh.vertices) : null;
  const towerWoodVb = tower ? createStaticVb(tower.woodMesh.vertices) : null;
  const towerBrassVb = tower ? createStaticVb(tower.brassMesh.vertices) : null;
  const towerFeltMorphVb = tower ? createMorphVb(tower.feltMesh) : null;
  const towerWoodMorphVb = tower ? createMorphVb(tower.woodMesh) : null;
  const towerBrassMorphVb = tower ? createMorphVb(tower.brassMesh) : null;

  const feltTex = uploadRgbaTex(tray.feltTexture.width, tray.feltTexture.height, tray.feltTexture.rgba);
  const woodTex = uploadRgbaTex(tray.woodTexture.width, tray.woodTexture.height, tray.woodTexture.rgba);
  const whiteTex = uploadRgbaTex(1, 1, new Uint8Array([255, 255, 255, 255]));

  const trayMatScratch = new Float32Array(12);
  const writeTrayMat = (
    ub: GPUBuffer,
    rgb: readonly [number, number, number],
    metal: number,
    rough: number,
    useTex: number,
    themePatternId: number,
    partRole: number,
    glow: readonly [number, number, number],
  ): void => {
    trayMatScratch[0] = rgb[0];
    trayMatScratch[1] = rgb[1];
    trayMatScratch[2] = rgb[2];
    trayMatScratch[3] = metal;
    trayMatScratch[4] = rough;
    trayMatScratch[5] = useTex;
    trayMatScratch[6] = themePatternId;
    trayMatScratch[7] = partRole;
    trayMatScratch[8] = glow[0];
    trayMatScratch[9] = glow[1];
    trayMatScratch[10] = glow[2];
    trayMatScratch[11] = 1.0;
    device.queue.writeBuffer(ub, 0, trayMatScratch.buffer, 0, trayMatScratch.byteLength);
  };

  const makeTrayMatBg = (
    rgb: readonly [number, number, number],
    metal: number,
    rough: number,
    useTex: number,
    partRole: number,
    glow: readonly [number, number, number],
    tex: GPUTexture,
    samp: GPUSampler,
  ) => {
    const ub = device.createBuffer({ size: 48, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    writeTrayMat(ub, rgb, metal, rough, useTex, 0.0, partRole, glow);
    return {
      ub,
      bg: device.createBindGroup({
        layout: trayMatBgl,
        entries: [
          { binding: 0, resource: { buffer: ub } },
          { binding: 1, resource: samp },
          { binding: 2, resource: tex.createView() },
        ],
      }),
    };
  };

  const defaultTheme = getTowerTheme('royal-velvet');
  const defaultGlow = hexToLinearRgb(defaultTheme.glowHex);
  const feltMat = makeTrayMatBg([1.0, 1.0, 1.0], 0.0, defaultTheme.feltRoughness, 1.0, 0.0, defaultGlow, feltTex, clampSampler);
  const woodMat = makeTrayMatBg(
    [1.0, 1.0, 1.0],
    defaultTheme.frameMetalness,
    defaultTheme.frameRoughness,
    1.0,
    1.0,
    defaultGlow,
    woodTex,
    repeatSampler,
  );
  const brassMat = makeTrayMatBg(
    hexToLinearRgb(defaultTheme.metalHex),
    defaultTheme.metalMetalness,
    defaultTheme.metalRoughness,
    0.0,
    2.0,
    defaultGlow,
    whiteTex,
    clampSampler,
  );

  let lastTowerThemeId = defaultTheme.id;
  const syncTrayTheme = (themeId?: string): void => {
    const theme = getTowerTheme(themeId);
    if (theme.id === lastTowerThemeId) return;
    lastTowerThemeId = theme.id;
    const glow = hexToLinearRgb(theme.glowHex);
    const isRoyal = theme.patternId === 0;
    const feltRgb: readonly [number, number, number] = isRoyal ? [1.0, 1.0, 1.0] : hexToLinearRgb(theme.feltHex);
    const frameRgb: readonly [number, number, number] = isRoyal ? [1.0, 1.0, 1.0] : hexToLinearRgb(theme.frameHex);
    const metalRgb = hexToLinearRgb(theme.metalHex);
    writeTrayMat(feltMat.ub, feltRgb, 0.0, theme.feltRoughness, 1.0, theme.patternId, 0.0, glow);
    writeTrayMat(woodMat.ub, frameRgb, theme.frameMetalness, theme.frameRoughness, 1.0, theme.patternId, 1.0, glow);
    writeTrayMat(brassMat.ub, metalRgb, theme.metalMetalness, theme.metalRoughness, 0.0, theme.patternId, 2.0, glow);
  };

  // Persistent uniform buffers (zero per-frame heap allocations; 144 bytes = 36 floats)
  const sceneUniformBuf = device.createBuffer({ size: 144, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const sceneUniformData = new Float32Array(36);
  const sceneBg = device.createBindGroup({
    layout: sceneBgl,
    entries: [{ binding: 0, resource: { buffer: sceneUniformBuf } }],
  });

  const dieUniformBuf = device.createBuffer({
    size: MAX_DICE_SLOTS * DIE_UNIFORM_STRIDE,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  const dieUniformCpu = new Float32Array((MAX_DICE_SLOTS * DIE_UNIFORM_STRIDE) / 4);
  const dieUniformBg = device.createBindGroup({
    layout: dieUniformBgl,
    entries: [{ binding: 0, resource: { buffer: dieUniformBuf, size: DIE_UNIFORM_STRIDE } }],
  });

  const shadowUniformBuf = device.createBuffer({
    size: MAX_DICE_SLOTS * SHADOW_UNIFORM_STRIDE,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  const shadowUniformCpu = new Float32Array((MAX_DICE_SLOTS * SHADOW_UNIFORM_STRIDE) / 4);
  const shadowBg = device.createBindGroup({
    layout: shadowBgl,
    entries: [{ binding: 0, resource: { buffer: shadowUniformBuf, size: SHADOW_UNIFORM_STRIDE } }],
  });

  // Persistent palette UBO (6 KB) & hardware-instanced swarm buffer (384 KB for 8,192 dice)
  const paletteBuf = device.createBuffer({
    size: PALETTE_BUFFER_FLOATS * 4,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  const paletteBg = device.createBindGroup({
    layout: paletteBgl,
    entries: [{ binding: 0, resource: { buffer: paletteBuf } }],
  });
  const instanceBuf = device.createBuffer({
    size: MAX_INSTANCED_DICE * INSTANCE_STRIDE_BYTES,
    usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
  });
  const batchByteOffsets = new Int32Array(8);
  const batchClampedCounts = new Int32Array(8);

  // Pre-allocated pipeline/atlas/mesh draw-order scratch arrays (zero per-frame allocations!)
  const drawOrder = new Uint16Array(MAX_DICE_SLOTS);
  const drawPipeIds = new Int32Array(MAX_DICE_SLOTS);
  const drawPipelines: Array<GPURenderPipeline | null> = new Array(MAX_DICE_SLOTS).fill(null);

  // Render target textures (4x MSAA color + depth, or single-sample depth when sampleCount === 1)
  let msaaColorTex: GPUTexture | null = null;
  let msaaColorView: GPUTextureView | null = null;
  let depthTex: GPUTexture | null = null;
  let depthView: GPUTextureView | null = null;
  let rtWidth = 0;
  let rtHeight = 0;

  const ensureRenderTargets = (w: number, h: number) => {
    const safeW = Math.max(1, w);
    const safeH = Math.max(1, h);
    if (depthTex && rtWidth === safeW && rtHeight === safeH && (sampleCount === 1 || msaaColorTex)) return;
    msaaColorTex?.destroy();
    depthTex?.destroy();
    msaaColorTex = null;
    msaaColorView = null;
    rtWidth = safeW;
    rtHeight = safeH;

    if (sampleCount > 1) {
      msaaColorTex = device.createTexture({
        size: [safeW, safeH, 1],
        sampleCount,
        format,
        usage: GPUTextureUsage.RENDER_ATTACHMENT,
      });
      msaaColorView = msaaColorTex.createView();
    }
    depthTex = device.createTexture({
      size: [safeW, safeH, 1],
      sampleCount,
      format: 'depth24plus',
      usage: GPUTextureUsage.RENDER_ATTACHMENT,
    });
    depthView = depthTex.createView();
  };

  const meshCache = new Map<string, { vb: GPUBuffer; vertexCount: number; wireIb: GPUBuffer; wireCount: number }>();
  const atlasCache = new Map<string, { decalTex: GPUTexture; normalTex: GPUTexture; bg: GPUBindGroup }>();

  // GPU backpressure guard: prevents slow/software GPUs from queueing unbounded frames
  let inFlightFrames = 0;

  return {
    kind: 'WebGPU',
    zeroToOneDepth: true,
    isSoftware,
    sampleCount,

    resize(cssWidth, cssHeight, dpr) {
      const maxDpr = isSoftware ? 1.0 : 1.75;
      const clampedDpr = Math.max(0.5, Math.min(dpr, maxDpr));
      const pw = Math.max(1, Math.floor(cssWidth * clampedDpr));
      const ph = Math.max(1, Math.floor(cssHeight * clampedDpr));
      if (canvas.width !== pw) canvas.width = pw;
      if (canvas.height !== ph) canvas.height = ph;
      ensureRenderTargets(pw, ph);
    },

    uploadDieMesh(key, mesh) {
      const existing = meshCache.get(key);
      if (existing) {
        existing.vb.destroy();
        existing.wireIb.destroy();
      }
      const vb = createStaticVb(mesh.vertices);
      const ibSize = Math.max(4, (mesh.wireIndices.byteLength + 3) & ~3);
      const wireIb = device.createBuffer({ size: ibSize, usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST });
      writeBufferSlice(wireIb, 0, mesh.wireIndices);
      meshCache.set(key, { vb, vertexCount: mesh.vertexCount, wireIb, wireCount: mesh.wireIndices.length });
    },

    uploadAtlas(key, atlas) {
      const existing = atlasCache.get(key);
      if (existing) {
        existing.decalTex.destroy();
        existing.normalTex.destroy();
      }
      const decalTex = uploadRgbaTex(atlas.width, atlas.height, atlas.decalRgba);
      const normalTex = uploadRgbaTex(atlas.width, atlas.height, atlas.normalRgba);
      const bg = device.createBindGroup({
        layout: atlasBgl,
        entries: [
          { binding: 0, resource: clampSampler },
          { binding: 1, resource: decalTex.createView() },
          { binding: 2, resource: normalTex.createView() },
        ],
      });
      atlasCache.set(key, { decalTex, normalTex, bg });
    },

    uploadShaderPalette(paletteData) {
      const len = Math.min(paletteData.length, PALETTE_BUFFER_FLOATS);
      writeBufferSlice(paletteBuf, 0, paletteData, 0, len);
    },

    hasMesh: (key) => meshCache.has(key),
    hasAtlas: (key) => atlasCache.has(key),
    isFramePending: () => inFlightFrames >= (isSoftware ? 1 : 2),
    hasPendingShaders: () => inFlightPipelines.size > 0,

    render(frame) {
      if (disposed) return;
      ensureRenderTargets(canvas.width, canvas.height);

      // Pack SceneUniforms (144 bytes = 36 floats)
      sceneUniformData.set(frame.viewProj, 0);
      sceneUniformData[16] = frame.cameraPos[0];
      sceneUniformData[17] = frame.cameraPos[1];
      sceneUniformData[18] = frame.cameraPos[2];
      sceneUniformData[19] = frame.time;
      sceneUniformData[20] = 0.055;
      sceneUniformData[21] = 0.058;
      sceneUniformData[22] = frame.qualityTier;
      sceneUniformData[23] = frame.exposure;
      const isTowerMode = Boolean(frame.showTower && tower && towerFeltVb && towerWoodVb && towerBrassVb);
      const trayReveal = frame.trayReveal ?? 1.0;
      sceneUniformData[24] = trayReveal;
      sceneUniformData[25] = frame.trayFlash ?? 0.0;
      sceneUniformData[26] = isTowerMode ? 1.0 : 0.0;
      sceneUniformData[27] = 0.0;
      sceneUniformData[28] = frame.swarmAppear ?? 1.0;
      sceneUniformData[29] = frame.swarmAppearMode ?? -1.0;
      sceneUniformData[30] = 1.0;
      sceneUniformData[31] = 0.35;
      const tm = frame.trayMorph;
      sceneUniformData[32] = tm ? tm[0] : 0.0;
      sceneUniformData[33] = tm ? tm[1] : 0.0;
      sceneUniformData[34] = tm ? tm[2] : 0.0;
      sceneUniformData[35] = tm ? tm[3] : 0.0;
      device.queue.writeBuffer(sceneUniformBuf, 0, sceneUniformData.buffer, 0, sceneUniformData.byteLength);
      syncTrayTheme(frame.towerTheme);

      // Pack DieUniforms & ShadowUniforms + resolve specialized WGSL pipelines
      const dieCount = Math.min(frame.diceCount ?? frame.dice.length, MAX_DICE_SLOTS);
      let anyWireframe = false;
      for (let i = 0; i < dieCount; i++) {
        const d = frame.dice[i];
        const o = (i * DIE_UNIFORM_STRIDE) / 4;
        dieUniformCpu.set(d.modelMatrix, o);
        dieUniformCpu[o + 16] = d.tint[0];
        dieUniformCpu[o + 17] = d.tint[1];
        dieUniformCpu[o + 18] = d.tint[2];
        dieUniformCpu[o + 19] = d.intensity;
        dieUniformCpu[o + 20] = d.accent[0];
        dieUniformCpu[o + 21] = d.accent[1];
        dieUniformCpu[o + 22] = d.accent[2];
        dieUniformCpu[o + 23] = d.layerId;
        dieUniformCpu[o + 24] = d.glow[0];
        dieUniformCpu[o + 25] = d.glow[1];
        dieUniformCpu[o + 26] = d.glow[2];
        dieUniformCpu[o + 27] = d.inkFinish;
        dieUniformCpu[o + 28] = d.params[0];
        dieUniformCpu[o + 29] = d.params[1];
        dieUniformCpu[o + 30] = d.params[2];
        dieUniformCpu[o + 31] = d.params[3];
        dieUniformCpu[o + 32] = d.numColor[0];
        dieUniformCpu[o + 33] = d.numColor[1];
        dieUniformCpu[o + 34] = d.numColor[2];
        dieUniformCpu[o + 35] = d.numDepth;
        dieUniformCpu[o + 36] = d.numOutline[0];
        dieUniformCpu[o + 37] = d.numOutline[1];
        dieUniformCpu[o + 38] = d.numOutline[2];
        dieUniformCpu[o + 39] = d.critStrength;
        dieUniformCpu[o + 40] = d.critColor[0];
        dieUniformCpu[o + 41] = d.critColor[1];
        dieUniformCpu[o + 42] = d.critColor[2];
        dieUniformCpu[o + 43] = d.critMode;
        dieUniformCpu[o + 44] = d.metalness;
        dieUniformCpu[o + 45] = d.roughness;
        dieUniformCpu[o + 46] = d.clearcoat;
        dieUniformCpu[o + 47] = d.transmission;
        dieUniformCpu[o + 48] = d.interiorMode;
        dieUniformCpu[o + 49] = d.glassClarity;
        dieUniformCpu[o + 50] = d.interiorFill;
        dieUniformCpu[o + 51] = d.agitation;
        dieUniformCpu[o + 52] = d.localGravity[0];
        dieUniformCpu[o + 53] = d.localGravity[1];
        dieUniformCpu[o + 54] = d.localGravity[2];
        dieUniformCpu[o + 55] = d.labelVfxMode;
        dieUniformCpu[o + 56] = d.worldCenter[0];
        dieUniformCpu[o + 57] = d.worldCenter[1];
        dieUniformCpu[o + 58] = d.worldCenter[2];
        dieUniformCpu[o + 59] = d.dieScale;
        dieUniformCpu[o + 60] = d.sloshPhase;
        dieUniformCpu[o + 61] = d.viscosity;
        dieUniformCpu[o + 62] = d.ior;
        dieUniformCpu[o + 63] = d.dieSeed;
        const dieAppear = d.appear ?? 1.0;
        dieUniformCpu[o + 64] = dieAppear;
        dieUniformCpu[o + 65] = d.appearMode ?? 0;
        dieUniformCpu[o + 66] = d.appearDir ?? 1.0;
        dieUniformCpu[o + 67] = 0.0;

        const resolved = resolveDicePipeline(d.layerId, d.interiorMode);
        drawOrder[i] = i;
        drawPipeIds[i] = resolved.id;
        drawPipelines[i] = resolved.pipeline;
        if (d.wireframe) anyWireframe = true;

        if (frame.showShadows) {
          const so = (i * SHADOW_UNIFORM_STRIDE) / 4;
          const trayVis = frame.showTray || isTowerMode ? trayReveal : 1.0;
          const shFade = dieAppear * Math.min(1.0, trayVis * 1.25);
          shadowUniformCpu[so] = d.shadowX;
          shadowUniformCpu[so + 1] = 0.015;
          shadowUniformCpu[so + 2] = d.shadowZ;
          shadowUniformCpu[so + 3] = d.shadowScale * (0.72 + 0.28 * dieAppear);
          shadowUniformCpu[so + 4] = d.shadowAlpha * shFade;
          shadowUniformCpu[so + 8] = d.shadowGlow[0];
          shadowUniformCpu[so + 9] = d.shadowGlow[1];
          shadowUniformCpu[so + 10] = d.shadowGlow[2];
          shadowUniformCpu[so + 11] = d.shadowGlowAlpha * shFade;
        }
      }

      // Insertion-sort drawOrder by (pipelineId, atlasKey, meshKey) for minimal GPU state switches
      for (let i = 1; i < dieCount; i++) {
        const idx = drawOrder[i];
        const pId = drawPipeIds[idx];
        const dCur = frame.dice[idx];
        let j = i - 1;
        while (j >= 0) {
          const prevIdx = drawOrder[j];
          const prevPid = drawPipeIds[prevIdx];
          if (prevPid < pId) break;
          if (prevPid === pId) {
            const dPrev = frame.dice[prevIdx];
            if (dPrev.atlasKey < dCur.atlasKey) break;
            if (dPrev.atlasKey === dCur.atlasKey && dPrev.meshKey <= dCur.meshKey) break;
          }
          drawOrder[j + 1] = prevIdx;
          j--;
        }
        drawOrder[j + 1] = idx;
      }

      if (dieCount > 0) {
        device.queue.writeBuffer(dieUniformBuf, 0, dieUniformCpu.buffer, 0, dieCount * DIE_UNIFORM_STRIDE);
        if (frame.showShadows) {
          device.queue.writeBuffer(shadowUniformBuf, 0, shadowUniformCpu.buffer, 0, dieCount * SHADOW_UNIFORM_STRIDE);
        }
      }

      // Upload all instanced swarm batches at non-overlapping byte offsets BEFORE beginning the render pass
      const instBatches = frame.instancedBatches;
      const instBatchCount = Math.min(
        instBatches ? (frame.instancedBatchCount ?? instBatches.length) : 0,
        batchByteOffsets.length,
      );
      let cursorInstances = 0;
      for (let b = 0; b < instBatchCount; b++) {
        const batch = instBatches![b];
        const remaining = MAX_INSTANCED_DICE - cursorInstances;
        const count = Math.max(0, Math.min(batch.instanceCount, remaining));
        const byteOffset = cursorInstances * INSTANCE_STRIDE_BYTES;
        batchByteOffsets[b] = byteOffset;
        batchClampedCounts[b] = count;
        if (count > 0) {
          writeBufferSlice(instanceBuf, byteOffset, batch.instances, 0, count * INSTANCE_STRIDE_FLOATS);
          cursorInstances += count;
        }
      }

      const swapView = ctx.getCurrentTexture().createView();
      const colorAttachment: GPURenderPassColorAttachment =
        sampleCount > 1
          ? {
              view: msaaColorView!,
              resolveTarget: swapView,
              clearValue: { r: 0.055, g: 0.058, b: 0.072, a: 1.0 },
              loadOp: 'clear',
              storeOp: 'discard',
            }
          : {
              view: swapView,
              clearValue: { r: 0.055, g: 0.058, b: 0.072, a: 1.0 },
              loadOp: 'clear',
              storeOp: 'store',
            };

      const encoder = device.createCommandEncoder();
      const pass = encoder.beginRenderPass({
        colorAttachments: [colorAttachment],
        depthStencilAttachment: {
          view: depthView!,
          depthClearValue: 1.0,
          depthLoadOp: 'clear',
          depthStoreOp: 'discard',
        },
      });

      pass.setBindGroup(0, sceneBg);

      // 1. Draw either Gothic Royal Velvet 3D Dice Tower OR Hexagonal Blend-Shape Velvet Mat (3 batched draw calls)
      if (isTowerMode && trayReveal > 0.002) {
        pass.setPipeline(trayPipeline);
        pass.setBindGroup(1, feltMat.bg);
        pass.setVertexBuffer(0, towerFeltVb!);
        pass.setVertexBuffer(1, towerFeltMorphVb!);
        pass.draw(tower!.feltMesh.vertexCount);

        pass.setBindGroup(1, woodMat.bg);
        pass.setVertexBuffer(0, towerWoodVb!);
        pass.setVertexBuffer(1, towerWoodMorphVb!);
        pass.draw(tower!.woodMesh.vertexCount);

        pass.setBindGroup(1, brassMat.bg);
        pass.setVertexBuffer(0, towerBrassVb!);
        pass.setVertexBuffer(1, towerBrassMorphVb!);
        pass.draw(tower!.brassMesh.vertexCount);
      } else if (frame.showTray && trayReveal > 0.002) {
        pass.setPipeline(trayPipeline);
        pass.setBindGroup(1, feltMat.bg);
        pass.setVertexBuffer(0, feltVb);
        pass.setVertexBuffer(1, feltMorphVb);
        pass.draw(tray.feltMesh.vertexCount);

        pass.setBindGroup(1, woodMat.bg);
        pass.setVertexBuffer(0, woodVb);
        pass.setVertexBuffer(1, woodMorphVb);
        pass.draw(tray.woodMesh.vertexCount);

        pass.setBindGroup(1, brassMat.bg);
        pass.setVertexBuffer(0, brassVb);
        pass.setVertexBuffer(1, brassMorphVb);
        pass.draw(tray.brassMesh.vertexCount);
      }

      // 2. Soft contact shadow discs under active hero dice
      if (frame.showShadows && dieCount > 0) {
        pass.setPipeline(shadowPipeline);
        pass.setVertexBuffer(0, shadowVb);
        for (let i = 0; i < dieCount; i++) {
          const d = frame.dice[i];
          if ((d.appear ?? 1.0) <= 0.002) continue;
          if (d.shadowAlpha <= 0.01 && d.shadowGlowAlpha <= 0.01) continue;
          pass.setBindGroup(1, shadowBg, [i * SHADOW_UNIFORM_STRIDE]);
          pass.draw(tray.shadowDiscMesh.vertexCount);
        }
      }

      // 3. Draw polyhedral hero dice sorted by (pipeline, atlas, mesh) with state elision
      if (dieCount > 0) {
        let lastPipeId = -1;
        let lastAtlasKey = '';
        let lastMeshKey = '';
        for (let k = 0; k < dieCount; k++) {
          const i = drawOrder[k];
          const d = frame.dice[i];
          if ((d.appear ?? 1.0) <= 0.002) continue;
          const gpuMesh = meshCache.get(d.meshKey);
          const gpuAtlas = atlasCache.get(d.atlasKey);
          if (!gpuMesh || !gpuAtlas) continue;

          const pId = drawPipeIds[i];
          if (pId !== lastPipeId) {
            pass.setPipeline(drawPipelines[i]!);
            lastPipeId = pId;
          }
          pass.setBindGroup(1, dieUniformBg, [i * DIE_UNIFORM_STRIDE]);
          if (d.atlasKey !== lastAtlasKey) {
            pass.setBindGroup(2, gpuAtlas.bg);
            lastAtlasKey = d.atlasKey;
          }
          if (d.meshKey !== lastMeshKey) {
            pass.setVertexBuffer(0, gpuMesh.vb);
            lastMeshKey = d.meshKey;
          }
          pass.draw(gpuMesh.vertexCount);
        }

        // Optional wireframe overlay
        if (anyWireframe) {
          pass.setPipeline(wirePipeline);
          let lastWireMesh = '';
          for (let i = 0; i < dieCount; i++) {
            const d = frame.dice[i];
            if (!d.wireframe || (d.appear ?? 1.0) <= 0.002) continue;
            const gpuMesh = meshCache.get(d.meshKey);
            if (!gpuMesh) continue;
            pass.setBindGroup(1, dieUniformBg, [i * DIE_UNIFORM_STRIDE]);
            if (d.meshKey !== lastWireMesh) {
              pass.setVertexBuffer(0, gpuMesh.vb);
              pass.setIndexBuffer(gpuMesh.wireIb, 'uint16');
              lastWireMesh = d.meshKey;
            }
            pass.drawIndexed(gpuMesh.wireCount);
          }
        }
      }

      // 4. Hardware-instanced multi-thousand dice swarm passes (1–2 draw calls total)
      if (instBatchCount > 0 && cursorInstances > 0) {
        if (frame.showShadows) {
          let shadowBound = false;
          for (let b = 0; b < instBatchCount; b++) {
            const batch = instBatches![b];
            const count = batchClampedCounts[b];
            if (!batch.drawShadows || count <= 0) continue;
            if (!shadowBound) {
              pass.setPipeline(instancedShadowPipeline);
              pass.setVertexBuffer(0, shadowVb);
              shadowBound = true;
            }
            pass.setVertexBuffer(1, instanceBuf, batchByteOffsets[b], count * INSTANCE_STRIDE_BYTES);
            pass.draw(tray.shadowDiscMesh.vertexCount, count);
          }
        }

        pass.setPipeline(instancedDicePipeline);
        pass.setBindGroup(1, paletteBg);
        let lastAtlasKey = '';
        let lastMeshKey = '';
        for (let b = 0; b < instBatchCount; b++) {
          const batch = instBatches![b];
          const count = batchClampedCounts[b];
          if (count <= 0) continue;
          const gpuMesh = meshCache.get(batch.meshKey);
          const gpuAtlas = atlasCache.get(batch.atlasKey);
          if (!gpuMesh || !gpuAtlas) continue;
          if (batch.atlasKey !== lastAtlasKey) {
            pass.setBindGroup(2, gpuAtlas.bg);
            lastAtlasKey = batch.atlasKey;
          }
          if (batch.meshKey !== lastMeshKey) {
            pass.setVertexBuffer(0, gpuMesh.vb);
            lastMeshKey = batch.meshKey;
          }
          pass.setVertexBuffer(1, instanceBuf, batchByteOffsets[b], count * INSTANCE_STRIDE_BYTES);
          pass.draw(gpuMesh.vertexCount, count);
        }
      }

      pass.end();
      inFlightFrames++;
      device.queue.submit([encoder.finish()]);
      void device.queue.onSubmittedWorkDone().then(
        () => {
          inFlightFrames = Math.max(0, inFlightFrames - 1);
        },
        () => {
          inFlightFrames = Math.max(0, inFlightFrames - 1);
        },
      );
    },

    dispose() {
      disposed = true;
      msaaColorTex?.destroy();
      depthTex?.destroy();
      feltVb.destroy();
      woodVb.destroy();
      brassVb.destroy();
      feltMorphVb.destroy();
      woodMorphVb.destroy();
      brassMorphVb.destroy();
      shadowVb.destroy();
      towerFeltVb?.destroy();
      towerWoodVb?.destroy();
      towerBrassVb?.destroy();
      towerFeltMorphVb?.destroy();
      towerWoodMorphVb?.destroy();
      towerBrassMorphVb?.destroy();
      feltTex.destroy();
      woodTex.destroy();
      whiteTex.destroy();
      feltMat.ub.destroy();
      woodMat.ub.destroy();
      brassMat.ub.destroy();
      sceneUniformBuf.destroy();
      dieUniformBuf.destroy();
      shadowUniformBuf.destroy();
      paletteBuf.destroy();
      instanceBuf.destroy();
      for (const m of meshCache.values()) {
        m.vb.destroy();
        m.wireIb.destroy();
      }
      for (const a of atlasCache.values()) {
        a.decalTex.destroy();
        a.normalTex.destroy();
      }
      meshCache.clear();
      atlasCache.clear();
      dicePipelineCache.clear();
      inFlightPipelines.clear();
    },
  };
}

export function dieMeshKey(dieType: DieType, profile: string): string {
  return `${dieType}:${profile}`;
}

export function dieAtlasKey(
  dieType: DieType,
  profile: string,
  decalStyle: string,
  symbolPack: string = 'numerals',
  overrideSig: string = '',
): string {
  return overrideSig
    ? `${dieType}:${profile}:${decalStyle}:${symbolPack}:${overrideSig}`
    : `${dieType}:${profile}:${decalStyle}:${symbolPack}`;
}
