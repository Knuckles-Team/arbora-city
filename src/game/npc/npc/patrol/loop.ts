// CITY-NPC-R012.3

/**
 * Loop the patrol route when the end is reached.
 * CITY-NPC-R012.3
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
 * CITY-NPC-R012.3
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
    return {
      npcId,
      looped: true,
      loopCount: 1,
    };
  }

  return {
    npcId,
    looped: false,
    loopCount: 0,
  };
}
