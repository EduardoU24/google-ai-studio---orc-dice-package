/**
 * ORC-Compatible Composable TSL Surface Layer Registry & Dual-Backend Node Material Factory.
 *
 * - Runs on Three.js 0.186+ TSL (`three/tsl` + `three/webgpu` `MeshStandardNodeMaterial`).
 * - ZERO `onBeforeCompile` dependencies — pure procedural TSL `Fn()` node graphs with
 *   100% WebGL2 + WebGPU parity and zero external LUT fetches.
 * - Reads exact ORC per-die instanced GPU attributes:
 *     `aDieState` (vec4: opacity alpha-hash, glyphGlow, bodyDim, rimStrength)
 *     `aDieGlow`  (vec4: glowColor.rgb, projectedNumeralAngle)
 *     `aDieRead`  (vec4: die-local read axis xyz, readMode + 2 * numeralCell)
 * - Supports both Chamfered Procedural Geometry (`aFaceUv`, `aFaceIndex`, `aBevel`) and
 *   Standard UV GLB meshes (`uv()` + shared `numbers-mask` texture).
 * - Supports Opaque (alpha-hashed fade) and Translucent (`depthWrite = false`, `renderOrder = 11`).
 */

import * as THREE from 'three/webgpu';
import {
  Fn,
  abs,
  atan,
  attribute,
  cameraPosition,
  clamp,
  cos,
  dot,
  floor,
  fract,
  length,
  max,
  mix,
  mod,
  normalize,
  normalLocal,
  normalWorld,
  positionLocal,
  positionWorld,
  pow,
  screenCoordinate,
  sin,
  smoothstep,
  step,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
  float,
} from 'three/tsl';
import {
  BEVEL_ATTRIBUTE,
  DIE_GLOW_ATTRIBUTE,
  DIE_READ_ATTRIBUTE,
  DIE_STATE_ATTRIBUTE,
  FACE_INDEX_ATTRIBUTE,
  FACE_UV_ATTRIBUTE,
  type IDiceSurfaceTheme,
  type IOrcDieMaterialUniforms,
  type OrcGeometryMode,
} from './contracts';
import {
  getRecommendedBodyOpacity,
  getThemeNumeralHex,
  isTranslucentTheme,
} from './themes';

type TslVec3 = THREE.Node<'vec3'>;
type TslVec2 = THREE.Node<'vec2'>;
type TslFloat = THREE.Node<'float'>;

// ---------------------------------------------------------------------------
// 1. Composable Procedural TSL Noise, Optical & Pattern Building Blocks
// ---------------------------------------------------------------------------

/** Smooth 3D gyroid field in [-1, 1] — fast, isotropic, zero-LUT volumetric pattern. */
const tslGyroid3 = Fn(([p]: [TslVec3]) => {
  return dot(sin(p), cos(vec3(p.y, p.z, p.x)));
});

/** Deterministic 3D hash noise for organic stone, ice, metal grain, and magma crust. */
const tslHash3 = Fn(([p]: [TslVec3]) => {
  const q = fract(p.mul(0.1031));
  const d = dot(q, vec3(q.y, q.z, q.x).add(33.33));
  const r = q.add(d);
  return fract(r.x.add(r.y).mul(r.z));
});

/** Smooth 3D value noise (trilinear interpolation over integer lattice). */
const tslNoise3 = Fn(([p]: [TslVec3]) => {
  const i = floor(p);
  const f = fract(p);
  const u = f.mul(f).mul(float(3.0).sub(f.mul(2.0)));

  const n000 = tslHash3(i);
  const n100 = tslHash3(i.add(vec3(1.0, 0.0, 0.0)));
  const n010 = tslHash3(i.add(vec3(0.0, 1.0, 0.0)));
  const n110 = tslHash3(i.add(vec3(1.0, 1.0, 0.0)));
  const n001 = tslHash3(i.add(vec3(0.0, 0.0, 1.0)));
  const n101 = tslHash3(i.add(vec3(1.0, 0.0, 1.0)));
  const n011 = tslHash3(i.add(vec3(0.0, 1.0, 1.0)));
  const n111 = tslHash3(i.add(vec3(1.0, 1.0, 1.0)));

  const nx00 = mix(n000, n100, u.x);
  const nx10 = mix(n010, n110, u.x);
  const nx01 = mix(n001, n101, u.x);
  const nx11 = mix(n011, n111, u.x);
  const nxy0 = mix(nx00, nx10, u.y);
  const nxy1 = mix(nx01, nx11, u.y);
  return mix(nxy0, nxy1, u.z);
});

/** 3-octave fractional Brownian motion in 3D local die space. */
const tslFbm3 = Fn(([p]: [TslVec3]) => {
  const n1 = tslNoise3(p);
  const n2 = tslNoise3(p.mul(2.07).add(vec3(13.1, 7.4, 5.2)));
  const n3 = tslNoise3(p.mul(4.19).add(vec3(29.3, 19.7, 11.8)));
  return n1.mul(0.55).add(n2.mul(0.30)).add(n3.mul(0.15));
});

/** Spectral thin-film interference rainbow ramp for Opal, Abalone, Mother-of-Pearl, Sakura Pearl. */
const tslThinFilmIrid = Fn(([phase]: [TslFloat]) => {
  const tau = phase.mul(6.2831853);
  const r = cos(tau).mul(0.5).add(0.5);
  const g = cos(tau.sub(2.0943951)).mul(0.5).add(0.5);
  const b = cos(tau.sub(4.1887902)).mul(0.5).add(0.5);
  return vec3(r, g, b);
});

/** Interleaved gradient screen-space noise for crisp alpha-hashed opaque fades. */
const tslInterleavedGradientNoise = Fn(([coord]: [TslVec2]) => {
  const dotVal = dot(coord, vec2(0.06711056, 0.00583715));
  return fract(float(52.9829189).mul(fract(dotVal)));
});

// ---------------------------------------------------------------------------
// 2. Surface Layer Evaluation Contract & Registry (All 56 Layers + Base '')
// ---------------------------------------------------------------------------

export interface SurfaceLayerInputs {
  pos: TslVec3;
  nLocal: TslVec3;
  fresnel: TslFloat;
  ndotv: TslFloat;
  time: TslFloat;
  tint: TslVec3;
  accent: TslVec3;
  glow: TslVec3;
  intensity: TslFloat;
  p0: TslFloat;
  p1: TslFloat;
  p2: TslFloat;
  p3: TslFloat;
  baseRoughness: TslFloat;
  baseMetalness: TslFloat;
  emissiveStrength: TslFloat;
  faceUv: TslVec2;
}

export interface SurfaceLayerResult {
  color: TslVec3;
  emissive: TslVec3;
  roughness: TslFloat;
  metalness: TslFloat;
  reliefDelta: TslFloat;
}

export type OrcSurfaceLayerEvaluator = (inp: SurfaceLayerInputs) => SurfaceLayerResult;

/** Base Pack Art (''): satin marbled resin with crisp specular polish. */
const evalBasePackArt: OrcSurfaceLayerEvaluator = (inp) => {
  const swirl = tslFbm3(inp.pos.mul(2.8).add(vec3(0.0, inp.time.mul(0.04), 0.0)));
  const col = mix(inp.tint, inp.accent, smoothstep(0.32, 0.72, swirl).mul(0.45));
  return {
    color: col,
    emissive: inp.glow.mul(inp.emissiveStrength.mul(0.08)),
    roughness: clamp(inp.baseRoughness.add(swirl.sub(0.5).mul(0.08)), 0.06, 0.96),
    metalness: inp.baseMetalness,
    reliefDelta: swirl.sub(0.5).mul(0.25),
  };
};

/** Cathedral Glass ('stained-cathedral'): rose-window Gothic lead cames + jewel-toned stained glass panes. */
const evalCathedralGlass: OrcSurfaceLayerEvaluator = (inp) => {
  // Polar rose-window coordinates per face (using atan(y, x), NEVER atan2)
  const r = length(inp.faceUv);
  const ang = atan(inp.faceUv.y, inp.faceUv.x);
  const petals = max(float(6.0), inp.p0.mul(6.0).add(6.0));
  const spoke = abs(sin(ang.mul(petals.mul(0.5))));
  const ring1 = abs(r.sub(0.42));
  const ring2 = abs(r.sub(0.76));
  const radialLead = float(1.0).sub(smoothstep(0.035, 0.075, spoke.mul(max(r, 0.18))));
  const ringLead = max(
    float(1.0).sub(smoothstep(0.025, 0.058, ring1)),
    float(1.0).sub(smoothstep(0.028, 0.062, ring2)),
  );
  const leadMask = clamp(max(radialLead, ringLead), 0.0, 1.0);

  // Jewel pane selector per angular sector + ring band
  const sectorId = floor(ang.add(3.14159265).mul(petals).div(6.2831853));
  const bandId = step(0.42, r).add(step(0.76, r));
  const paneSeed = fract(sin(sectorId.mul(12.9898).add(bandId.mul(78.233))).mul(43758.5453));

  const ruby = vec3(0.78, 0.09, 0.18);
  const sapphire = vec3(0.11, 0.28, 0.82);
  const emerald = vec3(0.09, 0.58, 0.34);
  const amber = vec3(0.94, 0.64, 0.14);

  const jewelA = mix(ruby, sapphire, step(0.25, paneSeed));
  const jewelB = mix(emerald, amber, step(0.72, paneSeed));
  const paneColor = mix(jewelA, jewelB, step(0.5, paneSeed));
  const seedBubble = tslNoise3(inp.pos.mul(8.5)).mul(0.18);
  const litGlass = mix(paneColor, inp.accent, seedBubble).mul(float(0.88).add(inp.ndotv.mul(0.32)));

  const leadColor = vec3(0.07, 0.07, 0.085);
  const col = mix(litGlass, leadColor, leadMask);
  const transGlow = paneColor.mul(float(1.0).sub(leadMask)).mul(inp.emissiveStrength.mul(0.55).add(0.18));

  return {
    color: col,
    emissive: transGlow,
    roughness: mix(float(0.10), float(0.62), leadMask),
    metalness: mix(float(0.06), float(0.85), leadMask),
    reliefDelta: leadMask.mul(0.65),
  };
};

/** Opal & Nacre Pearl Family ('opal-prism', 'mother-of-pearl', 'abalone-shell', 'sakura-pearl'). */
function makePearlIridLayer(variant: 'opal' | 'mop' | 'abalone' | 'sakura'): OrcSurfaceLayerEvaluator {
  return (inp) => {
    const t = inp.time.mul(0.28);
    const swirl = tslFbm3(inp.pos.mul(variant === 'opal' ? 5.2 : 3.4).add(vec3(t.mul(0.15), 0.0, t.mul(0.12))));
    const g = tslGyroid3(inp.pos.mul(variant === 'abalone' ? 6.5 : 4.2).add(vec3(swirl.mul(2.1))));

    const viewShift = inp.fresnel.mul(1.35).add(swirl.mul(0.85)).add(g.mul(0.22));
    const irid = tslThinFilmIrid(viewShift);

    let baseCol = inp.tint;
    let emissiveCol = irid.mul(inp.emissiveStrength.mul(0.32));

    if (variant === 'opal') {
      // Discrete fire flashes floating inside milky opalescent body
      const fleckCell = tslNoise3(inp.pos.mul(11.5).add(vec3(inp.ndotv.mul(0.9))));
      const fireFlash = smoothstep(0.66, 0.92, fleckCell);
      const fireColor = tslThinFilmIrid(fleckCell.mul(3.4).add(inp.fresnel.mul(1.8)));
      baseCol = mix(inp.tint, inp.accent, swirl.mul(0.42)).add(irid.mul(inp.fresnel.mul(0.45)));
      baseCol = mix(baseCol, fireColor.mul(1.25), fireFlash.mul(0.78));
      emissiveCol = fireColor.mul(fireFlash.mul(0.65).add(inp.fresnel.mul(0.22))).mul(max(inp.emissiveStrength, 0.35));
    } else if (variant === 'mop') {
      // Silky pearlescent shell lamellae — cream-white satin with soft pastel pink/cyan sheen
      const lamellae = sin(inp.pos.x.mul(7.0).add(inp.pos.y.mul(5.5)).add(swirl.mul(5.0))).mul(0.5).add(0.5);
      const pastelIrid = mix(vec3(0.97, 0.94, 0.91), irid, float(0.42));
      baseCol = mix(inp.tint, pastelIrid, float(0.35).add(lamellae.mul(0.32)).add(inp.fresnel.mul(0.35)));
      emissiveCol = pastelIrid.mul(inp.fresnel.mul(0.24).add(lamellae.mul(0.08)));
    } else if (variant === 'abalone') {
      // Rich dark peacock teal/violet/emerald concentric shell bands
      const bands = sin(length(inp.pos.xy).mul(11.0).add(swirl.mul(7.5))).mul(0.5).add(0.5);
      const peacock = mix(vec3(0.03, 0.28, 0.36), mix(vec3(0.06, 0.78, 0.64), vec3(0.46, 0.22, 0.88), bands), smoothstep(0.2, 0.85, bands));
      baseCol = mix(inp.tint, peacock, float(0.58).add(inp.fresnel.mul(0.38)));
      baseCol = mix(baseCol, irid, inp.fresnel.mul(0.42));
      emissiveCol = peacock.mul(float(0.18).add(inp.fresnel.mul(0.38)));
    } else {
      // Sakura Pearl — blush rose quartz satin + delicate cherry-blossom gold-pink iridescence
      const wave = sin(inp.pos.y.mul(8.5).add(swirl.mul(4.8))).mul(0.5).add(0.5);
      const blushIrid = mix(vec3(1.0, 0.76, 0.84), vec3(1.0, 0.92, 0.76), wave);
      baseCol = mix(inp.tint, blushIrid, float(0.45).add(inp.fresnel.mul(0.4)));
      baseCol = mix(baseCol, irid.mul(vec3(1.0, 0.82, 0.90)), inp.fresnel.mul(0.30));
      emissiveCol = blushIrid.mul(inp.fresnel.mul(0.28).add(0.08));
    }

    return {
      color: baseCol,
      emissive: emissiveCol,
      roughness: clamp(inp.baseRoughness.mul(0.85).add(g.abs().mul(0.08)), 0.05, 0.42),
      metalness: clamp(inp.baseMetalness.add(inp.fresnel.mul(0.15)), 0.0, 0.65),
      reliefDelta: swirl.sub(0.5).mul(0.32),
    };
  };
}

/** Molten / Magma / Ember Core Family ('magma', 'dragon-heart', 'phoenix-feather', 'solar-eclipse'). */
function makeMoltenLayer(variant: 'magma' | 'dragon' | 'phoenix' | 'eclipse'): OrcSurfaceLayerEvaluator {
  return (inp) => {
    const t = inp.time.mul(0.45);
    const warp = tslFbm3(inp.pos.mul(2.9).add(vec3(0.0, t.mul(0.22), 0.0)));
    const crackField = abs(tslGyroid3(inp.pos.mul(4.2).add(vec3(warp.mul(2.4)))));
    const vein = float(1.0).sub(smoothstep(0.08, 0.34, crackField));
    const pulse = sin(t.mul(2.4).add(warp.mul(4.0))).mul(0.18).add(0.82);

    if (variant === 'eclipse') {
      // Dark lunar core surrounded by blazing solar corona rim
      const corona = pow(inp.fresnel, 1.9).mul(1.35).add(vein.mul(0.28));
      const col = mix(inp.tint, inp.accent, smoothstep(0.25, 0.85, warp).mul(0.45));
      const em = mix(inp.accent, inp.glow, inp.fresnel).mul(corona.mul(pulse).mul(max(inp.emissiveStrength, 0.7)));
      return {
        color: col,
        emissive: em,
        roughness: mix(inp.baseRoughness, float(0.14), inp.fresnel),
        metalness: clamp(inp.baseMetalness.add(0.15), 0.0, 0.92),
        reliefDelta: warp.sub(0.5).mul(0.4),
      };
    }

    const coreHeat = variant === 'dragon'
      ? smoothstep(0.55, 0.05, length(inp.pos)).mul(0.75).add(vein.mul(0.65))
      : variant === 'phoenix'
        ? smoothstep(0.18, 0.78, sin(inp.pos.y.mul(5.5).sub(t).add(warp.mul(3.5))).mul(0.5).add(0.5)).mul(0.65).add(vein.mul(0.5))
        : vein;

    const crust = mix(inp.tint, inp.accent.mul(0.45), warp.mul(0.5));
    const moltenColor = mix(inp.accent, inp.glow, clamp(coreHeat.mul(1.2), 0.0, 1.0));
    const col = mix(crust, moltenColor, clamp(coreHeat.mul(0.75), 0.0, 1.0));
    const em = moltenColor.mul(coreHeat.mul(pulse).mul(max(inp.emissiveStrength, 0.75).mul(1.25)));

    return {
      color: col,
      emissive: em,
      roughness: mix(float(0.78), float(0.18), clamp(coreHeat, 0.0, 1.0)),
      metalness: mix(inp.baseMetalness, float(0.12), clamp(coreHeat, 0.0, 1.0)),
      reliefDelta: float(0.45).sub(coreHeat.mul(0.6)),
    };
  };
}

/** Frost / Glacial / Crystal / Aurora Family ('frost', 'crystal', 'aurora-borealis'). */
function makeGlacialLayer(variant: 'frost' | 'crystal' | 'aurora'): OrcSurfaceLayerEvaluator {
  return (inp) => {
    const t = inp.time.mul(0.32);
    const facet = tslFbm3(inp.pos.mul(4.8));
    const microIce = tslNoise3(inp.pos.mul(16.0).add(vec3(inp.ndotv.mul(1.5))));
    const sparkle = smoothstep(0.74, 0.96, microIce);

    if (variant === 'aurora') {
      const curtain = sin(inp.pos.x.mul(4.5).add(inp.pos.z.mul(3.2)).add(t).add(facet.mul(4.0))).mul(0.5).add(0.5);
      const ribbon = smoothstep(0.35, 0.88, curtain);
      const auroraCol = mix(vec3(0.08, 0.92, 0.62), vec3(0.52, 0.24, 0.98), smoothstep(0.15, 0.85, inp.pos.y.mul(0.6).add(0.5)));
      const col = mix(inp.tint, auroraCol, ribbon.mul(0.55).add(inp.fresnel.mul(0.35)));
      const em = auroraCol.mul(ribbon.mul(0.75).add(sparkle.mul(0.5))).mul(max(inp.emissiveStrength, 0.55));
      return {
        color: col,
        emissive: em,
        roughness: float(0.09),
        metalness: float(0.08),
        reliefDelta: facet.sub(0.5).mul(0.25),
      };
    }

    // Frost: deep glacier interior + frosted rim rime + crisp ice facets (no ugly net!)
    const rimRime = smoothstep(0.32, 0.88, inp.fresnel.add(facet.mul(0.35)));
    const iceDepth = mix(inp.tint, inp.accent, smoothstep(0.2, 0.8, facet));
    const frostWhite = vec3(0.90, 0.96, 1.0);
    const col = mix(iceDepth, frostWhite, variant === 'frost' ? rimRime.mul(0.68).add(sparkle.mul(0.45)) : inp.fresnel.mul(0.35).add(sparkle.mul(0.35)));
    const em = mix(inp.accent, inp.glow, sparkle).mul(
      sparkle.mul(0.55).add(inp.fresnel.mul(0.22)).mul(max(inp.emissiveStrength, 0.35)),
    );

    return {
      color: col,
      emissive: em,
      roughness: variant === 'frost' ? mix(float(0.14), float(0.44), rimRime) : float(0.08),
      metalness: float(0.05),
      reliefDelta: facet.sub(0.5).mul(0.38),
    };
  };
}

/** Optical Vessel & Volumetric Interior Family (glass/liquid/nebula/eye/singularity/storm/sakura/jellyfish). */
function makeOpticalVesselLayer(
  variant:
    | 'liquid'
    | 'storm'
    | 'space'
    | 'eye'
    | 'singularity'
    | 'sakura-glass'
    | 'jellyfish'
    | 'amber'
    | 'spores',
): OrcSurfaceLayerEvaluator {
  return (inp) => {
    const t = inp.time.mul(0.42);
    // Parallax interior sampling along refracted view ray in die-local space
    const parallaxOffset = inp.nLocal.mul(-0.24);
    const innerPos = inp.pos.add(parallaxOffset);
    const swirl = tslFbm3(innerPos.mul(3.4).add(vec3(t.mul(0.2), t.mul(0.35), 0.0)));
    const depth = float(1.0).sub(clamp(length(innerPos).mul(0.85), 0.0, 1.0));

    let col = mix(inp.tint, inp.accent, swirl.mul(0.65));
    let em = inp.glow.mul(depth.mul(0.42).add(swirl.mul(0.25))).mul(max(inp.emissiveStrength, 0.4));

    if (variant === 'storm') {
      // Electric lightning filaments flashing inside storm bottle
      const arc = float(1.0).sub(smoothstep(0.02, 0.14, abs(tslGyroid3(innerPos.mul(5.8).add(vec3(t.mul(1.3), 0.0, t.mul(0.9)))))));
      const flash = smoothstep(0.4, 0.95, sin(t.mul(3.7).add(swirl.mul(6.0))).mul(0.5).add(0.5));
      col = mix(inp.tint, inp.accent, swirl.mul(0.5)).add(inp.glow.mul(arc.mul(0.55)));
      em = inp.glow.mul(arc.mul(0.95).mul(float(0.45).add(flash.mul(0.75))).add(inp.fresnel.mul(0.22)));
    } else if (variant === 'space') {
      const stars = smoothstep(0.82, 0.97, tslNoise3(innerPos.mul(20.0)));
      const nebula = smoothstep(0.28, 0.80, swirl);
      col = mix(inp.tint, inp.accent, nebula.mul(0.72)).add(vec3(1.0, 0.98, 0.92).mul(stars));
      em = mix(inp.accent, inp.glow, nebula).mul(nebula.mul(0.48)).add(vec3(1.0, 0.96, 0.88).mul(stars.mul(1.2)));
    } else if (variant === 'eye') {
      // Fiery slit pupil floating at center of die
      const radial = length(vec2(innerPos.x.mul(1.8), innerPos.y));
      const pupil = float(1.0).sub(smoothstep(0.11, 0.18, radial));
      const iris = smoothstep(0.14, 0.34, radial).mul(float(1.0).sub(smoothstep(0.42, 0.72, radial)));
      const fibers = tslNoise3(vec3(atan(innerPos.y, innerPos.x).mul(5.0), radial.mul(8.0), t.mul(0.3)));
      col = mix(inp.tint, mix(inp.accent, inp.glow, fibers), iris).mul(float(1.0).sub(pupil.mul(0.95)));
      em = mix(inp.accent, inp.glow, fibers).mul(iris.mul(1.35)).mul(float(1.0).sub(pupil));
    } else if (variant === 'singularity') {
      const rCore = length(innerPos);
      const eventHorizon = float(1.0).sub(smoothstep(0.26, 0.38, rCore));
      const photonRing = smoothstep(0.30, 0.42, rCore).mul(float(1.0).sub(smoothstep(0.46, 0.68, rCore)));
      const disk = float(1.0).sub(smoothstep(0.08, 0.25, abs(innerPos.y.add(swirl.sub(0.5).mul(0.22)))));
      const ringGlow = max(photonRing, disk.mul(0.8));
      col = mix(inp.tint, inp.accent, ringGlow.mul(0.6)).mul(float(1.0).sub(eventHorizon));
      em = mix(inp.accent, inp.glow, photonRing).mul(ringGlow.mul(1.45)).mul(float(1.0).sub(eventHorizon));
    } else if (variant === 'sakura-glass') {
      const petals = smoothstep(0.62, 0.86, tslNoise3(innerPos.mul(7.5).add(vec3(0.0, t.mul(0.2), 0.0))));
      col = mix(inp.tint, inp.accent, swirl.mul(0.45).add(petals.mul(0.65)));
      em = inp.glow.mul(petals.mul(0.55).add(inp.fresnel.mul(0.25)));
    } else if (variant === 'jellyfish') {
      const bell = smoothstep(0.48, 0.16, length(innerPos.sub(vec3(0.0, 0.12, 0.0))));
      const tendrils = sin(innerPos.x.mul(14.0).add(t.mul(2.0))).mul(0.5).add(0.5).mul(smoothstep(0.15, -0.55, innerPos.y));
      const bio = clamp(bell.add(tendrils.mul(0.45)), 0.0, 1.0);
      col = mix(inp.tint, inp.accent, bio.mul(0.75));
      em = inp.glow.mul(bio.mul(0.95).add(inp.fresnel.mul(0.22)));
    } else if (variant === 'amber') {
      // Warm honey resin with darker fossil inclusion flecks
      const inclusion = smoothstep(0.72, 0.88, tslNoise3(innerPos.mul(8.5)));
      col = mix(inp.tint, inp.accent, smoothstep(0.2, 0.8, swirl).mul(0.55)).mul(float(1.0).sub(inclusion.mul(0.65)));
      em = inp.glow.mul(depth.mul(0.35).add(inp.fresnel.mul(0.25))).mul(max(inp.emissiveStrength, 0.35));
    } else if (variant === 'spores') {
      const spore = smoothstep(0.74, 0.92, tslNoise3(innerPos.mul(12.5).add(vec3(0.0, t.mul(0.18), 0.0))));
      col = mix(inp.tint, inp.accent, swirl.mul(0.55));
      em = inp.glow.mul(spore.mul(1.25).add(swirl.mul(0.25)));
    } else {
      // Liquid glass ('blood-glass', 'mana-elixir', 'venom-vial') — glowing meniscus + caustics
      const caustic = smoothstep(0.35, 0.85, tslGyroid3(innerPos.mul(5.2).add(vec3(0.0, t.mul(0.5), 0.0))).mul(0.5).add(0.5));
      col = mix(inp.tint, inp.accent, caustic.mul(0.62).add(depth.mul(0.25)));
      em = mix(inp.accent, inp.glow, caustic).mul(caustic.mul(0.48).add(inp.fresnel.mul(0.22))).mul(max(inp.emissiveStrength, 0.45));
    }

    return {
      color: col,
      emissive: em,
      roughness: clamp(inp.baseRoughness, 0.04, 0.24),
      metalness: float(0.04),
      reliefDelta: swirl.sub(0.5).mul(0.2),
    };
  };
}

/** True Shadow & Ethereal Spectral Family ('shadow', 'ethereal-wisp', 'spectral', 'spectral-dagger', 'abyssal', 'abyssal-veil'). */
function makeShadowSpectralLayer(variant: 'true-shadow' | 'ethereal' | 'spectral' | 'abyssal'): OrcSurfaceLayerEvaluator {
  return (inp) => {
    const t = inp.time.mul(0.42);
    const smoke = tslFbm3(inp.pos.mul(3.4).add(vec3(t.mul(0.18), t.mul(0.35), t.mul(-0.14))));
    const wisp = smoothstep(0.42, 0.84, smoke);

    if (variant === 'true-shadow') {
      // Matte ink-black umbra with dark charcoal curling shadow tendrils & faint twilight rim
      const umbra = mix(vec3(0.018, 0.018, 0.024), vec3(0.08, 0.075, 0.11), wisp.mul(0.75));
      const rim = pow(inp.fresnel, 3.0);
      return {
        color: umbra,
        emissive: inp.glow.mul(rim.mul(0.32).add(wisp.mul(0.06))),
        roughness: mix(float(0.88), float(0.62), wisp),
        metalness: float(0.04),
        reliefDelta: smoke.sub(0.5).mul(0.35),
      };
    }

    if (variant === 'abyssal') {
      const trench = mix(inp.tint, inp.accent, wisp.mul(0.55));
      const rim = pow(inp.fresnel, 2.2);
      return {
        color: trench,
        emissive: inp.glow.mul(rim.mul(0.72).add(wisp.mul(0.28))).mul(max(inp.emissiveStrength, 0.5)),
        roughness: float(0.22),
        metalness: float(0.12),
        reliefDelta: smoke.sub(0.5).mul(0.3),
      };
    }

    // Ethereal / Spectral / Spectral-Dagger: fast AAA analytic ghost sheen (zero expensive raymarch loops!)
    const ribbon = smoothstep(0.38, 0.86, sin(inp.pos.y.mul(6.0).sub(t.mul(2.0)).add(smoke.mul(4.5))).mul(0.5).add(0.5));
    const col = mix(inp.tint, inp.accent, wisp.mul(0.55).add(inp.fresnel.mul(0.42)));
    const em = mix(inp.accent, inp.glow, inp.fresnel).mul(
      inp.fresnel.mul(0.78).add(ribbon.mul(0.42)).mul(max(inp.emissiveStrength, 0.65)),
    );
    return {
      color: col,
      emissive: em,
      roughness: float(0.14),
      metalness: float(0.08),
      reliefDelta: ribbon.sub(0.5).mul(0.28),
    };
  };
}

/** Architectural Cipher / Circuit / Paladin Filigree Family ('noir-cipher', 'cyber-circuit', 'mercury-cyber', 'aether-paladin'). */
function makeCircuitLayer(variant: 'noir' | 'cyber' | 'paladin'): OrcSurfaceLayerEvaluator {
  return (inp) => {
    const t = inp.time.mul(0.5);
    const scale = variant === 'noir' ? float(5.5) : float(6.5);
    const grid = abs(fract(inp.pos.mul(scale)).sub(0.5));
    const lineDist = max(grid.x, max(grid.y, grid.z));
    const trace = smoothstep(0.44, 0.485, lineDist);
    const pulse = sin(inp.pos.y.mul(5.0).sub(t.mul(2.5))).mul(0.5).add(0.5);

    if (variant === 'noir') {
      // Subtle refined architectural noir grid (never loud or noisy)
      const brushed = tslNoise3(inp.pos.mul(14.0)).mul(0.06);
      const col = mix(inp.tint, inp.accent, trace.mul(0.22).add(brushed));
      const em = inp.glow.mul(trace.mul(0.26).mul(float(0.6).add(pulse.mul(0.4))));
      return {
        color: col,
        emissive: em,
        roughness: mix(float(0.32), float(0.16), trace),
        metalness: mix(float(0.68), float(0.92), trace),
        reliefDelta: trace.mul(0.25),
      };
    }

    if (variant === 'paladin') {
      const filigree = smoothstep(0.40, 0.48, max(abs(inp.faceUv.x), abs(inp.faceUv.y))).add(trace.mul(0.45));
      const mask = clamp(filigree, 0.0, 1.0);
      const col = mix(inp.tint, inp.accent, mask.mul(0.75));
      const em = inp.glow.mul(mask.mul(0.55).add(inp.fresnel.mul(0.22)));
      return {
        color: col,
        emissive: em,
        roughness: mix(float(0.24), float(0.14), mask),
        metalness: mix(float(0.25), float(0.92), mask),
        reliefDelta: mask.mul(0.42),
      };
    }

    // Cyber-circuit / Mercury-cyber
    const col = mix(inp.tint, inp.accent, trace.mul(0.5));
    const em = inp.glow.mul(trace.mul(0.85).mul(float(0.45).add(pulse.mul(0.55))).mul(max(inp.emissiveStrength, 0.6)));
    return {
      color: col,
      emissive: em,
      roughness: mix(inp.baseRoughness, float(0.10), trace),
      metalness: mix(inp.baseMetalness, float(0.95), float(1.0).sub(trace)),
      reliefDelta: trace.mul(0.35),
    };
  };
}

/** Forged Metal, Brass Clockwork, Damascus, Liquid Mercury & Rust Family. */
function makeForgedMetalLayer(
  variant: 'gilded' | 'clockwork' | 'damascus' | 'mercury' | 'rust' | 'starforged',
): OrcSurfaceLayerEvaluator {
  return (inp) => {
    const t = inp.time.mul(0.35);
    const grain = tslFbm3(inp.pos.mul(6.0));

    if (variant === 'damascus') {
      const fold = sin(inp.pos.x.mul(14.0).add(inp.pos.y.mul(9.0)).add(grain.mul(9.0))).mul(0.5).add(0.5);
      const col = mix(inp.tint, inp.accent, smoothstep(0.25, 0.78, fold));
      return {
        color: col,
        emissive: inp.glow.mul(inp.emissiveStrength.mul(0.12)),
        roughness: mix(float(0.16), float(0.38), fold),
        metalness: float(0.94),
        reliefDelta: fold.sub(0.5).mul(0.36),
      };
    }

    if (variant === 'mercury') {
      const ripple = sin(length(inp.pos.xz).mul(11.0).sub(t.mul(2.4)).add(grain.mul(3.5))).mul(0.5).add(0.5);
      const col = mix(inp.tint, inp.accent, ripple.mul(0.32).add(inp.fresnel.mul(0.42)));
      return {
        color: col,
        emissive: inp.glow.mul(inp.fresnel.mul(0.18).mul(max(inp.emissiveStrength, 0.2))),
        roughness: float(0.05),
        metalness: float(0.98),
        reliefDelta: ripple.sub(0.5).mul(0.28),
      };
    }

    if (variant === 'clockwork') {
      // Machined brass plate + radial gear tooth ring + riveted patina
      const r = length(inp.faceUv);
      const ang = atan(inp.faceUv.y, inp.faceUv.x);
      const teeth = sin(ang.mul(12.0).add(t.mul(0.8))).mul(0.5).add(0.5);
      const gearRing = smoothstep(0.44, 0.50, r).mul(float(1.0).sub(smoothstep(0.68, 0.76, r.sub(teeth.mul(0.06)))));
      const col = mix(inp.tint, inp.accent, gearRing.mul(0.68).add(grain.mul(0.25)));
      return {
        color: col,
        emissive: inp.glow.mul(gearRing.mul(0.35).mul(max(inp.emissiveStrength, 0.25))),
        roughness: mix(float(0.34), float(0.18), gearRing),
        metalness: mix(float(0.84), float(0.95), gearRing),
        reliefDelta: gearRing.mul(0.52),
      };
    }

    if (variant === 'rust') {
      const ox = smoothstep(0.38, 0.76, grain);
      const col = mix(inp.tint, inp.accent, ox);
      return {
        color: col,
        emissive: vec3(0.0),
        roughness: mix(float(0.35), float(0.88), ox),
        metalness: mix(float(0.85), float(0.18), ox),
        reliefDelta: ox.mul(0.55),
      };
    }

    if (variant === 'starforged') {
      const star = smoothstep(0.80, 0.96, tslNoise3(inp.pos.mul(18.0)));
      const col = mix(inp.tint, inp.accent, grain.mul(0.55)).add(inp.glow.mul(star));
      return {
        color: col,
        emissive: inp.glow.mul(star.mul(1.15).add(inp.fresnel.mul(0.22))),
        roughness: mix(float(0.18), float(0.34), grain),
        metalness: float(0.90),
        reliefDelta: grain.sub(0.5).mul(0.3),
      };
    }

    // Gilded / Obsidian-Gold
    const vein = smoothstep(0.62, 0.85, grain);
    const col = mix(inp.tint, inp.accent, vein.mul(0.75));
    return {
      color: col,
      emissive: inp.glow.mul(vein.mul(inp.emissiveStrength.mul(0.25))),
      roughness: mix(inp.baseRoughness, float(0.14), vein),
      metalness: mix(inp.baseMetalness, float(0.95), vein),
      reliefDelta: vein.mul(0.35),
    };
  };
}

/** Veined Mineral, Organic & Craft Family (runestone, wood, bone, fungal, ooze, spider-web, marble, jade, porcelain, grimoire). */
function makeMineralOrganicLayer(
  variant:
    | 'runestone'
    | 'wood'
    | 'bone'
    | 'fungal'
    | 'ooze'
    | 'web'
    | 'marble'
    | 'jade'
    | 'porcelain'
    | 'grimoire',
): OrcSurfaceLayerEvaluator {
  return (inp) => {
    const t = inp.time.mul(0.35);
    const fbm = tslFbm3(inp.pos.mul(4.0));

    if (variant === 'wood') {
      const rings = sin(length(vec2(inp.pos.x, inp.pos.z.mul(1.3))).mul(16.0).add(fbm.mul(5.5))).mul(0.5).add(0.5);
      const col = mix(inp.tint, inp.accent, rings.mul(0.62));
      return {
        color: col,
        emissive: vec3(0.0),
        roughness: mix(float(0.56), float(0.78), rings),
        metalness: float(0.02),
        reliefDelta: rings.sub(0.5).mul(0.32),
      };
    }

    if (variant === 'bone') {
      const pores = tslNoise3(inp.pos.mul(15.0));
      const aged = smoothstep(0.28, 0.78, fbm);
      const col = mix(inp.tint, inp.accent, aged.mul(0.45).add(pores.mul(0.12)));
      return {
        color: col,
        emissive: vec3(0.0),
        roughness: mix(float(0.42), float(0.68), aged),
        metalness: float(0.02),
        reliefDelta: pores.sub(0.5).mul(0.28),
      };
    }

    if (variant === 'web') {
      const r = length(inp.faceUv);
      const ang = atan(inp.faceUv.y, inp.faceUv.x);
      const spoke = float(1.0).sub(smoothstep(0.02, 0.06, abs(sin(ang.mul(4.0))).mul(max(r, 0.15))));
      const spiral = float(1.0).sub(smoothstep(0.03, 0.075, abs(fract(r.mul(4.5)).sub(0.5))));
      const silk = clamp(max(spoke, spiral), 0.0, 1.0);
      const col = mix(inp.tint, inp.accent, silk.mul(0.75).add(fbm.mul(0.22)));
      return {
        color: col,
        emissive: inp.glow.mul(silk.mul(0.55).mul(max(inp.emissiveStrength, 0.35))),
        roughness: mix(float(0.26), float(0.14), silk),
        metalness: mix(float(0.12), float(0.65), silk),
        reliefDelta: silk.mul(0.35),
      };
    }

    if (variant === 'marble' || variant === 'porcelain') {
      const vein = float(1.0).sub(smoothstep(0.04, 0.24, abs(sin(inp.pos.x.mul(5.2).add(inp.pos.y.mul(3.8)).add(fbm.mul(6.5))))));
      const col = mix(inp.tint, inp.accent, vein.mul(0.82));
      return {
        color: col,
        emissive: inp.glow.mul(vein.mul(inp.emissiveStrength.mul(0.22))),
        roughness: variant === 'porcelain' ? float(0.11) : mix(float(0.18), float(0.32), vein),
        metalness: float(0.04),
        reliefDelta: vein.mul(0.18),
      };
    }

    if (variant === 'jade') {
      const cloud = smoothstep(0.25, 0.80, fbm);
      const col = mix(inp.tint, inp.accent, cloud.mul(0.65)).add(inp.glow.mul(inp.fresnel.mul(0.18)));
      return {
        color: col,
        emissive: inp.glow.mul(inp.fresnel.mul(0.25).add(cloud.mul(0.12))),
        roughness: float(0.16),
        metalness: float(0.04),
        reliefDelta: cloud.sub(0.5).mul(0.18),
      };
    }

    if (variant === 'ooze' || variant === 'fungal') {
      const cells = smoothstep(0.42, 0.85, tslGyroid3(inp.pos.mul(5.5).add(vec3(0.0, t.mul(0.4), 0.0))).mul(0.5).add(0.5));
      const col = mix(inp.tint, inp.accent, cells.mul(0.72));
      return {
        color: col,
        emissive: inp.glow.mul(cells.mul(0.68).mul(max(inp.emissiveStrength, 0.45))),
        roughness: variant === 'ooze' ? float(0.09) : mix(float(0.68), float(0.25), cells),
        metalness: float(0.04),
        reliefDelta: cells.sub(0.5).mul(0.45),
      };
    }

    // Runestone / Grimoire: carved stone/leather with luminous mystic seams
    const seam = float(1.0).sub(smoothstep(0.06, 0.22, abs(tslGyroid3(inp.pos.mul(4.5)))));
    const col = mix(inp.tint, inp.accent, fbm.mul(0.42).add(seam.mul(0.35)));
    return {
      color: col,
      emissive: inp.glow.mul(seam.mul(0.78).mul(max(inp.emissiveStrength, 0.45))),
      roughness: mix(float(0.74), float(0.28), seam),
      metalness: variant === 'grimoire' ? mix(float(0.15), float(0.75), seam) : float(0.08),
      reliefDelta: fbm.sub(0.5).mul(0.5).sub(seam.mul(0.35)),
    };
  };
}

/**
 * Complete ORC Surface Layer Registry covering all 56 visual looks + '' base pack art.
 * Each entry is a pure composable TSL surface evaluator ready for ORC's Dice Paint Studio.
 */
export const ORC_SURFACE_LAYER_REGISTRY: Readonly<Record<string, OrcSurfaceLayerEvaluator>> = Object.freeze({
  '': evalBasePackArt,

  // Cathedral & Pearl/Iridescent Prisms
  'stained-cathedral': evalCathedralGlass,
  'opal-prism': makePearlIridLayer('opal'),
  'mother-of-pearl': makePearlIridLayer('mop'),
  'abalone-shell': makePearlIridLayer('abalone'),
  'sakura-pearl': makePearlIridLayer('sakura'),

  // Molten & Solar
  magma: makeMoltenLayer('magma'),
  'dragon-heart': makeMoltenLayer('dragon'),
  'phoenix-feather': makeMoltenLayer('phoenix'),
  'solar-eclipse': makeMoltenLayer('eclipse'),

  // Frost / Crystal / Aurora
  frost: makeGlacialLayer('frost'),
  crystal: makeGlacialLayer('crystal'),
  'aurora-borealis': makeGlacialLayer('aurora'),

  // Optical Vessels & Volumetric Interiors
  'blood-glass': makeOpticalVesselLayer('liquid'),
  'mana-elixir': makeOpticalVesselLayer('liquid'),
  'venom-vial': makeOpticalVesselLayer('liquid'),
  'storm-core': makeOpticalVesselLayer('storm'),
  'deep-space': makeOpticalVesselLayer('space'),
  'sauron-eye': makeOpticalVesselLayer('eye'),
  'black-hole': makeOpticalVesselLayer('singularity'),
  'sakura-glass': makeOpticalVesselLayer('sakura-glass'),
  'abyssal-jelly': makeOpticalVesselLayer('jellyfish'),
  'amber-fossil': makeOpticalVesselLayer('amber'),
  'biolum-coral': makeOpticalVesselLayer('spores'),
  'faewild-spore': makeOpticalVesselLayer('spores'),

  // Shadow & Spectral
  shadow: makeShadowSpectralLayer('true-shadow'),
  'ethereal-wisp': makeShadowSpectralLayer('ethereal'),
  spectral: makeShadowSpectralLayer('spectral'),
  'spectral-dagger': makeShadowSpectralLayer('spectral'),
  abyssal: makeShadowSpectralLayer('abyssal'),
  'abyssal-veil': makeShadowSpectralLayer('abyssal'),

  // Architectural Cipher / Circuit / Paladin
  'noir-cipher': makeCircuitLayer('noir'),
  'cyber-circuit': makeCircuitLayer('cyber'),
  'mercury-cyber': makeCircuitLayer('cyber'),
  'aether-paladin': makeCircuitLayer('paladin'),

  // Forged & Liquid Metals
  gilded: makeForgedMetalLayer('gilded'),
  'obsidian-gold': makeForgedMetalLayer('gilded'),
  clockwork: makeForgedMetalLayer('clockwork'),
  'clockwork-atelier': makeForgedMetalLayer('clockwork'),
  'aether-boiler': makeForgedMetalLayer('clockwork'),
  'damascus-steel': makeForgedMetalLayer('damascus'),
  'liquid-mercury': makeForgedMetalLayer('mercury'),
  rust: makeForgedMetalLayer('rust'),
  starforged: makeForgedMetalLayer('starforged'),

  // Mineral, Organic & Craft
  runestone: makeMineralOrganicLayer('runestone'),
  'eldritch-grimoire': makeMineralOrganicLayer('grimoire'),
  wood: makeMineralOrganicLayer('wood'),
  bone: makeMineralOrganicLayer('bone'),
  fungal: makeMineralOrganicLayer('fungal'),
  ooze: makeMineralOrganicLayer('ooze'),
  'spider-web': makeMineralOrganicLayer('web'),
  'widow-crimson': makeMineralOrganicLayer('web'),
  'blood-marble': makeMineralOrganicLayer('marble'),
  'porcelain-cobalt': makeMineralOrganicLayer('porcelain'),
  'jade-dragon': makeMineralOrganicLayer('jade'),
  'black-dice': makeMineralOrganicLayer('marble'),
});

export function getOrcSurfaceLayerEvaluator(layer: string): OrcSurfaceLayerEvaluator {
  return ORC_SURFACE_LAYER_REGISTRY[layer] ?? evalBasePackArt;
}

// ---------------------------------------------------------------------------
// 3. Dual-Backend TSL Node Material Factory (`MeshStandardNodeMaterial`)
// ---------------------------------------------------------------------------

export interface CreateOrcDieMaterialOptions {
  theme: IDiceSurfaceTheme;
  numbersMaskTexture: THREE.Texture;
  atlasCols: number;
  atlasRows: number;
  geometryMode?: OrcGeometryMode;
  translucent?: boolean;
  bodyOpacity?: number;
  engrave?: number;
  relief?: number;
  numeralHex?: string;
}

export interface OrcDieMaterialHandle {
  readonly layer: string;
  readonly material: THREE.MeshStandardNodeMaterial;
  readonly uniforms: IOrcDieMaterialUniforms;
  /** Exact ORC InstancedMesh renderOrder: 11 for translucent dice, 0 for opaque dice. */
  readonly recommendedRenderOrder: number;
  applyTheme(theme: IDiceSurfaceTheme, numeralHex?: string): void;
  setGeometryMode(mode: OrcGeometryMode, atlasCols: number, atlasRows: number): void;
  setTranslucent(enabled: boolean, bodyOpacity?: number): void;
  dispose(): void;
}

/**
 * Builds an ORC-compatible `MeshStandardNodeMaterial` for an instanced die bucket.
 *
 * Zero `onBeforeCompile` hooks — all custom surface shaders, carved numerals, bevel
 * highlights, alpha-hashed fades, translucent crystal mode, and selective result-face
 * glow compile as pure TSL node graphs on both WebGL2 and WebGPU.
 */
export function createOrcDieMaterial(options: CreateOrcDieMaterialOptions): OrcDieMaterialHandle {
  const { theme, numbersMaskTexture } = options;
  const translucentInitial = options.translucent ?? isTranslucentTheme(theme);
  const bodyOpacityInitial =
    options.bodyOpacity ?? (translucentInitial ? getRecommendedBodyOpacity(theme) : 1.0);
  const numeralHexInitial = options.numeralHex ?? getThemeNumeralHex(theme.id);

  // Uniform handles with `{ value }` so JS tick code has zero renderer branching
  const uTime = uniform(0);
  const uTint = uniform(new THREE.Color(theme.tint));
  const uAccent = uniform(new THREE.Color(theme.accent));
  const uGlow = uniform(new THREE.Color(theme.glow));
  const uIntensity = uniform(theme.intensity);
  const uP0 = uniform(theme.params[0] ?? 0);
  const uP1 = uniform(theme.params[1] ?? 0);
  const uP2 = uniform(theme.params[2] ?? 0);
  const uP3 = uniform(theme.params[3] ?? 0);
  const uMetalness = uniform(theme.surface.metalness);
  const uRoughness = uniform(theme.surface.roughness);
  const uClearcoat = uniform(theme.surface.clearcoat);
  const uEmissiveStrength = uniform(theme.surface.emissiveStrength);
  const uEngrave = uniform(options.engrave ?? 0.92);
  const uRelief = uniform(options.relief ?? 0.55);
  const uBodyOpacity = uniform(bodyOpacityInitial);
  const uTopCosine = uniform(0.84);
  const uApexCosine = uniform(0.70);
  const uFeather = uniform(0.11);
  const uUseFaceUv = uniform(options.geometryMode === 'standard-uv' ? 0.0 : 1.0);
  const uReducedMotion = uniform(0.0);
  const uAtlasCols = uniform(options.atlasCols);
  const uAtlasRows = uniform(options.atlasRows);
  const uNumeralTint = uniform(new THREE.Color(numeralHexInitial));

  // Read exact ORC per-die GPU instanced attributes
  const aDieState = attribute(DIE_STATE_ATTRIBUTE, 'vec4'); // x=opacity, y=glyphGlow, z=bodyDim, w=rimStrength
  const aDieGlow = attribute(DIE_GLOW_ATTRIBUTE, 'vec4');   // rgb=glowColor, w=projectedNumeralAngle
  const aDieRead = attribute(DIE_READ_ATTRIBUTE, 'vec4');   // xyz=readAxis, w=readMode + 2*numeralCell

  // Read chamfered procedural geometry attributes
  const aFaceUv = attribute(FACE_UV_ATTRIBUTE, 'vec2');
  const aFaceIndex = attribute(FACE_INDEX_ATTRIBUTE, 'float');
  const aBevel = attribute(BEVEL_ATTRIBUTE, 'float');

  const layerEvaluator = getOrcSurfaceLayerEvaluator(theme.layer);

  // Effective shader time dampened cleanly under reducedMotion
  const effectiveTime = mix(uTime, uTime.mul(0.08), uReducedMotion);

  // View direction & Fresnel in world space
  const viewDirW = normalize(cameraPosition.sub(positionWorld));
  const nWorld = normalize(normalWorld);
  const ndotv = clamp(abs(dot(nWorld, viewDirW)), 0.0, 1.0);
  const fresnel = pow(float(1.0).sub(ndotv), 3.0);

  // Evaluate the procedural surface layer
  const surf = layerEvaluator({
    pos: positionLocal,
    nLocal: normalize(normalLocal),
    fresnel,
    ndotv,
    time: effectiveTime,
    tint: vec3(uTint.r, uTint.g, uTint.b),
    accent: vec3(uAccent.r, uAccent.g, uAccent.b),
    glow: vec3(uGlow.r, uGlow.g, uGlow.b),
    intensity: uIntensity,
    p0: uP0,
    p1: uP1,
    p2: uP2,
    p3: uP3,
    baseRoughness: uRoughness,
    baseMetalness: uMetalness,
    emissiveStrength: uEmissiveStrength,
    faceUv: aFaceUv,
  });

  // -------------------------------------------------------------------------
  // Selective Result-Face Match using `aDieRead` + `topCosine` / `apexCosine`
  // -------------------------------------------------------------------------
  const readMode = mod(floor(aDieRead.w.add(0.001)), 2.0); // 0 = top-face, 1 = d4 apex
  const readAxis = normalize(aDieRead.xyz.add(vec3(0.0, 0.0001, 0.0)));
  const topDot = dot(normalize(normalLocal), readAxis);
  const apexDot = dot(normalize(positionLocal.add(vec3(0.0, 0.0001, 0.0))), readAxis);
  const matchDot = mix(topDot, apexDot, readMode);
  const matchThreshold = mix(uTopCosine, uApexCosine, readMode);
  const resultFaceMask = smoothstep(
    matchThreshold.sub(uFeather),
    matchThreshold.add(uFeather),
    matchDot,
  );

  // -------------------------------------------------------------------------
  // Carved Numerals Sampling (Supports BOTH Chamfered Face-UV & Standard UV)
  // -------------------------------------------------------------------------
  const isFace = step(-0.5, aFaceIndex).mul(float(1.0).sub(step(0.5, aBevel)));
  const safeFaceIdx = max(aFaceIndex, 0.0);
  const cellCol = mod(safeFaceIdx, uAtlasCols);
  const cellRow = floor(safeFaceIdx.div(uAtlasCols));
  const localU = aFaceUv.x.mul(0.44).add(0.5);
  const localV = aFaceUv.y.mul(0.44).add(0.5);
  const chamferAtlasUv = vec2(
    cellCol.add(localU).div(uAtlasCols),
    float(1.0).sub(cellRow.add(float(1.0).sub(localV)).div(uAtlasRows)),
  );
  const finalNumeralUv = mix(uv(), chamferAtlasUv, uUseFaceUv);
  const maskSample = texture(numbersMaskTexture, finalNumeralUv);

  const faceEnable = mix(float(1.0), isFace, uUseFaceUv);
  const glyphMask = maskSample.r.mul(faceEnable).mul(uEngrave);
  const grooveHalo = clamp(maskSample.g.sub(maskSample.r), 0.0, 1.0).mul(faceEnable).mul(uEngrave);
  const ringDecor = maskSample.b.mul(faceEnable).mul(uEngrave.mul(0.55));

  // Bevel catchlight & carved numeral contrast
  const bevelMask = aBevel.mul(uUseFaceUv);
  const bevelCatch = bevelMask.mul(uRelief).mul(float(0.18).add(fresnel.mul(0.45)));
  const bodyDimFactor = mix(float(1.0), float(0.42), aDieState.z.mul(float(1.0).sub(resultFaceMask)));

  // Compose final base color: surface -> carved groove recess -> crisp numeral ink -> bevel specular lift
  const bodyWithGroove = surf.color
    .mul(float(1.0).sub(grooveHalo.mul(0.48)))
    .mul(bodyDimFactor)
    .add(vec3(bevelCatch));

  const winningInkTint = mix(vec3(uNumeralTint.r, uNumeralTint.g, uNumeralTint.b), aDieGlow.rgb, clamp(resultFaceMask.mul(aDieState.y), 0.0, 1.0));
  const colorWithNumerals = mix(bodyWithGroove, winningInkTint, clamp(glyphMask.add(ringDecor.mul(0.45)), 0.0, 1.0));

  // Compose final emissive: surface emissive + selective result-face glow + crit/fumble Fresnel rim
  const selectiveGlyphGlow = aDieGlow.rgb
    .mul(resultFaceMask)
    .mul(aDieState.y)
    .mul(glyphMask.mul(2.15).add(float(0.24)));

  const critRimGlow = aDieGlow.rgb
    .mul(pow(float(1.0).sub(ndotv), 2.35))
    .mul(aDieState.w.mul(1.65));

  const finalEmissive = surf.emissive
    .mul(bodyDimFactor)
    .add(selectiveGlyphGlow)
    .add(critRimGlow);

  // Compose final roughness & metalness (bevels gleam sharper, carved ink has crisp enamel sheen)
  const finalRoughness = clamp(
    mix(surf.roughness.sub(bevelMask.mul(0.14)).add(surf.reliefDelta.mul(uRelief.mul(0.22))), float(0.24), glyphMask),
    0.04,
    0.96,
  );
  const finalMetalness = clamp(
    mix(surf.metalness.add(bevelMask.mul(0.10)), float(0.18), glyphMask),
    0.0,
    1.0,
  );

  // Branch-free alpha-hashed opaque fade via native `alphaTestNode` + translucent crystal `opacityNode`
  const dieOpacity = clamp(aDieState.x, 0.0, 1.0);
  const isOpaquePass = step(0.99, uBodyOpacity);
  const isFadingOpaque = isOpaquePass.mul(step(dieOpacity, 0.995));
  const hashNoise = tslInterleavedGradientNoise(screenCoordinate.xy).mul(0.994).add(0.003);

  const crystalAlpha = mix(
    uBodyOpacity,
    float(0.96),
    clamp(fresnel.mul(0.68).add(glyphMask.mul(0.85)), 0.0, 1.0),
  );
  const finalOpacityNode = mix(crystalAlpha.mul(dieOpacity), dieOpacity, isOpaquePass);
  const finalAlphaTestNode = mix(float(0.0), hashNoise, isFadingOpaque);

  const material = new THREE.MeshStandardNodeMaterial();
  material.colorNode = colorWithNumerals;
  material.emissiveNode = finalEmissive;
  material.roughnessNode = finalRoughness;
  material.metalnessNode = finalMetalness;
  material.opacityNode = finalOpacityNode;
  material.alphaTestNode = finalAlphaTestNode;
  material.transparent = translucentInitial;
  material.depthWrite = !translucentInitial;
  material.side = THREE.FrontSide;

  const uniforms: IOrcDieMaterialUniforms = {
    time: uTime,
    tint: uTint,
    accent: uAccent,
    glow: uGlow,
    intensity: uIntensity,
    params0: uP0,
    params1: uP1,
    params2: uP2,
    params3: uP3,
    metalness: uMetalness,
    roughness: uRoughness,
    clearcoat: uClearcoat,
    emissiveStrength: uEmissiveStrength,
    engrave: uEngrave,
    relief: uRelief,
    bodyOpacity: uBodyOpacity,
    topCosine: uTopCosine,
    apexCosine: uApexCosine,
    feather: uFeather,
    useFaceUv: uUseFaceUv,
    reducedMotion: uReducedMotion,
    atlasCols: uAtlasCols,
    atlasRows: uAtlasRows,
    numeralTint: uNumeralTint,
  };

  return {
    layer: theme.layer,
    material,
    uniforms,
    get recommendedRenderOrder() {
      return material.transparent ? 11 : 0;
    },
    applyTheme(nextTheme: IDiceSurfaceTheme, nextNumeralHex?: string) {
      uniforms.tint.value.set(nextTheme.tint);
      uniforms.accent.value.set(nextTheme.accent);
      uniforms.glow.value.set(nextTheme.glow);
      uniforms.intensity.value = nextTheme.intensity;
      uniforms.params0.value = nextTheme.params[0] ?? 0;
      uniforms.params1.value = nextTheme.params[1] ?? 0;
      uniforms.params2.value = nextTheme.params[2] ?? 0;
      uniforms.params3.value = nextTheme.params[3] ?? 0;
      uniforms.metalness.value = nextTheme.surface.metalness;
      uniforms.roughness.value = nextTheme.surface.roughness;
      uniforms.clearcoat.value = nextTheme.surface.clearcoat;
      uniforms.emissiveStrength.value = nextTheme.surface.emissiveStrength;
      uniforms.numeralTint.value.set(nextNumeralHex ?? getThemeNumeralHex(nextTheme.id));
    },
    setGeometryMode(mode: OrcGeometryMode, cols: number, rows: number) {
      uniforms.useFaceUv.value = mode === 'standard-uv' ? 0.0 : 1.0;
      uniforms.atlasCols.value = cols;
      uniforms.atlasRows.value = rows;
    },
    setTranslucent(enabled: boolean, nextBodyOpacity?: number) {
      material.transparent = enabled;
      material.depthWrite = !enabled;
      uniforms.bodyOpacity.value = enabled ? (nextBodyOpacity ?? getRecommendedBodyOpacity(theme)) : 1.0;
      material.needsUpdate = true;
    },
    dispose() {
      material.dispose();
    },
  };
}
