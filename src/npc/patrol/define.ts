// GAME-NPC-PATROL-R001

/**
 * Patrol route definition with waypoints.
 * GAME-NPC-PATROL-R001
 */

import type { NpcId, PatrolRoute, TilePos } from '../base-types.js';

const patrolRoutes = new Map<string, PatrolRoute>();
const npcRouteMap = new Map<NpcId, string>();
let routeIdCounter = 0;

/**
 * Define a patrol route with waypoints.
 * GAME-NPC-PATROL-R001
 */
export function definePatrolRoute(
  name: string,
  waypoints: TilePos[],
  speed: number = 1,
  loop: boolean = true
): PatrolRoute {
  const id = `patrol-${++routeIdCounter}`;
  const route: PatrolRoute = {
    id,
    name,
    waypoints,
    speed,
    loop,
    currentWaypointIndex: 0,
    completedCycles: 0,
  };
  patrolRoutes.set(id, route);
  return route;
}

export function getRoute(id: string): PatrolRoute | undefined {
  return patrolRoutes.get(id);
}

export function getAllRoutes(): PatrolRoute[] {
  return Array.from(patrolRoutes.values());
}

export function assignRoute(
  npcId: NpcId,
  routeId: string
): boolean {
  const route = patrolRoutes.get(routeId);
  if (!route) return false;
  npcRouteMap.set(npcId, routeId);
  return true;
}

export function getNpcRoute(npcId: NpcId): PatrolRoute | undefined {
  const routeId = npcRouteMap.get(npcId);
  return patrolRoutes.get(routeId || '');
}

export function removeRoute(id: string): boolean {
  const removed = patrolRoutes.delete(id);
  if (removed) {
    for (const [npcId, routeId] of npcRouteMap) {
      if (routeId === id) {
        npcRouteMap.delete(npcId);
      }
    }
  }
  return removed;
}

/**
 * Clear all patrol route data (for testing).
 */
export function clearPatrolRoutes(): void {
  patrolRoutes.clear();
  npcRouteMap.clear();
  routeIdCounter = 0;
}

/**
 * Clear all patrol route data (alias for testing compatibility).
 */
export function clearAllPatrolRoutes(): void {
  patrolRoutes.clear();
  npcRouteMap.clear();
  routeIdCounter = 0;
}
