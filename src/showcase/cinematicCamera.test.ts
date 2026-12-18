import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createCinematicOrbitState,
  stepCinematicOrbit,
  type CinematicOrbitMode,
} from './cinematicCamera';

const ALL_MODES: CinematicOrbitMode[] = ['inspect', 'arena', 'tower', 'matrix', 'sets-grid'];

test('cinematic camera orbit eases in smoothly without initial jump across all modes', () => {
  for (const mode of ALL_MODES) {
    const basePitch = 0.62;
    const baseDist = 9.5;
    let state = createCinematicOrbitState(basePitch, baseDist);
    let yaw = 0.35;

    // First tiny frame should stay virtually identical to starting pose (no sudden snap)
    const first = stepCinematicOrbit(state, mode, yaw, 1 / 60);
    assert.ok(Math.abs(first.targetYaw - yaw) < 0.01, `${mode}: no initial yaw jump`);
    assert.ok(Math.abs(first.targetPitch - basePitch) < 0.01, `${mode}: no initial pitch jump`);
    assert.ok(Math.abs(first.targetDist - baseDist) < 0.05, `${mode}: no initial dist jump`);

    state = first.state;
    yaw = first.targetYaw;

    // After 4 seconds of smooth orbit, yaw advances monotonically and pitch/dist stay finite and bounded
    for (let i = 0; i < 240; i++) {
      const next = stepCinematicOrbit(state, mode, yaw, 1 / 60);
      assert.ok(next.targetYaw > yaw, `${mode}: yaw advances continuously`);
      assert.ok(Number.isFinite(next.targetPitch) && next.targetPitch >= 0.14 && next.targetPitch <= 1.38);
      assert.ok(Number.isFinite(next.targetDist) && next.targetDist > baseDist * 0.9 && next.targetDist < baseDist * 1.1);
      state = next.state;
      yaw = next.targetYaw;
    }

    assert.ok(state.ease > 0.99, `${mode}: orbit eases smoothly to full speed`);
    assert.ok(yaw > 0.35 + 0.4, `${mode}: meaningful cinematic orbital sweep over 4s`);
  }
});
