// GAME-ENVIRONMENT-TIME-SPEED-R003 — Accelerated time mode

import { getTimeSpeedController } from './speed.ts';

/**
 * Accelerated time state.
 */
export interface AcceleratedTimeState {
  /** Whether accelerated time is active. */
  enabled: boolean;
  /** The current multiplier. */
  multiplier: number;
  /** Seconds elapsed in accelerated time. */
  elapsedAccelerated: number;
}

let state: AcceleratedTimeState = {
  enabled: false,
  multiplier: 10.0,
  elapsedAccelerated: 0,
};

/**
 * Enable accelerated time mode.
 */
export function enableAcceleratedTime(multiplier?: number): void {
  state.enabled = true;
  if (multiplier !== undefined) {
    state.multiplier = multiplier;
  }
}

/**
 * Disable accelerated time mode.
 */
export function disableAcceleratedTime(): void {
  state.enabled = false;
  state.elapsedAccelerated = 0;
}

/**
 * Toggle accelerated time mode.
 */
export function toggleAcceleratedTime(): void {
  state.enabled = !state.enabled;
  if (!state.enabled) {
    state.elapsedAccelerated = 0;
  }
}

/**
 * Update accelerated time with real delta time.
 * Returns the accelerated game minutes elapsed.
 */
export function updateAcceleratedTime(deltaTime: number): number {
  if (!state.enabled) return 0;

  state.elapsedAccelerated += deltaTime;
  const controller = getTimeSpeedController();
  const config = controller.getConfig();

  // Calculate accelerated game time
  const acceleratedMultiplier = config.accelerationMultiplier * state.multiplier;
  const gameMinutesElapsed =
    (deltaTime / config.secondsPerGameMinute) * acceleratedMultiplier;

  return gameMinutesElapsed;
}

/**
 * Check if accelerated time is currently active.
 */
export function isAccelerated(): boolean {
  return state.enabled;
}

/**
 * Get the current accelerated state.
 */
export function getAcceleratedState(): AcceleratedTimeState {
  return { ...state };
}
