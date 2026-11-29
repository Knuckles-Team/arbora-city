// GAME-NPC-SLEEP-R006

/**
 * Move an NPC to their bedroom at bedtime.
 * GAME-NPC-SLEEP-R006
 */

import type { NpcId, TilePos } from '../base-types.js';
import { getBedroom } from './assign.js';

export interface NavigateToBedResult {
  npcId: NpcId;
  destination: TilePos | null;
  navigated: boolean;
  reason: string;
}

/**
 * Move an NPC to their bedroom at bedtime.
 * GAME-NPC-SLEEP-R006
 */
export function navigateToBed(npcId: NpcId): NavigateToBedResult {
  const bedroom = getBedroom(npcId);
  if (!bedroom) {
    return {
      npcId,
      destination: null,
      navigated: false,
      reason: 'no_bedroom_assigned',
    };
  }

  return {
    npcId,
    destination: { ...bedroom.location },
    navigated: true,
    reason: 'bedtime_navigation',
  };
}

export function hasBedroom(npcId: NpcId): boolean {
  return getBedroom(npcId) !== undefined;
}
