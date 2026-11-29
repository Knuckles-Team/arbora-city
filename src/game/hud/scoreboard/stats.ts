// Display player stats on the scoreboard
// GAME-HUD-SCOREBOARD-R002

import { type PlayerStats, type ScoreboardState } from '../types';

export interface StatsOptions {
  playerId: string;
  score: number;
  kills: number;
  deaths: number;
  assists: number;
  ping: number;
}

/**
 * Add or update a player's stats on the scoreboard.
 * The game displays player stats on the scoreboard.
 */
export function updatePlayerStats(
  state: ScoreboardState,
  options: StatsOptions,
): ScoreboardState {
  const index = state.players.findIndex((p) => p.id === options.playerId);

  if (index >= 0) {
    state.players[index] = {
      ...state.players[index],
      score: options.score,
      kills: options.kills,
      deaths: options.deaths,
      assists: options.assists,
      ping: options.ping,
    };
  } else {
    state.players.push({
      id: options.playerId,
      name: state.players[index]?.name ?? 'Unknown',
      team: state.players[index]?.team ?? 'Unknown',
      score: options.score,
      kills: options.kills,
      deaths: options.deaths,
      assists: options.assists,
      ping: options.ping,
    });
  }

  // Recalculate team scores
  calculateTeamScores(state);

  return state;
}

/**
 * Get a player's stats by ID.
 */
export function getPlayerStats(
  state: ScoreboardState,
  playerId: string,
): PlayerStats | null {
  return state.players.find((p) => p.id === playerId) ?? null;
}

/**
 * Get all player stats.
 */
export function getAllPlayerStats(state: ScoreboardState): PlayerStats[] {
  return [...state.players];
}

/**
 * Calculate team scores from player stats.
 */
function calculateTeamScores(state: ScoreboardState): void {
  const teamMap = new Map<string, { score: number; count: number; pingSum: number }>();

  for (const player of state.players) {
    const teamData = teamMap.get(player.team) ?? { score: 0, count: 0, pingSum: 0 };
    teamData.score += player.score;
    teamData.count += 1;
    teamData.pingSum += player.ping;
    teamMap.set(player.team, teamData);
  }

  state.teams = Array.from(teamMap.entries()).map(
    ([team, data]) => ({
      team,
      totalScore: data.score,
      playerCount: data.count,
      averagePing: data.count > 0 ? Math.round(data.pingSum / data.count) : 0,
    }),
  );
}
