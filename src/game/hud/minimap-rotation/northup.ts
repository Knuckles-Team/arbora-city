// Toggle north-up map mode
// GAME-HUD-MINIMAP-ROTATION-R001

import { type MinimapState } from '../types';

export interface NorthUpOptions {
  enabled: boolean;
}

/**
 * Toggle north-up mode.
 * The game toggles north-up map mode.
 */
export function toggleNorthUp(
  state: MinimapState,
  enabled: boolean,
): MinimapState {
  return { ...state, northUp: enabled };
}

/**
 * Get the effective heading for north-up mode.
 */
export function getNorthUpHeading(state: MinimapState, playerHeading: number): number {
  if (state.northUp) {
    return 0;
  }
  return playerHeading;
}

/**
 * Check if north-up mode is active.
 */
export function isNorthUpActive(state: MinimapState): boolean {
  return state.northUp;
}
