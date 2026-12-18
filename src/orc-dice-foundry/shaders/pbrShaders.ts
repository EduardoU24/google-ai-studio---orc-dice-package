/**
 * Direct WebGPU Physically Based + Volumetric Raymarching WGSL Shader Library.
 *
 * Features:
 *  - Custom Cook-Torrance GGX PBR + Clearcoat + 3-Panel Studio Softbox IBL + ACES Tone Mapping
 *  - Real-Time 3D Volumetric Interior Raymarching inside transparent optical glass shells (19 modes)
 *  - Snell's Law Glass Refraction projecting onto the procedural felt & brass tray floor
 *  - 5 Animated Label/Decal VFX modes (Arcane Pulse, Molten Ember, Prismatic Holo, Lightning Arc, Void Shimmer)
 *  - Uniform-guarded 1-tap dpdx/dpdy Mikkelsen surface-gradient relief + analytical per-vertex TBN V-carve normals
 *  - Modular WGSL specialization (`buildDiceWgsl`) into compact surface & volumetric pipeline buckets
 */

import { InkFinishId, InteriorCoreId, LabelVfxId, ORCShaderPreset } from '../contracts/types';

export const INK_FINISH_INDEX_MAP: Record<InkFinishId, number> = {
  auto: 0,
  enamel: 1,
  gilded: 2,
  etched: 3,
  glowing: 4,
};

export const INTERIOR_MODE_INDEX_MAP: Record<Exclude<InteriorCoreId, 'auto'>, number> = {
  solid: 0,
  liquid: 1,
  'nebula-gas': 2,
  'arcane-core': 3,
  clockwork: 4,
  'glacial-prism': 5,
  'molten-heart': 6,
  'biolum-spores': 7,
  'sauron-eye': 8,
  'black-hole': 9,
  'storm-core': 10,
  constellation: 11,
  'spider-web': 12,
  'dragon-heart': 13,
  'deep-space': 14,
  'sakura-petals': 15,
  aurora: 16,
  'phoenix-plume': 17,
  jellyfish: 18,
};

export const LABEL_VFX_INDEX_MAP: Record<Exclude<LabelVfxId, 'auto'>, number> = {
  none: 0,
  'arcane-pulse': 1,
  'molten-ember': 2,
  'prismatic-holo': 3,
  'electric-arc': 4,
  'void-shimmer': 5,
};

export const LAYER_INDEX_MAP: Record<string, number> = {
  '': 0,
  'blood-glass': 1,
  crystal: 2,
  frost: 3,
  spectral: 4,
  runestone: 5,
  'spectral-dagger': 6,
  shadow: 7,
  rust: 8,
  magma: 9,
  gilded: 10,
  clockwork: 11,
  ooze: 12,
  abyssal: 13,
  bone: 14,
  fungal: 15,
  wood: 16,
  // Foundry ORC-compatible layers (48 total presets)
  starforged: 17,
  'obsidian-gold': 18,
  'opal-prism': 19,
  'liquid-mercury': 20,
  'jade-dragon': 21,
  'damascus-steel': 22,
  'biolum-coral': 23,
  'amber-fossil': 24,
  'porcelain-cobalt': 25,
  'cyber-circuit': 26,
  'blood-marble': 27,
  'solar-eclipse': 28,
  'sauron-eye': 29,
  'black-hole': 30,
  'storm-core': 31,
  'dragon-heart': 32,
  'mana-elixir': 33,
  'venom-vial': 34,
  'faewild-spore': 35,
  'spider-web': 36,
  'black-dice': 37,
  'clockwork-atelier': 38,
  'abyssal-veil': 39,
  'mercury-cyber': 40,
  'widow-crimson': 41,
  'deep-space': 42,
  'sakura-glass': 43,
  'aurora-borealis': 44,
  'phoenix-feather': 45,
  'abyssal-jelly': 46,
  'stained-cathedral': 47,
  // 4 Genre Collection Showcase layers (52 total presets)
  'eldritch-grimoire': 48,
  'noir-cipher': 49,
  'aether-paladin': 50,
  'aether-boiler': 51,
  // 4 Ethereal & Pearl/Shell/Prismatic Showcase layers (56 total presets)
  'ethereal-wisp': 52,
  'mother-of-pearl': 53,
  'abalone-shell': 54,
  'sakura-pearl': 55,
};

// ============================================================================
// DIRECT WEBGPU WGSL SHADERS
// ============================================================================

export const DICE_WGSL = /* wgsl */ `
struct SceneUniforms {
  viewProj: mat4x4<f32>,
  cameraPosTime: vec4<f32>,
  bgExposure: vec4<f32>,
  trayAnim: vec4<f32>,    // x: reveal (0..1), y: constellation flash (0..1), z: isTower (0/1), w: pad
  swarmAppear: vec4<f32>, // x: appear (0..1), y: modeOverride (-1 auto, 0..7), z: dir (+1/-1), w: stagger
  trayMorph: vec4<f32>,   // x: openFlat (0..1), y: bendCurl (-1..1), z: placeLift (0..1), w: cornerRelax (0..1)
};

struct DieUniforms {
  model: mat4x4<f32>,
  tintIntensity: vec4<f32>,
  accentLayer: vec4<f32>,
  glowFinish: vec4<f32>,
  params: vec4<f32>,
  numColorDepth: vec4<f32>,
  numOutlineCrit: vec4<f32>,
  critColorMode: vec4<f32>,
  surfacePbr: vec4<f32>,
  interiorCtrl: vec4<f32>,     // x: mode (0..7), y: clarity (0..1), z: fill (-0.8..0.8), w: agitation (0..2)
  localGravity: vec4<f32>,     // xyz: unit local gravity-up with slosh tilt, w: labelVfxMode (0..5)
  worldCenterScale: vec4<f32>, // xyz: world center, w: dieScale
  sloshOptics: vec4<f32>,      // x: sloshX, y: sloshZ, z: ior, w: dieSeed
  appearCtrl: vec4<f32>,       // x: appear (0..1), y: mode (0..7), z: dir (+1 appear / -1 vanish), w: pad
};

@group(0) @binding(0) var<uniform> scene: SceneUniforms;
@group(1) @binding(0) var<uniform> die: DieUniforms;
@group(2) @binding(0) var decalSampler: sampler;
@group(2) @binding(1) var decalTex: texture_2d<f32>;
@group(2) @binding(2) var normalTex: texture_2d<f32>;

struct VertexIn {
  @location(0) pos: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) uv: vec2<f32>,
  @location(3) edgeMask: f32,
  @location(4) tangent: vec4<f32>,
};

struct VertexOut {
  @builtin(position) clipPos: vec4<f32>,
  @location(0) worldPos: vec3<f32>,
  @location(1) worldNormal: vec3<f32>,
  @location(2) worldTangent: vec4<f32>,
  @location(3) localPos: vec3<f32>,
  @location(4) localNormal: vec3<f32>,
  @location(5) uv: vec2<f32>,
  @location(6) edgeMask: f32,
};

@vertex
fn vs_main(v: VertexIn) -> VertexOut {
  var out: VertexOut;
  let appear = clamp(die.appearCtrl.x, 0.0, 1.0);
  let aMode = i32(die.appearCtrl.y + 0.5);
  let invA = 1.0 - appear;
  let t = scene.cameraPosTime.w;
  let seed = die.sloshOptics.w;

  var pLocal = v.pos;
  var worldLift = 0.0;

  if (appear < 0.999) {
    let ease = appear * appear * (3.0 - 2.0 * appear);
    let easeInv = 1.0 - ease;
    let springPop = sin(ease * 3.1415926) * 0.065 * easeInv;
    if (aMode == 0) {
      // Crystal Condensation: faceted prism scale-in + buoyant levitation snap
      let s = mix(0.64, 1.0, ease) + springPop;
      pLocal = pLocal * s;
      worldLift = easeInv * easeInv * 0.42;
    } else if (aMode == 1) {
      // Volcanic Ember Forge: thermal expansion surge + tectonic tremor
      let pulse = 1.0 + sin(ease * 3.1415926) * 0.10 - easeInv * 0.16;
      let tremor = sin(t * 28.0 + v.pos.y * 12.0 + seed) * 0.022 * easeInv;
      pLocal = pLocal * pulse + v.normal * tremor;
      worldLift = easeInv * 0.18;
    } else if (aMode == 2) {
      // Molten Anvil Cast: precision crucible drop-settle + forged lock bounce
      let s = mix(0.82, 1.0, ease) + springPop * 0.5;
      pLocal = vec3<f32>(pLocal.x * s, pLocal.y * mix(0.62, 1.0, ease), pLocal.z * s);
      worldLift = easeInv * easeInv * 0.56;
    } else if (aMode == 3) {
      // Quicksilver Coalesce: surface-tension liquid-metal droplet coalescence
      let wob = sin(v.pos.x * 5.8 + t * 9.0 + seed) * cos(v.pos.z * 5.8 - t * 7.5) * 0.15 * easeInv;
      let squeeze = mix(0.70, 1.0, ease) + springPop * 0.8;
      pLocal = pLocal * squeeze + v.normal * wob;
      worldLift = easeInv * 0.22;
    } else if (aMode == 4) {
      // Astral Wisp Phase: spectral vortex twist-in + zero-G descent
      let twist = easeInv * 1.45 * (0.45 + pLocal.y * 0.55);
      let ct = cos(twist);
      let st = sin(twist);
      let rx = pLocal.x * ct - pLocal.z * st;
      let rz = pLocal.x * st + pLocal.z * ct;
      pLocal = vec3<f32>(rx, pLocal.y, rz) * (mix(0.74, 1.0, ease) + springPop * 0.6);
      worldLift = easeInv * 0.48;
    } else if (aMode == 5) {
      // Runic Monolith Assemble: precision polyhedral plates converge & lock along normals
      pLocal = pLocal + v.normal * (easeInv * easeInv * 0.48);
      worldLift = easeInv * 0.20;
    } else if (aMode == 6) {
      // Chromatic Prism Shimmer: harmonic levitation breathe + radiant lock
      let breathe = mix(0.72, 1.0, ease) + springPop + sin(t * 10.0 + seed) * 0.025 * easeInv;
      pLocal = pLocal * breathe;
      worldLift = easeInv * 0.42;
    } else {
      // Holographic Cyber Scanline: crisp holographic projection lock + phase-glitch slice
      let glitch = (fract(sin(floor(t * 28.0) * 12.9898 + v.pos.y * 22.0 + seed) * 43758.5453) - 0.5) * 0.10 * easeInv;
      pLocal = vec3<f32>(pLocal.x + glitch, pLocal.y, pLocal.z) * (mix(0.86, 1.0, ease) + springPop * 0.4);
      worldLift = easeInv * 0.24;
    }
  }

  let wpBase = die.model * vec4<f32>(pLocal, 1.0);
  let wp = vec4<f32>(wpBase.x, wpBase.y + worldLift * die.worldCenterScale.w, wpBase.z, 1.0);
  out.clipPos = scene.viewProj * wp;
  out.worldPos = wp.xyz;
  let m3 = mat3x3<f32>(die.model[0].xyz, die.model[1].xyz, die.model[2].xyz);
  out.worldNormal = normalize(m3 * v.normal);
  out.worldTangent = vec4<f32>(normalize(m3 * v.tangent.xyz), v.tangent.w);
  out.localPos = v.pos;
  out.localNormal = v.normal;
  out.uv = v.uv;
  out.edgeMask = v.edgeMask;
  return out;
}

fn orcHash31(pIn: vec3<f32>) -> f32 {
  var p = fract(pIn * 0.1031);
  p = p + dot(p, p.yzx + vec3<f32>(33.33));
  return fract((p.x + p.y) * p.z);
}

fn orcHash33(pIn: vec3<f32>) -> vec3<f32> {
  var p = fract(pIn * vec3<f32>(0.1031, 0.1030, 0.0973));
  p = p + dot(p, p.yxz + vec3<f32>(33.33));
  return fract((p.xxy + p.yxx) * p.zyx);
}

fn orcNoise3(x: vec3<f32>) -> f32 {
  let i = floor(x);
  var f = fract(x);
  f = f * f * (vec3<f32>(3.0) - 2.0 * f);
  return mix(
    mix(
      mix(orcHash31(i + vec3<f32>(0.0, 0.0, 0.0)), orcHash31(i + vec3<f32>(1.0, 0.0, 0.0)), f.x),
      mix(orcHash31(i + vec3<f32>(0.0, 1.0, 0.0)), orcHash31(i + vec3<f32>(1.0, 1.0, 0.0)), f.x),
      f.y
    ),
    mix(
      mix(orcHash31(i + vec3<f32>(0.0, 0.0, 1.0)), orcHash31(i + vec3<f32>(1.0, 0.0, 1.0)), f.x),
      mix(orcHash31(i + vec3<f32>(0.0, 1.0, 1.0)), orcHash31(i + vec3<f32>(1.0, 1.0, 1.0)), f.x),
      f.y
    ),
    f.z
  );
}

fn orcFbm(pIn: vec3<f32>) -> f32 {
  var p = pIn;
  var v = 0.0;
  var a = 0.54;
  for (var i = 0; i < 3; i = i + 1) {
    v = v + a * orcNoise3(p);
    p = p * 2.08 + vec3<f32>(13.7, -7.3, 5.1);
    a = a * 0.48;
  }
  return v;
}

fn orcFbm2(pIn: vec3<f32>) -> f32 {
  let n0 = orcNoise3(pIn);
  let n1 = orcNoise3(pIn * 2.08 + vec3<f32>(13.7, -7.3, 5.1));
  return n0 * 0.66 + n1 * 0.34;
}

// Ultra-fast AAA analytical 3D Gyroid SDF (~6 ALU ops vs ~120 ALU ops for 3D value noise)
fn orcGyroid3(p: vec3<f32>) -> f32 {
  return dot(sin(p), cos(p.yzx));
}

// Smooth physically inspired optical thin-film spectral interference (turquoise -> orchid -> champagne -> violet)
fn evalThinFilmIrid(cosTheta: f32, phase: f32) -> vec3<f32> {
  let opd = 2.65 * clamp(cosTheta, 0.0, 1.0) + phase;
  let spec = vec3<f32>(0.54, 0.52, 0.56) + vec3<f32>(0.46, 0.48, 0.44) * cos(6.2831853 * (vec3<f32>(opd) + vec3<f32>(0.02, 0.34, 0.67)));
  return clamp(spec, vec3<f32>(0.0), vec3<f32>(1.0));
}

// Face-projected Gothic Rose Window & Leaded Quarry stained-glass evaluator (zero UV smearing!)
// Returns vec4(leadMask, paneInner, paneColorId01, glassRipple)
fn evalCathedralWindow(lp: vec3<f32>, ln: vec3<f32>, scale: f32) -> vec4<f32> {
  let nUnit = normalize(ln + vec3<f32>(0.0001));
  let upRef = select(vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(1.0, 0.0, 0.0), abs(nUnit.y) > 0.85);
  let fU = normalize(cross(upRef, nUnit));
  let fV = cross(nUnit, fU);
  let uv2 = vec2<f32>(dot(lp, fU), dot(lp, fV)) * clamp(scale * 0.28, 0.72, 1.45);
  let r = length(uv2);
  let ang = atan2(uv2.y, uv2.x);

  // Concentric Gothic rose arches: central medallion (0.23), 6 inner lancet petals (0.50), 12 outer jewels (0.78)
  let rArch1 = 0.23 + 0.016 * cos(ang * 6.0);
  let rArch2 = 0.50 + 0.036 * abs(cos(ang * 3.0));
  let rArch3 = 0.78 + 0.028 * abs(cos(ang * 6.0));

  let dRing1 = abs(r - rArch1);
  let dRing2 = abs(r - rArch2);
  let dRing3 = abs(r - rArch3);
  var dLead = min(dRing1, min(dRing2, dRing3));

  var ringId = 0.0;
  var sectorId = 0.0;

  if (r < rArch1) {
    ringId = 0.0;
    sectorId = 0.0;
  } else if (r < rArch2) {
    ringId = 1.0;
    let secN = 6.0;
    let secW = 6.2831853 / secN;
    let secIdx = floor((ang + 3.14159265) / secW);
    sectorId = secIdx;
    let localA = fract((ang + 3.14159265) / secW) - 0.5;
    let dSpoke = r * abs(localA * secW);
    dLead = min(dLead, dSpoke);
  } else if (r < rArch3) {
    ringId = 2.0;
    let secN = 12.0;
    let secW = 6.2831853 / secN;
    let angOff = ang + 3.14159265 + secW * 0.5;
    let secIdx = floor(angOff / secW);
    sectorId = secIdx;
    let localA = fract(angOff / secW) - 0.5;
    let dSpoke = r * abs(localA * secW);
    dLead = min(dLead, dSpoke);
  } else {
    ringId = 3.0;
    let secN = 12.0;
    let secW = 6.2831853 / secN;
    let secIdx = floor((ang + 3.14159265) / secW);
    sectorId = secIdx;
    let localA = fract((ang + 3.14159265) / secW) - 0.5;
    let dSpoke = r * abs(localA * secW);
    dLead = min(dLead, dSpoke);
  }

  let leadW = 0.022;
  let leadMask = 1.0 - smoothstep(leadW * 0.55, leadW * 1.45, dLead);
  let paneInner = smoothstep(leadW * 1.2, 0.14, dLead);

  // Stable face ID so adjacent polyhedron faces have distinct authentic rose color arrangements
  let faceKey = floor(nUnit * 3.5 + vec3<f32>(0.5));
  let paneH = orcHash31(vec3<f32>(ringId * 7.0 + sectorId * 1.37, faceKey.x * 3.1 + faceKey.y * 5.7, faceKey.z * 7.3 + ringId * 2.9));
  let glassRipple = 0.72 + 0.28 * (orcGyroid3(lp * 14.5) * 0.34 + 0.5);
  return vec4<f32>(leadMask, paneInner, paneH, glassRipple);
}

fn blackbody(h: f32) -> vec3<f32> {
  let x = clamp(h, 0.0, 1.0);
  let c0 = vec3<f32>(0.16, 0.015, 0.005);
  let c1 = vec3<f32>(0.88, 0.09, 0.01);
  let c2 = vec3<f32>(1.35, 0.44, 0.03);
  let c3 = vec3<f32>(1.65, 1.42, 0.72);
  let a = mix(c0, c1, smoothstep(0.0, 0.36, x));
  let b = mix(a, c2, smoothstep(0.32, 0.72, x));
  return mix(b, c3, smoothstep(0.68, 1.0, x));
}

// @HELPER_VORONOI_START
fn orcVoronoi3(x: vec3<f32>) -> vec2<f32> {
  let n = floor(x - vec3<f32>(0.5));
  let f = x - n;
  var md1 = 8.0;
  var md2 = 8.0;
  for (var k = 0; k <= 1; k = k + 1) {
    for (var j = 0; j <= 1; j = j + 1) {
      for (var i = 0; i <= 1; i = i + 1) {
        let g = vec3<f32>(f32(i), f32(j), f32(k));
        let o = vec3<f32>(0.16) + 0.68 * orcHash33(n + g);
        let r = g + o - f;
        let d = dot(r, r);
        if (d < md1) {
          md2 = md1;
          md1 = d;
        } else if (d < md2) {
          md2 = d;
        }
      }
    }
  }
  let d1 = sqrt(md1);
  return vec2<f32>(d1, sqrt(md2) - d1);
}
// @HELPER_VORONOI_END

fn sq(x: f32) -> f32 {
  return x * x;
}

fn rot2(p: vec2<f32>, a: f32) -> vec2<f32> {
  let c = cos(a);
  let s = sin(a);
  return vec2<f32>(p.x * c - p.y * s, p.x * s + p.y * c);
}

fn evalStudioEnv(rDir: vec3<f32>, rough: f32) -> vec3<f32> {
  let d = normalize(rDir);
  let up = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
  // High-contrast studio lightroom horizon + bright overhead softboxes so mirror chrome / Liquid Mercury looks unmistakably metallic!
  let horizonBand = smoothstep(-0.08, 0.05, d.y);
  let groundDark = mix(vec3<f32>(0.025, 0.028, 0.036), vec3<f32>(0.09, 0.10, 0.13), clamp(d.y + 1.0, 0.0, 1.0));
  let skyGrad = mix(vec3<f32>(0.16, 0.20, 0.27), vec3<f32>(0.42, 0.47, 0.56), pow(max(d.y, 0.0), 0.7));
  var env = mix(groundDark, skyGrad, mix(horizonBand, up, rough));
  // Crisp overhead rectangular studio softbox strip (essential for mirror reflections!)
  let stripMask = smoothstep(0.52, 0.86, d.y) * (1.0 - smoothstep(0.15, 0.65, abs(d.x))) * (1.0 - smoothstep(0.20, 0.75, abs(d.z)));
  env = env + vec3<f32>(1.65, 1.62, 1.56) * stripMask * mix(1.0, 0.18, rough);
  // Secondary cool side studio window reflection
  let sideWin = smoothstep(0.55, 0.85, -d.x) * (1.0 - smoothstep(0.08, 0.45, abs(d.y - 0.30)));
  env = env + vec3<f32>(0.82, 0.96, 1.25) * sideWin * mix(0.85, 0.16, rough);
  let sharpness = mix(36.0, 2.2, rough * rough);
  let keyDir = normalize(vec3<f32>(0.42, 0.82, 0.38));
  let keySpec = pow(max(dot(d, keyDir), 0.0), sharpness);
  env = env + vec3<f32>(1.45, 1.34, 1.18) * keySpec * mix(1.0, 0.22, rough);
  let rimDir = normalize(vec3<f32>(-0.68, 0.48, -0.55));
  let rimSpec = pow(max(dot(d, rimDir), 0.0), sharpness * 0.75);
  env = env + vec3<f32>(0.58, 0.78, 1.15) * rimSpec * mix(0.80, 0.20, rough);
  let bounceDir = normalize(vec3<f32>(0.55, 0.25, -0.78));
  let bounceSpec = pow(max(dot(d, bounceDir), 0.0), sharpness * 0.6);
  env = env + vec3<f32>(0.76, 0.60, 0.42) * bounceSpec * mix(0.45, 0.14, rough);
  return env;
}

// Procedural backdrop seen refracted THROUGH transparent glass dice (ultra-fast analytical velvet + constellation)
fn sampleRefractedBackdrop(exitWorld: vec3<f32>, refrWorld: vec3<f32>) -> vec3<f32> {
  if (refrWorld.y < -0.025) {
    let tHit = max(0.0, -exitWorld.y / refrWorld.y);
    let p = exitWorld.xz + refrWorld.xz * min(tHit, 18.0);
    let r = length(p);
    let grain = 0.5 + 0.25 * sin(p.x * 22.0 + sin(p.y * 19.0)) + 0.25 * cos(p.y * 24.0 - cos(p.x * 17.0));
    var velvet = mix(vec3<f32>(0.115, 0.036, 0.148), vec3<f32>(0.048, 0.014, 0.068), smoothstep(0.6, 5.8, r));
    velvet = velvet * (0.88 + 0.24 * grain);
    let ring1 = 1.0 - smoothstep(0.03, 0.09, abs(r - 2.35));
    let ring2 = 1.0 - smoothstep(0.03, 0.09, abs(r - 3.65));
    let ang = atan2(p.y, p.x);
    let spoke = (1.0 - smoothstep(0.012, 0.036, abs(sin(ang * 3.0)))) * smoothstep(1.2, 1.6, r) * (1.0 - smoothstep(4.6, 5.1, r));
    let starlight = max(max(ring1, ring2), spoke * 0.55);
    velvet = mix(velvet, vec3<f32>(0.58, 0.48, 0.72), starlight * 0.42);
    let wallCol = vec3<f32>(0.035, 0.028, 0.042) * (0.88 + 0.24 * sin(r * 12.0));
    return mix(velvet, wallCol, smoothstep(5.4, 6.2, r));
  }
  return evalStudioEnv(refrWorld, 0.14) * 0.62;
}

struct VolumetricResult {
  radiance: vec3<f32>,
  shellMix: f32, // 0 = opaque surface, 1 = full optical glass showing volumetric interior
};

// @HELPER_MAGMA_START
// Sparse tectonic volcanic basalt fissures (~85% dark matte basalt rock, restrained deep cracks)
fn evalMagmaBasalt(lp: vec3<f32>, scale: f32, t: f32) -> vec2<f32> {
  let w = vec3<f32>(
    orcFbm2(lp * 1.9 + vec3<f32>(1.3, 4.7, 2.9)),
    orcFbm2(lp * 1.9 + vec3<f32>(8.2, 1.9, 5.1)),
    orcFbm2(lp * 1.9 + vec3<f32>(3.7, 6.4, 9.2))
  ) - vec3<f32>(0.5);
  let p = lp * (scale * 0.64) + w * 0.62 + vec3<f32>(0.0, t * 0.012, 0.0);
  let v1 = orcVoronoi3(p);
  // Modulate fissure visibility so large solid basalt plates remain unbroken (no over-the-top glowing net!)
  let plateGate = smoothstep(0.24, 0.66, orcFbm2(lp * 2.1 + vec3<f32>(2.4, -3.1, 1.7)));
  let crackDist = mix(v1.y + 0.12, v1.y, plateGate);
  return vec2<f32>(v1.x, crackDist);
}
// @HELPER_MAGMA_END

// @HELPER_WOOD_START
// Seamless 3D gnarled dark-oak heartwood rings + organic elongated Voronoi blight splits (ZERO periodic UV seams!)
fn evalWoodGrain(lp: vec3<f32>, ln: vec3<f32>, scale: f32) -> vec3<f32> {
  let warp = vec3<f32>(
    orcFbm2(lp * 2.1 + vec3<f32>(1.4, -2.3, 0.8)) - 0.5,
    orcFbm2(lp * 1.6 + vec3<f32>(-3.1, 1.7, 2.5)) - 0.5,
    orcFbm2(lp * 2.1 + vec3<f32>(2.8, 0.9, -1.9)) - 0.5
  );
  // Continuous 3D concentric timber rings warped organically around tilted heartwood axis
  let q = lp + warp * 0.42;
  let ringR = length(vec2<f32>(q.x + 0.18 * q.y, q.z - 0.14 * q.y)) * (scale * 3.8);
  let rings = 0.5 + 0.5 * sin(ringR + orcFbm2(q * 3.2) * 3.8);
  let fineFiber = orcNoise3(vec3<f32>(q.x * 20.0, q.y * 4.5, q.z * 20.0));
  // Organic elongated 3D Voronoi bark fissures (continuous across every face & bevel!)
  let fissureP = vec3<f32>(q.x * 2.8, q.y * 1.15, q.z * 2.8) * (scale * 0.48);
  let vor = orcVoronoi3(fissureP);
  let blightGate = smoothstep(0.36, 0.72, orcFbm2(lp * 2.4 + vec3<f32>(3.1, -1.2, 2.4)));
  let crack = (1.0 - smoothstep(0.014, 0.088, vor.y)) * blightGate;
  return vec3<f32>(rings, fineFiber, crack);
}
// @HELPER_WOOD_END

// @HELPER_FUNGAL_START
// Bold Forest Fungal: mossy dark forest bark + lush emerald moss + glowing turquoise toadstool caps & cyan mycelium
fn evalFungalSurface(lp: vec3<f32>, ln: vec3<f32>, scale: f32) -> vec4<f32> {
  // 3D Voronoi mushroom cap clusters — completely seamless across edges & faces!
  let capVor = orcVoronoi3(lp * (scale * 0.92) + vec3<f32>(1.3, -0.7, 2.1));
  let capZone = smoothstep(0.38, 0.66, orcFbm2(lp * 2.6 + vec3<f32>(-2.1, 1.4, 0.9)));
  // Bold domed glowing turquoise mushroom caps with darker rim collar
  let capBody = (1.0 - smoothstep(0.14, 0.34, capVor.x)) * capZone;
  let capSpot = (1.0 - smoothstep(0.03, 0.11, orcVoronoi3(lp * (scale * 3.4)).x)) * capBody;
  let gills = smoothstep(0.28, 0.38, capVor.x) * (1.0 - smoothstep(0.38, 0.48, capVor.x)) * capZone;
  // Lush velvety forest moss patches
  let moss = smoothstep(0.40, 0.68, orcFbm2(lp * 3.6 + vec3<f32>(3.2, -1.5, 2.7))) * (1.0 - capBody * 0.85);
  // Luminous cyan mycelium web creeping through the dark bark
  let mycVor = orcVoronoi3(lp * (scale * 1.25));
  let myc = (1.0 - smoothstep(0.010, 0.052, mycVor.y)) * smoothstep(0.34, 0.68, orcFbm2(lp * 2.8)) * (1.0 - capBody * 0.6);
  return vec4<f32>(capBody, gills + capSpot * 0.5, moss, myc);
}
// @HELPER_FUNGAL_END

// @VOL_SECTION_START
// Minimum squared distance from a 3D ray (ro + rd * t, t >= 0) to a 3D line segment [a, b]
fn raySegDistSq(ro: vec3<f32>, rd: vec3<f32>, a: vec3<f32>, b: vec3<f32>) -> f32 {
  let ab = b - a;
  let w0 = ro - a;
  let cB = dot(rd, ab);
  let cC = dot(ab, ab);
  let cD = dot(rd, w0);
  let cE = dot(ab, w0);
  let denom = max(cC - cB * cB, 0.0001);
  let sc = clamp((cB * cE - cC * cD) / denom, 0.0, 2.5);
  let tc = clamp((cB * sc + cE) / max(cC, 0.0001), 0.0, 1.0);
  let diff = w0 + rd * sc - ab * tc;
  return dot(diff, diff);
}

// Exact analytical 2D watchmaker gear evaluator: returns vec2(alphaMask, bevelMetallicShade)
fn evalClockGear2D(uv: vec2<f32>, rOuter: f32, rInner: f32, rHub: f32, teethCount: f32, spokeCount: f32, angleOff: f32) -> vec2<f32> {
  let r = length(uv);
  let a = atan2(uv.y, uv.x) + angleOff;
  // Crisp involute-like trapezoidal gear teeth
  let toothWave = smoothstep(0.08, 0.42, sin(a * teethCount));
  let toothR = rOuter + toothWave * (rOuter * 0.145);
  let outerMask = 1.0 - smoothstep(toothR - 0.008, toothR + 0.008, r);
  let rimRing = smoothstep(rInner - 0.008, rInner + 0.008, r);
  let hubMask = 1.0 - smoothstep(rHub - 0.008, rHub + 0.008, r);
  let spokeMask = smoothstep(0.76, 0.92, abs(cos(a * spokeCount * 0.5))) * (1.0 - smoothstep(rInner + 0.01, rInner + 0.02, r));
  let body = outerMask * max(rimRing, max(hubMask, spokeMask));
  // Radial circular-brushed watchmaking bevel shading
  let radialBrush = 0.72 + 0.28 * sin(r * 78.0 + a * 2.0);
  let bevel = 0.55 + 0.45 * smoothstep(rInner * 0.85, rOuter, r);
  return vec2<f32>(body, radialBrush * bevel);
}

fn evalVolumetricInterior(
  mode: i32,
  layerId: i32,
  clarity: f32,
  fillLevel: f32,
  agitation: f32,
  lp: vec3<f32>,
  localN: vec3<f32>,
  worldPos: vec3<f32>,
  geoN: vec3<f32>,
  V: vec3<f32>,
  m3: mat3x3<f32>,
  gravUpIn: vec3<f32>,
  sloshPhase: f32,
  viscosityIn: f32,
  ior: f32,
  seed: f32,
  t: f32,
  edgeMask: f32,
  tint: vec3<f32>,
  accent: vec3<f32>,
  glow: vec3<f32>,
  intensity: f32,
  qualityTier: i32
) -> VolumetricResult {
  var out: VolumetricResult;
  out.radiance = vec3<f32>(0.0);
  out.shellMix = 0.0;
  if (mode <= 0 || clarity <= 0.02) {
    return out;
  }

  let gravUp = normalize(gravUpIn + vec3<f32>(0.0, 0.0001, 0.0));
  let visc = clamp(viscosityIn, 0.08, 0.98);
  let camDist = length(scene.cameraPosTime.xyz - worldPos);
  let baseSteps = select(select(4i, 7i, qualityTier == 1i), 11i, qualityTier >= 2i);
  let distCap = select(select(11i, 6i, camDist > 9.5), 4i, camDist > 15.5);
  let steps = min(baseSteps, distCap);
  let invSteps = 1.0 / (f32(steps) + 0.5);

  // Transform world view vector & world +Z into local die coordinates via transpose of rotation part of m3
  let vLoc = normalize(vec3<f32>(dot(m3[0], V), dot(m3[1], V), dot(m3[2], V)));
  let worldZLoc = normalize(vec3<f32>(m3[0].z, m3[1].z, m3[2].z) + vec3<f32>(0.0, 0.0, 0.0001));
  var rdLoc = refract(-vLoc, localN, 1.0 / max(ior, 1.02));
  if (dot(rdLoc, rdLoc) < 0.001) {
    rdLoc = reflect(-vLoc, localN);
  }
  rdLoc = normalize(rdLoc);

  var refrWorld = refract(-V, geoN, 1.0 / max(ior, 1.02));
  if (dot(refrWorld, refrWorld) < 0.001) {
    refrWorld = reflect(-V, geoN);
  }
  refrWorld = normalize(refrWorld);

  let chordLen = clamp(-2.0 * dot(lp, rdLoc), 0.34, 1.95);
  let exitWorld = worldPos + refrWorld * (chordLen * max(die.worldCenterScale.w, 0.5));
  let bgCol = sampleRefractedBackdrop(exitWorld, refrWorld);
  let fres = pow(1.0 - clamp(abs(dot(geoN, V)), 0.0, 1.0), 3.4);

  let backGlassSpec = evalStudioEnv(reflect(refrWorld, -geoN), 0.06) * (0.08 + edgeMask * 0.16);
  let chromaEdge = vec3<f32>(0.94, 0.97, 1.06) * (fres * 0.34 + smoothstep(0.68, 1.0, edgeMask) * 0.24);

  // @VOL_BODY_START
  if (mode == 1) {
    // 1. CONTINUOUS-PHASE VISCOUS LIQUID CORE (World-XZ wave coords: zero 90-deg basis flips!)
    let wFreq = mix(6.8, 2.3, visc);
    let wAmp = (0.010 + min(agitation, 1.0) * 0.036) * mix(1.20, 0.30, visc);
    let level = clamp(fillLevel, -0.58, 0.62);

    // Subtle capillary rise near inner glass wall (thicker domed meniscus for high viscosity)
    let rEntry = clamp(length(lp), 0.0, 1.15);
    let capRise = smoothstep(0.45, 0.98, rEntry) * mix(0.022, 0.068, visc);
    let p0w = m3 * lp;
    let w0 = sin(p0w.x * wFreq + sloshPhase + seed) * cos(p0w.z * (wFreq * 0.92) - sloshPhase * 0.78 + seed * 0.7) * wAmp;
    let hEntry = dot(lp, gravUp) - (level + w0 + capRise);

    var liqAccum = vec3<f32>(0.0);
    var liqDepth = 0.0;
    var hitSurface = 0.0;
    var surfHitPos = lp;
    var bubbleGlow = 0.0;
    var prevH = hEntry;
    let stepLen = chordLen * invSteps;

    // Viscosity-driven bubble size & buoyancy speed
    let bScale = mix(6.8, 3.1, visc);
    let bSpeed = mix(0.75, 0.12, visc);
    let bRad = mix(0.11, 0.24, visc);

    for (var i = 1; i <= steps; i = i + 1) {
      let s = (f32(i) * invSteps) * chordLen;
      let p = lp + rdLoc * s;
      let pw = m3 * p;
      let w = sin(pw.x * wFreq + sloshPhase + seed) * cos(pw.z * (wFreq * 0.92) - sloshPhase * 0.78 + seed * 0.7) * wAmp;
      let h = dot(p, gravUp) - (level + w);

      if (prevH > 0.0 && h <= 0.0 && hitSurface < 0.5) {
        hitSurface = 1.0;
        surfHitPos = p;
      }

      if (h < 0.0) {
        liqDepth = liqDepth + stepLen;
        let swirl = orcFbm2(p * mix(3.4, 2.2, visc) - gravUp * (sloshPhase * 0.14) + vec3<f32>(seed));
        var bVorX = 1.0;
        if (qualityTier > 0i || (i & 1i) == 1i) {
          let bSpace = p * bScale - gravUp * (t * bSpeed + seed * 2.7);
          let bVor = orcVoronoi3(bSpace);
          bVorX = bVor.x;
          let bubble = (1.0 - smoothstep(bRad * 0.35, bRad, bVorX)) * (0.45 + 0.45 * min(agitation + 0.35, 1.0));
          bubbleGlow = bubbleGlow + bubble * stepLen * mix(1.6, 1.05, visc) * select(1.65, 1.0, qualityTier > 0i);
        }
        if (layerId == 12) {
          // Necrotic Ooze: crystal-clear translucent deep-emerald ichor with swirling dark bile veins & pale jade bubbles!
          let bile = select(swirl, orcFbm2(p * 4.2 + vec3<f32>(sin(t * 0.45), -t * 0.22, cos(t * 0.38))), qualityTier > 0i);
          let tendril = smoothstep(0.34, 0.76, bile);
          let sporeCore = 1.0 - smoothstep(0.04, 0.13, bVorX);
          let deepEmerald = mix(vec3<f32>(0.012, 0.085, 0.045), vec3<f32>(0.08, 0.52, 0.24), tendril);
          let necroLit = mix(deepEmerald, glow * 1.15, sporeCore * 0.65 + smoothstep(0.64, 0.92, swirl) * 0.42);
          liqAccum = liqAccum + necroLit * stepLen;
        } else {
          let deepCol = mix(accent * 0.42, tint * 1.15, smoothstep(0.18, 0.82, swirl));
          let coreLit = mix(deepCol, glow * 1.18, smoothstep(0.62, 0.94, swirl) * 0.42);
          liqAccum = liqAccum + coreLit * stepLen;
        }
      }
      prevH = h;
    }

    // Rich Beer-Lambert optical absorption (Necrotic Ooze stays vividly translucent emerald even looking straight down!)
    let avgLiq = liqAccum / max(liqDepth, 0.001);
    let absorb = select(vec3<f32>(3.4) - clamp(tint, vec3<f32>(0.02), vec3<f32>(0.92)) * 2.7, vec3<f32>(2.4, 0.95, 2.8), layerId == 12);
    let liqTrans = exp(-liqDepth * absorb);
    var col = bgCol * liqTrans;

    let volScatter = avgLiq * (0.78 + 0.30 * intensity) * (1.0 - exp(-liqDepth * select(2.2, 1.55, layerId == 12)));
    col = col + volScatter;
    let bubTint = select(mix(glow * 1.25, vec3<f32>(1.0, 0.95, 0.92), 0.38), vec3<f32>(0.58, 1.0, 0.72), layerId == 12);
    col = col + bubTint * min(bubbleGlow, 0.85) * select(0.52, 0.62, layerId == 12);

    if (hitSurface > 0.5) {
      let spw = m3 * surfHitPos;
      let dWdx = cos(spw.x * wFreq + sloshPhase + seed) * wFreq * wAmp;
      let dWdz = -sin(spw.z * (wFreq * 0.92) - sloshPhase * 0.78 + seed * 0.7) * (wFreq * 0.92) * wAmp;
      let surfNWorld = normalize(normalize(m3 * gravUp) - vec3<f32>(dWdx, 0.0, dWdz));
      let keyL = normalize(vec3<f32>(5.0, 11.5, 6.0));
      let H = normalize(V + keyL);
      let liqSpec = pow(max(dot(surfNWorld, H), 0.0), mix(72.0, 28.0, visc));
      let surfFres = pow(1.0 - clamp(abs(dot(surfNWorld, V)), 0.0, 1.0), 3.0);
      let surfEnv = evalStudioEnv(reflect(-V, surfNWorld), mix(0.08, 0.16, visc));
      let oilSheen = select(mix(tint, glow, 0.36), mix(vec3<f32>(0.06, 0.44, 0.22), vec3<f32>(0.42, 0.95, 0.58), surfFres), layerId == 12);
      col = col + oilSheen * (0.26 + surfFres * 0.58) + surfEnv * (0.18 + surfFres * 0.42) + vec3<f32>(1.25, 1.22, 1.15) * liqSpec * 0.85;
    }

    // Crisp capillary meniscus line hugging the glass wall
    let mWidth = mix(0.055, 0.105, visc);
    let meniscus = 1.0 - smoothstep(0.008, mWidth, abs(hEntry));
    col = col + mix(glow * 1.15, vec3<f32>(0.96, 0.94, 0.90), 0.28) * meniscus * select(0.48 + 0.28 * intensity, 0.52 + 0.30 * intensity, layerId == 12);

    let airMask = smoothstep(-0.02, 0.06, hEntry);
    col = col + backGlassSpec * (0.48 + 0.62 * airMask) + chromaEdge * mix(vec3<f32>(0.92, 0.96, 1.0), glow, 0.22) * 0.36;

    out.radiance = col;
    out.shellMix = clarity;
    return out;
  }

  if (mode == 2) {
    // 2. ULTRA-FAST VOLUMETRIC GAS / SPECTRAL DAGGER / ETHEREAL WISP / LIVING UMBRAL SHADOW / BLACK DICE
    // Powered by analytical 3D Gyroid SDF + 1-tap cell sparks (15x-20x faster than Voronoi/FBM raymarching!)
    let isBlackDice = layerId == 37;
    let isShadowVfx = layerId == 7;
    let isEthereal = layerId == 52;
    let isSpectralDagger = layerId == 6;
    let swirlSpeed = select(0.38, 0.24, isShadowVfx || isBlackDice || isEthereal);
    let gasSteps = select(steps, min(steps, 6i), isSpectralDagger);
    let invGas = 1.0 / (f32(gasSteps) + 0.5);
    var accum = vec3<f32>(0.0);
    var trans = 1.0;
    let densityBoost = 0.84 + fillLevel * 0.58;

    for (var i = 1; i <= gasSteps; i = i + 1) {
      let frac = f32(i) * invGas;
      let p = lp + rdLoc * (frac * chordLen);
      let r = length(p);
      let contain = 1.0 - smoothstep(0.28, 0.96, r);
      let ang = t * swirlSpeed + r * 2.0 + seed;
      let qxz = rot2(p.xz, ang);
      let q = vec3<f32>(qxz.x, p.y - t * 0.12, qxz.y);
      let g1 = orcGyroid3(q * 3.4 + vec3<f32>(0.0, t * 0.16, seed)) * 0.33 + 0.5;
      let g2 = orcGyroid3(q * 6.2 - vec3<f32>(t * 0.22, -t * 0.14, g1 * 1.4)) * 0.33 + 0.5;
      let wisp = smoothstep(0.30, 0.80, g1 * 0.60 + g2 * 0.40) * contain;

      if (isBlackDice) {
        let dStep = wisp * (4.6 * invGas) * densityBoost;
        let smokeShade = mix(vec3<f32>(0.004, 0.005, 0.008), vec3<f32>(0.09, 0.10, 0.14), smoothstep(0.54, 0.88, g2) * fres);
        accum = accum + trans * smokeShade * dStep * (0.7 + 0.3 * intensity);
        trans = trans * exp(-dStep * 2.8);
      } else if (isShadowVfx) {
        // LIVING UMBRAL SHADOW — Light-devouring abyssal pitch-black ink tendrils & negative-light absorption!
        let warpP = q * 3.8 + vec3<f32>(g1 - 0.5, g2 - 0.5, (g1 - g2) * 0.7) * 1.85;
        let inkField = orcGyroid3(warpP - vec3<f32>(0.0, t * 0.28, 0.0)) * 0.33 + 0.5;
        let tendril = (1.0 - smoothstep(0.05, 0.28, abs(inkField - 0.50))) * contain;
        let umbraBillow = smoothstep(0.32, 0.78, inkField * 0.65 + g2 * 0.35) * contain;
        let plume = max(tendril * 0.96, umbraBillow * 0.78);
        let dStep = plume * (6.2 * invGas) * densityBoost;
        // Creeping pitch-black core with only whisper-subtle smoky charcoal contour
        let edgeWhisper = smoothstep(0.45, 0.78, tendril) * (1.0 - smoothstep(0.78, 0.98, tendril));
        let umbraCol = mix(vec3<f32>(0.0015, 0.0015, 0.003), vec3<f32>(0.055, 0.058, 0.088), edgeWhisper * (0.35 + fres * 0.55));
        accum = accum + trans * umbraCol * dStep * (0.65 + 0.25 * intensity);
        trans = trans * exp(-dStep * 3.8);
      } else if (isEthereal) {
        // ETHEREAL — Beloved billowing backlit indigo-silver spirit smoke + drifting astral ash motes!
        let warpP = q * 3.6 + vec3<f32>(g1 - 0.5, g2 - 0.5, (g1 - g2) * 0.65) * 1.65;
        let warpf = orcGyroid3(warpP - vec3<f32>(0.0, t * 0.24, 0.0)) * 0.33 + 0.5;
        let ribbon = 1.0 - smoothstep(0.06, 0.34, abs(warpf - 0.50));
        let billow = smoothstep(0.32, 0.78, warpf * 0.62 + g2 * 0.42) * contain;
        let plume = max(ribbon * 0.92, billow * 0.68) * contain;
        let edgeSheen = smoothstep(0.32, 0.72, ribbon) * (1.0 - smoothstep(0.72, 0.96, ribbon));
        // 1-tap fast cell ash mote (27x faster than Voronoi3)
        let ashCell = q * 6.2 - vec3<f32>(0.0, t * 0.36, 0.0) + vec3<f32>(seed);
        let ashRnd = orcHash33(floor(ashCell));
        let ashD = length(fract(ashCell) - (vec3<f32>(0.22) + ashRnd * 0.56));
        let ash = (1.0 - smoothstep(0.03, 0.11, ashD)) * step(0.55, ashRnd.z) * contain * (0.55 + 0.45 * sin(t * 3.0 + ashRnd.x * 20.0));
        let dStep = plume * (3.8 * invGas) * densityBoost;
        let coreInk = vec3<f32>(0.012, 0.014, 0.024);
        let rimSmoke = mix(vec3<f32>(0.42, 0.48, 0.64), glow * 1.15, 0.55);
        let sCol = mix(coreInk, rimSmoke, clamp(edgeSheen * 1.15 + smoothstep(0.62, 0.90, billow) * 0.42, 0.0, 1.0));
        accum = accum + trans * (sCol * dStep * (0.85 + 0.35 * intensity) + vec3<f32>(0.78, 0.84, 0.98) * ash * (2.6 * invGas));
        trans = trans * exp(-dStep * 2.1);
      } else if (isSpectralDagger) {
        // SPECTRAL DAGGER — Ultra-fast analytical glowing phantom dagger silhouette + ectoplasm wisps (zero Voronoi!)
        let dp = vec3<f32>(rot2(p.xz, t * 0.55 + seed).x, p.y, rot2(p.xz, t * 0.55 + seed).y);
        let bladeTaper = clamp((0.46 - dp.y) * 0.24, 0.015, 0.15);
        let bladeMask = (1.0 - smoothstep(bladeTaper * 0.55, bladeTaper * 1.45, abs(dp.x)))
          * (1.0 - smoothstep(0.02, 0.075, abs(dp.z)))
          * smoothstep(-0.22, -0.14, dp.y) * (1.0 - smoothstep(0.42, 0.50, dp.y));
        let guardMask = (1.0 - smoothstep(0.14, 0.22, abs(dp.x)))
          * (1.0 - smoothstep(0.025, 0.065, abs(dp.y + 0.18)))
          * (1.0 - smoothstep(0.03, 0.08, abs(dp.z)));
        let daggerCore = max(bladeMask, guardMask);
        let dStep = (wisp * 2.6 + daggerCore * 5.2) * invGas * densityBoost;
        let bladeCol = mix(vec3<f32>(0.24, 0.76, 0.92), vec3<f32>(0.88, 0.98, 1.0), smoothstep(0.2, 0.85, daggerCore));
        let gasCol = mix(mix(accent * 0.7, tint * 0.85, g1), glow * 1.25, smoothstep(0.55, 0.90, g2) * 0.55);
        let stepCol = mix(gasCol, bladeCol * 1.65, clamp(daggerCore * 1.35, 0.0, 1.0));
        accum = accum + trans * stepCol * dStep * (0.85 + 0.30 * intensity);
        trans = trans * exp(-dStep * 1.85);
      } else {
        // 1-tap fast stardust/spark cell hash (zero Voronoi3 loop!)
        let spCell = q * 5.2 + vec3<f32>(seed * 2.0);
        let spRnd = orcHash33(floor(spCell));
        let spD = length(fract(spCell) - (vec3<f32>(0.20) + spRnd * 0.60));
        let spark = (1.0 - smoothstep(0.035, 0.12, spD)) * step(0.62, spRnd.z) * contain * (0.5 + 0.5 * sin(t * 3.8 + spRnd.x * 24.0));
        let dStep = wisp * (3.2 * invGas) * densityBoost;
        let gasCol = mix(mix(accent * 0.8, tint, g1), glow * 1.35, smoothstep(0.58, 0.92, g2) * 0.68);
        accum = accum + trans * (gasCol * dStep * (0.85 + 0.35 * intensity) + mix(glow, vec3<f32>(1.0), 0.5) * spark * (3.8 * invGas));
        trans = trans * exp(-dStep * 1.9);
      }
      if (trans < 0.04) { break; }
    }

    if (isBlackDice) {
      let eclipseRim = pow(fres, 2.6) * vec3<f32>(0.34, 0.38, 0.48) * (0.55 + 0.45 * intensity);
      out.radiance = vec3<f32>(0.004, 0.005, 0.008) + bgCol * (trans * 0.10) + accum + eclipseRim;
    } else if (isShadowVfx) {
      // Pure umbral penumbra: absorbs ambient background down to near-zero with only a whisper of dark smoky charcoal rim
      let penumbra = pow(fres, 3.4) * mix(vec3<f32>(0.07, 0.075, 0.11), glow * 0.38, 0.45) * (0.55 + 0.35 * intensity);
      out.radiance = vec3<f32>(0.0015, 0.0015, 0.0025) + bgCol * (trans * 0.035) + accum + penumbra;
    } else if (isEthereal) {
      let smokeHalo = pow(fres, 1.65) * mix(vec3<f32>(0.34, 0.40, 0.56), glow, 0.55) * (0.52 + 0.32 * intensity);
      out.radiance = vec3<f32>(0.010, 0.012, 0.022) + bgCol * (trans * 0.24) + accum + smokeHalo + backGlassSpec * 0.28;
    } else if (isSpectralDagger) {
      let steelRim = pow(fres, 1.35) * mix(tint, glow, 0.62) * 0.46;
      out.radiance = vec3<f32>(0.012, 0.022, 0.030) + bgCol * (trans * 0.28) + accum + backGlassSpec * 0.38 + steelRim;
    } else {
      let rimMist = pow(fres, 0.95) * mix(tint, glow, 0.55) * 0.42;
      out.radiance = bgCol * (trans * 0.55) + accum + backGlassSpec * 0.48 + rimMist + chromaEdge * 0.22;
    }
    out.shellMix = clarity;
    return out;
  }

  if (mode == 3) {
    // 3. SPHERE-TRACED FACETED AMETHYST CRYSTAL HEART & ANALYTIC ORBITING RUNIC RINGS
    let pulse = 0.90 + 0.12 * sin(t * 2.4 + seed);
    let spin = t * 0.65;
    let coreSize = 0.25 + fillLevel * 0.10;
    let lightDir = normalize(vec3<f32>(0.52, 0.80, 0.36));

    // Exact 16-step SDF sphere trace onto the rotating octahedron crystal (zero stair-stepping!)
    var hitDist = 100.0;
    var hitCol = vec3<f32>(0.0);
    var tTrace = 0.02;
    var haloGlow = 0.0;
    let baseTrace = select(select(7i, 11i, qualityTier == 1i), 16i, qualityTier >= 2i);
    let traceSteps = min(baseTrace, select(16i, 9i, camDist > 11.0));
    for (var i = 0; i < traceSteps; i = i + 1) {
      if (tTrace > chordLen) { break; }
      let p = lp + rdLoc * tTrace;
      let c1 = rot2(p.xz, spin * 1.1 + seed);
      let cp = vec3<f32>(c1.x, p.y, c1.y);
      let c2 = rot2(cp.xy, spin * 0.55);
      let q = vec3<f32>(c2.x, c2.y, cp.z);
      let d = (abs(q.x) + abs(q.y) + abs(q.z)) * 0.57735 - coreSize * pulse;
      haloGlow = max(haloGlow, exp(-max(d, 0.0) * 14.0));
      if (d < 0.008) {
        hitDist = tTrace;
        // Analytical octahedron facet normal + jewel facet lighting (deep royal amethyst, never flat white!)
        let octN = normalize(sign(q) + vec3<f32>(0.0001));
        let l1 = rot2(lightDir.xz, spin * 1.1 + seed);
        let l1p = vec3<f32>(l1.x, lightDir.y, l1.y);
        let l2 = rot2(l1p.xy, spin * 0.55);
        let lRot = normalize(vec3<f32>(l2.x, l2.y, l1p.z));
        let v1 = rot2((-rdLoc).xz, spin * 1.1 + seed);
        let v1p = vec3<f32>(v1.x, -rdLoc.y, v1.y);
        let v2 = rot2(v1p.xy, spin * 0.55);
        let vRot = normalize(vec3<f32>(v2.x, v2.y, v1p.z));

        let ndl = max(dot(octN, lRot), 0.0);
        let ndv = clamp(abs(dot(octN, vRot)), 0.0, 1.0);
        let cFres = pow(1.0 - ndv, 2.2);
        let H = normalize(lRot + vRot);
        let spec = pow(max(dot(octN, H), 0.0), 42.0);
        // Facet ridge edge highlight where two octants meet
        let aq = abs(q);
        let minAxis = min(aq.x, min(aq.y, aq.z));
        let ridge = 1.0 - smoothstep(0.0, 0.055, minAxis);

        let jewelBase = mix(accent * 0.32, tint * 1.05, 0.25 + 0.75 * ndl);
        hitCol = jewelBase + glow * (cFres * 0.95 + ridge * 0.85) + vec3<f32>(0.96, 0.88, 1.0) * spec * 1.1;
        break;
      }
      tTrace = tTrace + max(d * 0.88, 0.018);
    }

    // Exact analytic ray-plane intersections for 2 razor-sharp counter-rotating runic rings!
    var ringCol = vec3<f32>(0.0);
    let r1N = normalize(vec3<f32>(sin(0.56 + spin * 0.32) * 0.45, cos(0.56 + spin * 0.32), sin(0.56 + spin * 0.32) * 0.88));
    let denom1 = dot(rdLoc, r1N);
    if (abs(denom1) > 0.02) {
      let tr1 = -dot(lp, r1N) / denom1;
      if (tr1 > 0.02 && tr1 < chordLen) {
        let p1 = lp + rdLoc * tr1;
        let rad1 = length(p1);
        let band1 = exp(-sq((rad1 - 0.50) / 0.018));
        let ang1 = atan2(p1.z, p1.x) + t * 2.0;
        let glyph1 = 0.45 + 0.55 * smoothstep(-0.2, 0.6, sin(ang1 * 12.0));
        let occ1 = select(1.0, 0.22, tr1 > hitDist);
        ringCol = ringCol + mix(glow, vec3<f32>(1.0, 0.82, 1.0), 0.38) * band1 * glyph1 * 1.35 * occ1;
      }
    }

    let r2N = normalize(vec3<f32>(cos(-0.82 - spin * 0.44), sin(-0.82 - spin * 0.44) * 0.85, 0.45));
    let denom2 = dot(rdLoc, r2N);
    if (abs(denom2) > 0.02) {
      let tr2 = -dot(lp, r2N) / denom2;
      if (tr2 > 0.02 && tr2 < chordLen) {
        let p2 = lp + rdLoc * tr2;
        let rad2 = length(p2);
        let band2 = exp(-sq((rad2 - 0.58) / 0.016));
        let ang2 = atan2(p2.y, p2.x) - t * 2.4;
        let glyph2 = 0.45 + 0.55 * smoothstep(-0.2, 0.6, sin(ang2 * 14.0));
        let occ2 = select(1.0, 0.22, tr2 > hitDist);
        ringCol = ringCol + mix(glow, vec3<f32>(0.78, 0.55, 1.0), 0.35) * band2 * glyph2 * 1.15 * occ2;
      }
    }

    // Deep dark royal amethyst chamber so faceted crystal & white numerals stay razor readable!
    let chamber = mix(bgCol * (vec3<f32>(0.12) + tint * 0.42), accent * 0.45, 0.62);
    let crystalLayer = select(chamber + glow * haloGlow * 0.32, hitCol, hitDist < 90.0);
    out.radiance = crystalLayer + ringCol * (0.75 + 0.25 * intensity) + backGlassSpec * 0.45 + chromaEdge * mix(glow, vec3<f32>(0.82, 0.65, 1.0), 0.45) * 0.32;
    out.shellMix = clarity;
    return out;
  }

  if (mode == 4) {
    // 4. HAUTE HORLOGERIE SWISS TOURBILLON (Standard Clockwork vs Dual-Depth Clockwork Atelier)
    let isAtelier = layerId == 38;
    let goldHi = select(vec3<f32>(1.04, 0.84, 0.36), vec3<f32>(1.12, 0.74, 0.44), isAtelier);
    let goldLo = select(vec3<f32>(0.34, 0.22, 0.07), vec3<f32>(0.38, 0.18, 0.09), isAtelier);
    let brassHi = vec3<f32>(0.98, 0.82, 0.38);
    let brassLo = vec3<f32>(0.32, 0.22, 0.08);
    let steelHi = vec3<f32>(0.80, 0.85, 0.92);
    let steelLo = vec3<f32>(0.20, 0.23, 0.30);
    let bluedHand = vec3<f32>(0.24, 0.56, 1.02);
    let rubyJewel = vec3<f32>(1.65, 0.10, 0.24);

    let watchFwd = vLoc;
    let upRef = select(gravUp, worldZLoc, abs(dot(gravUp, watchFwd)) > 0.92);
    let watchRight = normalize(cross(upRef, watchFwd));
    let watchUp = cross(watchFwd, watchRight);

    let tMain = max(0.02, -dot(lp, watchFwd) / min(dot(rdLoc, watchFwd), -0.05));
    let pMain = lp + rdLoc * min(tMain, chordLen * 0.72);
    let uv = vec2<f32>(dot(pMain, watchRight), dot(pMain, watchUp));
    let r = length(uv);
    let a = atan2(uv.y, uv.x);

    // Dial base: obsidian guilloche for standard, royal midnight-blue sunburst guilloche for Clockwork Atelier
    let guilloche = 0.84 + 0.16 * sin(r * 62.0) * cos(a * 12.0);
    var col = select(vec3<f32>(0.022, 0.024, 0.032), vec3<f32>(0.018, 0.032, 0.072), isAtelier) * guilloche;

    if (isAtelier) {
      // Deep parallax rear gear train at z = -0.14 (two cleanly meshing counter-rotating escapement wheels!)
      let tDeep = max(0.02, (-0.14 - dot(lp, watchFwd)) / min(dot(rdLoc, watchFwd), -0.05));
      let pDeep = lp + rdLoc * min(tDeep, chordLen * 0.88);
      let uvD = vec2<f32>(dot(pDeep, watchRight), dot(pDeep, watchUp));
      let gDrive = evalClockGear2D(uvD - vec2<f32>(-0.22, -0.18), 0.24, 0.175, 0.055, 16.0, 5.0, t * 0.85 + seed);
      let gEscape = evalClockGear2D(uvD - vec2<f32>(0.21, 0.16), 0.20, 0.145, 0.050, 14.0, 4.0, -t * 0.98 + seed * 1.3);
      col = mix(col, mix(brassLo, brassHi, 0.30 + 0.70 * gDrive.y) * 0.82, gDrive.x * 0.95);
      col = mix(col, mix(steelLo, steelHi, 0.32 + 0.68 * gEscape.y) * 0.86, gEscape.x * 0.95);
      // Secondary crimson jewel bearings on rear gears
      let j1 = 1.0 - smoothstep(0.024, 0.030, length(uvD - vec2<f32>(-0.22, -0.18)));
      let j2 = 1.0 - smoothstep(0.022, 0.028, length(uvD - vec2<f32>(0.21, 0.16)));
      col = mix(col, rubyJewel * 0.95, max(j1, j2));
    }

    // 1. Subtle outer minute chapter track ticks + crisp golden chapter ring
    let tickBand = smoothstep(0.42, 0.44, r) * (1.0 - smoothstep(0.49, 0.51, r));
    let tickMark = smoothstep(0.86, 0.96, abs(cos(a * 12.0)));
    col = mix(col, goldHi * 0.78, tickBand * tickMark * 0.88);
    if (isAtelier) {
      let chapRing = 1.0 - smoothstep(0.005, 0.013, abs(r - 0.415));
      col = mix(col, goldHi * 0.85, chapRing * 0.72);
    }

    // 2. Hero reciprocating tourbillon balance wheel
    let oscAngle = sin(t * 3.4 + seed) * 1.15;
    let gBal = evalClockGear2D(uv, select(0.34, 0.31, isAtelier), select(0.265, 0.245, isAtelier), 0.072, 20.0, select(4.0, 3.0, isAtelier), oscAngle);
    col = mix(col, mix(goldLo, goldHi, 0.35 + 0.65 * gBal.y), gBal.x);

    // 3. Delicate concentric blued hairspring coil around hub
    let springR = r - 0.10 - fract((a + oscAngle * 0.35) / 6.28318) * 0.032;
    let hairspring = exp(-abs(sin(springR * 96.0)) * 9.0) * smoothstep(0.085, 0.105, r) * (1.0 - smoothstep(0.21, 0.23, r));
    col = mix(col, bluedHand * 0.95, hairspring * 0.58);

    // 4. Sleek satin-steel horizontal escapement bridge + 2 golden chaton screws
    let bridgeH = 0.030 + 0.020 * exp(-uv.x * uv.x * 24.0);
    let bridgeMask = (1.0 - smoothstep(bridgeH - 0.006, bridgeH + 0.006, abs(uv.y))) * (1.0 - smoothstep(0.41, 0.43, abs(uv.x)));
    let bridgeShade = 0.45 + 0.55 * smoothstep(-bridgeH, bridgeH, uv.y);
    col = mix(col, mix(steelLo, steelHi, bridgeShade), bridgeMask * 0.92);
    let screwL = 1.0 - smoothstep(0.022, 0.028, length(uv - vec2<f32>(-0.34, 0.0)));
    let screwR = 1.0 - smoothstep(0.022, 0.028, length(uv - vec2<f32>(0.34, 0.0)));
    col = mix(col, goldHi, max(screwL, screwR));

    // 5. Crisp ticking blued-steel sweep second hand
    let tickStep = floor(t * 2.0 + seed) * 0.261799;
    let hUv = rot2(uv, -tickStep);
    let handMask = (1.0 - smoothstep(0.007, 0.012, abs(hUv.x))) * smoothstep(-0.08, -0.06, hUv.y) * (1.0 - smoothstep(0.38, 0.40, hUv.y));
    col = mix(col, bluedHand * 1.25, handMask);

    // 6. Central faceted crimson ruby pivot jewel
    let jewelMask = 1.0 - smoothstep(0.048, 0.056, r);
    let jewelGlint = 0.65 + 0.65 * (1.0 - smoothstep(0.005, 0.04, length(uv - vec2<f32>(0.014, 0.016))));
    col = mix(col, rubyJewel * jewelGlint, jewelMask);

    let frameMask = smoothstep(0.54, 0.76, edgeMask);
    out.radiance = col + backGlassSpec * 0.16 + glow * fres * 0.10;
    out.shellMix = clarity * (1.0 - frameMask);
    return out;
  }

  if (mode == 5) {
    // 5. ARCTIC GLACIAL ICE / OPALESCENT FIRE PRISM / ROSE QUARTZ PEARL (ZERO Voronoi fishnet!)
    let isOpalCore = layerId == 19;
    let isSakuraPearlCore = layerId == 55;
    let iceSteps = min(steps, 6i);
    let invIce = 1.0 / (f32(iceSteps) + 0.5);
    var volAccum = vec3<f32>(0.0);
    var volDensity = 0.0;

    if (isOpalCore) {
      // Milky Australian fire opal translucent silica depth + suspended floating rainbow diffraction clouds
      for (var i = 1; i <= iceSteps; i = i + 1) {
        let frac = f32(i) * invIce;
        let p = lp + rdLoc * (frac * chordLen);
        let gA = orcGyroid3(p * 4.2 + vec3<f32>(seed, t * 0.10, -seed));
        let gB = orcGyroid3(p * 7.8 - vec3<f32>(t * 0.08, gA * 1.1, seed));
        let cloud = smoothstep(0.10, 0.85, gA * 0.34 + 0.5);
        let fireSpot = smoothstep(0.56, 0.94, gB * 0.34 + 0.5);
        let iridCol = evalThinFilmIrid(1.0 - fres, gA * 0.72 + frac * 0.55 + t * 0.06);
        let milkyCol = mix(vec3<f32>(0.76, 0.84, 0.94), tint * 1.06, 0.50);
        let layerCol = mix(milkyCol, iridCol * 1.38, fireSpot * 0.85);
        let fade = 1.0 - frac * 0.45;
        volAccum = volAccum + layerCol * (0.28 + cloud * 0.42 + fireSpot * 0.95) * invIce * fade;
        volDensity = volDensity + (0.25 + cloud * 0.45) * invIce;
      }
      let opalBase = mix(bgCol * vec3<f32>(0.72, 0.78, 0.88), vec3<f32>(0.78, 0.85, 0.94), clamp(volDensity * 0.85, 0.35, 0.88));
      let prismRim = evalThinFilmIrid(1.0 - fres, 0.25 + t * 0.05) * pow(fres, 1.8) * 0.55;
      out.radiance = mix(opalBase, volAccum * (0.88 + 0.24 * intensity), 0.74) + prismRim + backGlassSpec * 0.52;
      out.shellMix = clarity * 0.76;
      return out;
    }

    if (isSakuraPearlCore) {
      // Dreamy pastel rose-blush & lavender translucent pearl crystal with floating champagne diamond dust!
      for (var i = 1; i <= iceSteps; i = i + 1) {
        let frac = f32(i) * invIce;
        let p = lp + rdLoc * (frac * chordLen);
        let swirl = orcGyroid3(p * 3.8 + vec3<f32>(0.0, t * 0.12, seed)) * 0.34 + 0.5;
        let dustCell = p * 7.8 + vec3<f32>(seed * 1.7, -t * 0.06, seed);
        let dRnd = orcHash33(floor(dustCell));
        let dDist = length(fract(dustCell) - (vec3<f32>(0.22) + dRnd * 0.56));
        let sparkle = (1.0 - smoothstep(0.025, 0.095, dDist)) * step(0.56, dRnd.z) * (0.55 + 0.45 * sin(t * 4.2 + dRnd.x * 26.0));
        let pastelCol = mix(vec3<f32>(0.98, 0.76, 0.88), vec3<f32>(0.84, 0.74, 0.98), swirl);
        let holo = evalThinFilmIrid(1.0 - fres, swirl * 0.55 + frac * 0.38);
        let stepCol = mix(pastelCol, holo * 1.15, 0.30);
        volAccum = volAccum + (stepCol * (0.48 + swirl * 0.42) + vec3<f32>(1.45, 1.32, 1.18) * sparkle * 2.4) * invIce * (1.0 - frac * 0.38);
        volDensity = volDensity + (0.35 + swirl * 0.35) * invIce;
      }
      let pearlBed = mix(bgCol * vec3<f32>(0.92, 0.78, 0.86), vec3<f32>(0.96, 0.82, 0.90), clamp(volDensity, 0.45, 0.88));
      let fairyRim = evalThinFilmIrid(1.0 - fres, 0.12 + t * 0.04) * pow(fres, 1.9) * 0.48;
      out.radiance = mix(pearlBed, volAccum, 0.76) + fairyRim + backGlassSpec * 0.50;
      out.shellMix = clarity * 0.72;
      return out;
    }

    // ARCTIC GLACIAL ICE (Frost) — Layered frozen subsurface mist + sparse trapped micro-air bubbles (ZERO Voronoi net!)
    for (var i = 1; i <= iceSteps; i = i + 1) {
      let frac = f32(i) * invIce;
      let p = lp + rdLoc * (frac * chordLen);
      let r = length(p);
      let contain = 1.0 - smoothstep(0.32, 0.98, r);
      let cloudA = orcGyroid3(p * 3.1 + vec3<f32>(seed, 0.6, -seed)) * 0.34 + 0.5;
      let cloudB = orcGyroid3(p * 6.4 + vec3<f32>(cloudA * 1.2, -seed, 1.4)) * 0.34 + 0.5;
      let glacialCloud = smoothstep(0.34, 0.84, cloudA * 0.58 + cloudB * 0.42) * contain;
      // Sparse tiny frozen air bubbles trapped in deep glacier ice (round soft dots, NO walls!)
      let bCell = p * 6.8 + vec3<f32>(seed * 1.3);
      let bRnd = orcHash33(floor(bCell));
      let bDist = length(fract(bCell) - (vec3<f32>(0.24) + bRnd * 0.52));
      let bubble = (1.0 - smoothstep(0.028, 0.085, bDist)) * step(0.68, bRnd.z) * contain;
      // Gentle crystalline sheen layer without hard net lines
      let iceCol = mix(vec3<f32>(0.18, 0.46, 0.72), vec3<f32>(0.78, 0.93, 1.0), glacialCloud);
      let fade = 1.0 - frac * 0.40;
      volAccum = volAccum + (iceCol * (glacialCloud * 1.15 + 0.16) + vec3<f32>(0.96, 0.99, 1.0) * bubble * 2.1) * invIce * fade;
      volDensity = volDensity + glacialCloud * (1.05 * invIce);
    }
    let deepGlacier = mix(bgCol * vec3<f32>(0.55, 0.78, 0.95), vec3<f32>(0.12, 0.34, 0.56), clamp(volDensity * 0.72, 0.18, 0.76));
    let hoarEdge = smoothstep(0.56, 0.96, edgeMask) * vec3<f32>(0.84, 0.95, 1.0) * 0.48;
    let coldRim = pow(fres, 2.0) * mix(vec3<f32>(0.68, 0.90, 1.0), glow, 0.45) * 0.42;
    out.radiance = deepGlacier + volAccum * (0.78 + 0.28 * intensity) + hoarEdge + coldRim + backGlassSpec * 0.52;
    out.shellMix = clarity;
    return out;
  }

  if (mode == 6) {
    // 6. VOLCANIC MOLTEN CHAMBER (Approved Magma — untouched!)
    let mv = evalMagmaBasalt(lp, 2.8, t);
    let crackEdge = 0.042 + fillLevel * 0.028;
    let fissureMask = 1.0 - smoothstep(0.008, crackEdge, mv.y);
    let centerHeat = 1.0 - smoothstep(0.003, crackEdge * 0.45, mv.y);
    let heartbeat = 0.70 + 0.16 * sin(t * 1.6 + seed);

    var magmaAccum = vec3<f32>(0.0);
    if (fissureMask > 0.02) {
      let mSteps = select(select(3i, 4i, qualityTier == 1i), 6i, qualityTier >= 2i);
      let invM = 1.0 / (f32(mSteps) + 0.5);
      for (var i = 1; i <= mSteps; i = i + 1) {
        let s = (f32(i) * invM) * chordLen * 0.48;
        let p = lp + rdLoc * s;
        let conv = orcFbm2(p * 4.0 + vec3<f32>(0.0, -t * 0.28, seed));
        let depthFade = 1.0 - (f32(i) * invM) * 0.55;
        let heat = clamp((0.16 + conv * 0.36 + centerHeat * 0.28) * heartbeat, 0.06, 0.72);
        let lava = blackbody(heat);
        magmaAccum = magmaAccum + lava * depthFade * (1.25 * invM);
      }
    }
    out.radiance = magmaAccum * (0.68 + 0.28 * intensity);
    out.shellMix = clamp(fissureMask * (0.72 + clarity * 0.22), 0.0, 0.92);
    return out;
  }

  if (mode == 7) {
    // 7. BIOLUMINESCENT FLOATING SPORES & LIVING GEL
    var sporeAccum = vec3<f32>(0.0);
    for (var i = 1; i <= steps; i = i + 1) {
      let s = (f32(i) * invSteps) * chordLen;
      let p = lp + rdLoc * s;
      let drift = p * (4.4 + fillLevel * 1.2) - gravUp * (t * 0.28) + vec3<f32>(sin(t * 0.7 + p.y * 3.0) * 0.22, 0.0, cos(t * 0.6 + p.x * 3.0) * 0.22);
      let vor = orcVoronoi3(drift + vec3<f32>(seed * 1.7));
      let orb = 1.0 - smoothstep(0.05, 0.18, vor.x);
      let halo = 1.0 - smoothstep(0.14, 0.40, vor.x);
      let breathe = 0.6 + 0.4 * sin(t * 2.8 + vor.y * 18.0 + f32(i));
      let sporeCol = mix(glow, vec3<f32>(0.75, 1.0, 0.92), 0.35 * orb);
      sporeAccum = sporeAccum + (sporeCol * (orb * 5.2 + halo * 1.25) * invSteps * breathe) * (0.85 + 0.32 * intensity);
    }
    let gelTint = mix(bgCol * mix(vec3<f32>(0.28), tint * 1.15, 0.65), mix(accent, tint, 0.55) * 0.55, 0.46);
    out.radiance = gelTint + sporeAccum + backGlassSpec * 0.38 + glow * fres * 0.24;
    out.shellMix = clarity;
    return out;
  }

  if (mode == 8) {
    // 8. THE LIDLESS EYE OF SAURON (3D Camera-Tracking Burning Eye suspended in Mordor Obsidian!)
    // Build orthonormal eye frame aligned to camera direction vLoc so the Eye tracks the viewer!
    let eyeFwd = vLoc;
    let upSeed = select(gravUp, worldZLoc, abs(dot(gravUp, eyeFwd)) > 0.92);
    let eyeRight = normalize(cross(upSeed, eyeFwd));
    let eyeUp = cross(eyeFwd, eyeRight);

    // Subtle sinister micro-saccade & gentle pupil breathing
    let saccadeX = sin(t * 0.65 + seed) * 0.035 + sin(t * 2.9) * 0.012;
    let saccadeY = cos(t * 0.52 + seed * 1.3) * 0.025;
    let slitHalfW = 0.048 + 0.028 * (0.5 + 0.5 * sin(t * 1.7 + seed)) + min(agitation, 1.0) * 0.016;

    var eyeAccum = vec3<f32>(0.0);
    var pupilMask = 0.0;

    for (var i = 1; i <= steps; i = i + 1) {
      let s = (f32(i) * invSteps) * chordLen;
      let p = lp + rdLoc * s;
      // Depth slab around origin along eyeFwd
      let zPlane = dot(p, eyeFwd);
      let slab = exp(-zPlane * zPlane * 16.0);
      if (slab < 0.02) { continue; }

      let ex = dot(p, eyeRight) - saccadeX;
      let ey = dot(p, eyeUp) - saccadeY;
      // Classic pointed-almond eye silhouette
      let almondR = length(vec2<f32>(ex * 1.15, ey * 1.95 + abs(ex) * 0.38));
      let ang = atan2(ey, ex);

      // Whipping radial fire filaments licking outward from the iris
      let flameNoise = orcFbm2(vec3<f32>(cos(ang) * 2.2, sin(ang) * 2.2, almondR * 4.5 - t * 2.4 + seed));
      let radialStreaks = orcFbm2(vec3<f32>(ex * 7.5, ey * 4.2, t * 1.6 + zPlane * 4.0));
      let warpedR = almondR + (flameNoise - 0.5) * 0.16;

      // Vertical slit pupil (tapers to razor points at top and bottom!)
      let slitLen = 0.30;
      let yNorm = clamp(abs(ey) / slitLen, 0.0, 1.0);
      let slitProfile = slitHalfW * (1.0 - yNorm * yNorm);
      let inPupil = (1.0 - smoothstep(slitProfile * 0.65, slitProfile * 1.35, abs(ex))) * step(abs(ey), slitLen);
      pupilMask = max(pupilMask, inPupil * smoothstep(0.3, 0.85, slab));

      // Blazing golden-amber inner pupil rim + intricate radial fire iris (zero flat whiteout!)
      let pupilRim = exp(-abs(abs(ex) - slitProfile * 1.42) * 32.0) * (1.0 - smoothstep(slitLen * 0.65, slitLen * 1.15, abs(ey)));

      // Fiery iris + outer corona tongues with rich crimson -> fiery orange -> golden inner streaks
      let irisRing = (1.0 - smoothstep(0.16, 0.66, warpedR)) * (1.0 - inPupil);
      let corona = exp(-max(warpedR - 0.30, 0.0) * 5.6) * (0.42 + 0.72 * flameNoise);

      let heat = clamp(irisRing * (0.28 + 0.54 * radialStreaks) + pupilRim * 0.88 + corona * 0.34, 0.0, 0.88);
      let fireCol = blackbody(heat);
      eyeAccum = eyeAccum + fireCol * (irisRing * 0.96 + pupilRim * 1.38 + corona * 0.68) * slab * (2.3 * invSteps);
    }

    // Dark smoky Mordor volcanic obsidian void around the Eye + subtle ember rim on bevels
    let voidBg = vec3<f32>(0.020, 0.006, 0.004) + bgCol * 0.06;
    let eyeLit = mix(voidBg + eyeAccum * (0.78 + 0.28 * intensity), vec3<f32>(0.003, 0.001, 0.001), pupilMask * 0.98);
    let mordorBevel = smoothstep(0.70, 0.96, edgeMask);
    out.radiance = eyeLit + backGlassSpec * 0.28 + vec3<f32>(1.05, 0.28, 0.04) * fres * 0.26;
    out.shellMix = clarity * (1.0 - mordorBevel * 0.62);
    return out;
  }

  if (mode == 9) {
    // 9. GARGANTUA BLACK HOLE / SINGULARITY (Event Horizon + Warped Relativistic Accretion Disk + Photon Ring!)
    var diskAccum = vec3<f32>(0.0);
    var horizonHit = 0.0;
    let tiltA = 0.34;
    let spinT = t * 1.15 + seed;

    // Slight gravitational ray deflection around the origin
    let bVec = lp - rdLoc * dot(lp, rdLoc);
    let impactParam = length(bVec);
    let photonRing = exp(-sq((impactParam - 0.255) / 0.022));

    for (var i = 1; i <= steps; i = i + 1) {
      let s = (f32(i) * invSteps) * chordLen;
      let p = lp + rdLoc * s;
      // Rotate into tilted black hole disk plane
      let pyz = rot2(p.yz, tiltA);
      let q = vec3<f32>(p.x, pyz.x, pyz.y);
      let r3 = length(q);
      if (r3 < 0.225) {
        horizonHit = 1.0;
        break;
      }

      // Gravitational lensing warps rays passing over/under the singularity toward the disk plane
      let rDisk = length(q.xz);
      let lensPull = 0.14 / max(r3 * r3, 0.08);
      let warpedY = abs(q.y) - smoothstep(0.24, 0.65, r3) * lensPull * 0.18;
      let diskPlane = exp(-abs(warpedY) * 28.0) * smoothstep(0.23, 0.30, rDisk) * (1.0 - smoothstep(0.42, 0.84, rDisk));

      // Upper & lower lensed halo arcs wrapping around the black shadow sphere
      let lensedHalo = exp(-abs(r3 - 0.30) * 18.0) * smoothstep(0.08, 0.28, abs(q.y)) * 0.58;

      let ang = atan2(q.z, q.x);
      let spiral = orcFbm2(vec3<f32>(cos(ang * 2.0 - rDisk * 8.0 + spinT) * 1.8, sin(ang * 2.0 - rDisk * 8.0 + spinT) * 1.8, rDisk * 5.0));
      // Relativistic Doppler beaming: brighter & hotter on approaching (+x) side!
      let doppler = 0.72 + 0.52 * clamp(q.x / max(rDisk, 0.1), -1.0, 1.0);
      let heat = clamp((0.35 + 0.65 * spiral) * doppler * (1.0 - smoothstep(0.26, 0.82, rDisk)), 0.0, 1.0);
      let plasma = mix(blackbody(heat), glow * 1.25, 0.25);

      diskAccum = diskAccum + plasma * (diskPlane * 2.6 + lensedHalo * 1.4) * (0.65 + 0.65 * spiral) * (2.2 * invSteps);
    }

    // Pinpoint deep-space starfield in the outer cosmos glass
    let stVor = orcVoronoi3((lp + rdLoc * 0.85) * 8.5 + vec3<f32>(seed));
    let stars = (1.0 - smoothstep(0.015, 0.065, stVor.x)) * (1.0 - horizonHit) * smoothstep(0.26, 0.42, impactParam);
    let cosmosBg = vec3<f32>(0.008, 0.010, 0.022) + vec3<f32>(0.85, 0.90, 1.0) * stars * 1.35 + bgCol * 0.06;

    let bhCol = mix(cosmosBg, vec3<f32>(0.0), horizonHit) + diskAccum * (0.85 + 0.35 * intensity) + vec3<f32>(1.6, 1.25, 0.75) * photonRing * 1.15;
    out.radiance = bhCol + backGlassSpec * 0.42 + chromaEdge * vec3<f32>(1.0, 0.85, 0.65) * 0.26;
    out.shellMix = clarity;
    return out;
  }

  if (mode == 10) {
    // 10. TEMPEST BOTTLE — VOLUMETRIC THUNDERCLOUDS & INTERNAL LIGHTNING
    var cloudAccum = vec3<f32>(0.0);
    var cloudTrans = 1.0;
    let boltCycle = fract(t * 0.62 + seed * 0.37);
    let flash1 = exp(-sq((boltCycle - 0.18) / 0.028));
    let flash2 = exp(-sq((boltCycle - 0.25) / 0.018)) * 0.85;
    let stormFlash = (flash1 + flash2) * (0.85 + min(agitation, 1.0) * 0.22);
    let boltCenter = vec3<f32>(sin(floor(t * 0.62 + seed) * 3.1) * 0.22, 0.05, cos(floor(t * 0.62 + seed) * 2.7) * 0.22);

    for (var i = 1; i <= steps; i = i + 1) {
      let s = (f32(i) * invSteps) * chordLen;
      let p = lp + rdLoc * s;
      let r = length(p);
      let contain = 1.0 - smoothstep(0.30, 0.95, r);
      let qxz = rot2(p.xz, t * 0.34 + r * 1.6 + seed);
      let q = vec3<f32>(qxz.x, p.y - t * 0.08, qxz.y);
      let cNoise = orcFbm2(q * 2.9 + vec3<f32>(0.0, t * 0.14, seed));
      let cloudD = smoothstep(0.32, 0.76, cNoise) * contain;

      let dBoltCore = length(p - boltCenter);
      let cloudIllum = exp(-dBoltCore * 3.2) * stormFlash;
      let boltPath = abs(p.x - boltCenter.x + (orcNoise3(p * 10.0 + vec3<f32>(t * 3.6)) - 0.5) * 0.22);
      let boltLine = exp(-boltPath * 34.0) * exp(-abs(p.z - boltCenter.z) * 10.0) * (1.0 - smoothstep(0.1, 0.65, abs(p.y))) * (0.28 + stormFlash * 2.4);

      let dStep = cloudD * (3.6 * invSteps);
      let baseCloud = mix(vec3<f32>(0.03, 0.05, 0.09), mix(accent, tint, 0.65), smoothstep(0.35, 0.82, cNoise));
      let litCloud = baseCloud + mix(glow, vec3<f32>(0.82, 0.96, 1.0), 0.55) * (cloudIllum * 2.2 + 0.12);
      let boltCol = mix(glow, vec3<f32>(0.92, 0.98, 1.0), 0.72) * boltLine * (2.6 * invSteps);
      cloudAccum = cloudAccum + cloudTrans * (litCloud * dStep + boltCol);
      cloudTrans = cloudTrans * exp(-dStep * 2.0);
      if (cloudTrans < 0.04) { break; }
    }

    out.radiance = bgCol * (cloudTrans * 0.38) + cloudAccum * (0.85 + 0.32 * intensity) + backGlassSpec * 0.36 + glow * fres * (0.20 + stormFlash * 0.32);
    out.shellMix = clarity;
    return out;
  }

  if (mode == 11) {
    // 11. ABYSSAL DICE CONSTELLATION (Full Abyssal Void vs Subtle Gossamer Abyssal Veil)
    let isVeil = layerId == 39;
    let spin = t * select(0.36, 0.22, isVeil) + seed;
    let rxz0 = rot2(lp.xz, spin);
    let ro1 = vec3<f32>(rxz0.x, lp.y, rxz0.y);
    let rxy0 = rot2(ro1.xy, spin * 0.46);
    let roC = vec3<f32>(rxy0.x, rxy0.y, ro1.z);

    let dxz0 = rot2(rdLoc.xz, spin);
    let rd1 = vec3<f32>(dxz0.x, rdLoc.y, dxz0.y);
    let dxy0 = rot2(rd1.xy, spin * 0.46);
    let rdC = normalize(vec3<f32>(dxy0.x, dxy0.y, rd1.z));

    let sc = select(0.42, 0.39, isVeil);
    let v0 = vec3<f32>(0.0, sc, 0.0);
    let v1 = vec3<f32>(0.0, -sc, 0.0);
    let v2 = vec3<f32>(sc, 0.0, 0.0);
    let v3 = vec3<f32>(-sc, 0.0, 0.0);
    let v4 = vec3<f32>(0.0, 0.0, sc);
    let v5 = vec3<f32>(0.0, 0.0, -sc);
    let v6 = vec3<f32>(0.30, 0.30, 0.30);
    let v7 = vec3<f32>(-0.30, -0.30, 0.30);
    let v8 = vec3<f32>(-0.30, 0.30, -0.30);
    let v9 = vec3<f32>(0.30, -0.30, -0.30);

    let lineSharp = select(3200.0, 6200.0, isVeil);
    var lineGlow = 0.0;
    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v2) * lineSharp);
    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v3) * lineSharp);
    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v4) * lineSharp);
    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v5) * lineSharp);
    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v2) * lineSharp);
    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v3) * lineSharp);
    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v4) * lineSharp);
    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v5) * lineSharp);
    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v2, v4) * lineSharp);
    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v4, v3) * lineSharp);
    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v3, v5) * lineSharp);
    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v5, v2) * lineSharp);
    if (!isVeil) {
      lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v6) * 3800.0) * 0.72;
      lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v6, v2) * 3800.0) * 0.72;
      lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v7) * 3800.0) * 0.72;
      lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v8) * 3800.0) * 0.72;
      lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v9) * 3800.0) * 0.72;
    }

    var starNodes = 0.0;
    var pts = array<vec3<f32>, 10>(v0, v1, v2, v3, v4, v5, v6, v7, v8, v9);
    let nodeCount = select(10i, 6i, isVeil);
    for (var k = 0; k < 10; k = k + 1) {
      if (k >= nodeCount) { break; }
      let pv = pts[k];
      let dVec = (pv - roC) - rdC * max(dot(pv - roC, rdC), 0.0);
      let d2 = dot(dVec, dVec);
      let twk = 0.72 + 0.28 * sin(t * 2.4 + f32(k) * 1.9 + seed);
      starNodes = starNodes + (exp(-d2 * select(1600.0, 2600.0, isVeil)) + exp(-d2 * 260.0) * select(0.28, 0.14, isVeil)) * twk;
    }

    let pFar = roC + rdC * 0.92;
    let stVor = orcVoronoi3(pFar * 8.2 + vec3<f32>(seed));
    let bgStars = (1.0 - smoothstep(0.015, 0.068, stVor.x)) * (0.6 + 0.4 * sin(t * 3.0 + stVor.y * 22.0));
    let nebDust = orcFbm2(pFar * 2.6 + vec3<f32>(0.0, t * 0.06, 0.0));
    let cosmosBg = vec3<f32>(0.008, 0.012, 0.028) + mix(accent * 0.32, tint * 0.75, nebDust) * select(0.45, 0.26, isVeil) + bgCol * 0.06;

    let constGain = select(1.0, 0.48, isVeil);
    let constCol = mix(glow, vec3<f32>(0.86, 0.95, 1.0), 0.55) * lineGlow * (0.95 * constGain)
      + vec3<f32>(0.94, 0.98, 1.0) * starNodes * select(1.15, 0.72, isVeil)
      + mix(glow, vec3<f32>(0.9, 0.94, 1.0), 0.65) * bgStars * select(1.1, 0.68, isVeil);

    out.radiance = cosmosBg + constCol * (0.72 + 0.35 * intensity) + backGlassSpec * 0.36 + glow * fres * select(0.20, 0.12, isVeil);
    out.shellMix = clarity;
    return out;
  }

  if (mode == 12) {
    // 12. WIDOW SILK — 3D SUSPENDED SILVER SPIDERWEB (+ Blood Sigil Crimson Variant!)
    let isCrimson = layerId == 41;
    let webFwd = vLoc;
    let wUpRef = select(gravUp, worldZLoc, abs(dot(gravUp, webFwd)) > 0.92);
    let wRight = normalize(cross(wUpRef, webFwd));
    let wUp = cross(webFwd, wRight);

    var silkTotal = 0.0;
    var dewTotal = 0.0;
    var hourglassTotal = 0.0;
    for (var layerIdx = 0; layerIdx < 2; layerIdx = layerIdx + 1) {
      let zOff = select(-0.14, 0.08, layerIdx == 0);
      let denomW = dot(rdLoc, webFwd);
      if (abs(denomW) > 0.04) {
        let tw = (zOff - dot(lp, webFwd)) / denomW;
        if (tw > 0.02 && tw < chordLen) {
          let p = lp + rdLoc * tw;
          let rotAng = select(0.28 + seed * 0.5, -0.15 + seed * 0.3, layerIdx == 0);
          let uvW = rot2(vec2<f32>(dot(p, wRight), dot(p, wUp)), rotAng);
          let r = length(uvW);
          if (r < 0.72) {
            let a = atan2(uvW.y, uvW.x);
            let spokesN = select(9.0, 12.0, layerIdx == 0);
            let spokeAngle = abs(sin(a * spokesN * 0.5));
            let spokeLine = exp(-spokeAngle * r * 145.0) * smoothstep(0.03, 0.12, r) * (1.0 - smoothstep(0.52, 0.72, r));

            let sector = fract((a / 6.2831853) * spokesN);
            let sag = 1.0 + 0.075 * sin(sector * 3.1415926);
            let ringPhase = fract(r * sag * 8.5);
            let ringDist = abs(ringPhase - 0.5);
            let ringLine = exp(-ringDist * 42.0) * smoothstep(0.06, 0.14, r) * (1.0 - smoothstep(0.48, 0.70, r));

            let nearNode = exp(-spokeAngle * r * 60.0) * exp(-ringDist * 30.0);
            let dropHash = orcHash31(vec3<f32>(floor((a / 6.2831853) * spokesN), floor(r * sag * 8.5), f32(layerIdx) + seed));
            let glint = 0.62 + 0.38 * sin(t * 2.8 + dropHash * 20.0 + fres * 6.0);
            let dew = smoothstep(0.32, 0.78, nearNode) * step(0.54, dropHash) * glint;

            let depthFade = select(0.55, 1.0, layerIdx == 0);
            silkTotal = silkTotal + max(spokeLine * 0.92, ringLine * 0.85) * depthFade;
            dewTotal = dewTotal + dew * depthFade;

            if (isCrimson && layerIdx == 0) {
              // Glowing ruby Black Widow hourglass suspended at the web's center
              let hgY = abs(uvW.y);
              let hgW = 0.015 + hgY * 0.68;
              let hg = (1.0 - smoothstep(hgW * 0.75, hgW + 0.014, abs(uvW.x))) * (1.0 - smoothstep(0.14, 0.17, hgY));
              hourglassTotal = max(hourglassTotal, hg);
            }
          }
        }
      }
    }

    let widowBg = vec3<f32>(0.010, 0.012, 0.020) + bgCol * 0.14;
    let silkCol = mix(vec3<f32>(0.76, 0.84, 0.96), glow, select(0.42, 0.22, isCrimson)) * min(silkTotal, 1.4) * (0.72 + 0.35 * intensity);
    let dewCol = select(vec3<f32>(1.35, 1.42, 1.55), vec3<f32>(1.65, 0.26, 0.34), isCrimson) * min(dewTotal, 1.2) * (0.85 + 0.4 * intensity);
    let hgCol = vec3<f32>(1.85, 0.12, 0.16) * hourglassTotal * (0.75 + 0.25 * sin(t * 3.0)) * (0.8 + 0.3 * intensity);
    out.radiance = widowBg + silkCol + dewCol + hgCol + backGlassSpec * 0.34 + glow * fres * 0.22;
    out.shellMix = clarity;
    return out;
  }

  if (mode == 13) {
    // 13. DRAGON HEART — 3D SPHERE-TRACED BEATING MOLTEN DRAGON HEART + RADIATING ARTERIAL VEINS!
    let beatCycle = fract(t * 0.95 + seed * 0.17);
    let lub = exp(-sq((beatCycle - 0.14) / 0.055));
    let dub = exp(-sq((beatCycle - 0.30) / 0.068)) * 0.74;
    let pulse = lub + dub;
    let heartScale = 0.30 + fillLevel * 0.08 + pulse * 0.062;

    // Face heart silhouette upright toward viewer so its iconic beating core is unmistakable from any angle
    let hFwd = vLoc;
    let hUpRef = select(gravUp, worldZLoc, abs(dot(gravUp, hFwd)) > 0.92);
    let hRight = normalize(cross(hUpRef, hFwd));
    let hUp = cross(hFwd, hRight);

    var heartAccum = vec3<f32>(0.0);
    var arteryAccum = vec3<f32>(0.0);
    var coreHit = 0.0;
    for (var i = 1; i <= steps; i = i + 1) {
      let s = (f32(i) * invSteps) * chordLen;
      let p = lp + rdLoc * s;
      // Local upright cardioid-sculpted organic Dragon Heart SDF
      let hx = dot(p, hRight);
      let hy = dot(p, hUp) + 0.04;
      let hz = dot(p, hFwd);
      let qy = hy - sqrt(abs(hx) + 0.015) * 0.52;
      let heartR = length(vec3<f32>(hx * 1.12, qy * 1.18, hz * 1.45));
      let surfaceNoise = orcFbm2(p * 6.2 - vec3<f32>(0.0, t * 0.45, 0.0)) * 0.045;
      let dHeart = heartR - (heartScale + surfaceNoise);

      if (dHeart < 0.0) {
        coreHit = 1.0;
        let depthIn = clamp(-dHeart / max(heartScale, 0.1), 0.0, 1.0);
        let magFlow = orcFbm2(p * 8.5 + vec3<f32>(0.0, -t * 1.1, seed));
        let heat = clamp(0.28 + depthIn * 0.42 + magFlow * 0.25 + pulse * 0.34, 0.0, 1.0);
        let coreCol = mix(vec3<f32>(1.15, 0.06, 0.02), blackbody(heat), 0.62);
        heartAccum = heartAccum + coreCol * (2.6 * invSteps);
      } else {
        // Branching fiery arterial veins pulsing outward from the Dragon Heart through smoked obsidian!
        let rOut = length(p);
        let aura = exp(-dHeart * 9.5) * (0.45 + 0.85 * pulse);
        let dirP = normalize(p + vec3<f32>(0.0001));
        let veinVor = orcVoronoi3(dirP * 4.2 + vec3<f32>(rOut * 2.2 - t * 0.35, seed, 0.0));
        let vein = (1.0 - smoothstep(0.015, 0.095, veinVor.y)) * exp(-max(dHeart, 0.0) * 3.8) * (0.42 + 0.78 * pulse);
        let smoke = smoothstep(0.35, 0.82, orcFbm2(p * 3.6 + vec3<f32>(0.0, t * 0.16, seed))) * (1.0 - smoothstep(0.30, 0.95, rOut));
        arteryAccum = arteryAccum + (vec3<f32>(1.35, 0.14, 0.04) * aura * 0.72 + blackbody(0.55 + 0.35 * pulse) * vein * 1.55 + vec3<f32>(0.05, 0.012, 0.010) * smoke) * (1.8 * invSteps);
      }
    }

    let obsBg = vec3<f32>(0.014, 0.004, 0.005) + bgCol * 0.06;
    let totalHeart = obsBg + (heartAccum + arteryAccum) * (0.76 + 0.32 * intensity);
    out.radiance = totalHeart + backGlassSpec * 0.34 + vec3<f32>(1.15, 0.18, 0.06) * fres * (0.20 + 0.18 * pulse);
    out.shellMix = clarity;
    return out;
  }

  if (mode == 14) {
    // 14. DEEP SPACE STARDUST — MULTI-DEPTH GALACTIC DUST LANES, MULTI-HUE STARS & GOLDEN STARDUST STREAMS!
    var nebAccum = vec3<f32>(0.0);
    var starAccum = vec3<f32>(0.0);
    let drift = t * 0.14 + seed;
    for (var i = 1; i <= steps; i = i + 1) {
      let frac = f32(i) * invSteps;
      let p = lp + rdLoc * (frac * chordLen);
      let r = length(p);
      let contain = 1.0 - smoothstep(0.32, 0.96, r);

      // Tilted Milky Way galactic dust ribbon twisting slowly in 3D
      let qxz = rot2(p.xz, drift * 0.55 + r * 1.4);
      let q = vec3<f32>(qxz.x, p.y * 1.35 + sin(qxz.x * 3.0 + drift) * 0.14, qxz.y);
      let band = exp(-abs(q.y) * 5.2) * contain;
      let dust1 = orcFbm2(q * 3.0 + vec3<f32>(0.0, t * 0.05, seed));
      let dust2 = orcFbm2(q * 5.8 - vec3<f32>(t * 0.06, 0.0, -seed));
      let cloud = smoothstep(0.32, 0.80, dust1 * 0.65 + dust2 * 0.35) * (0.35 + 0.85 * band);

      // Rich deep-space palette: royal cosmic indigo -> nebula magenta -> teal-cyan -> golden stardust core
      let nebCol1 = mix(vec3<f32>(0.06, 0.10, 0.38), vec3<f32>(0.58, 0.14, 0.62), smoothstep(0.30, 0.78, dust1));
      let nebCol2 = mix(nebCol1, vec3<f32>(0.12, 0.68, 0.92), smoothstep(0.55, 0.88, dust2) * 0.65);
      let goldStream = smoothstep(0.54, 0.86, dust1 * dust2 * 2.1) * band;
      let nebMix = mix(nebCol2, vec3<f32>(1.45, 1.08, 0.48), goldStream * 0.85);
      nebAccum = nebAccum + nebMix * cloud * (1.85 * invSteps);

      // Multi-depth twinkling pinpoint stars + fine golden stardust sparkles
      let sp = p * (6.2 + frac * 3.8) + vec3<f32>(seed * 1.7, -t * 0.04, seed * 0.9);
      let stVor = orcVoronoi3(sp);
      let cellCol = orcHash33(floor(sp));
      let twinkle = 0.52 + 0.48 * sin(t * (2.6 + cellCol.x * 3.2) + cellCol.y * 28.0);
      let star = (1.0 - smoothstep(0.014, 0.072, stVor.x)) * twinkle * contain;
      let starHue = mix(vec3<f32>(0.76, 0.90, 1.0), mix(vec3<f32>(1.0, 0.86, 0.58), vec3<f32>(1.0, 0.62, 0.85), cellCol.z), cellCol.y);
      starAccum = starAccum + starHue * star * (4.2 * invSteps);
    }

    let deepBg = vec3<f32>(0.004, 0.006, 0.018) + bgCol * 0.05;
    out.radiance = deepBg + (nebAccum + starAccum) * (0.78 + 0.35 * intensity) + backGlassSpec * 0.38 + mix(glow, vec3<f32>(0.78, 0.62, 1.0), 0.45) * fres * 0.24;
    out.shellMix = clarity;
    return out;
  }

  if (mode == 15) {
    // 15. SAKURA BLOSSOM — TUMBLING 3D PINK CHERRY-BLOSSOM PETALS & GOLDEN POLLEN IN ROSE-QUARTZ CRYSTAL!
    var petalAccum = vec3<f32>(0.0);
    var petalAlpha = 0.0;
    let fallT = t * 0.30;
    for (var i = 1; i <= steps; i = i + 1) {
      let s = (f32(i) * invSteps) * chordLen;
      let p = lp + rdLoc * s;
      let r = length(p);
      let contain = 1.0 - smoothstep(0.36, 0.96, r);
      // Gentle swirling spring breeze motion
      let driftP = p * 3.4 + vec3<f32>(sin(t * 0.65 + p.y * 3.2) * 0.28, fallT, cos(t * 0.58 + p.x * 3.0) * 0.28) + vec3<f32>(seed);
      let cell = floor(driftP);
      let f = fract(driftP) - vec3<f32>(0.5);
      let rnd = orcHash33(cell);
      let center = (rnd - vec3<f32>(0.5)) * 0.44;
      let d = f - center;
      // Rotate each petal uniquely as it tumbles in 3D
      let pRot = rot2(d.xy, t * (0.9 + rnd.x * 1.4) + rnd.z * 6.28);
      let pTilt = rot2(vec2<f32>(pRot.y, d.z), t * (0.7 + rnd.y) + rnd.x * 6.28);
      // Soft notched teardrop sakura petal silhouette
      let px = pRot.x;
      let py = pTilt.x;
      let pz = pTilt.y;
      let petal2D = length(vec2<f32>(px * 1.35, py * 0.92 + abs(px) * 0.25));
      let thinDisk = 1.0 - smoothstep(0.025, 0.085, abs(pz));
      let petalMask = (1.0 - smoothstep(0.11, 0.21, petal2D)) * thinDisk * step(0.32, rnd.z) * contain;
      let petalCol = mix(vec3<f32>(1.0, 0.58, 0.74), vec3<f32>(1.0, 0.92, 0.96), smoothstep(0.02, 0.18, petal2D));
      // Shimmering golden pollen motes
      let pol = (1.0 - smoothstep(0.015, 0.055, length(d + vec3<f32>(0.18, -0.14, 0.12)))) * contain;
      petalAccum = petalAccum + (petalCol * petalMask * 2.8 + vec3<f32>(1.25, 0.96, 0.45) * pol * 2.4) * invSteps;
      petalAlpha = min(1.0, petalAlpha + petalMask * (1.8 * invSteps));
    }

    let roseGlass = mix(bgCol * vec3<f32>(0.42, 0.26, 0.34), vec3<f32>(0.24, 0.08, 0.15), 0.58);
    out.radiance = roseGlass + petalAccum * (0.85 + 0.30 * intensity) + backGlassSpec * 0.48 + vec3<f32>(1.0, 0.72, 0.86) * fres * 0.28;
    out.shellMix = clarity;
    return out;
  }

  if (mode == 16) {
    // 16. AURORA BOREALIS — UNDULATING 3D EMERALD / CYAN / VIOLET NORTHERN LIGHTS CURTAINS!
    var aurAccum = vec3<f32>(0.0);
    let flowT = t * 0.44 + seed;
    for (var i = 1; i <= steps; i = i + 1) {
      let s = (f32(i) * invSteps) * chordLen;
      let p = lp + rdLoc * s;
      let r = length(p);
      let contain = 1.0 - smoothstep(0.32, 0.96, r);
      // Two sinuous vertical aurora ribbon sheets waving horizontally
      let wave1 = sin(p.x * 4.2 + flowT + orcFbm2(p * 2.4) * 2.6) * 0.26;
      let wave2 = cos(p.z * 3.8 - flowT * 0.8 + p.x * 2.2) * 0.24;
      let sheet1 = exp(-abs(p.z - wave1) * 10.5);
      let sheet2 = exp(-abs(p.x - wave2) * 9.5) * 0.75;
      let rays = 0.55 + 0.45 * sin((p.x + p.z) * 18.0 + flowT * 2.2 + orcNoise3(p * 7.0) * 4.0);
      let vertFade = smoothstep(-0.62, -0.10, p.y) * (1.0 - smoothstep(0.18, 0.70, p.y));
      let curtain = max(sheet1, sheet2) * rays * vertFade * contain;
      // Classic Arctic spectral gradient: bright emerald base -> cyan mid -> royal violet crown
      let hNorm = clamp((p.y + 0.55) / 1.1, 0.0, 1.0);
      let cLow = vec3<f32>(0.10, 1.18, 0.58);
      let cMid = vec3<f32>(0.14, 0.92, 1.15);
      let cTop = vec3<f32>(0.68, 0.24, 1.12);
      let aurCol = mix(mix(cLow, cMid, smoothstep(0.15, 0.58, hNorm)), cTop, smoothstep(0.52, 0.92, hNorm));
      aurAccum = aurAccum + aurCol * curtain * (3.2 * invSteps);
    }

    let stVor = orcVoronoi3((lp + rdLoc * 0.85) * 9.0 + vec3<f32>(seed));
    let arcticStars = (1.0 - smoothstep(0.015, 0.062, stVor.x)) * 0.95;
    let nightBg = vec3<f32>(0.008, 0.016, 0.036) + vec3<f32>(0.82, 0.94, 1.0) * arcticStars + bgCol * 0.06;
    out.radiance = nightBg + aurAccum * (0.78 + 0.34 * intensity) + backGlassSpec * 0.38 + vec3<f32>(0.24, 0.96, 0.78) * fres * 0.24;
    out.shellMix = clarity;
    return out;
  }

  if (mode == 17) {
    // 17. PHOENIX PLUME — SWAYING 3D LUMINOUS GOLDEN-CRIMSON PHOENIX FEATHER + RISING EMBER ASH!
    let pFwd = vLoc;
    let pUpRef = select(gravUp, worldZLoc, abs(dot(gravUp, pFwd)) > 0.92);
    let pRight = normalize(cross(pUpRef, pFwd));
    let pUp = cross(pFwd, pRight);

    var plumeAccum = vec3<f32>(0.0);
    for (var i = 1; i <= steps; i = i + 1) {
      let s = (f32(i) * invSteps) * chordLen;
      let p = lp + rdLoc * s;
      let r = length(p);
      let contain = 1.0 - smoothstep(0.36, 0.96, r);
      let zP = dot(p, pFwd);
      let slab = exp(-zP * zP * 20.0);

      let fx0 = dot(p, pRight);
      let fy = dot(p, pUp);
      // Graceful swaying S-curve quill spine
      let spineX = sin(fy * 4.4 - t * 1.65 + seed) * 0.085 * (fy + 0.5);
      let dx = fx0 - spineX;
      // Feather envelope: narrow quill at bottom, lush flared plume in middle, fiery tapered tip at top
      let plumeW = 0.26 * smoothstep(-0.52, -0.05, fy) * (1.0 - smoothstep(0.08, 0.56, fy));
      let insideEnv = 1.0 - smoothstep(plumeW * 0.55, plumeW + 0.04, abs(dx));
      // Angled fine glowing feather barbs radiating upward from the central rachis
      let barbCoord = (fy - abs(dx) * 1.65) * 44.0 + orcNoise3(p * 6.5 - vec3<f32>(0.0, t * 2.2, 0.0)) * 2.6;
      let barbs = 0.42 + 0.58 * smoothstep(-0.15, 0.72, sin(barbCoord));
      let quill = exp(-abs(dx) * 48.0) * smoothstep(-0.58, -0.45, fy) * (1.0 - smoothstep(0.38, 0.54, fy));
      let feather = max(quill * 1.35, insideEnv * barbs) * slab * contain;

      // Golden-white quill -> fiery amber-orange barbs -> crimson flame tips
      let edgeNorm = clamp(abs(dx) / max(plumeW, 0.04), 0.0, 1.0);
      let heat = clamp(0.92 - edgeNorm * 0.58 + quill * 0.35 + 0.12 * sin(t * 4.2 + fy * 6.0), 0.14, 1.0);
      let featherCol = blackbody(heat);

      // Rising golden phoenix ember sparks around the plume
      let embVor = orcVoronoi3(p * 6.4 - gravUp * (t * 0.65) + vec3<f32>(seed));
      let spark = (1.0 - smoothstep(0.02, 0.085, embVor.x)) * contain;
      plumeAccum = plumeAccum + (featherCol * feather * 3.4 + vec3<f32>(1.5, 0.72, 0.18) * spark * 2.8) * invSteps;
    }

    let warmBg = vec3<f32>(0.024, 0.008, 0.006) + bgCol * 0.08;
    out.radiance = warmBg + plumeAccum * (0.82 + 0.32 * intensity) + backGlassSpec * 0.36 + vec3<f32>(1.25, 0.48, 0.12) * fres * 0.25;
    out.shellMix = clarity;
    return out;
  }

  if (mode == 18) {
    // 18. ABYSSAL JELLYFISH — PULSING TRANSLUCENT NEON-CYAN & MAGENTA DEEP-SEA MEDUSA WITH TRAILING TENTACLES!
    let jFwd = vLoc;
    let jUpRef = select(gravUp, worldZLoc, abs(dot(gravUp, jFwd)) > 0.92);
    let jRight = normalize(cross(jUpRef, jFwd));
    let jUp = cross(jFwd, jRight);

    let swimPhase = t * 1.85 + seed;
    let contract = 0.5 + 0.5 * sin(swimPhase);
    let bobY = sin(swimPhase - 0.8) * 0.065;

    var jellyAccum = vec3<f32>(0.0);
    for (var i = 1; i <= steps; i = i + 1) {
      let s = (f32(i) * invSteps) * chordLen;
      let p = lp + rdLoc * s;
      let r = length(p);
      let contain = 1.0 - smoothstep(0.40, 0.96, r);
      let jx = dot(p, jRight);
      let jy = dot(p, jUp) - bobY;
      let jz = dot(p, jFwd);
      let radXZ = length(vec2<f32>(jx, jz));
      let ang = atan2(jz, jx);

      // Translucent pulsing dome bell (expands & contracts gracefully!)
      let bellW = 0.28 + 0.055 * contract;
      let bellY = jy - 0.10;
      let domeDist = abs(length(vec3<f32>(jx / bellW, max(bellY, -0.02) / 0.22, jz / bellW)) - 1.0);
      let bellShell = exp(-domeDist * 14.0) * smoothstep(-0.04, 0.03, bellY) * (1.0 - smoothstep(0.24, 0.30, bellY));
      let bellFrill = exp(-abs(bellY) * 26.0) * exp(-abs(radXZ - bellW) * 18.0);
      let ribs = 0.55 + 0.45 * cos(ang * 8.0);
      let bellCol = mix(vec3<f32>(0.08, 0.96, 1.25), vec3<f32>(1.22, 0.22, 0.96), smoothstep(0.0, 0.22, bellY) * 0.72 + (1.0 - ribs) * 0.3);

      // Undulating trailing bioluminescent tentacles beneath the bell
      let underBell = smoothstep(-0.56, -0.44, bellY) * (1.0 - smoothstep(-0.05, 0.06, bellY));
      let swayX = sin(bellY * 9.0 + swimPhase) * 0.065;
      let swayZ = cos(bellY * 8.0 + swimPhase * 0.9) * 0.055;
      let tRad = length(vec2<f32>(jx - swayX, jz - swayZ));
      let tAng = atan2(jz - swayZ, jx - swayX);
      let tentRing = exp(-abs(tRad - (0.14 - max(-bellY, 0.0) * 0.12)) * 24.0);
      let tentStrands = pow(0.5 + 0.5 * cos(tAng * 7.0 + bellY * 5.0), 4.0);
      let tentacles = tentRing * tentStrands * underBell;
      let tentCol = mix(vec3<f32>(0.18, 0.92, 1.28), vec3<f32>(1.28, 0.32, 0.88), clamp(-bellY * 2.0, 0.0, 1.0));

      // Tiny deep-sea bioluminescent plankton motes
      let plkVor = orcVoronoi3(p * 7.5 + vec3<f32>(0.0, t * 0.25, seed));
      let plankton = (1.0 - smoothstep(0.015, 0.065, plkVor.x)) * contain;

      jellyAccum = jellyAccum + (bellCol * (bellShell * (0.75 + 0.45 * ribs) + bellFrill * 1.2) * 2.6 + tentCol * tentacles * 3.1 + vec3<f32>(0.35, 1.0, 1.15) * plankton * 1.4) * contain * invSteps;
    }

    let abyssBg = vec3<f32>(0.005, 0.014, 0.032) + bgCol * 0.06;
    out.radiance = abyssBg + jellyAccum * (0.82 + 0.34 * intensity) + backGlassSpec * 0.38 + vec3<f32>(0.16, 0.85, 1.15) * fres * 0.24;
    out.shellMix = clarity;
    return out;
  }
  // @VOL_BODY_END

  return out;
}
// @VOL_SECTION_END

struct LabelVfxResult {
  albedoOverride: vec3<f32>,
  albedoMix: f32,
  emissiveAdd: vec3<f32>,
};

fn evalLabelVfx(
  vfxMode: i32,
  numFill: f32,
  cavityAO: f32,
  ornMask: f32,
  chiselLip: f32,
  lp: vec3<f32>,
  gravUp: vec3<f32>,
  fresnel: f32,
  t: f32,
  numColor: vec3<f32>,
  glowColor: vec3<f32>,
  intensity: f32
) -> LabelVfxResult {
  var res: LabelVfxResult;
  res.albedoOverride = numColor;
  res.albedoMix = 0.0;
  res.emissiveAdd = vec3<f32>(0.0);

  let glyphMask = clamp(numFill + ornMask * 0.55, 0.0, 1.0);
  if (vfxMode <= 0 || (glyphMask + chiselLip) < 0.01) {
    return res;
  }

  // Keep Label VFX tightly locked to crisp carved glyphs & bevel lips (zero outer cavity fog!)
  let boost = clamp(intensity * 0.62, 0.35, 0.95);

  if (vfxMode == 1) {
    // 1. ARCANE PULSE — clean traveling etheric sheen inside carved strokes
    let sweep = 0.5 + 0.5 * sin(dot(lp, vec3<f32>(5.5, 4.2, -3.8)) - t * 3.4);
    let breath = 0.74 + 0.26 * sin(t * 2.2);
    let magicCol = mix(numColor, glowColor, 0.52);
    let highlight = mix(magicCol, vec3<f32>(1.0, 0.97, 0.94), pow(sweep, 5.0) * 0.45);
    res.emissiveAdd = highlight * (numFill * (0.38 + 0.52 * sweep) + ornMask * 0.32 + chiselLip * 0.16) * breath * boost;
  } else if (vfxMode == 2) {
    // 2. MOLTEN EMBER — blackbody magma heat gradient inside carved numerals
    let upCoord = dot(lp, gravUp);
    let emberNoise = orcFbm2(lp * 7.0 - gravUp * (t * 1.4));
    let heat = clamp(0.42 + 0.58 * emberNoise - upCoord * 0.22, 0.0, 1.0);
    let emberCol = blackbody(heat);
    let flicker = 0.84 + 0.16 * sin(t * 8.5 + lp.x * 12.0);
    res.albedoOverride = emberCol;
    res.albedoMix = numFill * 0.58;
    res.emissiveAdd = emberCol * (numFill * 0.82 + ornMask * 0.32 + chiselLip * 0.18) * flicker * boost;
  } else if (vfxMode == 3) {
    // 3. PRISMATIC HOLO — view-reactive iridescent foil shift
    let phase = fresnel * 6.5 + dot(lp, vec3<f32>(4.2, 3.1, 2.7)) + t * 1.25;
    let holo = vec3<f32>(0.55) + 0.45 * cos(vec3<f32>(phase) + vec3<f32>(0.0, 2.094, 4.188));
    let shimmer = 0.75 + 0.25 * sin(dot(lp, vec3<f32>(12.0, -9.0, 7.0)) - t * 3.8);
    res.albedoOverride = mix(numColor, holo, 0.74);
    res.albedoMix = glyphMask * 0.82;
    res.emissiveAdd = holo * (numFill * 0.42 + chiselLip * 0.32 + ornMask * 0.28) * shimmer * boost;
  } else if (vfxMode == 4) {
    // 4. LIGHTNING ARC — crisp plasma surges snapping inside glyph channels
    let nBolt = orcNoise3(lp * 11.0 + vec3<f32>(t * 6.2, -t * 5.0, t * 3.9));
    let arc = pow(1.0 - smoothstep(0.0, 0.20, abs(nBolt - 0.5)), 2.5);
    let surge = smoothstep(0.48, 0.95, sin(t * 7.2 + lp.y * 8.0) * 0.5 + 0.5);
    let boltCol = mix(vec3<f32>(0.32, 0.84, 1.0), vec3<f32>(0.96, 0.99, 1.0), arc);
    res.emissiveAdd = mix(glowColor, boltCol, 0.75) * (numFill * (0.28 + 1.25 * arc * surge) + chiselLip * 0.45 * arc) * boost;
  } else if (vfxMode == 5) {
    // 5. VOID SHIMMER — sleek ultraviolet abyssal pulse strictly inside glyphs
    let ripple = sin(length(lp.xy) * 14.0 - t * 3.2 + orcFbm2(lp * 4.8) * 4.5) * 0.5 + 0.5;
    let voidOuter = mix(vec3<f32>(0.58, 0.14, 1.0), glowColor, 0.52);
    let voidCore = vec3<f32>(0.10, 0.03, 0.22);
    res.albedoOverride = mix(voidCore, voidOuter, ripple * 0.65);
    res.albedoMix = numFill * 0.48;
    res.emissiveAdd = voidOuter * (numFill * (0.34 + 0.62 * ripple) + chiselLip * 0.38 + ornMask * 0.32) * boost;
  }

  return res;
}

struct OrcSurfaceResult {
  albedo: vec3<f32>,
  emissive: vec3<f32>,
  roughDelta: f32,
  metalDelta: f32,
  inkGlowWeight: f32,
  inkMetalHint: f32,
};

fn evalOrcSurfaceLayer(
  layerId: i32,
  lp: vec3<f32>,
  ln: vec3<f32>,
  edgeMask: f32,
  fresnel: f32,
  t: f32,
  tint: vec3<f32>,
  accent: vec3<f32>,
  glow: vec3<f32>,
  intensity: f32,
  params: vec4<f32>
) -> OrcSurfaceResult {
  var res: OrcSurfaceResult;
  res.albedo = tint;
  res.emissive = vec3<f32>(0.0);
  res.roughDelta = 0.0;
  res.metalDelta = 0.0;
  res.inkGlowWeight = 0.0;
  res.inkMetalHint = 0.15;

  let p0 = max(params.x, 0.25);
  let p1 = params.y;
  let fr = max(fresnel, 0.0001);

  // @SURF_BODY_START
  if (layerId == 0) {
    let grain = orcFbm(lp * 5.0);
    res.albedo = mix(tint, accent, grain * 0.25 + edgeMask * 0.16);
  } else if (layerId == 1) {
    let n1 = orcFbm(lp * p0 + vec3<f32>(0.0, t * (0.16 + p1 * 0.35), 0.0));
    let artery = 1.0 - smoothstep(0.02, 0.14, abs(n1 - 0.5));
    let pulse = 0.72 + 0.28 * sin(t * 2.1 + lp.y * 3.5);
    res.albedo = mix(accent * 0.45, tint * 0.72, smoothstep(0.22, 0.85, n1));
    res.emissive = glow * (artery * 0.52 + pow(fr, 2.4) * 0.25) * pulse * intensity * 0.45;
    res.inkMetalHint = 0.72;
    res.inkGlowWeight = 0.22;
  } else if (layerId == 2) {
    let vor = orcVoronoi3(lp * p0);
    let facetEdge = 1.0 - smoothstep(0.015, 0.09, vor.y);
    let shimmer = 0.5 + 0.5 * sin(t * 1.8 + vor.x * 12.0 + lp.x * 4.0);
    res.albedo = mix(accent * 0.5, tint * 0.78, smoothstep(0.1, 0.8, vor.x));
    res.emissive = glow * (facetEdge * 0.68 + pow(fr, 2.2) * 0.42 + shimmer * 0.1) * intensity * 0.5;
    res.inkMetalHint = 0.62;
    res.inkGlowWeight = 0.32;
  } else if (layerId == 3) {
    // FROST — Clear glacial ice centers melting into feathered matte crystalline hoarfrost rime on bevels
    let gFrostA = orcGyroid3(lp * (p0 * 1.65) + vec3<f32>(0.5, -0.3, 0.8)) * 0.34 + 0.5;
    let gFrostB = orcGyroid3(lp * (p0 * 4.2) + vec3<f32>(gFrostA * 1.4)) * 0.34 + 0.5;
    let rimeField = gFrostA * 0.58 + gFrostB * 0.42;
    let hoarRime = smoothstep(0.36, 0.88, edgeMask * 0.78 + rimeField * 0.38);
    let iceCrystalGlint = pow(smoothstep(0.76, 0.98, gFrostB), 3.0) * (0.45 + 0.55 * hoarRime);
    let clearIce = mix(tint * 0.65, vec3<f32>(0.55, 0.84, 0.98), 0.42);
    let whiteRime = vec3<f32>(0.90, 0.96, 1.0);
    res.albedo = mix(clearIce, whiteRime, hoarRime * 0.86);
    res.roughDelta = hoarRime * 0.42 - (1.0 - hoarRime) * 0.06;
    res.emissive = (glow * (pow(fr, 2.2) * 0.38 + hoarRime * 0.14) + vec3<f32>(0.92, 0.98, 1.0) * iceCrystalGlint * 0.65) * intensity * 0.48;
    res.inkMetalHint = 0.25;
  } else if (layerId == 4) {
    let w1 = orcGyroid3(lp * 3.8 + vec3<f32>(t * 0.35, -t * 0.28, t * 0.22)) * 0.34 + 0.5;
    let w2 = orcGyroid3(lp * 6.8 - vec3<f32>(t * 0.2, t * 0.4, -t * 0.15)) * 0.34 + 0.5;
    let wisp = smoothstep(0.35, 0.78, w1 * 0.6 + w2 * 0.4 + p0 * 0.18);
    res.albedo = mix(accent * 0.55, tint * 0.72, wisp);
    res.emissive = glow * (pow(fr, 1.9) * 0.72 + wisp * 0.25) * intensity * 0.5;
    res.inkGlowWeight = 0.35;
  } else if (layerId == 5) {
    // RUNESTONE — Clean matte carved Norse temple slate with warm mineral strata & crisp hairline face frame (ZERO polka-dots!)
    let slate = orcFbm(lp * 6.4);
    let strata = orcFbm2(vec3<f32>(lp.x * 2.8, lp.y * 10.5, lp.z * 2.8));
    let microPore = orcNoise3(lp * 18.0);
    let frameLine = 1.0 - smoothstep(0.008, 0.032, abs(edgeMask - 0.40));
    let bevelWear = smoothstep(0.55, 0.94, edgeMask);
    let stoneBase = mix(accent * 0.72, tint * 0.96, slate * 0.62 + strata * 0.26 + microPore * 0.12);
    let warmMineral = mix(stoneBase, vec3<f32>(0.38, 0.34, 0.28), smoothstep(0.62, 0.88, strata) * 0.24);
    res.albedo = mix(warmMineral, warmMineral * 1.16, bevelWear * 0.28);
    res.albedo = mix(res.albedo, accent * 0.38, frameLine * 0.72);
    res.roughDelta = -frameLine * 0.18;
    let charge = 0.76 + 0.24 * sin(t * 1.7 + lp.y * 2.2);
    res.emissive = glow * frameLine * charge * intensity * 0.58;
    res.inkGlowWeight = 0.78;
  } else if (layerId == 6) {
    // SPECTRAL DAGGER — Ultra-fast analytical Gyroid rippled quenched astral steel (zero FBM!)
    let gBlade = orcGyroid3(lp * 4.2 + vec3<f32>(0.0, t * 0.25, 0.0));
    let ripple = sin(lp.x * p0 * 2.8 + gBlade * 3.2 + t * 0.55) * 0.5 + 0.5;
    res.albedo = mix(accent * 0.65, tint * 0.88, ripple);
    res.emissive = glow * (pow(fr, 2.0) * 0.78 + edgeMask * 0.24) * intensity * 0.48;
    res.inkMetalHint = 0.5;
  } else if (layerId == 7) {
    // SHADOW — Light-devouring matte-velvet living umbral shadow with slow creeping dark ink & whisper penumbra
    let inkA = orcGyroid3(lp * 3.8 + vec3<f32>(t * 0.18, -t * 0.24, t * 0.12)) * 0.34 + 0.5;
    let inkB = orcGyroid3(lp * 7.6 - vec3<f32>(t * 0.14, t * 0.20, inkA * 1.6)) * 0.34 + 0.5;
    let umbra = smoothstep(0.28, 0.82, inkA * 0.58 + inkB * 0.42);
    res.albedo = mix(vec3<f32>(0.002, 0.002, 0.004), vec3<f32>(0.022, 0.024, 0.036), umbra * 0.65);
    res.roughDelta = mix(0.22, 0.06, umbra);
    res.metalDelta = -0.02;
    res.emissive = glow * pow(fr, 3.6) * (0.14 + 0.18 * umbra) * intensity * 0.45;
    res.inkGlowWeight = 0.18;
  } else if (layerId == 8) {
    // RUSTED IRON — High-contrast brushed forged gunmetal steel vs broad organic asymmetric matte terracotta rust oxidation
    let brush = orcNoise3(vec3<f32>(lp.x * 16.0, lp.y * 3.2, lp.z * 16.0));
    let forge = orcFbm2(lp * 4.5);
    let rustPatch = orcFbm2(lp * (p0 * 0.46) + vec3<f32>(2.4, -1.7, 3.1));
    let pitVor = orcVoronoi3(lp * (p0 * 0.62));
    // Edge corrosion only appears where oxidation patches already reach the bevel (zero uniform orange edge outlines!)
    let edgeRust = smoothstep(0.58, 0.96, edgeMask) * 0.20 * smoothstep(0.34, 0.74, rustPatch);
    let rustField = rustPatch * 0.74 + (1.0 - pitVor.x) * 0.26 + edgeRust;
    let rustMask = smoothstep(0.49, 0.65, rustField);
    let steelCol = mix(vec3<f32>(0.24, 0.27, 0.32), vec3<f32>(0.54, 0.58, 0.64), brush * 0.42 + forge * 0.58);
    let rustCol = mix(vec3<f32>(0.32, 0.10, 0.03), vec3<f32>(0.74, 0.27, 0.06), orcFbm2(lp * 7.5));
    res.albedo = mix(steelCol, rustCol, rustMask);
    res.metalDelta = mix(0.06, -0.94, rustMask);
    res.roughDelta = mix(-0.04, 0.70, rustMask);
    res.inkMetalHint = 0.18;
  } else if (layerId == 9) {
    // MAGMA — ~85% realistic dark porous matte volcanic basalt + sparse deep recessed ember fissures (APPROVED)
    let vor = evalMagmaBasalt(lp, p0, t);
    let crackW = mix(0.022, 0.048, clamp(p1, 0.0, 1.0));
    let crack = 1.0 - smoothstep(0.006, crackW, vor.y);
    let hotCore = 1.0 - smoothstep(0.002, crackW * 0.42, vor.y);
    let basalt = orcFbm(lp * 7.5);
    let pores = orcNoise3(lp * 14.0);
    let charCol = mix(vec3<f32>(0.024, 0.022, 0.024), mix(accent * 0.42, tint * 0.68, basalt), 0.78);
    res.albedo = mix(charCol, charCol * 1.32, pores * 0.28 + smoothstep(0.62, 1.0, edgeMask) * 0.14);
    res.roughDelta = mix(0.06, -0.32, crack);
    let flow = 0.76 + 0.24 * sin(t * 1.5 + vor.x * 8.0 + lp.y * 2.5);
    let lavaTemp = clamp(0.16 + hotCore * 0.56 * flow, 0.0, 0.74);
    res.emissive = blackbody(lavaTemp) * crack * (0.62 + 0.28 * intensity);
    res.inkGlowWeight = 0.52;
  } else if (layerId == 10) {
    // GILDED — Pure solid satin-brushed 24k royal bullion gold with subtle antique-bronze bevel patina (ZERO blotchy UV artifacts!)
    let satinBrush = orcNoise3(vec3<f32>(lp.x * 24.0, lp.y * 5.0, lp.z * 24.0));
    let castHammer = orcFbm2(lp * (p0 * 1.2));
    let patinaMask = smoothstep(0.42, 0.85, edgeMask) * 0.26 + (1.0 - castHammer) * 0.14;
    let pureGold = mix(vec3<f32>(0.90, 0.68, 0.22), vec3<f32>(1.04, 0.86, 0.42), satinBrush * 0.45 + castHammer * 0.55);
    let antiqueBronze = mix(accent * 1.15, vec3<f32>(0.48, 0.30, 0.08), 0.55);
    res.albedo = mix(pureGold, antiqueBronze, clamp(patinaMask, 0.0, 0.42));
    res.metalDelta = 0.02;
    res.roughDelta = (satinBrush - 0.5) * 0.05 + patinaMask * 0.08;
    res.emissive = glow * pow(fr, 3.2) * 0.10 * intensity;
    res.inkMetalHint = 0.08;
  } else if (layerId == 11) {
    // GILDED CLOCKWORK — Clean brushed champagne-brass horological watch bezel
    let brush = orcNoise3(vec3<f32>(lp.x * 28.0, lp.y * 5.0, lp.z * 28.0));
    let bezelGold = mix(vec3<f32>(0.42, 0.30, 0.12), tint * 1.08, 0.48 + 0.52 * brush);
    let darkBezel = mix(vec3<f32>(0.08, 0.09, 0.11), bezelGold, smoothstep(0.46, 0.78, edgeMask));
    res.albedo = darkBezel;
    res.roughDelta = (brush - 0.5) * 0.10;
    res.emissive = glow * smoothstep(0.68, 0.98, edgeMask) * fr * 0.16 * intensity;
    res.inkMetalHint = 0.88;
  } else if (layerId == 12) {
    // NECROTIC OOZE — Crystal-clear glass vial rim with subtle emerald reflection
    let oil = orcFbm2(lp * p0 + vec3<f32>(0.0, -t * 0.18, 0.0));
    res.albedo = mix(vec3<f32>(0.04, 0.12, 0.06), tint * 0.92, 0.35 + 0.55 * oil);
    res.emissive = glow * pow(fr, 2.8) * 0.24 * intensity;
    res.inkGlowWeight = 0.35;
  } else if (layerId == 13) {
    // ABYSSAL VOID — Deep midnight-indigo cosmic glass shell framing the 3D dice constellation
    let cosmic = orcFbm2(lp * 4.5 + vec3<f32>(t * 0.05, 0.0, -t * 0.05));
    res.albedo = mix(tint, accent * 0.75, cosmic * 0.45 + edgeMask * 0.25);
    res.emissive = glow * (pow(fr, 2.8) * 0.32 + smoothstep(0.76, 1.0, edgeMask) * 0.16) * intensity * 0.55;
    res.inkGlowWeight = 0.48;
  } else if (layerId == 14) {
    // ANTIQUE BONE — High-contrast bleached skeletal ivory vs deep dark-umber marrow patina + crisp branching Voronoi fractures!
    let grain = orcFbm2(vec3<f32>(lp.x * 4.2, lp.y * (p0 * 1.15), lp.z * 4.2));
    let marrowPore = smoothstep(0.68, 0.90, orcNoise3(lp * 22.0));
    let jointPatina = smoothstep(0.44, 0.92, edgeMask) * (0.52 + 0.48 * orcFbm2(lp * 5.2));
    // Crisp dark branching Voronoi skeletal stress cracks
    let vorC = orcVoronoi3(lp * (p0 * 0.58) + vec3<f32>(1.4, -2.2, 0.9));
    let crackGate = smoothstep(0.38, 0.72, orcFbm2(lp * 2.2 + vec3<f32>(3.7, 1.1, -2.4)));
    let fracture = (1.0 - smoothstep(0.008, 0.042, vorC.y)) * crackGate;
    let ivory = mix(vec3<f32>(0.86, 0.80, 0.67), vec3<f32>(0.97, 0.94, 0.85), grain * 0.78 + 0.22);
    let umber = mix(vec3<f32>(0.24, 0.16, 0.09), accent * 0.88, 0.45);
    var col = mix(ivory, umber, clamp(jointPatina * 0.72 + marrowPore * 0.24, 0.0, 0.82));
    col = mix(col, vec3<f32>(0.11, 0.07, 0.04), fracture * 0.88);
    res.albedo = col;
    res.roughDelta = fracture * 0.18 + jointPatina * 0.12 + marrowPore * 0.10;
    res.inkMetalHint = 0.04;
  } else if (layerId == 15) {
    // FOREST FUNGAL — Bold dark mossy bark + lush emerald moss + glowing turquoise toadstool caps & luminous cyan mycelium!
    let fg = evalFungalSurface(lp, ln, p0);
    let capBody = fg.x;
    let gillsSpot = fg.y;
    let moss = fg.z;
    let myc = fg.w;
    let barkN = orcFbm2(lp * 8.5);
    let barkCol = mix(vec3<f32>(0.08, 0.06, 0.045), tint * 0.95, barkN);
    let mossCol = mix(vec3<f32>(0.06, 0.22, 0.08), vec3<f32>(0.14, 0.38, 0.14), orcNoise3(lp * 14.0));
    let capCol = mix(vec3<f32>(0.06, 0.56, 0.58), vec3<f32>(0.32, 0.96, 0.90), clamp(capBody + gillsSpot * 0.4, 0.0, 1.0));
    var col = mix(barkCol, mossCol, moss * 0.88);
    col = mix(col, vec3<f32>(0.03, 0.20, 0.22), clamp(gillsSpot, 0.0, 1.0) * 0.55);
    col = mix(col, capCol, clamp(capBody * 0.95, 0.0, 1.0));
    res.albedo = col;
    res.roughDelta = mix(0.06, -0.24, capBody);
    let breathe = 0.76 + 0.24 * sin(t * 1.9 + lp.y * 3.0);
    res.emissive = mix(glow, vec3<f32>(0.18, 0.96, 0.92), 0.5) * (capBody * 0.62 + myc * 0.95) * breathe * intensity * 0.82;
    res.inkGlowWeight = 0.55;
  } else if (layerId == 16) {
    // CORRUPTED WOOD — Seamless 3D gnarled dark oak rings + organic elongated violet-glowing bark fissures!
    let wg = evalWoodGrain(lp, ln, p0);
    let rings = wg.x;
    let fiber = wg.y;
    let crack = wg.z;
    let darkOak = mix(vec3<f32>(0.065, 0.042, 0.026), mix(tint * 1.15, vec3<f32>(0.26, 0.17, 0.10), 0.45), rings * 0.72 + fiber * 0.28);
    res.albedo = mix(darkOak, accent * 0.58, crack * 0.85);
    res.roughDelta = mix(0.04, -0.26, crack);
    let seep = 0.78 + 0.22 * sin(t * 2.1 + lp.y * 3.6);
    res.emissive = glow * crack * seep * intensity * 1.08;
    res.inkGlowWeight = 0.52;
  } else if (layerId == 17) {
    let starPos = lp * (p0 * 2.2) + ln * (p1 * 0.6);
    let nNeb = orcFbm(lp * 2.8 + vec3<f32>(t * 0.08, -t * 0.05, 0.0));
    let cellId = floor(starPos);
    let cellF = fract(starPos) - vec3<f32>(0.5);
    let rnd = orcHash33(cellId);
    let starD = length(cellF - (rnd - vec3<f32>(0.5)) * 0.55);
    let twinkle = 0.55 + 0.45 * sin(t * 3.5 + rnd.x * 24.0);
    let star = (1.0 - smoothstep(0.04, 0.14, starD)) * step(0.68, rnd.z) * twinkle;
    res.albedo = mix(tint, accent, nNeb);
    res.emissive = (accent * nNeb * 0.55 + glow * (star * 2.3 + fr * 0.6)) * intensity * 0.78;
    res.inkMetalHint = 0.88;
  } else if (layerId == 18) {
    let vor = orcVoronoi3(lp * p0);
    let seam = 1.0 - smoothstep(0.015, max(0.05, p1 * 0.32), vor.y);
    let flake = orcFbm(lp * 10.0);
    res.albedo = mix(mix(tint, accent, flake * 0.35), glow, seam);
    res.roughDelta = -seam * 0.16;
    res.metalDelta = seam * 0.55;
    res.emissive = glow * (seam * 0.48 + edgeMask * 0.08) * intensity;
    res.inkMetalHint = 0.92;
  } else if (layerId == 19) {
    // OPAL PRISM — Seamless milky Australian Fire Opal + Optical Thin-Film Iridescence (ZERO voxel seams!)
    let gWarp = orcGyroid3(lp * (p0 * 0.75) + vec3<f32>(0.4, -0.3, 0.7));
    let gFireA = orcGyroid3(lp * (p0 * 1.35) + vec3<f32>(gWarp * 0.9, t * 0.08, -gWarp * 0.7)) * 0.34 + 0.5;
    let gFireB = orcGyroid3(lp * (p0 * 2.45) - vec3<f32>(gFireA * 1.3, 0.0, t * 0.06)) * 0.34 + 0.5;
    let cosV = clamp(1.0 - pow(clamp(fr, 0.0, 1.0), 0.45), 0.0, 1.0);
    let iridPhase = gWarp * 0.48 + gFireA * 0.75 + dot(ln, vec3<f32>(0.35, 0.55, 0.25)) * 0.42 + t * 0.04;
    let opalSpectrum = evalThinFilmIrid(cosV, iridPhase);
    let flashMask = smoothstep(0.32, 0.86, gFireA * 0.55 + gFireB * 0.45) * (0.62 + 0.38 * clamp(p1, 0.0, 1.0));
    let milkyBase = mix(tint * 0.96, vec3<f32>(0.88, 0.93, 0.98), 0.36 + fr * 0.28);
    res.albedo = mix(milkyBase, opalSpectrum * 1.18, clamp(flashMask * 0.85 + fr * 0.32, 0.0, 0.96));
    res.roughDelta = -0.02;
    res.emissive = opalSpectrum * (flashMask * 0.56 + pow(fr, 1.8) * 0.42) * intensity * 0.72;
    res.inkMetalHint = 0.28;
  } else if (layerId == 20 || layerId == 40) {
    // LIQUID MERCURY & NEON QUICKSILVER — Ultra-reflective mirror-chrome quicksilver with animated fluid wave sheen!
    let w1 = sin(lp.x * p0 * 2.1 + lp.z * p0 * 1.5 - t * 2.4) * 0.5 + 0.5;
    let w2 = cos(lp.y * p0 * 1.8 - lp.x * p0 * 1.4 + t * 1.9) * 0.5 + 0.5;
    let flow = mix(w1, w2, 0.5);
    res.albedo = mix(vec3<f32>(0.78, 0.83, 0.90), vec3<f32>(0.97, 0.98, 1.0), 0.55 + 0.45 * flow);
    res.roughDelta = -0.015 + (1.0 - flow) * 0.022;
    res.metalDelta = 0.0;
    res.emissive = select(vec3<f32>(0.0), glow * pow(fr, 3.0) * 0.18 * intensity, layerId == 40);
    res.inkMetalHint = select(0.06, 0.45, layerId == 40);
    res.inkGlowWeight = select(0.0, 0.52, layerId == 40);
  } else if (layerId == 21) {
    let cloud = orcFbm(lp * p0 + vec3<f32>(0.4, -0.2, 0.7));
    let vein = 1.0 - smoothstep(0.03, 0.16, abs(orcFbm(lp * (p0 * 1.5)) - 0.52));
    let paleJade = mix(tint, vec3<f32>(0.74, 0.93, 0.82), 0.55);
    res.albedo = mix(accent, mix(tint, paleJade, vein * 0.65), 0.35 + 0.65 * cloud);
    res.roughDelta = vein * 0.08;
    res.emissive = glow * (pow(fr, 1.8) * 0.52 + (1.0 - cloud) * 0.16) * p1 * intensity;
    res.inkMetalHint = 0.88;
  } else if (layerId == 22) {
    let warp = orcFbm(lp * 3.2) * 1.65;
    let bands = sin((lp.x * 2.2 + lp.y * 1.5 + lp.z * 1.8 + warp) * p0) * 0.5 + 0.5;
    let sharpBand = smoothstep(0.22, 0.78, bands);
    res.albedo = mix(accent, tint, mix(0.25, 1.0, sharpBand * p1 + (1.0 - p1) * 0.5));
    res.roughDelta = (1.0 - sharpBand) * 0.18;
    res.metalDelta = (sharpBand - 0.5) * 0.14;
    res.emissive = glow * pow(fr, 2.5) * 0.35 * intensity;
    res.inkMetalHint = 0.82;
  } else if (layerId == 23) {
    let polyp = orcVoronoi3(lp * p0);
    let ring = smoothstep(0.18, 0.42, polyp.x) * (1.0 - smoothstep(0.42, 0.62, polyp.x));
    let rock = orcFbm(lp * 7.0);
    let pulse = 0.62 + 0.38 * sin(t * 2.2 + polyp.x * 9.0 + lp.y * 4.0);
    let cyanTint = vec3<f32>(0.12, 0.92, 0.88);
    let coralCol = mix(glow, cyanTint, smoothstep(0.35, 0.72, rock));
    res.albedo = mix(accent, tint, rock * 0.85);
    res.roughDelta = -ring * 0.35;
    res.emissive = coralCol * (ring * 1.1 + pow(fr, 2.4) * 0.3) * pulse * p1 * intensity;
    res.inkGlowWeight = 0.72;
  } else if (layerId == 24) {
    let depthN = orcFbm(lp * p0 + vec3<f32>(0.0, t * 0.04, 0.0));
    let incl = orcVoronoi3(lp * (p0 * 1.4));
    let fleck = 1.0 - smoothstep(0.05, 0.18, incl.x);
    res.albedo = mix(accent * 0.6, tint * 0.92, smoothstep(0.18, 0.85, depthN)) * (1.0 - fleck * 0.65);
    res.emissive = glow * (pow(max(1.0 - fr, 0.001), 1.4) * 0.35 + depthN * 0.25 + fr * 0.32) * (1.0 - fleck * 0.75) * p1 * intensity;
    res.inkMetalHint = 0.65;
  } else if (layerId == 25) {
    let swirl = orcFbm(lp * p0 + vec3<f32>(orcFbm(lp * 2.1)));
    let cobaltBand = smoothstep(0.56, 0.78, swirl);
    let craze = orcVoronoi3(lp * (p0 * 1.9));
    let crackle = (1.0 - smoothstep(0.01, 0.05, craze.y)) * p1;
    res.albedo = mix(tint, accent, cobaltBand * 0.85);
    res.albedo = mix(res.albedo, accent * 0.55, crackle * 0.42);
    res.roughDelta = crackle * 0.24;
    res.inkMetalHint = 0.1;
  } else if (layerId == 26) {
    let g = abs(fract(lp * (p0 * 0.55) + vec3<f32>(0.5)) - vec3<f32>(0.5));
    let traceX = 1.0 - smoothstep(0.015, 0.042, min(g.x, g.y));
    let traceZ = 1.0 - smoothstep(0.015, 0.042, min(g.y, g.z));
    let trace = max(traceX, traceZ) * smoothstep(0.36, 0.64, orcFbm(lp * 2.4));
    let packet = 0.55 + 0.45 * sin((lp.x + lp.y + lp.z) * 10.0 - t * (3.5 + p1 * 3.0));
    let carbon = orcFbm(lp * 12.0);
    res.albedo = mix(accent, tint, 0.4 + 0.6 * carbon);
    res.roughDelta = -trace * 0.25;
    res.emissive = glow * (trace * (0.65 + 0.75 * packet) + edgeMask * 0.12) * intensity * 0.8;
    res.inkGlowWeight = 0.82;
  } else if (layerId == 27) {
    let w = orcFbm(lp * p0) * 2.4;
    let v1 = abs(sin((lp.x * 1.9 + lp.y * 1.1 + w) * 2.2));
    let slateVein = 1.0 - smoothstep(0.02, 0.22, v1);
    let v2 = abs(sin((lp.z * 2.3 - lp.y * 1.4 + w * 1.2) * 2.6));
    let crimsonVein = (1.0 - smoothstep(0.01, 0.12, v2)) * p1;
    res.albedo = mix(tint, tint * 0.68, slateVein * 0.42);
    res.albedo = mix(res.albedo, accent, crimsonVein * 0.92);
    res.roughDelta = crimsonVein * 0.08;
    res.inkMetalHint = 0.15;
  } else if (layerId == 28) {
    let flame = orcFbm(lp * p0 + vec3<f32>(0.0, t * 0.45, t * 0.25));
    let corona = pow(fr, 1.55) * (0.65 + 0.55 * flame);
    res.albedo = mix(tint, accent, flame * 0.45 + edgeMask * 0.2);
    let plasma = mix(glow, vec3<f32>(1.0, 0.9, 0.52), smoothstep(0.45, 0.92, corona));
    res.emissive = plasma * (corona * 1.35 + edgeMask * 0.24 * flame) * p1 * intensity;
    res.inkGlowWeight = 0.55;
    res.inkMetalHint = 0.85;
  } else if (layerId == 29) {
    // 29. EYE OF SAURON — Mordor forged obsidian frame + subtle fiery Black Speech bevel rim
    let forge = orcFbm2(lp * 11.0);
    let rimFire = smoothstep(0.72, 0.99, edgeMask) * (0.55 + 0.45 * sin(t * 3.0 + lp.y * 8.0 + forge * 6.0));
    res.albedo = mix(accent * 0.28, tint * 0.52, forge * 0.75 + edgeMask * 0.25);
    res.roughDelta = (1.0 - edgeMask) * 0.10;
    res.emissive = blackbody(0.38 + 0.34 * rimFire) * rimFire * 0.58 * intensity;
    res.inkGlowWeight = 0.62;
    res.inkMetalHint = 0.78;
  } else if (layerId == 30) {
    // 30. SINGULARITY (BLACK HOLE) — Deep-space dark optical prism with golden photon rim
    let dust = orcFbm2(lp * 7.5 + vec3<f32>(t * 0.08, 0.0, -t * 0.06));
    res.albedo = mix(accent * 0.4, tint * 0.75, dust * 0.6 + edgeMask * 0.3);
    res.emissive = glow * (smoothstep(0.76, 1.0, edgeMask) * 0.42 + pow(fr, 2.8) * 0.35) * intensity;
    res.inkMetalHint = 0.85;
    res.inkGlowWeight = 0.38;
  } else if (layerId == 31) {
    // 31. TEMPEST BOTTLE (STORM CORE) — 100% seamless smoked storm-glass (ZERO bevel-only teal streaks!)
    res.albedo = mix(accent * 0.55, tint * 0.78, 0.48);
    res.emissive = glow * pow(fr, 2.6) * 0.16 * intensity;
    res.inkGlowWeight = 0.48;
    res.inkMetalHint = 0.42;
  } else if (layerId == 32) {
    // 32. DRAGON HEART — Sleek smoked volcanic obsidian glass shell framing the beating 3D Dragon Heart!
    res.albedo = mix(accent * 0.45, tint * 0.78, 0.52);
    res.emissive = glow * pow(fr, 2.8) * 0.22 * intensity;
    res.inkGlowWeight = 0.48;
    res.inkMetalHint = 0.78;
  } else if (layerId == 33) {
    // 33. MANA ELIXIR — Crystal-clear watery cobalt alchemy glass
    let rim = smoothstep(0.68, 0.98, edgeMask);
    res.albedo = mix(accent * 0.45, tint * 0.85, 0.55 + rim * 0.35);
    res.emissive = glow * (pow(fr, 2.6) * 0.38 + rim * 0.22) * intensity;
    res.inkGlowWeight = 0.35;
    res.inkMetalHint = 0.65;
  } else if (layerId == 34) {
    // 34. VENOM VIAL — Heavy syrupy neon-acid alchemy glass
    let rim = smoothstep(0.66, 0.98, edgeMask);
    let toxin = orcFbm2(lp * 4.5 - vec3<f32>(0.0, t * 0.25, 0.0));
    res.albedo = mix(accent * 0.42, tint * 0.75, 0.45 + toxin * 0.35);
    res.emissive = glow * (pow(fr, 2.3) * 0.44 + rim * 0.28) * intensity;
    res.inkGlowWeight = 0.55;
    res.inkMetalHint = 0.32;
  } else if (layerId == 35) {
    // 35. FAEWILD SPORE — Luminous emerald-teal mist glass (APPROVED — untouched!)
    let moss = orcFbm(lp * 5.0);
    let myc = orcVoronoi3(lp * p0);
    let web = 1.0 - smoothstep(0.02, 0.11, myc.y);
    let breathe = 0.68 + 0.32 * sin(t * 1.9 + lp.x * 3.0);
    res.albedo = mix(accent, tint, moss);
    res.emissive = glow * (web * 0.88 + pow(fr, 2.3) * 0.25) * breathe * intensity * 0.85;
    res.inkGlowWeight = 0.58;
  } else if (layerId == 36 || layerId == 41) {
    // 36. WIDOW SILK & 41. WIDOW SILK: BLOOD SIGIL — Smoked midnight obsidian glass shell
    let silk = orcFbm2(lp * 7.5);
    res.albedo = mix(accent * 0.55, tint * 0.85, silk * 0.45 + 0.25);
    res.emissive = glow * pow(fr, 2.8) * 0.24 * intensity;
    res.inkMetalHint = select(0.75, 0.55, layerId == 41);
    res.inkGlowWeight = select(0.28, 0.52, layerId == 41);
  } else if (layerId == 37) {
    // 37. BLACK DICE — Preserved sleek light-eating obsidian stealth die with crisp silver eclipse rim
    let smoke = orcFbm(lp * (2.6 + p0 * 0.25) + vec3<f32>(t * 0.18, t * 0.24, -t * 0.16));
    res.albedo = mix(vec3<f32>(0.008, 0.009, 0.012), accent * 0.42, smoothstep(0.32, 0.82, smoke));
    res.roughDelta = 0.12;
    res.emissive = glow * pow(fr, 3.0) * (0.28 + 0.24 * smoke) * intensity * 0.45;
    res.inkGlowWeight = 0.18;
  } else if (layerId == 38) {
    // 38. CLOCKWORK ATELIER — Satin rose-gold horological watch bezel framing the dual-depth tourbillon
    let brush = orcNoise3(vec3<f32>(lp.x * 28.0, lp.y * 5.0, lp.z * 28.0));
    let roseGold = mix(vec3<f32>(0.48, 0.28, 0.18), tint * 1.12, 0.48 + 0.52 * brush);
    res.albedo = mix(vec3<f32>(0.05, 0.07, 0.13), roseGold, smoothstep(0.46, 0.78, edgeMask));
    res.roughDelta = (brush - 0.5) * 0.08;
    res.emissive = glow * smoothstep(0.68, 0.98, edgeMask) * fr * 0.14 * intensity;
    res.inkMetalHint = 0.90;
  } else if (layerId == 39) {
    // 39. ABYSSAL VEIL — Whisper-calm deep twilight crystal shell for subtle constellation variant
    res.albedo = mix(tint, accent * 0.78, 0.45);
    res.emissive = glow * pow(fr, 3.0) * 0.18 * intensity;
    res.inkGlowWeight = 0.24;
  } else if (layerId == 42 || layerId == 43 || layerId == 44 || layerId == 45 || layerId == 46) {
    // 42..46. NEW VOLUMETRIC CRYSTAL SHELLS (Deep Space, Sakura, Aurora, Phoenix, Jellyfish) — 100% seamless optical crystal!
    res.albedo = mix(accent * 0.55, tint * 0.85, 0.50);
    res.emissive = glow * pow(fr, 2.6) * 0.22 * intensity;
    res.inkGlowWeight = 0.42;
    res.inkMetalHint = 0.55;
  } else if (layerId == 47) {
    // 47. CATHEDRAL GLASS — Authentic face-aligned Gothic Rose Window & Leaded Quarry stained glass (pure jewel panes + dark pewter mullions!)
    let cw = evalCathedralWindow(lp, ln, p0);
    let leadMask = max(cw.x, smoothstep(0.76, 0.94, edgeMask));
    let paneInner = cw.y * (1.0 - smoothstep(0.68, 0.88, edgeMask));
    let paneH = cw.z;
    let ripple = cw.w;
    // 5 pure Gothic cathedral jewel tones — branchless select, ONE clean pure color per leaded pane!
    var jewel = vec3<f32>(0.42, 0.08, 0.68); // Royal Amethyst
    jewel = select(jewel, vec3<f32>(0.88, 0.50, 0.04), paneH < 0.80); // Sunlit Amber Gold
    jewel = select(jewel, vec3<f32>(0.04, 0.54, 0.22), paneH < 0.60); // Cathedral Emerald
    jewel = select(jewel, vec3<f32>(0.04, 0.18, 0.78), paneH < 0.40); // Chartres Sapphire
    jewel = select(jewel, vec3<f32>(0.76, 0.04, 0.09), paneH < 0.20); // Ruby Crimson
    let glassLit = jewel * ripple * (0.48 + 0.62 * paneInner);
    let pewterLead = vec3<f32>(0.06, 0.065, 0.078);
    res.albedo = mix(glassLit, pewterLead, leadMask);
    res.metalDelta = mix(-0.18, 0.78, leadMask);
    res.roughDelta = mix(-0.08, 0.36, leadMask);
    // Warm sunlit transmission glow radiating from each leaded pane center while pewter cames stay crisp dark metal
    res.emissive = jewel * (1.0 - leadMask) * (0.20 + 0.62 * paneInner + pow(fr, 2.2) * 0.16) * intensity * 0.72;
    res.inkMetalHint = 0.82;
    res.inkGlowWeight = 0.26;
  } else if (layerId == 48) {
    // 48. ELDRITCH GRIMOIRE (Horror) — Cursed obsidian seams veined with pulsing crimson-violet occult sigils
    let g1 = abs(orcGyroid3(lp * (p0 * 1.35) + vec3<f32>(0.0, t * 0.18, 0.0)));
    let g2 = abs(orcGyroid3(lp * (p0 * 2.8) - vec3<f32>(t * 0.12, 0.0, t * 0.16)));
    let sigilVein = (1.0 - smoothstep(0.02, 0.15, g1)) * (0.55 + 0.45 * (1.0 - smoothstep(0.05, 0.32, g2)));
    let pulse = 0.72 + 0.28 * sin(t * 2.4 + lp.y * 4.5);
    res.albedo = mix(accent * 0.45, tint * 0.92, smoothstep(0.10, 0.65, g1));
    res.roughDelta = mix(-0.14, 0.12, smoothstep(0.06, 0.25, g1));
    let occultCol = mix(glow, vec3<f32>(0.55, 0.12, 0.88), smoothstep(0.35, 0.85, g2));
    res.emissive = occultCol * (sigilVein * (0.95 + p1 * 0.85) * pulse + pow(fr, 2.5) * 0.32) * intensity;
    res.inkGlowWeight = 0.65;
    res.inkMetalHint = 0.40;
  } else if (layerId == 49) {
    // 49. NOIR CIPHER (Thriller) — Sleek satin-brushed gunmetal titanium with whisper-subtle micro-etched amber cipher hairlines
    let brush = 0.5 + 0.5 * sin(lp.x * 52.0 + lp.z * 16.0 + orcGyroid3(lp * 5.0) * 0.9);
    let rainStreak = smoothstep(0.78, 0.98, 0.5 + 0.5 * sin(lp.x * 16.0 + lp.z * 16.0) * cos(lp.y * 8.5 + t * 1.1));
    // Subtle sparse hairline bevel trim + quiet micro-cipher dashes (dramatically restrained vs heavy grid!)
    let bevelTrim = (1.0 - smoothstep(0.008, 0.024, abs(edgeMask - 0.54))) * smoothstep(0.35, 0.85, sin(lp.y * 12.0 + lp.x * 9.0 - t * 1.2) * 0.5 + 0.5);
    let cipherTick = (1.0 - smoothstep(0.006, 0.018, abs(fract(lp.y * (p0 * 0.42)) - 0.5))) * smoothstep(0.76, 0.96, sin(lp.x * 8.5 + lp.z * 8.5 - t * 1.4) * 0.5 + 0.5) * smoothstep(0.32, 0.72, edgeMask);
    let trace = max(bevelTrim * 0.65, cipherTick * 0.85);
    res.albedo = mix(accent * 0.68, tint * (0.88 + 0.18 * brush), 0.58 + edgeMask * 0.28);
    res.roughDelta = -rainStreak * 0.12 + (brush - 0.5) * 0.07;
    let noirRim = mix(vec3<f32>(0.88, 0.18, 0.22), glow, 0.72);
    res.emissive = (glow * trace * 0.28 + noirRim * pow(fr, 3.2) * 0.18) * p1 * intensity;
    res.inkMetalHint = 0.88;
    res.inkGlowWeight = 0.36;
  } else if (layerId == 50) {
    // 50. ELVEN SANCTUM (High Fantasy) — Carved pale moonstone marble + emerald-gold elven filigree
    let warp = orcGyroid3(lp * (p0 * 0.85));
    let vein = 1.0 - smoothstep(0.02, 0.18, abs(sin((lp.x + lp.y * 0.75 + warp * 0.42) * 5.4)));
    let filigree = (1.0 - smoothstep(0.02, 0.09, abs(orcGyroid3(lp * 7.2)))) * smoothstep(0.35, 0.85, edgeMask);
    let goldTone = vec3<f32>(0.92, 0.72, 0.28);
    res.albedo = mix(tint, mix(accent, goldTone, 0.38), vein * 0.42);
    res.albedo = mix(res.albedo, goldTone, filigree * 0.82);
    res.metalDelta = filigree * 0.72;
    res.roughDelta = -filigree * 0.12;
    res.emissive = glow * (filigree * 0.45 + pow(fr, 2.4) * 0.28) * intensity;
    res.inkMetalHint = 0.92;
    res.inkGlowWeight = 0.48;
  } else if (layerId == 51) {
    // 51. AETHER BOILER (Steampunk) — Riveted burnished brass & hammered copper hull with furnace seams
    let plateSeam = 1.0 - smoothstep(0.015, 0.055, abs(fract(lp.y * 3.2) - 0.5));
    let hammer = 0.5 + 0.5 * orcGyroid3(lp * 16.0);
    let brassCopper = mix(vec3<f32>(0.68, 0.34, 0.14), tint * 1.12, 0.45 + 0.55 * hammer);
    let bezelMask = smoothstep(0.42, 0.78, edgeMask);
    res.albedo = mix(accent * 0.38, brassCopper, bezelMask * 0.88 + 0.12);
    res.albedo = mix(res.albedo, accent * 0.25, plateSeam * 0.55);
    res.roughDelta = (hammer - 0.5) * 0.12 + plateSeam * 0.16;
    let furnace = (0.72 + 0.28 * sin(t * 3.2 + lp.y * 5.0)) * plateSeam;
    res.emissive = glow * (furnace * 0.82 + pow(fr, 2.6) * 0.22) * p1 * intensity;
    res.inkMetalHint = 0.94;
    res.inkGlowWeight = 0.44;
  } else if (layerId == 52) {
    // 52. ETHEREAL — Smoked prism exterior preserving the beloved billowing spirit-smoke & eclipse halo look
    let smoke = orcGyroid3(lp * 3.8 + vec3<f32>(t * 0.22, -t * 0.18, -t * 0.14)) * 0.34 + 0.5;
    res.albedo = mix(vec3<f32>(0.014, 0.018, 0.030), accent * 0.72, smoothstep(0.28, 0.78, smoke));
    res.emissive = glow * pow(fr, 2.2) * (0.35 + 0.35 * smoke) * intensity * 0.55;
    res.inkGlowWeight = 0.32;
  } else if (layerId == 53) {
    // 53. MOTHER OF PEARL — Warm creamy ivory-blush nacre with flowing lamellar shell bands & pastel rose/aqua/gold sheen
    let gFlow = orcGyroid3(lp * (p0 * 0.85) + vec3<f32>(1.2, -0.8, 0.6));
    let lamellae = 0.5 + 0.5 * sin((lp.x * 2.2 + lp.y * 3.1 + lp.z * 1.8 + gFlow * 1.35) * p0);
    let silkyBand = smoothstep(0.18, 0.86, lamellae);
    let cosV = clamp(1.0 - pow(clamp(fr, 0.0, 1.0), 0.45), 0.0, 1.0);
    let rawIrid = evalThinFilmIrid(cosV, gFlow * 0.36 + silkyBand * 0.28 + t * 0.03);
    // Soft luminous pastel mother-of-pearl palette (warm ivory + blush rose + seafoam + champagne gold)
    let pastelNacre = mix(vec3<f32>(0.97, 0.92, 0.90), rawIrid, 0.42 + 0.28 * clamp(p1, 0.0, 1.0));
    let pearlBody = mix(accent * 0.94, tint * 1.04, 0.42 + 0.58 * silkyBand);
    res.albedo = mix(pearlBody, pastelNacre, 0.56 + fr * 0.36);
    res.roughDelta = (1.0 - silkyBand) * 0.06 - fr * 0.04;
    res.emissive = pastelNacre * (pow(fr, 1.85) * 0.34 + silkyBand * 0.14) * intensity * 0.58;
    res.inkMetalHint = 0.88;
    res.inkGlowWeight = 0.20;
  } else if (layerId == 54) {
    // 54. ABALONE SHELL — Polished Paua abalone shell with dark organic growth veins framing peacock-teal, violet & magenta swirls
    let gSwirl = orcGyroid3(lp * (p0 * 0.72) + vec3<f32>(-0.9, 1.4, 0.5));
    let shellWave = sin((lp.x * 1.9 + lp.y * 2.4 - lp.z * 1.6 + gSwirl * 1.85) * (p0 * 0.92));
    let growthBand = 1.0 - smoothstep(0.06, 0.28, abs(shellWave));
    let cosV = clamp(1.0 - pow(clamp(fr, 0.0, 1.0), 0.45), 0.0, 1.0);
    // Vivid jewel Paua spectrum: peacock teal, royal indigo-violet, emerald, electric magenta
    let pauaRaw = evalThinFilmIrid(cosV, gSwirl * 0.58 + shellWave * 0.32 + 0.42 + t * 0.04);
    let pauaBoost = clamp((pauaRaw - vec3<f32>(0.12)) * 1.28, vec3<f32>(0.02), vec3<f32>(1.0));
    let peacock = mix(vec3<f32>(0.04, 0.62, 0.66), pauaBoost, 0.72 + 0.24 * clamp(p1, 0.0, 1.0));
    let darkVein = vec3<f32>(0.035, 0.032, 0.068);
    res.albedo = mix(peacock, darkVein, growthBand * 0.78);
    res.metalDelta = mix(0.18, -0.18, growthBand);
    res.roughDelta = growthBand * 0.12 - 0.03;
    res.emissive = pauaBoost * (1.0 - growthBand * 0.75) * (0.20 + pow(fr, 1.7) * 0.48) * intensity * 0.68;
    res.inkMetalHint = 0.85;
    res.inkGlowWeight = 0.28;
  } else if (layerId == 55) {
    // 55. ROSE QUARTZ PEARL — Dreamy pastel blush-pink & lilac holographic fairy-pearl crystal with champagne diamond dust!
    let gSilk = orcGyroid3(lp * (p0 * 0.95) + vec3<f32>(0.0, t * 0.08, 0.5)) * 0.34 + 0.5;
    let cosV = clamp(1.0 - pow(clamp(fr, 0.0, 1.0), 0.45), 0.0, 1.0);
    let holoPastel = mix(vec3<f32>(1.0, 0.84, 0.94), evalThinFilmIrid(cosV, gSilk * 0.52 + t * 0.04), 0.52);
    // Delicate sparkling champagne diamond-dust micro-glitter specks
    let gCell = lp * 13.5;
    let gRnd = orcHash33(floor(gCell));
    let gDist = length(fract(gCell) - (vec3<f32>(0.22) + gRnd * 0.56));
    let glitter = (1.0 - smoothstep(0.03, 0.11, gDist)) * step(0.64, gRnd.z) * (0.5 + 0.5 * sin(t * 4.5 + gRnd.x * 28.0 + fr * 8.0));
    let blushBody = mix(tint * 1.02, accent * 1.04, gSilk * 0.55);
    res.albedo = mix(blushBody, holoPastel, 0.46 + fr * 0.42);
    res.roughDelta = -0.02;
    res.emissive = (holoPastel * (pow(fr, 1.75) * 0.44 + gSilk * 0.18) + vec3<f32>(1.35, 1.22, 1.10) * glitter * 1.15) * intensity * 0.65;
    res.inkMetalHint = 0.86;
    res.inkGlowWeight = 0.26;
  }
  // @SURF_BODY_END

  return res;
}

// @RELIEF_FN_START
// Procedural 3D surface heightfield for physical normal-map relief on matte, carved, & liquid-metal materials
fn evalSurfaceHeight(layerId: i32, lp: vec3<f32>, ln: vec3<f32>, p0: f32, t: f32) -> f32 {
  // @RELIEF_BODY_START
  if (layerId == 9) {
    let v = evalMagmaBasalt(lp, p0, 0.0);
    return smoothstep(0.008, 0.095, v.y) * 0.72 + orcFbm2(lp * 7.5) * 0.28;
  } else if (layerId == 5) {
    return orcFbm2(vec3<f32>(lp.x * 4.5, lp.y * 9.5, lp.z * 4.5)) * 0.75 + orcNoise3(lp * 11.0) * 0.25;
  } else if (layerId == 8) {
    let rustPatch = orcFbm2(lp * (p0 * 0.52) + vec3<f32>(2.4, -1.7, 3.1));
    let pit = orcVoronoi3(lp * (p0 * 0.65)).x;
    return rustPatch * 0.60 + pit * 0.40;
  } else if (layerId == 10) {
    return orcFbm2(lp * (p0 * 1.2)) * 0.35 + orcNoise3(vec3<f32>(lp.x * 24.0, lp.y * 5.0, lp.z * 24.0)) * 0.12;
  } else if (layerId == 14) {
    let vorC = orcVoronoi3(lp * (p0 * 0.58) + vec3<f32>(1.4, -2.2, 0.9));
    let crack = 1.0 - smoothstep(0.008, 0.042, vorC.y);
    return orcFbm2(vec3<f32>(lp.x * 4.2, lp.y * 10.0, lp.z * 4.2)) * 0.68 - crack * 0.65;
  } else if (layerId == 15) {
    let fg = evalFungalSurface(lp, ln, p0);
    return fg.x * 0.82 + fg.z * 0.24 - fg.w * 0.22;
  } else if (layerId == 16) {
    let wg = evalWoodGrain(lp, ln, p0);
    return wg.x * 0.42 + wg.y * 0.26 - wg.z * 0.75;
  } else if (layerId == 20 || layerId == 40) {
    let w1 = sin(lp.x * p0 * 2.2 + lp.z * p0 * 1.8 - t * 2.2);
    let w2 = cos(lp.y * p0 * 1.9 - lp.z * p0 * 1.6 + t * 1.7);
    let w3 = sin((lp.x - lp.y) * p0 * 2.7 + t * 2.5) * 0.45;
    return (w1 + w2 + w3) * 0.20;
  } else if (layerId == 29) {
    return orcFbm2(lp * 8.0) * 0.32;
  } else if (layerId == 47) {
    let cw = evalCathedralWindow(lp, ln, p0);
    return cw.x * 0.78 + cw.w * 0.14;
  } else if (layerId == 49) {
    return (0.5 + 0.5 * orcGyroid3(lp * 11.0)) * 0.22;
  } else if (layerId == 51) {
    let seam = 1.0 - smoothstep(0.015, 0.055, abs(fract(lp.y * 3.2) - 0.5));
    return (0.5 + 0.5 * orcGyroid3(lp * 16.0)) * 0.38 - seam * 0.45;
  } else if (layerId == 53 || layerId == 54) {
    let gShell = orcGyroid3(lp * (p0 * 0.80));
    return sin((lp.x * 2.0 + lp.y * 2.6 + lp.z * 1.7 + gShell * 1.4) * p0) * 0.16;
  }
  // @RELIEF_BODY_END
  return 0.0;
}

fn surfaceReliefStrength(layerId: i32) -> f32 {
  if (layerId == 9) { return 0.32; }
  if (layerId == 15) { return 0.28; }
  if (layerId == 16) { return 0.24; }
  if (layerId == 8 || layerId == 47) { return 0.22; }
  if (layerId == 5 || layerId == 14) { return 0.18; }
  if (layerId == 20 || layerId == 40) { return 0.16; }
  if (layerId == 51) { return 0.12; }
  if (layerId == 29 || layerId == 49 || layerId == 53 || layerId == 54) { return 0.07; }
  if (layerId == 10) { return 0.05; }
  return 0.0;
}
// @RELIEF_FN_END

fn evalLightGGX(
  N: vec3<f32>,
  V: vec3<f32>,
  L: vec3<f32>,
  radiance: vec3<f32>,
  albedo: vec3<f32>,
  metalness: f32,
  roughness: f32,
  clearcoat: f32
) -> vec3<f32> {
  let NdotL = max(dot(N, L), 0.0);
  if (NdotL <= 0.0) { return vec3<f32>(0.0); }
  let NdotV = max(dot(N, V), 0.001);
  let H = normalize(V + L);
  let NdotH = max(dot(N, H), 0.0);
  let VdotH = max(dot(V, H), 0.0);

  let a = roughness * roughness;
  let a2 = max(a * a, 0.0004);
  let denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
  let D = a2 / (3.14159265 * denom * denom);

  let k = (roughness + 1.0) * (roughness + 1.0) * 0.125;
  let Gv = NdotV / (NdotV * (1.0 - k) + k);
  let Gl = NdotL / (NdotL * (1.0 - k) + k);
  let G = Gv * Gl;

  let F0 = mix(vec3<f32>(0.04), albedo, metalness);
  let F = F0 + (vec3<f32>(1.0) - F0) * pow(clamp(1.0 - VdotH, 0.0, 1.0), 5.0);

  let spec = (D * G * F) / max(4.0 * NdotV * NdotL, 0.001);
  let kD = (vec3<f32>(1.0) - F) * (1.0 - metalness);
  var out = (kD * albedo * 0.31830989 + spec) * radiance * NdotL;

  if (clearcoat > 0.01) {
    let ccRough = max(0.08, roughness * 0.45);
    let ca2 = ccRough * ccRough * ccRough * ccRough;
    let cd = NdotH * NdotH * (ca2 - 1.0) + 1.0;
    let cD = ca2 / (3.14159265 * cd * cd);
    let cF = 0.04 + 0.96 * pow(clamp(1.0 - VdotH, 0.0, 1.0), 5.0);
    out = out + vec3<f32>(cD * cF * 0.32 * clearcoat) * radiance * NdotL;
  }
  return out;
}

fn acesToneMap(x: vec3<f32>) -> vec3<f32> {
  let a = 2.51;
  let b = 0.03;
  let c = 2.43;
  let d = 0.59;
  let e = 0.14;
  return clamp((x * (a * x + vec3<f32>(b))) / (x * (c * x + vec3<f32>(d)) + vec3<f32>(e)), vec3<f32>(0.0), vec3<f32>(1.0));
}

@fragment
fn fs_main(in: VertexOut) -> @location(0) vec4<f32> {
  let decal = textureSample(decalTex, decalSampler, in.uv);
  let nMap = textureSample(normalTex, decalSampler, in.uv).xyz * 2.0 - vec3<f32>(1.0);

  let camDelta = scene.cameraPosTime.xyz - in.worldPos;
  let camDist = length(camDelta);
  let V = camDelta / max(camDist, 0.0001);
  let baseQuality = i32(scene.bgExposure.z + 0.5);
  let qualityTier = select(select(max(baseQuality - 1i, 0i), baseQuality, camDist < 13.5), 0i, camDist > 21.0);
  let m3 = mat3x3<f32>(die.model[0].xyz, die.model[1].xyz, die.model[2].xyz);
  let edgeSoft = clamp(die.params.w, 0.0, 1.0);
  let edgeBlend = smoothstep(0.42, 1.0, in.edgeMask) * edgeSoft * 0.62;
  let locRadN = normalize(in.localPos + vec3<f32>(0.0001));
  let locN = normalize(mix(normalize(in.localNormal), locRadN, edgeBlend));
  let geoN = normalize(mix(normalize(in.worldNormal), normalize(m3 * locRadN), edgeBlend));
  let T = normalize(in.worldTangent.xyz - geoN * dot(geoN, in.worldTangent.xyz));
  let B = cross(geoN, T) * in.worldTangent.w;

  let numDepth = die.numColorDepth.a;
  // Strictly isolate face decals/carving from bevel edges so bevels NEVER bleed UV edges!
  let faceMask = 1.0 - smoothstep(0.46, 0.52, in.edgeMask);
  let nScale = 0.95 * numDepth * faceMask;
  var N = normalize(T * (nMap.x * nScale) + B * (nMap.y * nScale) + geoN * max(nMap.z, 0.1));

  let layerId = i32(die.accentLayer.a + 0.5);
  let inkFinish = i32(die.glowFinish.a + 0.5);
  let interiorMode = i32(die.interiorCtrl.x + 0.5);
  let labelVfxMode = i32(die.localGravity.w + 0.5);
  let t = scene.cameraPosTime.w;

  let numFill = smoothstep(0.18, 0.72, decal.r) * faceMask;
  let cavityAO = decal.g * faceMask;
  let ornMask = smoothstep(0.2, 0.75, decal.b) * faceMask * (1.0 - numFill);
  let chiselLip = decal.a * faceMask;

  // @RELIEF_CALL_START
  // Uniform-guarded 1-tap Mikkelsen surface-gradient bump mapping (3x faster than 3-tap finite diff & 100% WGSL uniformity-safe)
  let baseRelief = surfaceReliefStrength(layerId);
  if (baseRelief > 0.001) {
    let p0Surf = max(die.params.x, 0.25);
    let hC = evalSurfaceHeight(layerId, in.localPos, locN, p0Surf, t);
    let dPdx = dpdx(in.worldPos);
    let dPdy = dpdy(in.worldPos);
    let dhdx = dpdx(hC);
    let dhdy = dpdy(hC);
    let reliefFade = 1.0 - smoothstep(14.0, 26.0, camDist);
    let reliefStr = baseRelief * (1.0 - numFill * 0.72) * reliefFade;
    if (reliefStr > 0.008 && (qualityTier > 0i || camDist < 7.2)) {
      let r1 = cross(dPdy, N);
      let r2 = cross(N, dPdx);
      let det = dot(dPdx, r1);
      let absDet = abs(det);
      if (absDet > 1e-6) {
        let surfGrad = (r1 * dhdx + r2 * dhdy) * (sign(det) / absDet);
        let gLen = length(surfGrad);
        let clampedGrad = surfGrad * (min(gLen, 2.2) / max(gLen, 1e-5));
        N = normalize(N - clampedGrad * (reliefStr * 0.52));
      }
    }
  }
  // @RELIEF_CALL_END

  let fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.2);

  let orcRes = evalOrcSurfaceLayer(
    layerId,
    in.localPos,
    locN,
    in.edgeMask,
    fresnel,
    t,
    die.tintIntensity.rgb,
    die.accentLayer.rgb,
    die.glowFinish.rgb,
    die.tintIntensity.a,
    die.params
  );

  // Only sample high-frequency patina grain on engraved ink pixels (~90% pixel ALU skip!)
  var patina = 0.98;
  if (numFill > 0.01) {
    patina = 0.86 + 0.24 * orcNoise3(in.localPos * 28.0);
  }

  var bodyColor = orcRes.albedo;
  bodyColor = mix(bodyColor, bodyColor * 1.08 + vec3<f32>(0.012), smoothstep(0.74, 1.0, in.edgeMask) * 0.20);

  let numColor = die.numColorDepth.rgb;
  let numOutline = die.numOutlineCrit.rgb;

  // Skip Label VFX completely on non-numeral pixels or static labels
  var vfx: LabelVfxResult;
  vfx.albedoOverride = numColor;
  vfx.albedoMix = 0.0;
  vfx.emissiveAdd = vec3<f32>(0.0);
  if (labelVfxMode > 0i && (numFill + cavityAO + ornMask + chiselLip) > 0.01) {
    vfx = evalLabelVfx(
      labelVfxMode,
      numFill,
      cavityAO,
      ornMask,
      chiselLip,
      in.localPos,
      normalize(die.localGravity.xyz + vec3<f32>(0.0, 0.0001, 0.0)),
      fresnel,
      t,
      numColor,
      die.glowFinish.rgb,
      die.tintIntensity.a
    );
  }

  let ornColor = mix(bodyColor * 0.65, numColor, 0.36);
  bodyColor = mix(bodyColor, ornColor, ornMask * (0.28 + 0.32 * numDepth));

  let grooveShade = clamp(cavityAO * (0.45 + 0.55 * numDepth), 0.0, 0.85);
  bodyColor = mix(bodyColor, mix(bodyColor * 0.32, numOutline * 0.55, 0.5), grooveShade * 0.78);

  let bodyLum = dot(orcRes.albedo, vec3<f32>(0.299, 0.587, 0.114));
  var organicInk = mix(numColor * patina, vfx.albedoOverride * patina, vfx.albedoMix);
  organicInk = mix(organicInk, organicInk * (0.76 + 0.38 * bodyLum) + orcRes.albedo * 0.22, 0.20);
  let wallShadow = clamp(cavityAO * 0.55, 0.0, 0.45);
  organicInk = organicInk * mix(1.0, 0.82, wallShadow * (1.0 - numFill * 0.55));

  if (inkFinish == 3) {
    let frosted = mix(bodyColor * 1.28 + vec3<f32>(0.08), numColor, 0.22);
    bodyColor = mix(bodyColor, frosted * patina, numFill * 0.78);
  } else {
    let inkOpacity = mix(0.86, 0.96, numDepth);
    bodyColor = mix(bodyColor, organicInk, numFill * inkOpacity);
  }

  bodyColor = bodyColor + (bodyColor * 0.24 + vec3<f32>(0.035)) * chiselLip * numDepth * 0.55;

  var roughness = clamp(die.surfacePbr.y + orcRes.roughDelta, 0.04, 0.98);
  var targetInkRough = 0.42;
  if (inkFinish == 2) { targetInkRough = 0.24; }
  else if (inkFinish == 3) { targetInkRough = 0.84; }
  else if (inkFinish == 4) { targetInkRough = 0.32; }
  else if (inkFinish == 0) { targetInkRough = mix(0.44, 0.24, orcRes.inkMetalHint); }
  roughness = mix(roughness, targetInkRough, numFill * 0.82);
  roughness = mix(roughness, clamp(roughness + 0.18, 0.1, 0.95), ornMask * 0.5);

  var metalness = clamp(die.surfacePbr.x + orcRes.metalDelta, 0.0, 1.0);
  var targetInkMetal = 0.12;
  if (inkFinish == 2) { targetInkMetal = 0.88; }
  else if (inkFinish == 3) { targetInkMetal = metalness * 0.35; }
  else if (inkFinish == 0) { targetInkMetal = mix(0.14, 0.84, orcRes.inkMetalHint); }
  metalness = mix(metalness, targetInkMetal, numFill * 0.82);

  // Strict matte discipline: matte rock/bone/wood/magma/dragon-scales NEVER receive glossy glass clearcoat!
  let isOpticalGlass = interiorMode > 0 && interiorMode != 6;
  let glassCoat = select(0.0, die.interiorCtrl.y * 0.82, isOpticalGlass);
  let matteCoatDamp = select(1.0 - smoothstep(0.44, 0.76, roughness), 1.0, isOpticalGlass);
  let clearcoat = min(max(die.surfacePbr.z * matteCoatDamp, glassCoat), 0.90) * (1.0 - numFill * 0.72);

  let keyL = vec3<f32>(0.360041, 0.828095, 0.432049);
  let fillL = vec3<f32>(-0.669534, 0.618031, 0.412021);
  let rimL = vec3<f32>(-0.435714, 0.532539, -0.726190);

  var lo = evalLightGGX(N, V, keyL, vec3<f32>(2.45, 2.34, 2.16), bodyColor, metalness, roughness, clearcoat);
  lo = lo + evalLightGGX(N, V, fillL, vec3<f32>(0.78, 0.86, 1.05), bodyColor, metalness, roughness, clearcoat * 0.5);
  if (qualityTier > 0i) {
    lo = lo + evalLightGGX(N, V, rimL, vec3<f32>(0.92, 1.04, 1.32), bodyColor, metalness, roughness, clearcoat * 0.6);
  } else {
    let rimWrap = max(dot(N, rimL), 0.0);
    lo = lo + bodyColor * (1.0 - metalness) * vec3<f32>(0.28, 0.32, 0.42) * rimWrap;
  }

  let trans = die.surfacePbr.w;
  if (trans > 0.05) {
    let backScatter = pow(clamp(dot(V, -keyL), 0.0, 1.0), 2.5) * 0.35 + (1.0 - abs(dot(N, V))) * 0.25;
    lo = lo + bodyColor * backScatter * trans * 0.65;
  }

  let R = reflect(-V, N);
  let envSpec = evalStudioEnv(R, roughness);
  let envDiff = select(
    mix(vec3<f32>(0.08, 0.085, 0.105), vec3<f32>(0.34, 0.36, 0.42), N.y * 0.5 + 0.5),
    evalStudioEnv(N, 0.92),
    qualityTier > 0i
  );
  let F0 = mix(vec3<f32>(0.04), bodyColor, metalness);
  let Fenv = F0 + (max(vec3<f32>(1.0 - roughness), F0) - F0) * pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 5.0);
  // Rough matte surfaces suppress specular environment sheen so basalt/stone/bone/wood look authentically matte
  let matteEnvDamp = mix(0.62, 0.08, smoothstep(0.32, 0.88, roughness));
  let envGain = select(matteEnvDamp, 1.05, metalness > 0.55);
  let ambient = ((vec3<f32>(1.0) - Fenv) * (1.0 - metalness) * bodyColor * envDiff * 1.05 + Fenv * envSpec * envGain) * (1.0 - cavityAO * 0.42);

  // Volumetric 3D Interior Raymarch — skipped completely on solid dice or opaque numeral ink pixels!
  var vol: VolumetricResult;
  vol.radiance = vec3<f32>(0.0);
  vol.shellMix = 0.0;
  // @VOL_CALL_START
  if (interiorMode > 0 && die.interiorCtrl.y > 0.02 && numFill < 0.94) {
    vol = evalVolumetricInterior(
      interiorMode,
      layerId,
      die.interiorCtrl.y,
      die.interiorCtrl.z,
      die.interiorCtrl.w,
      in.localPos,
      locN,
      in.worldPos,
      geoN,
      V,
      m3,
      die.localGravity.xyz,
      die.sloshOptics.x,
      die.sloshOptics.y,
      die.sloshOptics.z,
      die.sloshOptics.w,
      t,
      in.edgeMask,
      die.tintIntensity.rgb,
      die.accentLayer.rgb,
      die.glowFinish.rgb,
      die.tintIntensity.a,
      qualityTier
    );
  }
  // @VOL_CALL_END

  // Keep carved numerals & groove ink sharply legible on top of transparent glass!
  let glassWindow = vol.shellMix * (1.0 - clamp(numFill * 0.95 + cavityAO * 0.52 + ornMask * 0.45, 0.0, 0.96));
  var glassSpecShell = vec3<f32>(0.0);
  if (isOpticalGlass && glassWindow > 0.01) {
    let ndvGlass = clamp(abs(dot(N, V)), 0.0, 1.0);
    let glassFres = 0.03 + 0.56 * pow(1.0 - ndvGlass, 4.5);
    glassSpecShell = envSpec * glassFres + evalLightGGX(N, V, keyL, vec3<f32>(2.1, 2.0, 1.9), vec3<f32>(0.015), 0.0, 0.055, 0.85) * 0.52;
  }
  let opaqueLit = ambient + lo;
  let combinedLit = mix(opaqueLit, vol.radiance + glassSpecShell, glassWindow);

  // Emissive + carved rune glow + Label VFX + crit highlight VFX (suppress outer surface emissive bleed on clear glass windows)
  let windowSuppress = select(glassWindow * 0.65, glassWindow * 0.92, isOpticalGlass);
  var emissive = orcRes.emissive * (1.0 - numFill * 0.55) * (1.0 - windowSuppress);
  var glowStrength = 0.0;
  if (inkFinish == 4) { glowStrength = 0.92; }
  else if (inkFinish == 0) { glowStrength = orcRes.inkGlowWeight * 0.48; }
  else if (inkFinish == 1 || inkFinish == 2) { glowStrength = clamp(die.tintIntensity.a * 0.08, 0.0, 0.12); }

  if (glowStrength > 0.005) {
    let channelGlow = mix(numColor, die.glowFinish.rgb, 0.42);
    emissive = emissive + channelGlow * (numFill * 0.85 + cavityAO * 0.25 + ornMask * 0.22) * glowStrength * max(0.35, die.tintIntensity.a * 0.72);
  }
  emissive = emissive + vfx.emissiveAdd;

  let critStrength = die.numOutlineCrit.a;
  if (critStrength > 0.01) {
    let critPulse = 0.7 + 0.3 * sin(t * 5.2);
    let critMode = i32(die.critColorMode.a + 0.5);
    if (critMode == 0) {
      emissive = emissive + die.critColorMode.rgb * (numFill * 2.0 + cavityAO * 0.75 + ornMask * 0.65 + fresnel * 0.32) * critStrength * critPulse;
    } else {
      emissive = emissive + die.critColorMode.rgb * (pow(max(fresnel, 0.0001), 1.5) * 2.0 + in.edgeMask * 0.88 + numFill * 0.68) * critStrength * critPulse;
    }
  }

  // AAA Ultra-Fast Gyroid SDF + Dual-Band HDR Phase-Front Appear / Disappear Transition
  // (~14 ALU ops vs ~240 ALU ops for multi-tap 3D noise; runs strictly after all texture/derivative ops!)
  let appearVal = clamp(die.appearCtrl.x, 0.0, 1.0);
  var appearGlow = vec3<f32>(0.0);
  if (appearVal < 0.998) {
    if (appearVal <= 0.004) {
      discard;
    }
    let aMode = i32(die.appearCtrl.y + 0.5);
    let aSeed = die.sloshOptics.w;
    let lp = in.localPos;
    let hNorm = clamp(lp.y * 0.56 + 0.5, 0.0, 1.0);
    // 2-octave analytical 3D Gyroid field normalized cleanly to [0..1]
    let gCoarse = clamp(orcGyroid3(lp * 4.4 + vec3<f32>(aSeed * 2.1, t * 0.65, -aSeed * 1.4)) * 0.34 + 0.5, 0.0, 1.0);
    let gFine = clamp(orcGyroid3(lp * 9.8 + vec3<f32>(-t * 1.15, aSeed * 3.1, t * 0.85)) * 0.34 + 0.5, 0.0, 1.0);
    var metric = hNorm;
    var bandWidth = 0.15;
    var edgeCol = mix(die.glowFinish.rgb, vec3<f32>(0.82, 0.94, 1.0), 0.42);
    var coreHotCol = vec3<f32>(1.95, 2.05, 2.25);

    if (aMode == 0) {
      // Crystal Condensation: faceted frost-prism crystallization wave + diamond edge flare
      let facets = abs(sin(lp.x * 7.2 + lp.z * 5.6) * cos(lp.y * 7.2 - lp.x * 4.8));
      metric = mix(hNorm, facets * 0.58 + gCoarse * 0.42, 0.56);
      bandWidth = 0.17;
      edgeCol = mix(vec3<f32>(0.48, 0.88, 1.45), die.glowFinish.rgb, 0.42) * (1.25 + fresnel * 1.5);
      coreHotCol = vec3<f32>(1.85, 2.35, 2.65);
    } else if (aMode == 1) {
      // Volcanic Ember Forge: incandescent tectonic magma crust burning from white-hot fissures
      metric = gCoarse * 0.58 + gFine * 0.28 + (1.0 - hNorm) * 0.14;
      bandWidth = 0.20;
      edgeCol = mix(vec3<f32>(1.65, 0.22, 0.03), vec3<f32>(2.15, 0.95, 0.18), gFine);
      coreHotCol = vec3<f32>(2.65, 2.20, 1.10);
    } else if (aMode == 2) {
      // Molten Anvil Cast: crucible pour-line solidifying bottom-to-top with slag sparks
      metric = hNorm * 0.80 + gFine * 0.20;
      bandWidth = 0.14;
      edgeCol = vec3<f32>(1.95, 1.05, 0.28);
      coreHotCol = vec3<f32>(2.75, 2.45, 1.75);
    } else if (aMode == 3) {
      // Quicksilver Coalesce: mirror-chrome liquid-metal droplet meniscus
      let radField = 1.0 - clamp(length(lp) * 0.48, 0.0, 0.72);
      metric = gCoarse * 0.64 + radField * 0.36;
      bandWidth = 0.15;
      edgeCol = mix(vec3<f32>(0.85, 0.98, 1.32), die.glowFinish.rgb, 0.45) * (1.2 + fresnel * 1.75);
      coreHotCol = vec3<f32>(2.40, 2.55, 2.80);
    } else if (aMode == 4) {
      // Astral Wisp Phase: swirling spectral nebula vortex + constellation spark fringe
      let ang = atan2(lp.z, lp.x);
      let spiral = 0.5 + 0.5 * sin(ang * 3.0 + lp.y * 4.5 - t * 4.2);
      metric = gCoarse * 0.48 + spiral * 0.30 + hNorm * 0.22;
      bandWidth = 0.21;
      edgeCol = mix(vec3<f32>(0.78, 0.36, 1.55), die.glowFinish.rgb, 0.52);
      coreHotCol = vec3<f32>(2.20, 1.85, 2.70);
    } else if (aMode == 5) {
      // Runic Monolith Assemble: polyhedral plates fuse along glowing bevel seams
      metric = (1.0 - in.edgeMask) * 0.46 + gCoarse * 0.34 + hNorm * 0.20;
      bandWidth = 0.16;
      edgeCol = mix(die.glowFinish.rgb, vec3<f32>(0.38, 1.45, 1.05), 0.48) * (1.0 + in.edgeMask * 0.85);
      coreHotCol = vec3<f32>(1.95, 2.55, 2.25);
    } else if (aMode == 6) {
      // Chromatic Prism Shimmer: thin-film spectral dispersion wave
      let phase = (lp.x + lp.y + lp.z) * 5.2 + t * 5.8;
      let irid = vec3<f32>(0.5 + 0.5 * cos(phase), 0.5 + 0.5 * cos(phase + 2.094), 0.5 + 0.5 * cos(phase + 4.188));
      metric = hNorm * 0.52 + gCoarse * 0.48;
      bandWidth = 0.19;
      edgeCol = irid * 1.85;
      coreHotCol = vec3<f32>(2.50, 2.45, 2.65);
    } else {
      // Holographic Cyber Scanline: laser scan-plane + crisp bevel wireframe lattice
      let scanBars = step(0.45, fract(lp.y * 13.0 - t * 7.5));
      metric = hNorm * 0.86 + scanBars * 0.07 + (1.0 - in.edgeMask) * 0.07;
      bandWidth = 0.15;
      edgeCol = mix(vec3<f32>(0.18, 1.62, 1.88), die.glowFinish.rgb, 0.35) * (0.95 + in.edgeMask * 1.65);
      coreHotCol = vec3<f32>(1.90, 2.65, 2.85);
    }

    let cutoff = mix(-0.14, 1.14, appearVal);
    if (metric > cutoff) {
      discard;
    }
    let distToFront = cutoff - metric;
    let outerBand = 1.0 - smoothstep(0.0, bandWidth, distToFront);
    let innerCore = exp(-distToFront * 38.0);
    let sparkMod = 0.72 + 0.56 * gFine;
    let shieldPulse = (1.0 - smoothstep(0.84, 1.0, appearVal)) * smoothstep(0.0, 0.14, appearVal);
    let wireAccent = in.edgeMask * in.edgeMask * shieldPulse * 0.72;
    appearGlow =
      edgeCol * (outerBand * outerBand * 2.10 * sparkMod + (fresnel * 0.78 + wireAccent) * shieldPulse)
      + coreHotCol * innerCore * 1.65;
  }

  let hdr = (combinedLit + emissive + appearGlow) * scene.bgExposure.w;
  let mapped = acesToneMap(hdr);
  let srgb = pow(mapped, vec3<f32>(1.0 / 2.2));
  return vec4<f32>(srgb, 1.0);
}
`;

export const TRAY_WGSL = /* wgsl */ `
struct SceneUniforms {
  viewProj: mat4x4<f32>,
  cameraPosTime: vec4<f32>,
  bgExposure: vec4<f32>,
  trayAnim: vec4<f32>,    // x: reveal (0..1), y: constellation flash (0..1), z: isTower (0/1), w: pad
  swarmAppear: vec4<f32>,
  trayMorph: vec4<f32>,   // x: openFlat (0..1), y: bendCurl (-1..1), z: placeLift (0..1), w: cornerRelax (0..1)
};

struct TrayUniforms {
  colorMetal: vec4<f32>,  // rgb: linear material tint, a: metalness
  roughUseTex: vec4<f32>, // x: roughness, y: useTex, z: themePatternId (0..5), w: partRole (0=felt, 1=frame, 2=metal)
  themeGlow: vec4<f32>,   // rgb: linear theme accent glow, a: accentStrength
};

@group(0) @binding(0) var<uniform> scene: SceneUniforms;
@group(1) @binding(0) var<uniform> mat: TrayUniforms;
@group(1) @binding(1) var texSamp: sampler;
@group(1) @binding(2) var texMap: texture_2d<f32>;

struct VIn {
  @location(0) pos: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) uv: vec2<f32>,
  @location(3) dPosFlat: vec3<f32>,
  @location(4) dNormFlat: vec3<f32>,
  @location(5) dPosCurl: vec3<f32>,
  @location(6) dNormCurl: vec3<f32>,
  @location(7) dPosLiftCorner: vec4<f32>, // xyz: dPosLift, w: cornerMask (0..1)
};

struct VOut {
  @builtin(position) clipPos: vec4<f32>,
  @location(0) worldPos: vec3<f32>,
  @location(1) worldNormal: vec3<f32>,
  @location(2) uv: vec2<f32>,
  @location(3) restPos: vec3<f32>,
};

// Ultra-fast analytical 3D Gyroid SDF (6 ALU ops vs 120 ALU ops for 3D value noise)
fn trayGyroid3(p: vec3<f32>) -> f32 {
  return dot(sin(p), cos(p.yzx));
}

@vertex
fn vs_main(v: VIn) -> VOut {
  var o: VOut;
  let reveal = clamp(scene.trayAnim.x, 0.0, 1.0);
  let isTower = scene.trayAnim.z > 0.5;
  var p = v.pos;
  var n = normalize(v.normal);

  if (isTower) {
    if (reveal < 0.999) {
      let rise = smoothstep(0.0, 0.90, reveal);
      let snap = sin(rise * 3.1415926) * 0.09 * (1.0 - rise);
      let sXZ = mix(0.92, 1.0, rise) + snap * 0.35;
      p = vec3<f32>(p.x * sXZ, p.y - (1.0 - rise) * 0.65 + snap * 0.45, p.z * sXZ);
    }
  } else {
    // True GPU Blend Shapes (Morph Targets) for the hexagonal velvet & leather mat!
    let wFlat = clamp(scene.trayMorph.x, 0.0, 1.0);
    let wCurl = clamp(scene.trayMorph.y, -1.0, 1.0);
    let wLift = clamp(scene.trayMorph.z, 0.0, 1.0);
    let wCorner = clamp(scene.trayMorph.w, 0.0, 1.0);

    // 1. Open Flat blend shape (exact hex-edge rigid hinge unfolding) + independent corner ear relaxation
    let cornerMask = clamp(v.dPosLiftCorner.w, 0.0, 1.0);
    let effFlat = clamp(wFlat + wCorner * cornerMask * 0.72 * (1.0 - wFlat), 0.0, 1.0);
    p = p + v.dPosFlat * effFlat;
    n = n + v.dNormFlat * effFlat;

    // 2. Smooth cylindrical bend / scroll curl blend shape (works smoothly both snapped and flat!)
    let curlSign = select(-1.0, 1.0, wCurl >= 0.0);
    let curlMag = abs(wCurl);
    let curlPos = vec3<f32>(v.dPosCurl.x, v.dPosCurl.y * curlSign, v.dPosCurl.z);
    let curlNrm = vec3<f32>(v.dNormCurl.x * curlSign, v.dNormCurl.y, v.dNormCurl.z);
    p = p + curlPos * curlMag;
    n = n + curlNrm * curlMag;

    // 3. Elevated Place-Mat lift & gravity cloth drape blend shape
    p = p + v.dPosLiftCorner.xyz * wLift;

    // Subtle scale settle during reveal without tearing or transparent hole-punching
    if (reveal < 0.999) {
      let sMat = mix(0.86, 1.0, smoothstep(0.0, 0.88, reveal));
      p = vec3<f32>(p.x * sMat, p.y, p.z * sMat);
    }
    n = normalize(n);
  }

  o.clipPos = scene.viewProj * vec4<f32>(p, 1.0);
  o.worldPos = p;
  o.worldNormal = n;
  o.uv = v.uv;
  o.restPos = v.pos;
  return o;
}

@fragment
fn fs_main(in: VOut) -> @location(0) vec4<f32> {
  // Always sample texture in uniform control flow before any reveal discard!
  let texCol = textureSample(texMap, texSamp, in.uv).rgb;
  let texLin = pow(texCol, vec3<f32>(2.2));
  var metal = mat.colorMetal.a;
  var rough = mat.roughUseTex.x;
  let themeId = i32(mat.roughUseTex.z + 0.5);
  let partRole = i32(mat.roughUseTex.w + 0.5); // 0=felt, 1=frame, 2=metal
  let reveal = clamp(scene.trayAnim.x, 0.0, 1.0);
  let flash = clamp(scene.trayAnim.y, 0.0, 1.0);
  let isTower = scene.trayAnim.z > 0.5;
  let t = scene.cameraPosTime.w;
  let glowCol = mat.themeGlow.rgb;

  let isVelvet = select(0.0, 1.0, partRole == 0);
  let texLuma = dot(texCol, vec3<f32>(0.299, 0.587, 0.114));
  let threadMask = smoothstep(0.36, 0.66, texLuma) * isVelvet;

  // Ultra-fast analytical micro-suede velvet nap (zero 3D hash noise loops -> ~20x faster!)
  let napA = trayGyroid3(in.restPos * 19.0 + vec3<f32>(1.3, 0.0, 2.7)) * 0.34 + 0.5;
  let napB = trayGyroid3(in.restPos * 44.0 + vec3<f32>(4.1, 2.9, -1.8)) * 0.34 + 0.5;
  let napGrain = (napA * 0.58 + napB * 0.42) - 0.5;
  let brushed = sin(in.restPos.x * 1.45 + in.restPos.z * 0.95 + napA * 1.8) * 0.045;
  let velvetAlbedoMod = mix(1.0, 1.0 + napGrain * 0.18 + brushed, isVelvet);

  var albedo = mat.colorMetal.rgb;
  if (partRole == 0) {
    if (themeId == 0) {
      // Preserve signature Royal Plum Velvet + champagne ORC constellation directly
      albedo = texLin * mat.colorMetal.rgb * velvetAlbedoMod;
    } else {
      // Clean theme-colored velvet without purple bleed, preserving crisp ORC constellation embroidery!
      let fabricBase = mat.colorMetal.rgb * (0.58 + 0.72 * texLuma) * velvetAlbedoMod;
      let threadTint = mix(glowCol, vec3<f32>(0.96, 0.94, 0.90), 0.42);
      albedo = mix(fabricBase, threadTint, threadMask * 0.85);
    }
  } else if (partRole == 1) {
    // Architectural frame: combine leather/stone texture micro-variation with theme tint
    let texMod = 0.62 + 0.76 * texLuma;
    albedo = select(mat.colorMetal.rgb * texMod, texLin * mat.colorMetal.rgb, themeId == 0);
  }

  // Genre-specific AAA procedural architectural details (fast analytical Gyroid / grid motifs)
  var themeEmit = vec3<f32>(0.0);
  let rp = in.restPos;
  if (partRole == 1) {
    if (themeId == 1) {
      // Eldritch Horror: cracked cursed obsidian stone veined with pulsing crimson sigils
      let crack = 1.0 - smoothstep(0.02, 0.12, abs(trayGyroid3(rp * 1.45 + vec3<f32>(0.0, t * 0.06, 0.0))));
      let pulse = 0.65 + 0.35 * sin(t * 2.2 + rp.y * 1.4);
      albedo = mix(albedo, albedo * 0.32, crack * 0.75);
      themeEmit = glowCol * crack * pulse * 0.72;
    } else if (themeId == 2) {
      // Noir Thriller: rain-slick brushed gunmetal titanium with vertical wet specular streaks
      let rain = smoothstep(0.72, 0.96, 0.5 + 0.5 * sin(rp.x * 11.0 + rp.z * 9.0) * cos(rp.y * 4.5 + t * 1.4));
      let seam = 1.0 - smoothstep(0.015, 0.045, abs(fract(rp.y * 0.65) - 0.5));
      rough = clamp(rough - rain * 0.16, 0.10, 0.85);
      themeEmit = glowCol * seam * 0.18;
    } else if (themeId == 3) {
      // High Fantasy: carved pale moonstone marble veining + subtle starlight rune bands
      let marble = 0.5 + 0.5 * sin((rp.x * 1.2 + rp.y * 0.85 + trayGyroid3(rp * 0.95) * 0.7) * 2.4);
      let runeBand = (1.0 - smoothstep(0.015, 0.055, abs(fract(rp.y * 0.38) - 0.5))) * smoothstep(0.3, 0.8, sin(rp.x * 4.2 + rp.z * 4.2 + t * 1.2) * 0.5 + 0.5);
      albedo = mix(albedo * 0.78, albedo * 1.08, smoothstep(0.22, 0.85, marble));
      themeEmit = glowCol * runeBand * 0.42;
    } else if (themeId == 4) {
      // Steampunk Foundry: riveted iron boiler plate seams + warm furnace ember grate glow
      let plateH = 1.0 - smoothstep(0.018, 0.055, abs(fract(rp.y * 0.72) - 0.5));
      let plateV = 1.0 - smoothstep(0.018, 0.055, abs(fract((rp.x + rp.z) * 0.62) - 0.5));
      let seam = max(plateH, plateV);
      let furnace = (0.72 + 0.28 * sin(t * 2.8 + rp.y * 1.8)) * plateH * smoothstep(0.5, 4.5, rp.y);
      albedo = mix(albedo, albedo * 0.48, seam * 0.65);
      themeEmit = glowCol * furnace * 0.52;
    } else if (themeId == 5) {
      // Cyber Vault: anodized stealth chassis with electric cyan telemetry conduit traces
      let cX = 1.0 - smoothstep(0.012, 0.036, abs(fract(rp.x * 0.85) - 0.5));
      let cY = 1.0 - smoothstep(0.012, 0.036, abs(fract(rp.y * 0.62) - 0.5));
      let pulse = 0.62 + 0.38 * sin(rp.y * 2.4 - t * 3.6);
      let conduit = max(cX * smoothstep(0.6, 0.95, sin(rp.y * 1.5)), cY * smoothstep(0.5, 0.92, cos(rp.x * 1.8)));
      themeEmit = glowCol * conduit * pulse * 0.85;
    }
  } else if (partRole == 0 && themeId == 5) {
    // Cyber Vault carbon-weave micro-hex shimmer on synth-felt bed
    let hexGrid = 1.0 - smoothstep(0.02, 0.06, abs(sin(rp.x * 7.5) * cos(rp.z * 7.5)));
    themeEmit = glowCol * hexGrid * 0.06;
  }

  let microN = vec3<f32>(napB - 0.5, 0.0, napA - 0.5) * mix(0.035, 0.085, isVelvet);
  let N = normalize(in.worldNormal + microN);
  let V = normalize(scene.cameraPosTime.xyz - in.worldPos);
  let keyL = vec3<f32>(0.35969, 0.82729, 0.43163);
  let rimL = vec3<f32>(-0.43685, 0.53393, -0.72809);

  let NdotV = max(dot(N, V), 0.0);
  let NdotL1 = max(dot(N, keyL), 0.0);
  let NdotL2 = max(dot(N, rimL), 0.0);
  let H1 = normalize(V + keyL);
  let H2 = normalize(V + rimL);
  let spec1 = pow(max(dot(N, H1), 0.0), mix(96.0, 8.0, rough)) * mix(0.56, 0.03, rough);
  let spec2 = pow(max(dot(N, H2), 0.0), mix(64.0, 6.0, rough)) * mix(0.30, 0.02, rough);

  // Authentic seam, tower shaft (synced to widened 4.90 shaft), & hexagonal corner AO
  let rRest = length(rp.xz);
  let angRest = atan2(rp.z, rp.x);
  var ao = 1.0;
  if (isTower) {
    let insideShaft = (1.0 - smoothstep(2.15, 2.75, abs(rp.x))) * (1.0 - smoothstep(-1.45, -0.75, rp.z));
    let floorSeam = mix(0.84, 1.0, smoothstep(0.0, 0.35, rp.y));
    ao = floorSeam * (1.0 - insideShaft * 0.14);
  } else {
    let seamAO = mix(0.76, 1.0, smoothstep(0.0, 0.34, abs(rp.y) + max(0.0, 5.15 - rRest) * 0.55));
    let cornerCrease = smoothstep(0.78, 0.99, cos(angRest * 6.0)) * smoothstep(4.6, 5.8, rRest) * smoothstep(0.0, 0.6, rp.y + 0.15);
    ao = seamAO * (1.0 - cornerCrease * 0.24);
  }

  let F0 = mix(vec3<f32>(0.04), albedo, metal);
  let diff = albedo * (1.0 - metal * 0.85) * (0.28 + NdotL1 * 1.12 + NdotL2 * 0.28) * ao;
  let spec = F0 * (spec1 * 2.40 * NdotL1 + spec2 * 1.48 * NdotL2);
  let hemi = mix(vec3<f32>(0.042, 0.032, 0.052), vec3<f32>(0.16, 0.14, 0.19), N.y * 0.5 + 0.5) * albedo * ao;

  // Plush velvet Charlie grazing sheen (adapts cleanly to any of the 6 genre velvet tints)
  let sheenCurve = pow(1.0 - NdotV, 2.65);
  let sheenLight = 0.26 + 0.42 * NdotL1 + 0.24 * NdotL2;
  let velvetTint = albedo * vec3<f32>(1.24, 1.12, 1.28) + glowCol * 0.03;
  let velvetSheen = velvetTint * sheenCurve * sheenLight * isVelvet * (0.85 + napA * 0.30);

  // Metallic embroidered ORC constellation thread glint
  let threadSpec = pow(max(dot(N, H1), 0.0), 22.0) * 0.48 + 0.10;
  let threadPulse = 1.0 + flash * (1.45 + 0.38 * sin(t * 9.0));
  let threadBaseCol = mix(vec3<f32>(0.90, 0.82, 0.96), glowCol * 1.25, select(0.18, 0.65, themeId > 0));
  let threadGlint = threadBaseCol * threadSpec * threadMask * threadPulse;

  let metalFresnel = F0 * pow(1.0 - NdotV, 3.2) * metal * 0.68;

  // AAA Pre-Roll Mat / Tower Summon:
  // Velvet Mat is ALWAYS 100% solid opaque (zero hole-punch discard!) and animates smoothly via GPU blend shapes + constellation shimmer.
  // Architectural Dice Tower retains the crisp rising holographic blueprint summon sweep.
  var summonEmit = vec3<f32>(0.0);
  if (reveal < 0.998) {
    if (reveal <= 0.002) {
      discard;
    }
    if (isTower) {
      let trayDist = length(rp.xz - vec2<f32>(0.0, 1.8)) * 0.048;
      let revealMetric = clamp(rp.y * 0.088 + trayDist, 0.0, 1.08);
      let weaveNoise = (napA - 0.5) * 0.055;
      let front = mix(-0.10, 1.16, reveal);
      if (revealMetric + weaveNoise > front) {
        discard;
      }
      let edgeDist = front - (revealMetric + weaveNoise);
      let edgeBand = 1.0 - smoothstep(0.0, 0.14, edgeDist);
      let hotLine = exp(-edgeDist * 42.0);
      let bpGrid = max(
        1.0 - smoothstep(0.02, 0.07, abs(fract(rp.x * 1.5) - 0.5)),
        1.0 - smoothstep(0.02, 0.07, abs(fract(rp.y * 1.5 + rp.z * 1.5) - 0.5))
      );
      let phaseFade = 1.0 - smoothstep(0.78, 1.0, reveal);
      let astralCol = mix(glowCol * 1.35, vec3<f32>(1.55, 1.48, 1.38), edgeBand * 0.65);
      summonEmit =
        astralCol * (edgeBand * edgeBand * 1.75 + threadMask * phaseFade * 0.95)
        + vec3<f32>(2.15, 2.05, 1.95) * hotLine * 1.25
        + glowCol * bpGrid * phaseFade * 0.42;
    } else {
      // Pure opaque champagne-gold constellation & rim shimmer while blend shapes place & snap the velvet mat
      let shimmerWave = 1.0 - smoothstep(0.0, 0.95, abs(rRest - reveal * 7.6));
      let phaseEnv = sin(reveal * 3.14159265);
      summonEmit = mix(glowCol * 1.15, vec3<f32>(1.15, 1.04, 1.28), 0.45) * (shimmerWave * 0.32 + threadMask * phaseEnv * 0.72);
    }
  }
  if (flash > 0.01) {
    let centerPt = select(vec2<f32>(0.0, 0.0), vec2<f32>(0.0, 2.0), isTower);
    let flashR = length(rp.xz - centerPt);
    let ringR = (1.0 - flash) * 8.4;
    let ringMask = (1.0 - smoothstep(0.0, 0.72, abs(flashR - ringR))) * flash;
    summonEmit = summonEmit + mix(glowCol * 1.4, vec3<f32>(1.25, 1.18, 1.35), 0.35) * ringMask * (0.55 + threadMask * 1.05);
  }

  let vig = select(mix(1.0, 0.84, smoothstep(5.4, 8.6, rRest)), mix(1.0, 0.90, smoothstep(7.2, 12.8, rRest)), isTower);
  let hdr = (diff + spec + hemi + velvetSheen + threadGlint + metalFresnel + themeEmit + summonEmit) * vig * scene.bgExposure.w;
  let mapped = clamp((hdr * (2.51 * hdr + vec3<f32>(0.03))) / (hdr * (2.43 * hdr + vec3<f32>(0.59)) + vec3<f32>(0.14)), vec3<f32>(0.0), vec3<f32>(1.0));
  return vec4<f32>(pow(mapped, vec3<f32>(1.0 / 2.2)), 1.0);
}
`;

export const SHADOW_WGSL = /* wgsl */ `
struct SceneUniforms {
  viewProj: mat4x4<f32>,
  cameraPosTime: vec4<f32>,
  bgExposure: vec4<f32>,
  trayAnim: vec4<f32>,
  swarmAppear: vec4<f32>,
  trayMorph: vec4<f32>,
};

struct ShadowUniforms {
  posScale: vec4<f32>,
  alphaPad: vec4<f32>,
  glowAlpha: vec4<f32>,
};

@group(0) @binding(0) var<uniform> scene: SceneUniforms;
@group(1) @binding(0) var<uniform> sh: ShadowUniforms;

struct VOut {
  @builtin(position) clipPos: vec4<f32>,
  @location(0) uv: vec2<f32>,
};

@vertex
fn vs_main(@location(0) pos: vec3<f32>, @location(2) uv: vec2<f32>) -> VOut {
  var o: VOut;
  let wp = vec3<f32>(
    sh.posScale.x + pos.x * sh.posScale.w * 1.45,
    sh.posScale.y,
    sh.posScale.z + pos.z * sh.posScale.w * 1.45
  );
  o.clipPos = scene.viewProj * vec4<f32>(wp, 1.0);
  o.uv = uv;
  return o;
}

@fragment
fn fs_main(in: VOut) -> @location(0) vec4<f32> {
  let d = length(in.uv - vec2<f32>(0.5)) * 2.0;
  let coreShadow = 1.0 - smoothstep(0.08, 0.72, d);
  let darkA = coreShadow * coreShadow * sh.alphaPad.x;
  let causticRing = (1.0 - smoothstep(0.44, 1.0, d)) * smoothstep(0.18, 0.56, d);
  let glowA = causticRing * sh.glowAlpha.a;
  let totalA = clamp(darkA + glowA, 0.0, 0.92);
  let col = mix(vec3<f32>(0.01, 0.012, 0.02), sh.glowAlpha.rgb, clamp(glowA / max(totalA, 0.001), 0.0, 1.0));
  return vec4<f32>(col, totalA);
}
`;

export const WIRE_WGSL = /* wgsl */ `
struct SceneUniforms {
  viewProj: mat4x4<f32>,
  cameraPosTime: vec4<f32>,
  bgExposure: vec4<f32>,
  trayAnim: vec4<f32>,
  swarmAppear: vec4<f32>,
  trayMorph: vec4<f32>,
};

struct DieUniforms {
  model: mat4x4<f32>,
  tintIntensity: vec4<f32>,
  accentLayer: vec4<f32>,
  glowFinish: vec4<f32>,
  params: vec4<f32>,
  numColorDepth: vec4<f32>,
  numOutlineCrit: vec4<f32>,
  critColorMode: vec4<f32>,
  surfacePbr: vec4<f32>,
  interiorCtrl: vec4<f32>,
  localGravity: vec4<f32>,
  worldCenterScale: vec4<f32>,
  sloshOptics: vec4<f32>,
  appearCtrl: vec4<f32>,
};

@group(0) @binding(0) var<uniform> scene: SceneUniforms;
@group(1) @binding(0) var<uniform> die: DieUniforms;

@vertex
fn vs_main(@location(0) pos: vec3<f32>) -> @builtin(position) vec4<f32> {
  let s = mix(0.72, 1.004, clamp(die.appearCtrl.x, 0.0, 1.0));
  let wp = die.model * vec4<f32>(pos * s, 1.0);
  return scene.viewProj * wp;
}

@fragment
fn fs_main() -> @location(0) vec4<f32> {
  let a = clamp(die.appearCtrl.x, 0.0, 1.0);
  if (a <= 0.02) {
    discard;
  }
  return vec4<f32>(0.96, 0.80, 0.36, 0.85 * a);
}
`;

// ============================================================================
// MODULAR WEBGPU WGSL SPECIALIZATION BUCKETS & ASSEMBLER
// ============================================================================

/**
 * Compact volumetric bucket ranges for modular WebGPU WGSL pipelines.
 * Splits the 19 volumetric modes into 5 small, high-occupancy WGSL pipelines
 * (0 raymarch loops for solid, 4–5 loops max per volumetric bucket) so Dawn/Tint
 * (DXC, Metal, Vulkan) compiles fast and maintains high shader warp occupancy.
 */
export const VOLUMETRIC_SHADER_BUCKETS: ReadonlyArray<readonly [number, number]> = [
  [0, 0],   // Bucket 0: Solid dice (0 raymarch loops)
  [1, 4],   // Bucket 1: Liquid, Gas/Shadow, Arcane Core, Clockwork
  [5, 9],   // Bucket 2: Glacial, Magma, Spores, Eye of Sauron, Black Hole
  [10, 13], // Bucket 3: Tempest, Constellation, Spider Web, Dragon Heart
  [14, 18], // Bucket 4: Deep Space, Sakura, Aurora, Phoenix, Jellyfish
];

export function getVolumetricShaderBucket(interiorMode: number): number {
  const m = Math.round(interiorMode);
  if (m <= 0) return 0;
  if (m <= 4) return 1;
  if (m <= 9) return 2;
  if (m <= 13) return 3;
  return 4;
}

/**
 * Solid-only procedural surface layers (heavy Voronoi/relief surfaces omitted from
 * volumetric buckets when `volSurfOnly=true`, maximizing GPU occupancy & fast compile).
 */
export const SOLID_ONLY_SURFACE_LAYERS: ReadonlySet<number> = new Set([
  5, 8, 10, 14, 15, 16, 18, 20, 22, 25, 27, 40, 47, 49, 53, 54,
]);

/**
 * Compact surface-layer bucket ranges for solid-die WebGPU specialization.
 * Eliminates 56-way branch divergence & register pressure while keeping startup
 * instant via Bucket 0 ([0, 0]).
 */
export const SURFACE_SHADER_BUCKETS: ReadonlyArray<readonly [number, number]> = [
  [0, 0],   // Bucket 0: Clean PBR baseline (0 Voronoi, 0 relief — instant startup)
  [1, 13],  // Bucket 1: Official solid materials (Runestone, Rusted Iron, Gilded)
  [14, 16], // Bucket 2: High-relief organic materials (Bone, Fungal, Corrupted Wood)
  [17, 28], // Bucket 3: Studio minerals & metals (Kintsugi, Opal, Mercury, Damascus, Porcelain, Carrara)
  [29, 55], // Bucket 4: Atelier, prism, genre & pearl/shell showcase materials
];

export function getSurfaceShaderBucket(layerId: number): number {
  const l = Math.round(layerId);
  if (l <= 0) return 0;
  if (l <= 13) return 1;
  if (l <= 16) return 2;
  if (l <= 28) return 3;
  return 4;
}

function replaceMarkerSection(src: string, startTag: string, endTag: string, replacement: string): string {
  const sIdx = src.indexOf(startTag);
  const eIdx = src.indexOf(endTag);
  if (sIdx < 0 || eIdx < 0 || eIdx <= sIdx) return src;
  return src.slice(0, sIdx) + replacement + src.slice(eIdx + endTag.length);
}

function extractMarkerSection(src: string, startTag: string, endTag: string): string {
  const sIdx = src.indexOf(startTag);
  const eIdx = src.indexOf(endTag);
  if (sIdx < 0 || eIdx < 0 || eIdx <= sIdx) return '';
  return src.slice(sIdx + startTag.length, eIdx);
}

function parseLayerIds(headerLine: string): number[] {
  const ids: number[] = [];
  const re = /layerId\s*==\s*(\d+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(headerLine)) !== null) {
    ids.push(Number(m[1]));
  }
  return ids;
}

function filterIfElseLayerBlocks(
  body: string,
  includeLayer: (layerId: number) => boolean,
): { code: string; keptCount: number } {
  const trimmed = body.trim();
  if (!trimmed) return { code: '', keptCount: 0 };

  // Split strictly on top-level `else if (layerId == ...)` so nested conditionals never break slicing
  const parts = trimmed.split(/\n\s*\}\s*else\s+if\s*\((?=layerId\s*==)/);
  const keptBlocks: string[] = [];

  for (let i = 0; i < parts.length; i++) {
    let chunk = parts[i].trim();
    let condAndBody: string;
    if (i === 0) {
      // Starts with `if (`
      condAndBody = chunk.replace(/^if\s*\(/, '');
    } else {
      condAndBody = chunk;
    }
    // Strip trailing `}` only on the last block
    if (i === parts.length - 1 && condAndBody.endsWith('}')) {
      condAndBody = condAndBody.slice(0, -1).trimEnd();
    }
    const headerEnd = condAndBody.indexOf(')');
    if (headerEnd < 0) continue;
    const header = condAndBody.slice(0, headerEnd);
    const ids = parseLayerIds(header);
    if (ids.some(includeLayer)) {
      keptBlocks.push(`(${condAndBody}`);
    }
  }

  if (keptBlocks.length === 0) {
    return { code: '', keptCount: 0 };
  }
  const assembled = keptBlocks
    .map((block, idx) => (idx === 0 ? `  if ${block}\n  }` : ` else if ${block}\n  }`))
    .join('');
  return { code: assembled, keptCount: keptBlocks.length };
}

function filterVolumetricBlocks(body: string, volMin: number, volMax: number): string {
  const parts = body.split(/\n\s*if\s*\(mode\s*==\s*(\d+)\)\s*\{/);
  const kept: string[] = [];
  // parts[0] is leading whitespace; then pairs of (modeStr, blockBody)
  for (let i = 1; i + 1 < parts.length; i += 2) {
    const modeNum = Number(parts[i]);
    if (modeNum >= volMin && modeNum <= volMax) {
      kept.push(`  if (mode == ${modeNum}) {${parts[i + 1]}`);
    }
  }
  return kept.join('\n');
}

function stripUnusedHelper(src: string, fnName: string, startTag: string, endTag: string): string {
  const withoutDef = replaceMarkerSection(src, startTag, endTag, '');
  if (!withoutDef.includes(`${fnName}(`)) {
    return withoutDef;
  }
  return src;
}

const WGSL_BUILD_CACHE = new Map<string, string>();

/**
 * Builds a specialized, compact, high-occupancy WebGPU WGSL shader module for
 * volumetric range `[volMin, volMax]` and surface layer range `[surfMin, surfMax]`.
 * Dead volumetric modes, solid-only surface branches, relief functions, and unused
 * Voronoi/noise helpers are stripped at assembly time.
 */
export function buildDiceWgsl(
  volMin = 1,
  volMax = 18,
  surfMin = 0,
  surfMax = 55,
  volSurfOnly = false,
): string {
  const cacheKey = `${volMin}:${volMax}:${surfMin}:${surfMax}:${volSurfOnly ? 1 : 0}`;
  const cached = WGSL_BUILD_CACHE.get(cacheKey);
  if (cached) return cached;

  let src = DICE_WGSL;
  const hasVol = volMax >= 1 && volMin <= volMax;

  // 1. Specialize or strip volumetric raymarcher
  if (!hasVol) {
    src = replaceMarkerSection(src, '// @VOL_SECTION_START', '// @VOL_SECTION_END', '');
    src = replaceMarkerSection(src, '// @VOL_CALL_START', '// @VOL_CALL_END', '');
  } else {
    const volBody = extractMarkerSection(src, '// @VOL_BODY_START', '// @VOL_BODY_END');
    const filteredVol = filterVolumetricBlocks(volBody, volMin, volMax);
    src = replaceMarkerSection(src, '// @VOL_BODY_START', '// @VOL_BODY_END', `\n${filteredVol}\n`);
  }

  // 2. Specialize surface layers
  const includeLayer = (id: number): boolean => {
    if (id === 0) return surfMin <= 0;
    if (id < surfMin || id > surfMax) return false;
    if (volSurfOnly && SOLID_ONLY_SURFACE_LAYERS.has(id)) return false;
    return true;
  };
  const surfBody = extractMarkerSection(src, '// @SURF_BODY_START', '// @SURF_BODY_END');
  const filteredSurf = filterIfElseLayerBlocks(surfBody, includeLayer);
  src = replaceMarkerSection(src, '// @SURF_BODY_START', '// @SURF_BODY_END', `\n${filteredSurf.code}\n`);

  // 3. Specialize or strip procedural Mikkelsen surface relief
  const reliefBody = extractMarkerSection(src, '// @RELIEF_BODY_START', '// @RELIEF_BODY_END');
  const filteredRelief = filterIfElseLayerBlocks(reliefBody, includeLayer);
  if (filteredRelief.keptCount === 0) {
    src = replaceMarkerSection(src, '// @RELIEF_FN_START', '// @RELIEF_FN_END', '');
    src = replaceMarkerSection(src, '// @RELIEF_CALL_START', '// @RELIEF_CALL_END', '');
  } else {
    src = replaceMarkerSection(src, '// @RELIEF_BODY_START', '// @RELIEF_BODY_END', `\n${filteredRelief.code}\n`);
  }

  // 4. Dead-code strip heavy helper functions (Magma, Wood, Fungal, Voronoi) if unreferenced
  src = stripUnusedHelper(src, 'evalMagmaBasalt', '// @HELPER_MAGMA_START', '// @HELPER_MAGMA_END');
  src = stripUnusedHelper(src, 'evalWoodGrain', '// @HELPER_WOOD_START', '// @HELPER_WOOD_END');
  src = stripUnusedHelper(src, 'evalFungalSurface', '// @HELPER_FUNGAL_START', '// @HELPER_FUNGAL_END');
  src = stripUnusedHelper(src, 'orcVoronoi3', '// @HELPER_VORONOI_START', '// @HELPER_VORONOI_END');

  WGSL_BUILD_CACHE.set(cacheKey, src);
  return src;
}

/**
 * Ultra-minimal guaranteed-to-compile WebGPU WGSL PBR fallback (zero noise, zero loops).
 * Used only as the final Tier-4 safety net if a specialized pipeline fails validation.
 */
export const DICE_WGSL_MINIMAL = /* wgsl */ `
struct SceneUniforms {
  viewProj: mat4x4<f32>,
  cameraPosTime: vec4<f32>,
  bgExposure: vec4<f32>,
  trayAnim: vec4<f32>,
  swarmAppear: vec4<f32>,
  trayMorph: vec4<f32>,
};

struct DieUniforms {
  model: mat4x4<f32>,
  tintIntensity: vec4<f32>,
  accentLayer: vec4<f32>,
  glowFinish: vec4<f32>,
  params: vec4<f32>,
  numColorDepth: vec4<f32>,
  numOutlineCrit: vec4<f32>,
  critColorMode: vec4<f32>,
  surfacePbr: vec4<f32>,
  interiorCtrl: vec4<f32>,
  localGravity: vec4<f32>,
  worldCenterScale: vec4<f32>,
  sloshOptics: vec4<f32>,
  appearCtrl: vec4<f32>,
};

@group(0) @binding(0) var<uniform> scene: SceneUniforms;
@group(1) @binding(0) var<uniform> die: DieUniforms;
@group(2) @binding(0) var decalSampler: sampler;
@group(2) @binding(1) var decalTex: texture_2d<f32>;
@group(2) @binding(2) var normalTex: texture_2d<f32>;

struct VertexIn {
  @location(0) pos: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) uv: vec2<f32>,
  @location(3) edgeMask: f32,
  @location(4) tangent: vec4<f32>,
};

struct VertexOut {
  @builtin(position) clipPos: vec4<f32>,
  @location(0) worldPos: vec3<f32>,
  @location(1) worldNormal: vec3<f32>,
  @location(2) worldTangent: vec4<f32>,
  @location(3) localPos: vec3<f32>,
  @location(4) localNormal: vec3<f32>,
  @location(5) uv: vec2<f32>,
  @location(6) edgeMask: f32,
};

@vertex
fn vs_main(v: VertexIn) -> VertexOut {
  var out: VertexOut;
  let wp = die.model * vec4<f32>(v.pos, 1.0);
  out.clipPos = scene.viewProj * wp;
  out.worldPos = wp.xyz;
  let m3 = mat3x3<f32>(die.model[0].xyz, die.model[1].xyz, die.model[2].xyz);
  out.worldNormal = normalize(m3 * v.normal);
  out.worldTangent = vec4<f32>(normalize(m3 * v.tangent.xyz), v.tangent.w);
  out.localPos = v.pos;
  out.localNormal = v.normal;
  out.uv = v.uv;
  out.edgeMask = v.edgeMask;
  return out;
}

@fragment
fn fs_main(in: VertexOut) -> @location(0) vec4<f32> {
  let decal = textureSample(decalTex, decalSampler, in.uv);
  let nMap = textureSample(normalTex, decalSampler, in.uv).xyz * 2.0 - vec3<f32>(1.0);
  let V = normalize(scene.cameraPosTime.xyz - in.worldPos);
  let geoN = normalize(in.worldNormal);
  let T = normalize(in.worldTangent.xyz - geoN * dot(geoN, in.worldTangent.xyz));
  let B = cross(geoN, T) * in.worldTangent.w;
  let faceMask = 1.0 - smoothstep(0.46, 0.52, in.edgeMask);
  let nScale = 0.85 * die.numColorDepth.a * faceMask;
  let N = normalize(T * (nMap.x * nScale) + B * (nMap.y * nScale) + geoN * max(nMap.z, 0.1));
  let numFill = smoothstep(0.18, 0.72, decal.r) * faceMask;
  let cavityAO = decal.g * faceMask;
  let baseCol = mix(die.tintIntensity.rgb, die.accentLayer.rgb, in.edgeMask * 0.25);
  let albedo = mix(baseCol * (1.0 - cavityAO * 0.45), die.numColorDepth.rgb, numFill * 0.92);
  let keyL = vec3<f32>(0.360041, 0.828095, 0.432049);
  let NdotL = max(dot(N, keyL), 0.0);
  let NdotV = max(dot(N, V), 0.001);
  let H = normalize(V + keyL);
  let rough = clamp(die.surfacePbr.y, 0.08, 0.96);
  let metal = clamp(die.surfacePbr.x, 0.0, 1.0);
  let spec = pow(max(dot(N, H), 0.0), mix(96.0, 8.0, rough)) * mix(1.0, 0.12, rough);
  let F0 = mix(vec3<f32>(0.04), albedo, metal);
  let fres = pow(1.0 - NdotV, 4.0);
  let hemi = mix(vec3<f32>(0.08, 0.09, 0.12), vec3<f32>(0.36, 0.40, 0.48), N.y * 0.5 + 0.5);
  let lit = albedo * (1.0 - metal * 0.85) * (hemi + vec3<f32>(2.1, 2.0, 1.85) * NdotL * 0.42)
    + (F0 + (vec3<f32>(1.0) - F0) * fres) * (spec * 1.45 * NdotL + hemi * 0.45)
    + die.glowFinish.rgb * fres * 0.22 * die.tintIntensity.a;
  let hdr = lit * scene.bgExposure.w;
  let mapped = clamp((hdr * (2.51 * hdr + vec3<f32>(0.03))) / (hdr * (2.43 * hdr + vec3<f32>(0.59)) + vec3<f32>(0.14)), vec3<f32>(0.0), vec3<f32>(1.0));
  return vec4<f32>(pow(mapped, vec3<f32>(1.0 / 2.2)), 1.0);
}
`;

export function generatePortableShaderSnippet(
  shader: ORCShaderPreset,
  tint: string,
  accent: string,
  glow: string,
  intensity: number,
  params: number[],
): string {
  const layerName = shader.layer || 'art';
  return `// OpenRollClient (ORC) Surface + Volumetric Interior Shader — surface:${layerName}
// Pure Direct WebGPU (WGSL) — @orc/dice-foundry
export const ORC_SHADER_ENTRY = {
  id: '${shader.id}',
  name: '${shader.name}',
  layer: '${layerName}',
  layerIndex: ${LAYER_INDEX_MAP[shader.layer] ?? 0},
  sound: '${shader.sound}',
  animated: true,
  tint: '${tint}',
  accent: '${accent}',
  glow: '${glow}',
  intensity: ${intensity.toFixed(2)},
  surface: ${JSON.stringify(shader.surface)},
  params: [${params.map((p) => Number(p.toFixed(2))).join(', ')}],
} as const;

// Direct WebGPU WGSL Uniform Block (256-byte aligned dynamic offset per die):
//   struct DieUniforms {
//     model:            mat4x4<f32>,
//     tintIntensity:    vec4<f32>, // (${tint}, ${intensity.toFixed(2)})
//     accentLayer:      vec4<f32>, // (${accent}, ${LAYER_INDEX_MAP[shader.layer] ?? 0})
//     glowFinish:       vec4<f32>, // (${glow}, inkFinish)
//     params:           vec4<f32>, // (${params.map((p) => Number(p.toFixed(2))).join(', ')})
//     numColorDepth:    vec4<f32>, // (numeralColor, carveDepth)
//     numOutlineCrit:   vec4<f32>, // (cavityColor, critStrength)
//     critColorMode:    vec4<f32>, // (critColor, critMode)
//     surfacePbr:       vec4<f32>, // (metalness, roughness, clearcoat, transmission)
//     interiorCtrl:     vec4<f32>, // (interiorMode, glassClarity, fillLevel, agitation)
//     localGravity:     vec4<f32>, // (localGravityUp.xyz, labelVfxMode)
//     worldCenterScale: vec4<f32>, // (worldCenter.xyz, dieScale)
//     sloshOptics:      vec4<f32>, // (sloshX, sloshZ, ior, dieSeed)
//   };
`;
}
