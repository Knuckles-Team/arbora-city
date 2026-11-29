// GAME-AUDIO-SPATIALIZE-R003 — Doppler frequency shift for moving sources

import { AudioPosition } from '../types.js';

/** Represents a velocity vector in 3D space. */
export interface Velocity3D {
  x: number;
  y: number;
  z: number;
}

/**
 * Calculate Doppler shift factor for a moving source relative to a listener.
 * Uses the standard Doppler formula: f' = f * (v / (v ± vs))
 * where v is the speed of sound and vs is the source velocity component
 * along the axis toward the listener.
 * @param sourcePosition — current source position
 * @param sourceVelocity — velocity of the source
 * @param listenerPosition — current listener position
 * @param listenerVelocity — velocity of the listener
 * @param speedOfSound — speed of sound in the medium (default 343 m/s)
 * @returns frequency shift factor (1.0 = no shift, >1 = higher pitch, <1 = lower)
 */
export function calculateDopplerShift(
  sourcePosition: AudioPosition,
  sourceVelocity: Velocity3D,
  listenerPosition: AudioPosition,
  listenerVelocity: Velocity3D,
  speedOfSound: number = 343,
): number {
  // Direction from source to listener
  const dx = listenerPosition.x - sourcePosition.x;
  const dy = listenerPosition.y - sourcePosition.y;
  const dz = listenerPosition.z - sourcePosition.z;
  const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

  if (dist === 0) {
    return 1.0;
  }

  // Normalized direction
  const nx = dx / dist;
  const ny = dy / dist;
  const nz = dz / dist;

  // Project velocities onto the direction vector
  const sourceVelocityToward = sourceVelocity.x * nx + sourceVelocity.y * ny + sourceVelocity.z * nz;
  const listenerVelocityToward = listenerVelocity.x * nx + listenerVelocity.y * ny + listenerVelocity.z * nz;

  // Doppler formula: f' = f * (v + vl) / (v - vs)
  // vs positive when source moves toward listener
  // vl positive when listener moves toward source
  const numerator = speedOfSound + listenerVelocityToward;
  const denominator = speedOfSound - sourceVelocityToward;

  if (denominator === 0) {
    return 1.0;
  }

  return numerator / denominator;
}

/**
 * Apply Doppler shift to a PannerNode by setting its velocity and speed-of-sound.
 * @param panner — the PannerNode to configure
 * @param sourceVelocity — velocity of the sound source
 * @param dopplerFactor — Doppler effect strength (default 1.0)
 */
export function applyDopplerToPanner(
  panner: PannerNode,
  sourceVelocity: Velocity3D,
  dopplerFactor: number = 1.0,
): void {
  panner.dopplerFactor.value = dopplerFactor;
  panner.velocityX.value = sourceVelocity.x;
  panner.velocityY.value = sourceVelocity.y;
  panner.velocityZ.value = sourceVelocity.z;
}
