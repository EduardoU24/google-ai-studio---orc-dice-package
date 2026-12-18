/**
 * Hardware-Instanced Direct WebGPU WGSL Shaders for Multi-Thousand Dice Swarms.
 *
 * Architecture:
 *  - Zero CPU matrix builds: rotates vertices, normals & tangents directly from per-instance
 *    quaternions (`iQuat`) in the vertex shader.
 *  - Single 6 KB Shader Palette UBO holding all 48+ presets parameterized into 8 reusable
 *    Modular Shader Archetypes (`archetypeId = 0..7`), eliminating 48-way branch divergence.
 *  - Distance-adaptive fragment LOD: close dice sample V-carve normal maps + crisp carved bevels;
 *    distant dice skip normal-map taps to cut texture bandwidth in half.
 *  - Renders 5,000+ live colliding dice in 1–2 hardware-instanced WebGPU draw calls.
 */

export const MAX_PALETTE_ENTRIES = 64;
export const PALETTE_STRIDE_VEC4 = 6;
export const PALETTE_STRIDE_FLOATS = PALETTE_STRIDE_VEC4 * 4; // 24 floats = 96 bytes per preset
export const PALETTE_BUFFER_FLOATS = MAX_PALETTE_ENTRIES * PALETTE_STRIDE_FLOATS; // 1536 floats = 6144 bytes
export const INSTANCE_STRIDE_FLOATS = 12; // iPosScale(4) + iQuat(4) + iMeta(4)
export const INSTANCE_STRIDE_BYTES = INSTANCE_STRIDE_FLOATS * 4; // 48 bytes per GPU instance
export const MAX_INSTANCED_DICE = 8192;

export const INSTANCED_DICE_WGSL = /* wgsl */ `
struct SceneUniforms {
  viewProj: mat4x4<f32>,
  cameraPosTime: vec4<f32>,
  bgExposure: vec4<f32>,
  trayAnim: vec4<f32>,
  swarmAppear: vec4<f32>, // x: global appear (0..1), y: modeOverride (-1 auto, 0..7), z: dir (+1/-1), w: stagger
  trayMorph: vec4<f32>,   // x: openFlat, y: bendCurl, z: placeLift, w: cornerRelax
};

struct PaletteUniforms {
  entries: array<vec4<f32>, 384>, // 64 presets * 6 vec4
};

@group(0) @binding(0) var<uniform> scene: SceneUniforms;
@group(1) @binding(0) var<uniform> palette: PaletteUniforms;
@group(2) @binding(0) var decalSampler: sampler;
@group(2) @binding(1) var decalTex: texture_2d<f32>;
@group(2) @binding(2) var normalTex: texture_2d<f32>;

struct VertexIn {
  @location(0) pos: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) uv: vec2<f32>,
  @location(3) edgeMask: f32,
  @location(4) tangent: vec4<f32>,
  @location(5) iPosScale: vec4<f32>, // xyz: world pos, w: uniform scale
  @location(6) iQuat: vec4<f32>,     // xyzw: unit quaternion
  @location(7) iMeta: vec4<f32>,     // x: presetIdx, y: seed, z: highlight (0..1), w: edgeSoftness
};

struct VertexOut {
  @builtin(position) clipPos: vec4<f32>,
  @location(0) worldPos: vec3<f32>,
  @location(1) worldNormal: vec3<f32>,
  @location(2) worldTangent: vec4<f32>,
  @location(3) localPos: vec3<f32>,
  @location(4) uv: vec2<f32>,
  @location(5) edgeMask: f32,
  @location(6) instMeta: vec4<f32>,
};

fn rotateByQuat(v: vec3<f32>, q: vec4<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn evalInstAppear(seed: f32) -> f32 {
  let g = clamp(scene.swarmAppear.x, 0.0, 1.0);
  if (g >= 0.999) { return 1.0; }
  if (g <= 0.001) { return 0.0; }
  let stag = clamp(scene.swarmAppear.w, 0.0, 0.65);
  let off = fract(seed * 0.6180339) * stag;
  return clamp((g * (1.0 + stag) - off), 0.0, 1.0);
}

@vertex
fn vs_main(v: VertexIn) -> VertexOut {
  var out: VertexOut;
  let a = evalInstAppear(v.iMeta.y);
  let ease = a * a * (3.0 - 2.0 * a);
  let invA = 1.0 - ease;
  let spring = 1.0 + sin(ease * 3.14159265) * 0.085 * invA;
  let pid = clamp(i32(v.iMeta.x + 0.5), 0, 63);
  let arch = i32(palette.entries[pid * 6 + 1].a + 0.5);
  let explodeOff = select(0.0, invA * invA * 0.30, arch == 5 || arch == 1);
  let pLocal = select(
    v.pos * (mix(0.68, 1.0, ease) * spring) + v.normal * explodeOff,
    v.pos,
    a >= 0.999
  );
  let lift = select(invA * invA * 0.38 * v.iPosScale.w, 0.0, a >= 0.999);
  let wpBase = rotateByQuat(pLocal * v.iPosScale.w, v.iQuat) + v.iPosScale.xyz;
  let wp = vec3<f32>(wpBase.x, wpBase.y + lift, wpBase.z);
  out.clipPos = scene.viewProj * vec4<f32>(wp, 1.0);
  out.worldPos = wp;
  out.worldNormal = normalize(rotateByQuat(v.normal, v.iQuat));
  out.worldTangent = vec4<f32>(normalize(rotateByQuat(v.tangent.xyz, v.iQuat)), v.tangent.w);
  out.localPos = v.pos;
  out.uv = v.uv;
  out.edgeMask = v.edgeMask;
  out.instMeta = v.iMeta;
  return out;
}

// Analytical 3D Gyroid SDF (~6 ALU ops vs ~120 ALU ops for 3D hash lattice noise)
fn instGyroid3(p: vec3<f32>) -> f32 {
  return dot(sin(p), cos(p.yzx)) * 0.333333 + 0.5;
}

fn fastNoise3(p: vec3<f32>) -> f32 {
  let g1 = instGyroid3(p * 1.45);
  let g2 = instGyroid3(p * 2.95 + vec3<f32>(1.7, -2.3, 0.9));
  return g1 * 0.68 + g2 * 0.32;
}

fn acesFast(x: vec3<f32>) -> vec3<f32> {
  return clamp((x * (2.51 * x + vec3<f32>(0.03))) / (x * (2.43 * x + vec3<f32>(0.59)) + vec3<f32>(0.14)), vec3<f32>(0.0), vec3<f32>(1.0));
}

@fragment
fn fs_main(in: VertexOut) -> @location(0) vec4<f32> {
  let pid = clamp(i32(in.instMeta.x + 0.5), 0, 63);
  let baseIdx = pid * 6;
  let v0 = palette.entries[baseIdx + 0]; // tint.rgb, intensity
  let v1 = palette.entries[baseIdx + 1]; // accent.rgb, archetypeId
  let v2 = palette.entries[baseIdx + 2]; // glow.rgb, inkFinish
  let v3 = palette.entries[baseIdx + 3]; // numColor.rgb, interiorMode
  let v4 = palette.entries[baseIdx + 4]; // metal, rough, clearcoat, clarity
  let v5 = palette.entries[baseIdx + 5]; // p0, p1, labelVfxMode, emissiveStr

  let tint = v0.rgb;
  let intensity = v0.a;
  let accent = v1.rgb;
  let archetype = i32(v1.a + 0.5);
  let glow = v2.rgb;
  let numColor = v3.rgb;
  let metalBase = v4.x;
  let roughBase = v4.y;
  let clearcoat = v4.z;
  let clarity = v4.w;
  let p0 = v5.x;
  let p1 = v5.y;
  let labelVfx = i32(v5.z + 0.5);
  let emissiveStr = v5.w;
  let t = scene.cameraPosTime.w;
  let seed = in.instMeta.y;

  let toCam = scene.cameraPosTime.xyz - in.worldPos;
  let camDist = length(toCam);
  let V = toCam / max(camDist, 1e-4);

  var N = normalize(in.worldNormal);
  let decal = textureSample(decalTex, decalSampler, in.uv);
  let inkMask = decal.r;
  let cavityMask = decal.g;
  let lipMask = decal.a;

  // Distance-adaptive normal mapping: crisp V-carve bevel normals up close, zero texture tap far away
  if (camDist < 24.0 && (cavityMask > 0.02 || lipMask > 0.02)) {
    let nMap = textureSampleLevel(normalTex, decalSampler, in.uv, 0.0).xyz * 2.0 - vec3<f32>(1.0);
    let T = normalize(in.worldTangent.xyz);
    let B = cross(N, T) * in.worldTangent.w;
    let fade = 1.0 - smoothstep(16.0, 24.0, camDist);
    N = normalize(mix(N, normalize(T * nMap.x + B * nMap.y + N * nMap.z), fade * 0.85));
  }

  let NdotV = max(dot(N, V), 0.001);
  let invNdotV = 1.0 - NdotV;
  let inv2 = invNdotV * invNdotV;
  let fr = inv2 * invNdotV;
  let edgeSoft = in.instMeta.w;
  let rim = smoothstep(0.32, 0.92, in.edgeMask) * (1.0 - edgeSoft * 0.45);
  let lp = in.localPos;
  let nearDetail = camDist < 26.0;

  var albedo = tint;
  var metal = metalBase;
  var rough = roughBase;
  var emissive = vec3<f32>(0.0);

  // 8 Reusable Modular Shader Archetypes (zero 48-way branch explosion, distance-LOD noise skip)
  switch archetype {
    case 0: {
      let coreDot = NdotV * sqrt(NdotV);
      let swirl = 0.5 + 0.5 * sin(lp.y * 5.2 + lp.x * 3.1 + t * 1.4 + seed);
      albedo = mix(accent * 0.42, tint * 0.88, 0.35 + coreDot * 0.65);
      let innerCore = mix(tint, glow * 1.35, 0.45 + 0.45 * swirl) * coreDot * (0.42 + clarity * 0.52);
      emissive = innerCore * (0.55 + intensity * 0.48) + glow * (fr * 0.68 + rim * 0.25) * intensity;
      rough = min(rough, 0.14);
    }
    case 1: {
      var n = 0.5 + 0.35 * sin(lp.x * 4.5 + lp.y * 3.8 + seed);
      if (nearDetail) {
        n = fastNoise3(lp * max(2.2, p0) + vec3<f32>(seed * 0.13));
      }
      let seam = 1.0 - smoothstep(0.0, 0.22 + p1 * 0.12, abs(n - 0.5));
      albedo = mix(accent, tint, smoothstep(0.2, 0.8, n));
      albedo = mix(albedo, glow * 0.85, seam * 0.55);
      emissive = glow * seam * (0.55 + emissiveStr * 0.95) * intensity;
      rough = mix(rough, max(0.18, rough * 0.55), seam);
    }
    case 2: {
      var grain = 0.52;
      if (nearDetail) {
        grain = fastNoise3(vec3<f32>(lp.x * 9.0, lp.y * 2.4, lp.z * 9.0) + vec3<f32>(seed * 0.17));
      }
      albedo = mix(accent, tint, 0.45 + grain * 0.55);
      albedo = mix(albedo, tint * 1.18, rim * 0.4);
      emissive = glow * (rim * 0.18 + fr * 0.12) * emissiveStr * intensity;
      rough = clamp(rough + (grain - 0.5) * 0.18, 0.12, 0.85);
    }
    case 3: {
      let wave = 0.5 + 0.5 * sin(lp.x * 6.5 + lp.z * 5.2 + t * 2.0 + seed);
      albedo = mix(accent, tint, 0.5 + 0.5 * wave);
      metal = max(metal, 0.94);
      rough = clamp(0.08 + wave * 0.08, 0.06, 0.22);
      emissive = glow * (fr * 0.26 + wave * 0.08) * emissiveStr * intensity;
    }
    case 4: {
      var smoke = 0.5 + 0.35 * sin(lp.y * 3.2 - t * 0.9 + seed);
      if (nearDetail) {
        smoke = fastNoise3(lp * 2.8 + vec3<f32>(t * 0.45, -t * 0.35, seed * 0.2));
      }
      albedo = mix(accent * 0.35, tint, smoke * 0.72);
      emissive = glow * (inv2 * 0.85 + smoke * 0.22) * intensity;
    }
    case 5: {
      var warp = 0.5;
      if (nearDetail) {
        warp = fastNoise3(lp * max(2.0, p0 * 0.75) + vec3<f32>(seed * 0.21));
      }
      let band = 0.5 + 0.5 * sin((lp.x + lp.y * 0.7 + warp * 2.4) * 5.0);
      albedo = mix(accent, tint, smoothstep(0.18, 0.82, band));
      emissive = glow * smoothstep(0.75, 0.96, band) * emissiveStr * 0.45 * intensity;
    }
    case 6: {
      let phase = NdotV * 5.5 + lp.y * 2.2 + seed * 0.3;
      let irid = vec3<f32>(0.5 + 0.5 * cos(phase), 0.5 + 0.5 * cos(phase + 2.094), 0.5 + 0.5 * cos(phase + 4.188));
      albedo = mix(tint, mix(accent, irid, 0.65), 0.42 + fr * 0.48);
      emissive = mix(glow, irid, 0.55) * (fr * 0.52 + 0.14) * intensity;
      rough = min(rough, 0.16);
    }
    default: {
      let g = abs(fract(lp * 3.2) - vec3<f32>(0.5));
      let line = 1.0 - smoothstep(0.03, 0.10, min(min(g.x, g.y), g.z));
      let pulse = 0.72 + 0.28 * sin(t * 2.4 + seed);
      albedo = mix(accent, tint, 0.45 + 0.55 * NdotV);
      emissive = glow * (line * 0.78 * pulse + fr * 0.42) * intensity;
    }
  }

  // Carved numeral ink & optional animated label VFX
  var finalInk = numColor;
  var inkEmit = vec3<f32>(0.0);
  if (inkMask > 0.02) {
    if (labelVfx > 0) {
      let pulse = 0.72 + 0.28 * sin(t * 2.6 + seed);
      inkEmit = mix(numColor, glow, 0.55) * (0.75 * pulse);
    }
    albedo = mix(albedo, finalInk, inkMask * 0.92);
    metal = mix(metal, 0.35, inkMask * 0.6);
    rough = mix(rough, 0.28, inkMask * 0.7);
    emissive = mix(emissive, inkEmit, inkMask * 0.85);
  }
  albedo = albedo * (1.0 - cavityMask * 0.32);

  // Fast pre-normalized 2-light Studio PBR + analytical softbox reflection
  let keyL = vec3<f32>(0.37139, 0.81706, 0.44567);
  let rimL = vec3<f32>(-0.46424, 0.52614, -0.71183);

  let NdotL1 = max(dot(N, keyL), 0.0);
  let NdotL2 = max(dot(N, rimL), 0.0);
  let H1 = normalize(V + keyL);
  let NdotH1 = max(dot(N, H1), 0.0);
  let specPow = mix(96.0, 10.0, rough);
  let spec1 = pow(NdotH1, specPow) * mix(1.15, 0.12, rough);

  let R = reflect(-V, N);
  let softbox = smoothstep(0.55, 0.92, R.y) * 0.65 + smoothstep(0.65, 0.96, dot(R, keyL)) * 0.95;
  let envCol = mix(vec3<f32>(0.08, 0.09, 0.12), vec3<f32>(0.38, 0.42, 0.50), R.y * 0.5 + 0.5) + vec3<f32>(softbox);

  let F0 = mix(vec3<f32>(0.04), albedo, metal);
  let F = F0 + (vec3<f32>(1.0) - F0) * (inv2 * inv2);
  let kD = (vec3<f32>(1.0) - F) * (1.0 - metal);

  let hemi = mix(vec3<f32>(0.08, 0.09, 0.11), vec3<f32>(0.34, 0.37, 0.44), N.y * 0.5 + 0.5);
  let diff = kD * albedo * (hemi + vec3<f32>(1.08, 1.04, 0.98) * NdotL1 * 1.12 + vec3<f32>(0.68, 0.78, 0.95) * NdotL2 * 0.42);
  let spec = F * (spec1 * 1.65 * NdotL1 + envCol * mix(0.95, 0.22, rough));
  let coatDot = NdotH1 * NdotH1;
  let coat4 = coatDot * coatDot;
  let coat16 = coat4 * coat4 * coat4 * coat4;
  let coat = vec3<f32>(1.0) * clearcoat * (coat16 * coat16 * coat4) * 0.65 * NdotL1;

  // Pick / hover gold highlight rim
  let pickHl = in.instMeta.z;
  let pickRim = vec3<f32>(1.0, 0.84, 0.36) * (fr * 1.35 + 0.18) * pickHl;

  // AAA analytical Gyroid SDF + Dual-Band HDR phase-front appear/disappear for 5,000+ instanced dice
  let instA = evalInstAppear(seed);
  var appearEmit = vec3<f32>(0.0);
  if (instA < 0.998) {
    if (instA <= 0.004) {
      discard;
    }
    let modeSel = select(i32(scene.swarmAppear.y + 0.5), archetype, scene.swarmAppear.y < -0.5);
    let hNorm = clamp(lp.y * 0.56 + 0.5, 0.0, 1.0);
    let gBase = instGyroid3(lp * 4.4 + vec3<f32>(seed * 1.3, t * 0.65, -seed));
    let gFine = instGyroid3(lp * 9.2 + vec3<f32>(-t * 1.1, seed * 0.7, t * 0.5));
    let nv = gBase * 0.72 + gFine * 0.28;
    let metric = select(mix(hNorm, nv, 0.52), hNorm * 0.84 + nv * 0.16, modeSel == 2 || modeSel == 7);
    let cutoff = mix(-0.16, 1.16, instA);
    let distFront = cutoff - metric;
    if (distFront < 0.0) {
      discard;
    }
    let innerCore = exp(-distFront * 36.0);
    let outerBand = 1.0 - smoothstep(0.0, 0.18, distFront);
    let phaseEnv = sin(instA * 3.14159265);
    let isMolten = modeSel == 1 || modeSel == 2;
    let edgeCol = select(mix(glow, vec3<f32>(0.68, 0.94, 1.15), 0.35), vec3<f32>(1.75, 0.68, 0.16), isMolten);
    let hotCore = select(vec3<f32>(1.95, 2.25, 2.60), vec3<f32>(2.75, 2.05, 1.05), isMolten);
    let shield = (fr * 0.72 + rim * 0.42) * phaseEnv;
    appearEmit = edgeCol * (outerBand * outerBand * 1.55 + shield * 0.85) + hotCore * innerCore * 1.35;
  }

  let hdr = (diff + spec + coat + emissive + pickRim + appearEmit) * scene.bgExposure.w;
  let mapped = acesFast(hdr);
  return vec4<f32>(sqrt(mapped), 1.0);
}
`;

export const INSTANCED_SHADOW_WGSL = /* wgsl */ `
struct SceneUniforms {
  viewProj: mat4x4<f32>,
  cameraPosTime: vec4<f32>,
  bgExposure: vec4<f32>,
  trayAnim: vec4<f32>,
  swarmAppear: vec4<f32>,
  trayMorph: vec4<f32>,
};

@group(0) @binding(0) var<uniform> scene: SceneUniforms;

struct VOut {
  @builtin(position) clipPos: vec4<f32>,
  @location(0) uv: vec2<f32>,
  @location(1) alpha: f32,
};

@vertex
fn vs_main(
  @location(0) pos: vec3<f32>,
  @location(2) uv: vec2<f32>,
  @location(5) iPosScale: vec4<f32>,
) -> VOut {
  var o: VOut;
  let hFade = clamp(1.0 - max(0.0, iPosScale.y - 0.55) * 0.16, 0.12, 1.0);
  let s = iPosScale.w * (1.38 + max(0.0, iPosScale.y - 0.55) * 0.14);
  let wp = vec3<f32>(iPosScale.x + pos.x * s, 0.014, iPosScale.z + pos.z * s);
  o.clipPos = scene.viewProj * vec4<f32>(wp, 1.0);
  o.uv = uv;
  o.alpha = 0.42 * hFade * clamp(scene.swarmAppear.x, 0.0, 1.0);
  return o;
}

@fragment
fn fs_main(in: VOut) -> @location(0) vec4<f32> {
  let d = length(in.uv - vec2<f32>(0.5)) * 2.0;
  let a = (1.0 - smoothstep(0.10, 0.82, d));
  return vec4<f32>(0.01, 0.012, 0.02, a * a * in.alpha);
}
`;
