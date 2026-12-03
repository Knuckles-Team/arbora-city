// CITY-NPC-R010.3

/**
 * Stop following behavior.
 * CITY-NPC-R010.3
 */

import type { NpcId } from '../base-types.js';
import { getCommand, clearCommand } from './command.js';

export interface FollowStopResult {
  npcId: NpcId;
  wasFollowing: boolean;
  reason: string;
}

/**
 * Stop an NPC from following.
 * CITY-NPC-R010.3
 */
export function stopFollowing(npcId: NpcId, reason: string = 'manual'): FollowStopResult {
  const cmd = getCommand(npcId);
  const wasFollowing = cmd?.mode === 'follow' && cmd?.active === true;

  clearCommand(npcId);

  return {
    npcId,
    wasFollowing,
    reason,
  };
}

export function getStopReason(npcId: NpcId): string | undefined {
  const cmd = getCommand(npcId);
  return cmd?.active ? undefined : 'stopped';
}
