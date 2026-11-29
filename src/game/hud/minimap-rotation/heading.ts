// Rotate the minimap based on player heading
// GAME-HUD-MINIMAP-ROTATION-R002

import { type MinimapState, type Vector2 } from '../types';

export interface HeadingRotationOptions {
  playerHeading: number;
  sensitivity?: number;
}

/**
 * Rotate map by heading.
 * The game rotates the minimap based on player heading.
 */
export function rotateByHeading(
  state: MinimapState,
  playerHeading: number,
  options?: HeadingRotationOptions,
): MinimapState {
  const { sensitivity = 1.0 } = options ?? {};
  const heading = (playerHeading * sensitivity) % 360;

  return {
    ...state,
    rotation: heading,
    northUp: false,
  };
}

/**
 * Get the rotation angle for an entity on the minimap given player heading.
 */
export function getEntityRotation(
  entityHeading: number,
  playerHeading: number,
  northUp: boolean,
): number {
  if (northUp) {
    return entityHeading;
  }
  return (entityHeading - playerHeading + 360) % 360;
}

/**
 * Calculate the compass bearing from one position to another, in degrees [0, 360):
 * 0 = north (+y), 90 = east (+x), matching the heading convention used above.
 */
export function calculateAngle(
  from: Vector2,
  to: Vector2,
): number {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return ((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360;
}
