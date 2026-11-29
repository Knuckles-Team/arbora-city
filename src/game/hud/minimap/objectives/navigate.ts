// Navigate toward a waypoint
// GAME-HUD-MINIMAP-OBJECTIVES-R002

import { type Vector2 } from '../../types';

export interface NavigationResult {
  heading: number;
  distance: number;
  arrived: boolean;
}

/**
 * Navigate toward a waypoint.
 * The game navigates toward a waypoint.
 */
export function navigateToWaypoint(
  from: Vector2,
  to: Vector2,
  options?: NavigateOptions,
): NavigationResult {
  const { threshold = 2.0 } = options ?? {};

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  const heading = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
  const arrived = distance <= threshold;

  return { heading, distance, arrived };
}

export interface NavigateOptions {
  threshold?: number;
}

/**
 * Get the normalized direction vector to a waypoint.
 */
export function getDirectionToWaypoint(
  from: Vector2,
  to: Vector2,
): Vector2 {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.sqrt(dx * dx + dy * dy);

  if (length === 0) return { x: 0, y: 0 };

  return { x: dx / length, y: dy / length };
}
