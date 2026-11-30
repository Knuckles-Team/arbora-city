// GAME-GAMEMODE-VOTE-MAP-R002 — Collect a player's vote for a map

import { getVoteOptions } from './options.ts';

/**
 * Collect vote.
 * GAME-GAMEMODE-VOTE-MAP-R002
 */
export function collectVote(playerId: string, mapId: string): boolean {
  const options = getVoteOptions();
  const option = options.find(o => o.id === mapId);
  if (!option) return false;

  option.votes++;
  return true;
}

/**
 * Get vote count for a map.
 */
export function getVoteCount(mapId: string): number {
  const options = getVoteOptions();
  return options.find(o => o.id === mapId)?.votes ?? 0;
}

/**
 * Get votes for all maps.
 */
export function getAllVotes(): Map<string, number> {
  const map = new Map<string, number>();
  for (const option of getVoteOptions()) {
    map.set(option.id, option.votes);
  }
  return map;
}
