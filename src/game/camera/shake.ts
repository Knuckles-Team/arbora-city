// CITY-AVATAR-R016 — Camera shake effect

import type { Vector3 } from '../types/physics.js';

import { dcos, dsin } from '../../engine/arch/detmath'
/** Internal shake state. */
interface ShakeState {
  offset: Vector3;
  duration: number;
  elapsed: number;
  amplitude: number;
  frequency: number;
  active: boolean;
}

const state: ShakeState = {
  offset: { x: 0, y: 0, z: 0 },
  duration: 0,
  elapsed: 0,
  amplitude: 0,
  frequency: 0,
  active: false,
};

/**
 * Trigger a camera shake. Returns true if shake was started.
 * @param amplitude - Maximum displacement per axis (world units)
 * @param duration - Duration in seconds
 * @param frequency - Oscillation frequency in Hz
 */
export function applyCameraShake(amplitude: number, duration: number, frequency: number = 8): boolean {
  state.amplitude = amplitude;
  state.duration = duration;
  state.elapsed = 0;
  state.frequency = frequency;
  state.active = true;
  return true;
}

/**
 * Update shake offset each frame. Returns the offset to apply.
 */
export function updateShake(deltaSeconds: number): Vector3 {
  if (!state.active) return state.offset;

  state.elapsed += deltaSeconds;
  if (state.elapsed >= state.duration) {
    state.active = false;
    state.offset = { x: 0, y: 0, z: 0 };
    return state.offset;
  }

  const t = (state.elapsed * state.frequency * Math.PI * 2) % (Math.PI * 2);
  const envelope = 1 - state.elapsed / state.duration;
  state.offset = {
    x: dsin(t) * state.amplitude * envelope,
    y: dcos((t * 1.37) % (Math.PI * 2)) * state.amplitude * envelope * 0.7,
    z: dsin((t * 0.73) % (Math.PI * 2)) * state.amplitude * envelope * 0.3,
  };
  return state.offset;
}

/** Check if shake is currently active. */
export function isShaking(): boolean {
  return state.active;
}

/** Get the current shake offset. */
export function getShakeOffset(): Vector3 {
  return state.offset;
}
