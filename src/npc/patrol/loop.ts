// GAME-NPC-PATROL-R004

/**
 * Loop the patrol route when the end is reached.
 * GAME-NPC-PATROL-R004
 */

import type { NpcId } from '../base-types.js';
import { getNpcRoute } from './define.js';

export interface LoopResult {
  npcId: NpcId;
  looped: boolean;
  loopCount: number;
}

/**
 * Loop the patrol route when the end is reached.
 * GAME-NPC-PATROL-R004
 */
export function loopPatrolRoute(npcId: NpcId): LoopResult {
  const route = getNpcRoute(npcId);
  if (!route || !route.loop) {
    return {
      npcId,
      looped: false,
      loopCount: 0,
    };
  }

  if (route.currentWaypointIndex >= route.waypoints.length - 1) {
    route.currentWaypointIndex = 0;
    route.completedCycles = (route.completedCycles || 0) + 1;
    return {
      npcId,
      looped: true,
      loopCount: route.completedCycles,
    };
  }

  return {
    npcId,
    looped: false,
    loopCount: 0,
  };
}
