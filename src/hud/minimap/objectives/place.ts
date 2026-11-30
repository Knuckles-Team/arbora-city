// Place a waypoint on the minimap
// GAME-HUD-MINIMAP-OBJECTIVES-R001

import { MinimapEntity, Vector2 } from '../../types.ts';

export interface WaypointOptions {
  snapToRoad?: boolean;
  radius?: number;
}

/**
 * Place a waypoint on the minimap.
 * The game places a waypoint on the minimap.
 */
export function placeWaypoint(
  entities: MinimapEntity[],
  position: Vector2,
  options?: WaypointOptions,
): MinimapEntity {
  const { radius = 0 } = options ?? {};

  const waypoint: MinimapEntity = {
    id: generateWaypointId(),
    type: 'objective',
    position,
    heading: 0,
    visible: true,
    icon: 'W',
  };

  entities.push(waypoint);
  return waypoint;
}

/**
 * Get the waypoint from the entities list.
 */
export function getWaypoint(
  entities: MinimapEntity[],
  waypointId: string,
): MinimapEntity | null {
  return entities.find((e) => e.id === waypointId && e.type === 'objective') ?? null;
}

/**
 * Check if a position is within waypoint radius.
 */
export function isAtWaypoint(
  position: Vector2,
  waypoint: MinimapEntity,
  radius: number,
): boolean {
  const dx = position.x - waypoint.position.x;
  const dy = position.y - waypoint.position.y;
  return Math.sqrt(dx * dx + dy * dy) <= radius;
}

let _waypointIdCounter = 0;

function generateWaypointId(): string {
  _waypointIdCounter += 1;
  return `wp-${_waypointIdCounter}`;
}
