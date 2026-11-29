// GAME-GAMEMODE-VOTE-TIME-R001 — Initiate a vote to extend time limit

export interface VoteTimeState {
  active: boolean;
  startTime: number;
  durationMs: number;
  votesFor: string[];
  threshold: number;
  options: TimeOption[];
}

export interface TimeOption {
  id: string;
  label: string;
  minutes: number;
  votes: number;
}

let state: VoteTimeState | null = null;

/**
 * Initiate time vote.
 * GAME-GAMEMODE-VOTE-TIME-R001
 */
export function initiateTimeVote(playerId: string, playerCount: number): VoteTimeState {
  state = {
    active: true,
    startTime: Date.now(),
    durationMs: 30000,
    votesFor: [playerId],
    threshold: Math.ceil(playerCount * 0.5),
    options: [
      { id: '+5', label: '+5 minutes', minutes: 5, votes: 0 },
      { id: '+10', label: '+10 minutes', minutes: 10, votes: 0 },
      { id: '+20', label: '+20 minutes', minutes: 20, votes: 0 },
    ],
  };

  return state;
}

/**
 * Get the current vote time state.
 */
export function getTimeVoteState(): VoteTimeState | null {
  return state;
}

/**
 * Vote for a time option.
 */
export function voteTime(playerId: string, optionId: string): boolean {
  if (!state || !state.active) return false;
  state.votesFor.push(playerId);
  const option = state.options.find(o => o.id === optionId);
  if (option) option.votes++;
  return true;
}

/**
 * Check if the vote has passed.
 */
export function hasVotePassed(): boolean {
  return state !== null && state.votesFor.length >= state.threshold;
}

/**
 * Clear vote state (for testing).
 */
export function clearVoteState(): void {
  state = null;
}
