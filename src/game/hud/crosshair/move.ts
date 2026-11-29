// Widen the crosshair when the player moves
// GAME-HUD-CROSSHAIR-R005

import { type CrosshairState } from '../types';

export interface MovementOptions {
  isMoving: boolean;
  movementSpeed: number;
  maxWideGap: number;
}

/**
 * Widen the crosshair when the player moves.
 * The game widens the crosshair when the player moves.
 */
export function adjustCrosshairOnMovement(
  state: CrosshairState,
  options: MovementOptions,
): CrosshairState {
  const { isMoving, movementSpeed = 0, maxWideGap = 12 } = options;

  if (isMoving && movementSpeed > 0.1) {
    state.isWide = true;
    const widenAmount = Math.min(maxWideGap, movementSpeed * 3);
    state.gap = Math.max(state.gap, widenAmount);
  } else {
    state.isWide = false;
  }

  return state;
}

/**
 * Check if the crosshair is currently widened.
 */
export function isCrosshairWide(state: CrosshairState): boolean {
  return state.isWide;
}
