// GAME-GAMEMODE-VOTE-KICK-R002 — Display the vote kick to all players

import { getVoteKickState, VoteKickState } from './initiate.ts';

export interface VoteKickDisplay {
  targetPlayerId: string;
  targetPlayerName: string;
  votesFor: number;
  threshold: number;
  active: boolean;
  timeRemaining: number;
}

/**
 * Display vote kick.
 * GAME-GAMEMODE-VOTE-KICK-R002
 */
export function getVoteKickDisplay(): VoteKickDisplay | null {
  const s = getVoteKickState();
  if (!s) return null;

  return {
    targetPlayerId: s.targetPlayerId,
    targetPlayerName: s.targetPlayerName,
    votesFor: s.votesFor.length,
    threshold: s.threshold,
    active: s.active,
    timeRemaining: Math.max(0, s.durationMs - (Date.now() - s.startTime)),
  };
}

/**
 * Get the vote progress bar data.
 */
export function getVoteProgress(): { current: number; needed: number } {
  const s = getVoteKickState();
  if (!s) return { current: 0, needed: 0 };

  return {
    current: s.votesFor.length,
    needed: s.threshold,
  };
}

/**
 * Get time remaining.
 */
export function getTimeRemaining(): number {
  const s = getVoteKickState();
  if (!s) return 0;
  return Math.max(0, s.durationMs - (Date.now() - s.startTime));
}
