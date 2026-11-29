// Adjust the gap between crosshair lines
// GAME-HUD-CROSSHAIR-R003

import { type CrosshairState } from '../types';

export interface GapOptions {
  gap: number;
}

/**
 * Adjust the gap between crosshair lines.
 * The game adjusts the gap between crosshair lines.
 */
export function setCrosshairGap(
  state: CrosshairState,
  options: GapOptions,
): CrosshairState {
  state.gap = Math.max(0, Math.min(20, options.gap));
  return state;
}

/**
 * Get the current gap value.
 */
export function getCrosshairGap(state: CrosshairState): number {
  return state.gap;
}

/**
 * Increase gap by a delta amount.
 */
export function increaseGap(state: CrosshairState, delta: number): CrosshairState {
  return setCrosshairGap(state, { gap: state.gap + delta });
}

/**
 * Decrease gap by a delta amount.
 */
export function decreaseGap(state: CrosshairState, delta: number): CrosshairState {
  return setCrosshairGap(state, { gap: state.gap - delta });
}
