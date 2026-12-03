// Toggle health bar visibility on the HUD
// CITY-HUD-R012

import { type HealthBarState } from '../types';

/**
 * Toggle the health bar visibility.
 * The game hides or shows the health bar on the HUD.
 */
export function toggleHealthBarVisibility(
  state: HealthBarState,
): HealthBarState {
  return { ...state, visible: !state.visible };
}

/**
 * Set health bar visibility to a specific value.
 */
export function setHealthBarVisibility(
  state: HealthBarState,
  visible: boolean,
): HealthBarState {
  return { ...state, visible };
}
