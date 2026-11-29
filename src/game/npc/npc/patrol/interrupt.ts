// GAME-NPC-PATROL-R005

/**
 * Interrupt patrol when a threat is detected.
 * GAME-NPC-PATROL-R005
 */

import type { NpcId } from '../base-types.js';
import { getNpcRoute } from './define.js';

export interface PatrolInterrupt {
  npcId: NpcId;
  interrupted: boolean;
  reason: string;
  savedWaypointIndex: number;
}

/**
 * Interrupt patrol when a threat is detected.
 * GAME-NPC-PATROL-R005
 */
export function interruptPatrol(
  npcId: NpcId,
  reason: string = 'threat_detected'
): PatrolInterrupt {
  const route = getNpcRoute(npcId);
  if (!route) {
    return {
      npcId,
      interrupted: false,
      reason: 'no_route',
      savedWaypointIndex: -1,
    };
  }

  const savedIndex = route.currentWaypointIndex;
  route.currentWaypointIndex = route.waypoints.length; // Mark as complete

  return {
    npcId,
    interrupted: true,
    reason,
    savedWaypointIndex: savedIndex,
  };
}

export function resumePatrol(npcId: NpcId, waypointIndex: number): boolean {
  const route = getNpcRoute(npcId);
  if (!route) return false;
  if (waypointIndex >= 0 && waypointIndex < route.waypoints.length) {
    route.currentWaypointIndex = waypointIndex;
    return true;
  }
  return false;
}
