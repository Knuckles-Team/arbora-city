// Show objective marker on the compass
// GAME-HUD-COMPASS-R004

import { CompassState, CompassDirection } from '../types.ts';

/**
 * Set an objective marker on the compass.
 * The game shows a marker pointing to objectives on the compass.
 */
export function setObjectiveMarker(
  state: CompassState,
  objectiveAngle: number,
): CompassState {
  state.objectiveMarker = {
    label: '*',
    angle: objectiveAngle,
    visible: true,
  };
  return state;
}

/**
 * Clear the objective marker.
 */
export function clearObjectiveMarker(state: CompassState): CompassState {
  state.objectiveMarker = null;
  return state;
}

/**
 * Get the angle to an objective from the current heading.
 */
export function getObjectiveAngle(
  state: CompassState,
  objectiveAngle: number,
): number {
  let angle = objectiveAngle - state.heading;
  // Normalize to -180 to 180
  while (angle > 180) angle -= 360;
  while (angle <= -180) angle += 360;
  return angle;
}
