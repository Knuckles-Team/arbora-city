// GAME-NPC-FOLLOW-R001

/**
 * Follow command for NPCs.
 * GAME-NPC-FOLLOW-R001
 */

import type { NpcId } from '../base-types.js';

export type FollowMode = 'follow' | 'wait' | 'stay';

export interface FollowCommand {
  npcId: NpcId;
  mode: FollowMode;
  targetNpcId?: NpcId;
  targetTileX?: number;
  targetTileY?: number;
  issuedAt: number;
  active: boolean;
}

const commands = new Map<NpcId, FollowCommand>();

/**
 * Command an NPC to follow.
 * GAME-NPC-FOLLOW-R001
 */
export function commandFollow(
  npcId: NpcId,
  targetNpcId: NpcId
): FollowCommand {
  const cmd: FollowCommand = {
    npcId,
    mode: 'follow',
    targetNpcId,
    issuedAt: Date.now(),
    active: true,
  };
  commands.set(npcId, cmd);
  return cmd;
}

export function getCommand(npcId: NpcId): FollowCommand | undefined {
  return commands.get(npcId);
}

export function isFollowing(npcId: NpcId): boolean {
  const cmd = commands.get(npcId);
  return cmd?.mode === 'follow' && cmd?.active === true;
}

export function clearCommand(npcId: NpcId): void {
  commands.delete(npcId);
}

export function clearAllCommands(): void {
  commands.clear();
}
