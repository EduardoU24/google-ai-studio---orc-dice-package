/**
 * ORC-Compatible Instanced Dice VFX (`OrcDiceFxInstances` + `OrcDiceVfxRealizer`).
 *
 * Matches ORC's exact `DiceFxInstances` GPU contract:
 *  - Pooled `InstancedMesh` layers reading `aFxPlace` (vec4: xyz + size), `aFxTint` (vec4: rgba),
 *    and optional `aFxCell` (float: atlas cell index).
 *  - `MeshBasicNodeMaterial` + pure TSL `Fn()` nodes (WebGL2 + WebGPU parity, zero `onBeforeCompile`).
 *  - `AdditiveBlending`, `depthWrite = false`, `frustumCulled = false`, `renderOrder = 14..16`.
 *  - Camera pull-forward (`view.z + size * 0.3`) on billboarded halos & floating numerals so dice
 *    never Z-clip their own glow.
 *  - Implements `IVfxRealizer` (`pack`, `spawn`, `update`, `despawn`, `cost`, `dispose`) with
 *    deterministic seeded bursts, `timescale`, `reducedMotion`, and zero-leak disposal.
 */

import * as THREE from 'three/webgpu';
import {
  Fn,
  abs,
  attribute,
  cameraProjectionMatrix,
  clamp,
  exp,
  float,
  floor,
  length,
  max,
  mod,
  modelViewMatrix,
  positionLocal,
  smoothstep,
  texture,
  uniform,
  uv,
  vec2,
  vec4,
} from 'three/tsl';
import {
  FX_CELL_ATTRIBUTE,
  FX_PLACE_ATTRIBUTE,
  FX_TINT_ATTRIBUTE,
  type IVfxRealizer,
  type IVfxSpawnRequest,
  type OrcVfxBurstKind,
} from './contracts';

// ---------------------------------------------------------------------------
// 1. Pooled Instanced Layer Buffer Helper
// ---------------------------------------------------------------------------

interface FxInstanceLayer {
  readonly mesh: THREE.InstancedMesh;
  readonly capacity: number;
  readonly placeData: Float32Array;
  readonly tintData: Float32Array;
  readonly cellData: Float32Array;
  readonly placeAttr: THREE.InstancedBufferAttribute;
  readonly tintAttr: THREE.InstancedBufferAttribute;
  readonly cellAttr: THREE.InstancedBufferAttribute;
  cursor: number;
}

function createFxQuadGeometry(capacity: number): {
  geometry: THREE.BufferGeometry;
  placeData: Float32Array;
  tintData: Float32Array;
  cellData: Float32Array;
  placeAttr: THREE.InstancedBufferAttribute;
  tintAttr: THREE.InstancedBufferAttribute;
  cellAttr: THREE.InstancedBufferAttribute;
} {
  // Centered unit quad [-0.5, 0.5] with standard UVs [0, 1]
  const geometry = new THREE.PlaneGeometry(1, 1, 1, 1);
  const placeData = new Float32Array(capacity * 4);
  const tintData = new Float32Array(capacity * 4);
  const cellData = new Float32Array(capacity);

  const placeAttr = new THREE.InstancedBufferAttribute(placeData, 4);
  const tintAttr = new THREE.InstancedBufferAttribute(tintData, 4);
  const cellAttr = new THREE.InstancedBufferAttribute(cellData, 1);
  placeAttr.setUsage(THREE.DynamicDrawUsage);
  tintAttr.setUsage(THREE.DynamicDrawUsage);
  cellAttr.setUsage(THREE.DynamicDrawUsage);

  geometry.setAttribute(FX_PLACE_ATTRIBUTE, placeAttr);
  geometry.setAttribute(FX_TINT_ATTRIBUTE, tintAttr);
  geometry.setAttribute(FX_CELL_ATTRIBUTE, cellAttr);

  return { geometry, placeData, tintData, cellData, placeAttr, tintAttr, cellAttr };
}

function createFxLayer(
  name: string,
  capacity: number,
  material: THREE.MeshBasicNodeMaterial,
  renderOrder: number,
): FxInstanceLayer {
  const { geometry, placeData, tintData, cellData, placeAttr, tintAttr, cellAttr } =
    createFxQuadGeometry(capacity);
  const mesh = new THREE.InstancedMesh(geometry, material, capacity);
  mesh.name = name;
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.renderOrder = renderOrder;
  return {
    mesh,
    capacity,
    placeData,
    tintData,
    cellData,
    placeAttr,
    tintAttr,
    cellAttr,
    cursor: 0,
  };
}

function pushFxSlot(
  layer: FxInstanceLayer,
  x: number,
  y: number,
  z: number,
  size: number,
  r: number,
  g: number,
  b: number,
  a: number,
  cell = 0,
): void {
  if (layer.cursor >= layer.capacity || a <= 0.002 || size <= 0.001) return;
  const idx = layer.cursor++;
  const o4 = idx * 4;
  layer.placeData[o4] = x;
  layer.placeData[o4 + 1] = y;
  layer.placeData[o4 + 2] = z;
  layer.placeData[o4 + 3] = size;

  layer.tintData[o4] = r;
  layer.tintData[o4 + 1] = g;
  layer.tintData[o4 + 2] = b;
  layer.tintData[o4 + 3] = a;

  layer.cellData[idx] = cell;
}

function commitFxLayer(layer: FxInstanceLayer): void {
  layer.mesh.count = layer.cursor;
  layer.placeAttr.needsUpdate = true;
  layer.tintAttr.needsUpdate = true;
  layer.cellAttr.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// 2. TSL Materials for the 4 Instanced VFX Layers
// ---------------------------------------------------------------------------

function createRingFxMaterial(): THREE.MeshBasicNodeMaterial {
  const aPlace = attribute(FX_PLACE_ATTRIBUTE, 'vec4');
  const aTint = attribute(FX_TINT_ATTRIBUTE, 'vec4');

  const mat = new THREE.MeshBasicNodeMaterial();
  mat.transparent = true;
  mat.depthWrite = false;
  mat.blending = THREE.AdditiveBlending;
  mat.side = THREE.DoubleSide;

  mat.vertexNode = Fn(() => {
    const size = aPlace.w;
    const worldPos = vec4(
      aPlace.x.add(positionLocal.x.mul(size)),
      aPlace.y,
      aPlace.z.add(positionLocal.y.mul(size)),
      float(1.0),
    );
    return cameraProjectionMatrix.mul(modelViewMatrix.mul(worldPos));
  })();

  const ringFrag = Fn(() => {
    const p = uv().mul(2.0).sub(1.0);
    const r = length(p);
    // Crisp shockwave ring + softer inner radial glow
    const outerRing = float(1.0).sub(smoothstep(0.02, 0.14, abs(r.sub(0.76))));
    const innerRing = float(1.0).sub(smoothstep(0.02, 0.18, abs(r.sub(0.46)))).mul(0.55);
    const centerFlash = exp(r.mul(r).mul(-5.2)).mul(0.32);
    const radialFade = float(1.0).sub(smoothstep(0.84, 1.0, r));
    const intensity = clamp(outerRing.add(innerRing).add(centerFlash), 0.0, 1.0).mul(radialFade);
    return vec4(aTint.rgb.mul(intensity.mul(1.35)), intensity.mul(aTint.a));
  })();

  mat.colorNode = ringFrag.rgb;
  mat.opacityNode = ringFrag.a;
  return mat;
}

function createHaloFxMaterial(pullForwardFactor = 0.3): THREE.MeshBasicNodeMaterial {
  const aPlace = attribute(FX_PLACE_ATTRIBUTE, 'vec4');
  const aTint = attribute(FX_TINT_ATTRIBUTE, 'vec4');

  const mat = new THREE.MeshBasicNodeMaterial();
  mat.transparent = true;
  mat.depthWrite = false;
  mat.blending = THREE.AdditiveBlending;
  mat.side = THREE.DoubleSide;

  // Camera-facing billboard with exact ORC camera pull-forward (`view.z + size * 0.3`)
  mat.vertexNode = Fn(() => {
    const size = aPlace.w;
    const viewCenter = modelViewMatrix.mul(vec4(aPlace.xyz, 1.0));
    const pulled = vec4(
      viewCenter.x.add(positionLocal.x.mul(size)),
      viewCenter.y.add(positionLocal.y.mul(size)),
      viewCenter.z.add(size.mul(pullForwardFactor)),
      float(1.0),
    );
    return cameraProjectionMatrix.mul(pulled);
  })();

  const haloFrag = Fn(() => {
    const p = uv().mul(2.0).sub(1.0);
    const r = length(p);
    const core = exp(r.mul(r).mul(-4.4));
    const bloom = exp(r.mul(-2.8)).mul(0.52);
    const mask = clamp(core.add(bloom), 0.0, 1.0).mul(float(1.0).sub(smoothstep(0.82, 1.0, r)));
    return vec4(aTint.rgb.mul(mask.mul(1.25)), mask.mul(aTint.a));
  })();

  mat.colorNode = haloFrag.rgb;
  mat.opacityNode = haloFrag.a;
  return mat;
}

function createSparkFxMaterial(): THREE.MeshBasicNodeMaterial {
  const aPlace = attribute(FX_PLACE_ATTRIBUTE, 'vec4');
  const aTint = attribute(FX_TINT_ATTRIBUTE, 'vec4');

  const mat = new THREE.MeshBasicNodeMaterial();
  mat.transparent = true;
  mat.depthWrite = false;
  mat.blending = THREE.AdditiveBlending;
  mat.side = THREE.DoubleSide;

  mat.vertexNode = Fn(() => {
    const size = aPlace.w;
    const viewCenter = modelViewMatrix.mul(vec4(aPlace.xyz, 1.0));
    const pulled = vec4(
      viewCenter.x.add(positionLocal.x.mul(size)),
      viewCenter.y.add(positionLocal.y.mul(size)),
      viewCenter.z.add(size.mul(0.22)),
      float(1.0),
    );
    return cameraProjectionMatrix.mul(pulled);
  })();

  const sparkFrag = Fn(() => {
    const p = uv().mul(2.0).sub(1.0);
    const r = length(p);
    // Sharp 4-point star glint + hot spark core
    const starX = exp(abs(p.y).mul(-14.0)).mul(exp(abs(p.x).mul(-3.2)));
    const starY = exp(abs(p.x).mul(-14.0)).mul(exp(abs(p.y).mul(-3.2)));
    const core = exp(r.mul(r).mul(-11.0));
    const mask = clamp(core.add(max(starX, starY).mul(0.75)), 0.0, 1.0).mul(
      float(1.0).sub(smoothstep(0.78, 1.0, r)),
    );
    return vec4(aTint.rgb.mul(mask.mul(1.5)), mask.mul(aTint.a));
  })();

  mat.colorNode = sparkFrag.rgb;
  mat.opacityNode = sparkFrag.a;
  return mat;
}

function createNumeralHaloFxMaterial(
  numbersMaskTexture: THREE.Texture,
  atlasCols: number,
  atlasRows: number,
): {
  material: THREE.MeshBasicNodeMaterial;
  uAtlasCols: { value: number };
  uAtlasRows: { value: number };
} {
  const aPlace = attribute(FX_PLACE_ATTRIBUTE, 'vec4');
  const aTint = attribute(FX_TINT_ATTRIBUTE, 'vec4');
  const aCell = attribute(FX_CELL_ATTRIBUTE, 'float');
  const uAtlasCols = uniform(atlasCols);
  const uAtlasRows = uniform(atlasRows);

  const mat = new THREE.MeshBasicNodeMaterial();
  mat.transparent = true;
  mat.depthWrite = false;
  mat.blending = THREE.AdditiveBlending;
  mat.side = THREE.DoubleSide;

  // Floating numeral halo with exact ORC camera pull-forward (`view.z + size * 0.3`)
  mat.vertexNode = Fn(() => {
    const size = aPlace.w;
    const viewCenter = modelViewMatrix.mul(vec4(aPlace.xyz, 1.0));
    const pulled = vec4(
      viewCenter.x.add(positionLocal.x.mul(size)),
      viewCenter.y.add(positionLocal.y.mul(size)),
      viewCenter.z.add(size.mul(0.3)),
      float(1.0),
    );
    return cameraProjectionMatrix.mul(pulled);
  })();

  const numeralFrag = Fn(() => {
    const safeCell = max(floor(aCell.add(0.001)), 0.0);
    const col = mod(safeCell, uAtlasCols);
    const row = floor(safeCell.div(uAtlasCols));
    const atlasUv = vec2(
      col.add(uv().x).div(uAtlasCols),
      float(1.0).sub(row.add(float(1.0).sub(uv().y)).div(uAtlasRows)),
    );
    const sample = texture(numbersMaskTexture, atlasUv);
    const p = uv().mul(2.0).sub(1.0);
    const disc = exp(length(p).mul(length(p)).mul(-3.8)).mul(0.28);
    const glyph = clamp(sample.r.mul(1.15).add(sample.g.mul(0.42)), 0.0, 1.0);
    const alpha = clamp(glyph.add(disc), 0.0, 1.0).mul(aTint.a);
    const colOut = aTint.rgb.mul(glyph.mul(1.85).add(disc.mul(0.75)));
    return vec4(colOut, alpha);
  })();

  mat.colorNode = numeralFrag.rgb;
  mat.opacityNode = numeralFrag.a;
  return { material: mat, uAtlasCols, uAtlasRows };
}

// ---------------------------------------------------------------------------
// 3. OrcDiceFxInstances (4 Pooled InstancedMesh Layers)
// ---------------------------------------------------------------------------

export interface OrcDiceFxInstancesOptions {
  numbersMaskTexture: THREE.Texture;
  atlasCols: number;
  atlasRows: number;
  maxRings?: number;
  maxHalos?: number;
  maxSparks?: number;
  maxNumerals?: number;
}

export class OrcDiceFxInstances {
  readonly group = new THREE.Group();
  private readonly rings: FxInstanceLayer;
  private readonly halos: FxInstanceLayer;
  private readonly sparks: FxInstanceLayer;
  private numerals: FxInstanceLayer;
  private numeralAtlasCols: { value: number };
  private numeralAtlasRows: { value: number };
  private readonly materials: THREE.Material[] = [];

  constructor(options: OrcDiceFxInstancesOptions) {
    this.group.name = 'OrcDiceFxInstances';

    const ringMat = createRingFxMaterial();
    const haloMat = createHaloFxMaterial(0.3);
    const sparkMat = createSparkFxMaterial();
    const numMatBundle = createNumeralHaloFxMaterial(
      options.numbersMaskTexture,
      options.atlasCols,
      options.atlasRows,
    );
    this.numeralAtlasCols = numMatBundle.uAtlasCols;
    this.numeralAtlasRows = numMatBundle.uAtlasRows;

    this.materials.push(ringMat, haloMat, sparkMat, numMatBundle.material);

    this.rings = createFxLayer('orc-fx-rings', options.maxRings ?? 128, ringMat, 14);
    this.halos = createFxLayer('orc-fx-halos', options.maxHalos ?? 192, haloMat, 15);
    this.sparks = createFxLayer('orc-fx-sparks', options.maxSparks ?? 512, sparkMat, 15);
    this.numerals = createFxLayer('orc-fx-numerals', options.maxNumerals ?? 32, numMatBundle.material, 16);

    this.group.add(this.rings.mesh, this.halos.mesh, this.sparks.mesh, this.numerals.mesh);
  }

  /** Swap the shared `numbers-mask` texture when switching polyhedra without reallocating pools. */
  setNumbersMask(textureObj: THREE.Texture, atlasCols: number, atlasRows: number): void {
    const oldMesh = this.numerals.mesh;
    const oldMat = oldMesh.material as THREE.Material;
    const oldGeom = oldMesh.geometry;
    this.group.remove(oldMesh);
    oldMat.dispose();
    oldGeom.dispose();

    const bundle = createNumeralHaloFxMaterial(textureObj, atlasCols, atlasRows);
    this.numeralAtlasCols = bundle.uAtlasCols;
    this.numeralAtlasRows = bundle.uAtlasRows;
    this.numerals = createFxLayer('orc-fx-numerals', this.numerals.capacity, bundle.material, 16);
    this.group.add(this.numerals.mesh);
  }

  beginFrame(): void {
    this.rings.cursor = 0;
    this.halos.cursor = 0;
    this.sparks.cursor = 0;
    this.numerals.cursor = 0;
  }

  pushRing(x: number, y: number, z: number, size: number, r: number, g: number, b: number, a: number): void {
    pushFxSlot(this.rings, x, y, z, size, r, g, b, a, 0);
  }

  pushHalo(x: number, y: number, z: number, size: number, r: number, g: number, b: number, a: number): void {
    pushFxSlot(this.halos, x, y, z, size, r, g, b, a, 0);
  }

  pushSpark(x: number, y: number, z: number, size: number, r: number, g: number, b: number, a: number): void {
    pushFxSlot(this.sparks, x, y, z, size, r, g, b, a, 0);
  }

  pushNumeralHalo(
    x: number,
    y: number,
    z: number,
    size: number,
    r: number,
    g: number,
    b: number,
    a: number,
    cell: number,
  ): void {
    pushFxSlot(this.numerals, x, y, z, size, r, g, b, a, cell);
  }

  commitFrame(): void {
    commitFxLayer(this.rings);
    commitFxLayer(this.halos);
    commitFxLayer(this.sparks);
    commitFxLayer(this.numerals);
  }

  getActiveInstanceCount(): number {
    return this.rings.cursor + this.halos.cursor + this.sparks.cursor + this.numerals.cursor;
  }

  getAtlasDims(): { cols: number; rows: number } {
    return {
      cols: this.numeralAtlasCols.value,
      rows: this.numeralAtlasRows.value,
    };
  }

  dispose(): void {
    for (const layer of [this.rings, this.halos, this.sparks, this.numerals]) {
      layer.mesh.geometry.dispose();
      const mat = layer.mesh.material;
      if (Array.isArray(mat)) {
        for (const m of mat) m.dispose();
      } else {
        mat.dispose();
      }
    }
    this.group.clear();
  }
}

// ---------------------------------------------------------------------------
// 4. IVfxRealizer-Compatible Emitter Pool (`OrcDiceVfxRealizer`)
// ---------------------------------------------------------------------------

interface SparkSeed {
  vx: number;
  vy: number;
  vz: number;
  size: number;
  lifeScale: number;
}

interface ActiveBurst {
  id: string;
  kind: OrcVfxBurstKind;
  position: [number, number, number];
  rgb: [number, number, number];
  secondaryRgb: [number, number, number];
  strength: number;
  age: number;
  duration: number;
  reducedMotion: boolean;
  numeralCell: number;
  sparks: SparkSeed[];
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const c = new THREE.Color(hex || '#ffd97d');
  return [c.r, c.g, c.b];
}

export class OrcDiceVfxRealizer implements IVfxRealizer {
  readonly pack = 'orc-dice-foundry-portable';
  private readonly fx: OrcDiceFxInstances;
  private readonly bursts = new Map<string, ActiveBurst>();
  private nextId = 1;
  private disposed = false;

  constructor(fxInstances: OrcDiceFxInstances) {
    this.fx = fxInstances;
  }

  spawn(request: IVfxSpawnRequest): string {
    if (this.disposed) return '';
    const id = request.id ?? `orc-vfx-${this.nextId++}`;
    const rng = mulberry32(request.seed ^ (this.nextId * 2654435761));
    const strength = Math.max(0.25, Math.min(3.0, request.strength));
    const reduced = Boolean(request.reducedMotion);

    const rgb = hexToRgbTuple(request.color);
    const secondaryRgb = request.secondaryColor
      ? hexToRgbTuple(request.secondaryColor)
      : ([Math.min(1, rgb[0] * 1.25 + 0.15), Math.min(1, rgb[1] * 1.15 + 0.12), Math.min(1, rgb[2] * 1.1 + 0.1)] as [
          number,
          number,
          number,
        ]);

    let duration = 0.72;
    let sparkCount = 12;

    switch (request.kind) {
      case 'impact-ground':
        duration = 0.68;
        sparkCount = Math.round(10 + strength * 8);
        break;
      case 'impact-wall':
        duration = 0.56;
        sparkCount = Math.round(8 + strength * 6);
        break;
      case 'impact-die':
        duration = 0.50;
        sparkCount = Math.round(9 + strength * 7);
        break;
      case 'settle':
        duration = 1.25;
        sparkCount = 10;
        break;
      case 'crit':
        duration = 2.1;
        sparkCount = 34;
        break;
      case 'fumble':
        duration = 1.85;
        sparkCount = 22;
        break;
      case 'elemental':
        duration = 0.95;
        sparkCount = 14;
        break;
    }

    if (reduced) {
      sparkCount = Math.min(4, sparkCount);
      duration = Math.min(duration, 1.15);
    }

    const sparks: SparkSeed[] = [];
    for (let i = 0; i < sparkCount; i++) {
      const theta = rng() * Math.PI * 2;
      const upBias = request.kind === 'crit' ? 0.55 + rng() * 0.95 : 0.25 + rng() * 0.75;
      const spd = (1.6 + rng() * 3.8) * Math.sqrt(strength);
      sparks.push({
        vx: Math.cos(theta) * spd,
        vy: upBias * spd * (request.kind === 'fumble' ? 0.55 : 1.15),
        vz: Math.sin(theta) * spd,
        size: (0.14 + rng() * 0.22) * (request.kind === 'crit' ? 1.3 : 1.0),
        lifeScale: 0.55 + rng() * 0.45,
      });
    }

    this.bursts.set(id, {
      id,
      kind: request.kind,
      position: [request.position[0], request.position[1], request.position[2]],
      rgb,
      secondaryRgb,
      strength,
      age: 0,
      duration,
      reducedMotion: reduced,
      numeralCell: request.numeralCell ?? -1,
      sparks,
    });
    return id;
  }

  despawn(handleId: string): void {
    this.bursts.delete(handleId);
  }

  clear(): void {
    this.bursts.clear();
  }

  /** Advance all active VFX bursts and push pooled geometry slots to `OrcDiceFxInstances`. */
  update(dtSeconds: number, timescale = 1.0): void {
    if (this.disposed) return;
    const stepDt = Math.max(0, dtSeconds) * Math.max(0, timescale);
    const expired: string[] = [];

    for (const [id, b] of this.bursts.entries()) {
      b.age += stepDt;
      if (b.age >= b.duration) {
        expired.push(id);
        continue;
      }

      const t = b.age / b.duration;
      const easeOut = 1 - Math.pow(1 - t, 3);
      const fade = Math.pow(1 - t, 1.55);
      const [px, py, pz] = b.position;
      const [r, g, bl] = b.rgb;
      const [sr, sg, sb] = b.secondaryRgb;

      // 1. Ground shockwave ring (ground impacts, settles, crit/fumble)
      if (
        b.kind === 'impact-ground' ||
        b.kind === 'settle' ||
        b.kind === 'crit' ||
        b.kind === 'fumble'
      ) {
        const ringMax =
          b.kind === 'crit'
            ? 5.4
            : b.kind === 'fumble'
              ? 4.0
              : b.kind === 'settle'
                ? 3.1
                : 1.8 + b.strength * 1.15;
        const ringSize = 0.55 + easeOut * ringMax;
        this.fx.pushRing(px, 0.018, pz, ringSize, r, g, bl, fade * (b.kind === 'crit' ? 1.0 : 0.85));

        if (b.kind === 'crit' && !b.reducedMotion) {
          const secondRing = 0.4 + Math.pow(t, 0.65) * 6.8;
          this.fx.pushRing(px, 0.022, pz, secondRing, sr, sg, sb, fade * 0.72);
        }
      }

      // 2. Camera-facing bloom halo with pull-forward
      const haloSize =
        b.kind === 'crit'
          ? 2.2 + easeOut * 2.1
          : b.kind === 'fumble'
            ? 1.7 + easeOut * 1.35
            : 0.95 + b.strength * 0.55 + easeOut * 0.7;
      const haloAlpha =
        (b.kind === 'crit' ? 0.92 : b.kind === 'settle' ? 0.62 : 0.72) * Math.pow(1 - t, 1.8);
      this.fx.pushHalo(px, Math.max(0.28, py), pz, haloSize, r, g, bl, haloAlpha);

      // 3. Ballistic spark / dust particles
      if (!b.reducedMotion) {
        const gravity = b.kind === 'crit' ? -5.8 : -11.5;
        for (const sp of b.sparks) {
          const st = Math.min(1, t / sp.lifeScale);
          if (st >= 1) continue;
          const elapsed = b.age;
          const sx = px + sp.vx * elapsed;
          const sy = Math.max(0.06, py + 0.18 + sp.vy * elapsed + 0.5 * gravity * elapsed * elapsed);
          const sz = pz + sp.vz * elapsed;
          const sAlpha = (1 - st) * (1 - st) * 0.95;
          const mixCol = st < 0.35;
          this.fx.pushSpark(
            sx,
            sy,
            sz,
            sp.size * (1 - st * 0.55),
            mixCol ? sr : r,
            mixCol ? sg : g,
            mixCol ? sb : bl,
            sAlpha,
          );
        }
      }

      // 4. Floating result numeral halo on settle / crit / fumble
      if (b.numeralCell >= 0 && (b.kind === 'settle' || b.kind === 'crit' || b.kind === 'fumble')) {
        const lift = 1.25 + easeOut * (b.reducedMotion ? 0.35 : 0.85);
        const popScale = b.kind === 'crit' ? 1.55 : 1.18;
        const numAlpha = Math.sin(Math.min(1, t * 4.0) * (Math.PI * 0.5)) * Math.pow(1 - t, 1.25);
        this.fx.pushNumeralHalo(px, Math.max(0.3, py) + lift, pz, popScale, sr, sg, sb, numAlpha, b.numeralCell);
      }
    }

    for (const id of expired) {
      this.bursts.delete(id);
    }
  }

  /** Total active VFX cost (emitters + pooled particle instances). */
  cost(): number {
    let total = 0;
    for (const b of this.bursts.values()) {
      total += 2 + b.sparks.length;
    }
    return total;
  }

  getActiveBurstCount(): number {
    return this.bursts.size;
  }

  dispose(): void {
    this.bursts.clear();
    this.disposed = true;
  }
}
