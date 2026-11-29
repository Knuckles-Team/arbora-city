// GAME-NPC-FOLLOW-R003

/**
 * Stop following behavior.
 * GAME-NPC-FOLLOW-R003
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
 * GAME-NPC-FOLLOW-R003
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
