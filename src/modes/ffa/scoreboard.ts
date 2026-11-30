// GAME-MODES-FFA-R008 — Show FFA scoreboard with rankings

import { getFFAMatchState, FFARankingEntry, MatchEndResult } from './start.ts';

export interface ScoreboardEntry {
  rank: number;
  playerId: string;
  playerName: string;
  kills: number;
  deaths: number;
  kdRatio: number;
  alive: boolean;
}

export interface ScoreboardData {
  title: 'ffa';
  entries: ScoreboardEntry[];
  totalPlayers: number;
  matchState: 'active' | 'ended';
  matchResult?: MatchEndResult;
}

/**
 * Build the FFA scoreboard.
 * GAME-MODES-FFA-R008
 */
export function buildScoreboard(): ScoreboardData {
  const state = getFFAMatchState();
  if (!state) {
    return {
      title: 'ffa',
      entries: [],
      totalPlayers: 0,
      matchState: 'ended',
    };
  }

  const entries: ScoreboardEntry[] = [];

  for (const player of state.players.values()) {
    const kdRatio = player.deaths > 0 ? player.kills / player.deaths : player.kills > 0 ? player.kills : 0;

    entries.push({
      rank: 0,
      playerId: player.playerId,
      playerName: player.playerName,
      kills: player.kills,
      deaths: player.deaths,
      kdRatio,
      alive: !player.eliminated,
    });
  }

  // Sort by kills desc, then K/D desc
  entries.sort((a, b) => {
    if (b.kills !== a.kills) return b.kills - a.kills;
    return b.kdRatio - a.kdRatio;
  });

  // Assign ranks
  for (let i = 0; i < entries.length; i++) {
    entries[i].rank = i + 1;
  }

  return {
    title: 'ffa',
    entries,
    totalPlayers: state.players.size,
    matchState: state.status,
    matchResult: state.matchResult,
  };
}

/**
 * Get a single player's position on the scoreboard.
 */
export function getPlayerScoreboardPosition(playerId: string): number {
  const sb = buildScoreboard();
  for (let i = 0; i < sb.entries.length; i++) {
    if (sb.entries[i].playerId === playerId) {
      return i + 1;
    }
  }
  return -1;
}

/**
 * Get the top N players from the scoreboard.
 */
export function getTopPlayers(n: number): ScoreboardEntry[] {
  const sb = buildScoreboard();
  return sb.entries.slice(0, Math.min(n, sb.entries.length));
}
