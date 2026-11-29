// Remove a waypoint from the minimap
// GAME-HUD-MINIMAP-OBJECTIVES-R004

import { type MinimapEntity } from '../../types';

/**
 * Remove a waypoint.
 * The game removes a waypoint.
 */
export function removeWaypoint(
  entities: MinimapEntity[],
  waypointId: string,
): MinimapEntity[] {
  const index = entities.findIndex(
    (e) => e.id === waypointId && e.type === 'objective',
  );

  if (index !== -1) {
    entities.splice(index, 1);
  }

  return entities;
}

/**
 * Clear all waypoints.
 */
export function clearWaypoints(entities: MinimapEntity[]): MinimapEntity[] {
  return entities.filter((e) => e.type !== 'objective');
}

/**
 * Check if a waypoint exists.
 */
export function hasWaypoint(entities: MinimapEntity[], waypointId: string): boolean {
  return entities.some(
    (e) => e.id === waypointId && e.type === 'objective',
  );
}

/**
 * Get the active waypoint ID, or null.
 */
export function getActiveWaypointId(entities: MinimapEntity[]): string | null {
  const waypoint = entities.find(
    (e) => e.type === 'objective' && e.visible,
  );
  return waypoint ? waypoint.id : null;
}
