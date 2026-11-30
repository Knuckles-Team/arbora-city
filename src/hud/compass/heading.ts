// Update compass heading with camera rotation
// GAME-HUD-COMPASS-R003

import { CompassState } from '../types.ts';

/**
 * Update the compass heading based on camera rotation.
 * The game updates the compass heading with camera rotation.
 */
export function updateCompassHeading(
  state: CompassState,
  cameraRotation: number,
): CompassState {
  // Normalize heading to 0-360 range
  let heading = cameraRotation % 360;
  if (heading < 0) {
    heading += 360;
  }
  // Avoid negative zero
  state.heading = heading || 0;
  state.visible = true;

  return state;
}

/**
 * Get the current heading rounded to nearest cardinal direction.
 */
export function getCardinalDirection(heading: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(heading / 45) % 8;
  return directions[index];
}
