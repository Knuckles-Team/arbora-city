// Hide the crosshair when not aiming
// GAME-HUD-CROSSHAIR-R004

import { type CrosshairState } from '../types';

/**
 * Hide the crosshair when not aiming.
 * The game hides the crosshair when not aiming.
 */
export function hideCrosshair(state: CrosshairState): CrosshairState {
  state.visible = false;
  return state;
}

/**
 * Show the crosshair.
 */
export function showCrosshair(state: CrosshairState): CrosshairState {
  state.visible = true;
  return state;
}

/**
 * Toggle crosshair visibility.
 */
export function toggleCrosshairVisibility(
  state: CrosshairState,
): CrosshairState {
  state.visible = !state.visible;
  return state;
}
