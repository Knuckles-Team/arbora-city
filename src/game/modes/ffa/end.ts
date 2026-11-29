// GAME-MODES-FFA-R007 — End FFA match

import {
  getFFAMatchState,
  type MatchEndResult,
  type FFARankingEntry,
} from './start';
import { isLastManStanding, getLastManStanding } from './eliminate';

/**
 * End the FFA match with the given reason.
 * GAME-MODES-FFA-R007
 */
export function endFFAMatch(reason: 'timer' | 'last-man-standing'): MatchEndResult {
  const state = getFFAMatchState();
  if (!state) {
    throw new Error('No active FFA match to end');
  }

  state.status = 'ended';
  state.endTime = Date.now();

  const rankings = computeRankings(state);
  const winnerId = getLastManStanding();
  const winner = winnerId ? state.players.get(winnerId) : null;

  const result: MatchEndResult = {
    winner: winner?.playerId ?? null,
    winnerName: winner?.playerName ?? '',
    rankings,
    reason,
  };

  state.matchResult = result;
  return result;
}

/**
 * Check if the match should end due to time expiry.
 */
export function shouldEndOnTimer(): boolean {
  const state = getFFAMatchState();
  if (!state || state.status !== 'active') return false;

  const elapsed = Date.now() - state.startTime;
  return elapsed >= state.settings.matchDurationMs;
}

/**
 * Check if the match should end due to last-man-standing.
 */
export function shouldEndOnElimination(): boolean {
  return isLastManStanding() && getRemainingPlayers() < 2;
}

/**
 * Compute final rankings for the match.
 */
function computeRankings(state: { players: Map<string, { kills: number; deaths: number; playerName: string; playerId: string }> }): FFARankingEntry[] {
  const entries: FFARankingEntry[] = [];

  for (const player of state.players.values()) {
    entries.push({
      rank: 0, // will be set after sorting
      playerId: player.playerId,
      playerName: player.playerName,
      kills: player.kills,
      deaths: player.deaths,
      kdRatio: player.deaths > 0 ? player.kills / player.deaths : player.kills > 0 ? player.kills : 0,
    });
  }

  // Sort by kills descending, then by K/D ratio descending
  entries.sort((a, b) => {
    if (b.kills !== a.kills) return b.kills - a.kills;
    return b.kdRatio - a.kdRatio;
  });

  // Assign ranks
  for (let i = 0; i < entries.length; i++) {
    entries[i].rank = i + 1;
  }

  return entries;
}

/**
 * Get the number of remaining players.
 */
function getRemainingPlayers(): number {
  const state = getFFAMatchState();
  if (!state) return 0;

  let count = 0;
  for (const player of state.players.values()) {
    if (!player.eliminated) count++;
  }
  return count;
}
