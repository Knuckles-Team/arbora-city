// GAME-GAMEMODE-VOTE-KICK-R003 — Resolve the vote kick based on results

import { getVoteKickState } from './initiate.ts';

export interface VoteResult {
  kicked: boolean;
  reason: string;
  votesFor: number;
  threshold: number;
  targetPlayerId: string;
}

/**
 * Resolve vote kick.
 * GAME-GAMEMODE-VOTE-KICK-R003
 */
export function resolveVoteKick(): VoteResult {
  const s = getVoteKickState();
  if (!s) {
    return { kicked: false, reason: 'no_vote', votesFor: 0, threshold: 0, targetPlayerId: '' };
  }

  const passed = s.votesFor.length >= s.threshold;
  const reason = passed ? 'vote_passed' : 'vote_failed';

  return {
    kicked: passed,
    reason,
    votesFor: s.votesFor.length,
    threshold: s.threshold,
    targetPlayerId: s.targetPlayerId,
  };
}

/**
 * Execute the kick action.
 */
export function executeKick(targetPlayerId: string): boolean {
  return targetPlayerId !== '';
}
