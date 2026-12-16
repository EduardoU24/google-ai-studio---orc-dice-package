/**
 * Pure Showcase Helpers for Visual Loaded-Die Landing & Upward-Face Alignment.
 *
 * Uses @orc/dice-foundry's pure visual orientation APIs (`getPolyhedronBlueprint`,
 * `blendLoadedDieRotation`) without mutating any physics rigid body state.
 */

import { DieType, getPolyhedronBlueprint } from '../orc-dice-foundry';

export type LoadedLandingMode = 'off' | 'max' | 'min' | 'custom';
export type InspectAlignMode = 'camera' | 'up';

/**
 * Resolves the target face value for a die given a showcase loaded-landing mode.
 * Returns `undefined` when `mode === 'off'` (pure natural physics landing).
 */
export function resolveLoadedTargetValue(
  dieType: DieType,
  mode: LoadedLandingMode,
  customValue: number,
): number | undefined {
  if (mode === 'off') return undefined;

  const bp = getPolyhedronBlueprint(dieType);
  if (dieType === 'd100') {
    if (mode === 'max') return 0; // '00' percentile crit
    if (mode === 'min') return 10; // '10' lowest non-00 tens face
    if (customValue >= 95 || customValue <= 0) return 0;
  }

  let minVal = Infinity;
  let maxVal = -Infinity;
  for (const f of bp.faces) {
    if (f.value < minVal) minVal = f.value;
    if (f.value > maxVal) maxVal = f.value;
  }

  if (mode === 'max') return maxVal;
  if (mode === 'min') return minVal;

  // Custom: snap to closest valid face value on this die
  const wanted = Number.isFinite(customValue) ? customValue : maxVal;
  let bestVal = bp.faces[0].value;
  let bestDist = Infinity;
  for (const f of bp.faces) {
    const dist = Math.abs(f.value - wanted);
    if (dist < bestDist || (dist === bestDist && f.value < bestVal)) {
      bestDist = dist;
      bestVal = f.value;
    }
  }
  return bestVal;
}

/**
 * Smooth visual-only blend factor [0..1] for loaded-die shortest-arc alignment.
 * Stays near 0 while tumbling quickly, ramps smoothly as the die loses kinetic
 * energy, and reaches 1.0 by the time the die settles on the tray.
 */
export function computeLoadedBlendAlpha(
  linearSpeed: number,
  angularSpeed: number,
  settleTimer: number,
  rollElapsed: number,
): number {
  const kinetic = linearSpeed + angularSpeed * 0.45;
  const velT = clamp01((2.4 - kinetic) / 2.0) * 0.85;
  const settleT = clamp01(settleTimer / 0.24);
  const timeoutT = clamp01((rollElapsed - 2.2) / 1.1);
  const raw = Math.max(velT, settleT, timeoutT);
  return raw * raw * (3 - 2 * raw);
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}
