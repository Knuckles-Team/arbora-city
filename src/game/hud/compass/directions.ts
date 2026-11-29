// Show N, S, E, W directions on the compass
// GAME-HUD-COMPASS-R002

import { type CompassDirection, type CompassState } from '../types';

/**
 * Get all compass direction markers.
 * The game shows N, S, E, W on the compass.
 */
export function getCompassDirections(state: CompassState): CompassDirection[] {
  return state.directions.map((dir) => ({ ...dir }));
}

/**
 * Get a specific direction by label.
 */
export function getDirectionByLabel(
  state: CompassState,
  label: string,
): CompassDirection | null {
  const upperLabel = label.toUpperCase();
  const dir = state.directions.find(
    (d) => d.label.toUpperCase() === upperLabel,
  );
  return dir ? { ...dir } : null;
}

/**
 * Check if a direction is visible.
 */
export function isDirectionVisible(state: CompassState, label: string): boolean {
  const dir = state.directions.find(
    (d) => d.label.toUpperCase() === label.toUpperCase(),
  );
  return dir?.visible ?? false;
}
