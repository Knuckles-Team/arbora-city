// GAME-GAMEMODE-VOTE-MAP-R003 — Change the map based on vote results

import { getVoteOptions } from './options.ts';
import { collectVote } from './collect.ts';

export interface MapChangeResult {
  selectedMap: string;
  voteCount: number;
  totalVotes: number;
  threshold: number;
}

/**
 * Change map on vote.
 * GAME-GAMEMODE-VOTE-MAP-R003
 */
export function changeMap(): MapChangeResult | null {
  const options = getVoteOptions();
  if (options.length === 0) return null;

  const totalVotes = options.reduce((sum, o) => sum + o.votes, 0);
  if (totalVotes === 0) {
    // No votes, pick random
    const selected = options[Math.floor(Math.random() * options.length)];
    return { selectedMap: selected.id, voteCount: 0, totalVotes: 0, threshold: 0 };
  }

  const selected = options.reduce((best, current) => current.votes > best.votes ? current : best);
  return {
    selectedMap: selected.id,
    voteCount: selected.votes,
    totalVotes,
    threshold: Math.ceil(totalVotes * 0.5),
  };
}

/**
 * Check if the selected map has majority.
 */
export function hasMajority(mapId: string): boolean {
  const option = getVoteOptions().find(o => o.id === mapId);
  if (!option) return false;
  const totalVotes = getVoteOptions().reduce((sum, o) => sum + o.votes, 0);
  return totalVotes > 0 && option.votes > totalVotes / 2;
}
