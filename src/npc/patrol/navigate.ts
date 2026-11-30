// GAME-NPC-PATROL-R002

/**
 * Navigate an NPC along patrol waypoints.
 * GAME-NPC-PATROL-R002
 */

import type { NpcId, TilePos } from '../base-types.js';
import { getNpcRoute } from './define.js';

export interface PatrolNavigation {
  npcId: NpcId;
  currentWaypoint: TilePos | null;
  nextWaypoint: TilePos | null;
  waypointsRemaining: number;
  completedCycles: number;
}

/**
 * Navigate an NPC along patrol waypoints.
 * GAME-NPC-PATROL-R002
 */
export function navigatePatrol(
  npcId: NpcId
): PatrolNavigation {
  const route = getNpcRoute(npcId);
  if (!route || route.waypoints.length === 0) {
    return {
      npcId,
      currentWaypoint: null,
      nextWaypoint: null,
      waypointsRemaining: 0,
      completedCycles: 0,
    };
  }

  const currentWaypoint = route.waypoints[route.currentWaypointIndex];
  const nextIndex = (route.currentWaypointIndex + 1) % route.waypoints.length;
  const nextWaypoint = route.waypoints[nextIndex];

  const totalWaypoints = route.waypoints.length;
  const progress = route.currentWaypointIndex;

  return {
    npcId,
    currentWaypoint: currentWaypoint,
    nextWaypoint,
    waypointsRemaining: totalWaypoints - progress - 1,
    completedCycles: route.completedCycles || 0,
  };
}

export function advanceWaypoint(npcId: NpcId): boolean {
  const route = getNpcRoute(npcId);
  if (!route) return false;

  const wasLastWaypoint = route.currentWaypointIndex >= route.waypoints.length - 1;
  route.currentWaypointIndex++;
  if (route.currentWaypointIndex >= route.waypoints.length) {
    if (route.loop) {
      route.currentWaypointIndex = 0;
      // Track completed cycle
      route.completedCycles = (route.completedCycles || 0) + 1;
    } else {
      route.currentWaypointIndex = route.waypoints.length - 1;
      return false; // Reached end
    }
  }
  return true;
}

export function setWaypoint(npcId: NpcId, index: number): boolean {
  const route = getNpcRoute(npcId);
  if (!route) return false;
  if (index < 0 || index >= route.waypoints.length) return false;
  route.currentWaypointIndex = index;
  return true;
}
