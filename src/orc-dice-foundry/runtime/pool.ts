/**
 * Fixed-Capacity Draw Command & Instance Buffer Pool for @orc/dice-foundry.
 *
 * Pre-allocates reusable `DieDrawCommand` records and instanced `Float32Array`
 * staging buffers so steady-state frames perform zero heap allocations.
 */

import type { DieDrawCommand } from '../contracts/types';
import { INSTANCE_STRIDE_FLOATS } from '../shaders/instancedShaders';

export function createEmptyDieDrawCommand(): DieDrawCommand {
  return {
    meshKey: '',
    atlasKey: '',
    modelMatrix: new Float32Array(16),
    shadowX: 0,
    shadowZ: 0,
    shadowScale: 1,
    shadowAlpha: 0.45,
    shadowGlow: [0, 0, 0],
    shadowGlowAlpha: 0,
    tint: [1, 1, 1],
    accent: [0, 0, 0],
    glow: [0, 0, 0],
    intensity: 1,
    layerId: 0,
    inkFinish: 0,
    params: [3, 0.4, 0, 0],
    numColor: [1, 1, 1],
    numOutline: [0, 0, 0],
    numDepth: 0.78,
    critStrength: 0,
    critColor: [1, 0.85, 0.35],
    critMode: 0,
    metalness: 0,
    roughness: 0.5,
    clearcoat: 0,
    transmission: 0,
    interiorMode: 0,
    glassClarity: 0,
    interiorFill: 0,
    agitation: 0.16,
    localGravity: [0, 1, 0],
    labelVfxMode: 0,
    worldCenter: [0, 0, 0],
    dieScale: 1,
    sloshPhase: 0,
    viscosity: 0.5,
    ior: 1.5,
    dieSeed: 1,
    wireframe: false,
  };
}

export class DiceDrawCommandPool {
  readonly capacity: number;
  readonly commands: DieDrawCommand[];
  readonly instanceCapacity: number;
  readonly instanceBuffer: Float32Array;
  private activeHeroCount = 0;
  private activeInstanceCount = 0;

  constructor(heroCapacity = 256, instanceCapacity = 5000) {
    this.capacity = Math.max(1, heroCapacity);
    this.commands = Array.from({ length: this.capacity }, createEmptyDieDrawCommand);
    this.instanceCapacity = Math.max(1, instanceCapacity);
    this.instanceBuffer = new Float32Array(this.instanceCapacity * INSTANCE_STRIDE_FLOATS);
  }

  beginFrame(): void {
    this.activeHeroCount = 0;
    this.activeInstanceCount = 0;
  }

  acquireHeroCommand(): DieDrawCommand | null {
    if (this.activeHeroCount >= this.capacity) return null;
    const cmd = this.commands[this.activeHeroCount];
    this.activeHeroCount++;
    return cmd;
  }

  getActiveHeroCount(): number {
    return this.activeHeroCount;
  }

  pushInstancedSlot(
    px: number,
    py: number,
    pz: number,
    scale: number,
    qx: number,
    qy: number,
    qz: number,
    qw: number,
    paletteIndex: number,
    edgeSoftness: number,
    seed: number,
    critStrength: number,
  ): boolean {
    if (this.activeInstanceCount >= this.instanceCapacity) return false;
    const o = this.activeInstanceCount * INSTANCE_STRIDE_FLOATS;
    this.instanceBuffer[o + 0] = px;
    this.instanceBuffer[o + 1] = py;
    this.instanceBuffer[o + 2] = pz;
    this.instanceBuffer[o + 3] = scale;
    this.instanceBuffer[o + 4] = qx;
    this.instanceBuffer[o + 5] = qy;
    this.instanceBuffer[o + 6] = qz;
    this.instanceBuffer[o + 7] = qw;
    this.instanceBuffer[o + 8] = paletteIndex;
    this.instanceBuffer[o + 9] = edgeSoftness;
    this.instanceBuffer[o + 10] = seed;
    this.instanceBuffer[o + 11] = critStrength;
    this.activeInstanceCount++;
    return true;
  }

  getActiveInstanceCount(): number {
    return this.activeInstanceCount;
  }

  clear(): void {
    this.activeHeroCount = 0;
    this.activeInstanceCount = 0;
  }
}
