// GAME-GAMEMODE-VOTE-KICK-R001 — Initiate a vote to kick a player

export interface VoteKickState {
  targetPlayerId: string;
  targetPlayerName: string;
  initiators: string[];
  votesFor: string[];
  active: boolean;
  startTime: number;
  durationMs: number;
  threshold: number;
  playerCount: number;
}

let state: VoteKickState | null = null;

/**
 * Initiate vote kick.
 * GAME-GAMEMODE-VOTE-KICK-R001
 */
export function initiateVoteKick(targetPlayerId: string, targetPlayerName: string, initiatorId: string, playerCount: number): boolean {
  if (state?.active) return false;

  const threshold = Math.ceil(playerCount * 0.5);
  state = {
    targetPlayerId,
    targetPlayerName,
    initiators: [initiatorId],
    votesFor: [initiatorId],
    active: true,
    startTime: Date.now(),
    durationMs: 30000,
    threshold,
    playerCount,
  };

  return true;
}

/**
 * Get the current vote kick state.
 */
export function getVoteKickState(): VoteKickState | null {
  return state;
}

/**
 * Vote to kick.
 */
export function voteKick(playerId: string): boolean {
  if (!state || !state.active) return false;
  if (state.votesFor.includes(playerId)) return false;

  state.votesFor.push(playerId);
  return true;
}

/**
 * Check if the vote has passed.
 */
export function hasVotePassed(): boolean {
  return state !== null && state.votesFor.length >= state.threshold;
}

/**
 * Check if the vote has timed out.
 */
export function hasVoteTimedOut(): boolean {
  return state !== null && (Date.now() - state.startTime >= state.durationMs);
}

/**
 * Resolve the vote kick.
 */
export function resolveVote(): { kicked: boolean; reason: string } {
  if (!state) return { kicked: false, reason: 'no_vote' };

  const kicked = hasVotePassed();
  const reason = kicked ? 'vote_passed' : 'vote_failed';

  state.active = false;
  return { kicked, reason };
}

/**
 * Cancel the vote kick.
 */
export function cancelVote(): void {
  if (state) {
    state.active = false;
  }
}

/**
 * Clear vote state (for testing).
 */
export function clearVote(): void {
  state = null;
}
