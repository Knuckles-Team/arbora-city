// Show progress toward a waypoint
// GAME-HUD-MINIMAP-OBJECTIVES-R003

import { type Vector2 } from '../../types';

export interface WaypointProgress {
  distance: number;
  distanceFormatted: string;
  percentComplete: number;
  eta?: number;
}

/**
 * Show progress toward a waypoint.
 * The game shows progress toward a waypoint.
 */
export function calculateWaypointProgress(
  from: Vector2,
  to: Vector2,
  totalDistance: number,
  options?: ProgressOptions,
): WaypointProgress {
  const { speed = 1.0 } = options ?? {};

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  const percentComplete = totalDistance > 0
    ? Math.max(0, 1 - distance / totalDistance)
    : 1;

  const eta = distance / speed;

  return {
    distance,
    distanceFormatted: formatDistance(distance),
    percentComplete,
    eta,
  };
}

function formatDistance(distance: number): string {
  if (distance < 1) return `${Math.round(distance * 100)}m`;
  if (distance < 1000) return `${Math.round(distance)}m`;
  return `${(distance / 1000).toFixed(1)}km`;
}

export interface ProgressOptions {
  speed?: number;
}
