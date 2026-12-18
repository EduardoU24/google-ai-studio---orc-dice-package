import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three/webgpu';
import {
  BEVEL_ATTRIBUTE,
  BITANGENT_ATTRIBUTE,
  DIE_GLOW_ATTRIBUTE,
  DIE_READ_ATTRIBUTE,
  DIE_STATE_ATTRIBUTE,
  EDiceStinger,
  FACE_INDEX_ATTRIBUTE,
  FACE_UV_ATTRIBUTE,
  FX_CELL_ATTRIBUTE,
  FX_PLACE_ATTRIBUTE,
  FX_TINT_ATTRIBUTE,
  ORC_POLYHEDRA,
  ORC_SURFACE_LAYER_REGISTRY,
  ORC_SURFACE_THEMES,
  OrcDiceFxInstances,
  OrcDicePlaybackAdapter,
  OrcDiceVfxRealizer,
  TANGENT_ATTRIBUTE,
  buildOrcDiceGeometry,
  createDeterministicThrowTrack,
  createNumbersMaskTexture,
  createOrcDieMaterial,
  getOrcPolyhedronSpec,
  getOrcSurfaceTheme,
  readWinningFaceFromQuaternion,
  sampleSimFrame,
  serializeOrcTheme,
} from '../index';

describe('ORC Portable Architecture Parity Suite', () => {
  it('exposes all 56 visual looks as pure JSON-serializable IDiceSurfaceTheme records with 100% layer registry coverage', () => {
    assert.equal(ORC_SURFACE_THEMES.length, 56);
    for (const theme of ORC_SURFACE_THEMES) {
      // Round-trip pure JSON serialization
      const parsed = JSON.parse(serializeOrcTheme(theme));
      assert.equal(parsed.id, theme.id);
      assert.equal(parsed.layer, theme.layer);
      assert.equal(parsed.params.length, 4);
      assert.ok(typeof parsed.surface.metalness === 'number');
      assert.ok(typeof parsed.surface.roughness === 'number');
      assert.ok(typeof parsed.surface.transmission === 'number');
      assert.ok(typeof parsed.surface.ior === 'number');
      assert.ok(typeof parsed.surface.clearcoat === 'number');
      assert.ok(typeof parsed.surface.emissiveStrength === 'number');
      assert.ok(
        theme.layer in ORC_SURFACE_LAYER_REGISTRY,
        `Missing TSL layer evaluator for '${theme.layer}' (${theme.id})`,
      );
    }
  });

  it('builds all 8 ORC polyhedra (d4..d100 + coin) in both chamfered and standard-uv modes with exact geometry attributes', () => {
    assert.deepEqual([...ORC_POLYHEDRA], ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100', 'coin']);
    for (const kind of ORC_POLYHEDRA) {
      const chamfered = buildOrcDiceGeometry(kind, 'chamfered', 1.0);
      const standard = buildOrcDiceGeometry(kind, 'standard-uv', 1.0);

      for (const attr of [
        'position',
        'normal',
        'uv',
        FACE_UV_ATTRIBUTE,
        FACE_INDEX_ATTRIBUTE,
        BEVEL_ATTRIBUTE,
        TANGENT_ATTRIBUTE,
        BITANGENT_ATTRIBUTE,
      ]) {
        assert.ok(chamfered.geometry.getAttribute(attr), `${kind} chamfered missing ${attr}`);
        assert.ok(standard.geometry.getAttribute(attr), `${kind} standard-uv missing ${attr}`);
      }

      // Chamfered geometry must contain bevel facets (aBevel === 1, aFaceIndex === -1)
      const bevelArr = chamfered.geometry.getAttribute(BEVEL_ATTRIBUTE).array as Float32Array;
      const faceIdxArr = chamfered.geometry.getAttribute(FACE_INDEX_ATTRIBUTE).array as Float32Array;
      let bevelVerts = 0;
      let faceVerts = 0;
      for (let i = 0; i < bevelArr.length; i++) {
        if (bevelArr[i] === 1) {
          bevelVerts++;
          assert.equal(faceIdxArr[i], -1);
        } else {
          faceVerts++;
          assert.ok(faceIdxArr[i] >= 0);
        }
      }
      assert.ok(bevelVerts > 0, `${kind} chamfered should have bevel facets`);
      assert.ok(faceVerts > 0, `${kind} chamfered should have numbered face facets`);

      // d4 must use apex readMode = 1; all others readMode = 0
      const spec = getOrcPolyhedronSpec(kind);
      assert.equal(spec.readMode, kind === 'd4' ? 1 : 0);

      chamfered.geometry.dispose();
      standard.geometry.dispose();
    }
  });

  it('creates dual-backend TSL MeshStandardNodeMaterial with zero onBeforeCompile and proper translucent & uniform handles', () => {
    const theme = getOrcSurfaceTheme('stained-cathedral');
    const maskTex = createNumbersMaskTexture('d20');
    const handle = createOrcDieMaterial({
      theme,
      numbersMaskTexture: maskTex,
      atlasCols: 5,
      atlasRows: 4,
      geometryMode: 'chamfered',
      translucent: true,
    });

    assert.ok(handle.material instanceof THREE.MeshStandardNodeMaterial);
    // Ensure zero custom onBeforeCompile override
    assert.equal(handle.material.onBeforeCompile, THREE.Material.prototype.onBeforeCompile);
    // Translucent crystal mode exact ORC contract: depthWrite = false, renderOrder = 11
    assert.equal(handle.material.transparent, true);
    assert.equal(handle.material.depthWrite, false);
    assert.equal(handle.recommendedRenderOrder, 11);

    // Uniforms expose { value } handles for zero-branching JS tick code
    handle.uniforms.time.value = 1.25;
    handle.uniforms.engrave.value = 0.88;
    handle.uniforms.relief.value = 0.72;
    assert.equal(handle.uniforms.time.value, 1.25);

    // Toggling translucent off restores opaque pass depthWrite = true, renderOrder = 0
    handle.setTranslucent(false);
    assert.equal(handle.material.transparent, false);
    assert.equal(handle.material.depthWrite, true);
    assert.equal(handle.recommendedRenderOrder, 0);
    assert.equal(handle.uniforms.bodyOpacity.value, 1.0);

    // Every single one of the 56 surface layers compiles cleanly into a TSL node material
    for (const t of ORC_SURFACE_THEMES) {
      const m = createOrcDieMaterial({
        theme: t,
        numbersMaskTexture: maskTex,
        atlasCols: 5,
        atlasRows: 4,
      });
      assert.ok(m.material.colorNode);
      assert.ok(m.material.emissiveNode);
      assert.ok(m.material.opacityNode);
      m.dispose();
    }

    handle.dispose();
    maskTex.dispose();
  });

  it('drives deterministic event-driven playback, exact instanced GPU attributes, selective result glow, and IVfxRealizer bursts', () => {
    const geomBundle = buildOrcDiceGeometry('d20', 'chamfered', 0.85);
    const maskTex = createNumbersMaskTexture('d20');
    const theme = getOrcSurfaceTheme('dragon-heart');
    const matHandle = createOrcDieMaterial({
      theme,
      numbersMaskTexture: maskTex,
      atlasCols: geomBundle.spec.atlasCols,
      atlasRows: geomBundle.spec.atlasRows,
    });

    const fx = new OrcDiceFxInstances({
      numbersMaskTexture: maskTex,
      atlasCols: geomBundle.spec.atlasCols,
      atlasRows: geomBundle.spec.atlasRows,
    });
    const vfx = new OrcDiceVfxRealizer(fx);
    assert.equal(vfx.pack, 'orc-dice-foundry-portable');

    // Verify instanced VFX layers carry exact ORC attribute names
    for (const child of fx.group.children) {
      const im = child as THREE.InstancedMesh;
      assert.ok(im.geometry.getAttribute(FX_PLACE_ATTRIBUTE));
      assert.ok(im.geometry.getAttribute(FX_TINT_ATTRIBUTE));
      assert.ok(im.geometry.getAttribute(FX_CELL_ATTRIBUTE));
      const mat = im.material as THREE.MeshBasicNodeMaterial;
      assert.equal(mat.blending, THREE.AdditiveBlending);
      assert.equal(mat.depthWrite, false);
    }

    const adapter = new OrcDicePlaybackAdapter({
      geometry: geomBundle.geometry,
      material: matHandle.material,
      maxDice: 4,
      fxInstances: fx,
      vfxRealizer: vfx,
      theme,
    });

    // Exact ORC die instanced attributes attached to bucket geometry
    assert.ok(geomBundle.geometry.getAttribute(DIE_STATE_ATTRIBUTE));
    assert.ok(geomBundle.geometry.getAttribute(DIE_GLOW_ATTRIBUTE));
    assert.ok(geomBundle.geometry.getAttribute(DIE_READ_ATTRIBUTE));

    // Deterministic throw track settles cleanly onto chosen winning face
    const trackA = createDeterministicThrowTrack({ kind: 'd20', seed: 9001, stinger: EDiceStinger.Crit });
    const trackB = createDeterministicThrowTrack({ kind: 'd20', seed: 9001, stinger: EDiceStinger.Crit });
    assert.deepEqual(trackA.impacts, trackB.impacts);
    assert.ok(trackA.impacts.length > 0, 'Pre-solved throw should record discrete ground/wall impacts');

    const settledSample = sampleSimFrame(trackA, trackA.settleSeconds + 0.1);
    assert.equal(settledSample.settled, true);
    const topFace = readWinningFaceFromQuaternion('d20', settledSample.quaternion);
    assert.equal(topFace.faceIndex, trackA.resultFaceIndex);

    adapter.loadPlayback({
      tracks: [trackA],
      seed: 9001,
      timescale: 1.0,
      reducedMotion: false,
    });

    // Before settle: glyphGlow === 0, opacity === 1
    const [op0, glow0] = adapter.getDieState(0);
    assert.equal(op0, 1);
    assert.equal(glow0, 0);

    // Trigger Crit settle: glyphGlow > 0, rimStrength > 0, aDieRead matches exact packing
    adapter.triggerSettle(EDiceStinger.Crit, 0);
    adapter.tick(0.1);
    const [op1, glow1, bodyDim1, rim1] = adapter.getDieState(0);
    assert.equal(op1, 1);
    assert.ok(glow1 > 0.2, 'Settled Crit should illuminate winning face glyphGlow');
    assert.ok(bodyDim1 > 0, 'Settled die should dim non-winning body faces');
    assert.ok(rim1 > 0.2, 'Settled Crit should activate Fresnel crit rim');

    const readVec = adapter.getDieRead(0);
    assert.equal(readVec[3], trackA.readMode + 2 * trackA.resultCell);
    assert.ok(vfx.cost() > 0, 'Crit settle should spawn active instanced VFX cost');

    // Manual impact trigger + reducedMotion + clean zero-leak disposal
    const handleId = adapter.triggerImpact('ground', 1.8, 0);
    assert.ok(handleId.length > 0);
    vfx.despawn(handleId);

    adapter.dispose();
    vfx.dispose();
    fx.dispose();
    matHandle.dispose();
    geomBundle.geometry.dispose();
    maskTex.dispose();
    assert.equal(vfx.cost(), 0);
  });
});
