/**
 * Pure Cinematic Orbit Camera Motion Curve for Studio Video Capture.
 *
 * Smoothly eases into a continuous slow orbital crane shot with gentle
 * elevation breathing and subtle dolly zoom, tailored per workspace mode.
 */

export type CinematicOrbitMode = 'arena' | 'tower' | 'inspect' | 'matrix' | 'sets-grid';

export interface CinematicOrbitState {
  phase: number;
  ease: number;
  basePitch: number;
  baseDist: number;
}

export interface CinematicOrbitStepResult {
  state: CinematicOrbitState;
  targetYaw: number;
  targetPitch: number;
  targetDist: number;
}

interface OrbitProfile {
  yawSpeed: number;
  pitchAmp: number;
  pitchFreq: number;
  distAmp: number;
  distFreq: number;
  minPitch: number;
  maxPitch: number;
}

const ORBIT_PROFILES: Record<CinematicOrbitMode, OrbitProfile> = {
  inspect: {
    yawSpeed: 0.34,
    pitchAmp: 0.14,
    pitchFreq: 0.42,
    distAmp: 0.055,
    distFreq: 0.27,
    minPitch: 0.14,
    maxPitch: 1.16,
  },
  arena: {
    yawSpeed: 0.24,
    pitchAmp: 0.11,
    pitchFreq: 0.34,
    distAmp: 0.05,
    distFreq: 0.23,
    minPitch: 0.34,
    maxPitch: 1.22,
  },
  tower: {
    yawSpeed: 0.23,
    pitchAmp: 0.10,
    pitchFreq: 0.32,
    distAmp: 0.05,
    distFreq: 0.22,
    minPitch: 0.30,
    maxPitch: 1.18,
  },
  matrix: {
    yawSpeed: 0.17,
    pitchAmp: 0.08,
    pitchFreq: 0.26,
    distAmp: 0.04,
    distFreq: 0.19,
    minPitch: 0.22,
    maxPitch: 1.38,
  },
  'sets-grid': {
    yawSpeed: 0.16,
    pitchAmp: 0.08,
    pitchFreq: 0.24,
    distAmp: 0.04,
    distFreq: 0.18,
    minPitch: 0.22,
    maxPitch: 1.38,
  },
};

export function createCinematicOrbitState(basePitch: number, baseDist: number): CinematicOrbitState {
  return {
    phase: 0,
    ease: 0,
    basePitch,
    baseDist,
  };
}

export function stepCinematicOrbit(
  prev: CinematicOrbitState,
  mode: CinematicOrbitMode,
  currentYaw: number,
  dt: number,
): CinematicOrbitStepResult {
  const safeDt = Math.max(0, Math.min(0.1, dt));
  const profile = ORBIT_PROFILES[mode];
  const nextEase = Math.min(1, prev.ease + (1 - prev.ease) * (1 - Math.exp(-2.8 * safeDt)));
  const nextPhase = prev.phase + safeDt;

  const nextYaw = currentYaw + profile.yawSpeed * nextEase * safeDt;
  const rawPitch = prev.basePitch + Math.sin(nextPhase * profile.pitchFreq) * profile.pitchAmp * nextEase;
  const nextPitch = Math.max(profile.minPitch, Math.min(profile.maxPitch, rawPitch));
  const nextDist = prev.baseDist * (1 + Math.sin(nextPhase * profile.distFreq) * profile.distAmp * nextEase);

  return {
    state: {
      phase: nextPhase,
      ease: nextEase,
      basePitch: prev.basePitch,
      baseDist: prev.baseDist,
    },
    targetYaw: nextYaw,
    targetPitch: nextPitch,
    targetDist: nextDist,
  };
}
