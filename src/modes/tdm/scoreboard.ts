// GAME-MODES-TDM-R008 — Show TDM scoreboard with team and player rankings

import { getTDMMatchState } from './start.ts';
import { buildTeamScoreboard, type TeamScoreboard } from './scores.ts';

export interface TDMPlayerRanking {
  rank: number;
  playerId: string;
  playerName: string;
  team: 'red' | 'blue';
  kills: number;
  deaths: number;
  kdRatio: number;
}

export interface TDMScoreboardData {
  title: 'tdm';
  teamScoreboard: TeamScoreboard;
  playerRankings: TDMPlayerRanking[];
  matchState: 'active' | 'ended';
}

/**
 * Build the full TDM scoreboard.
 * GAME-MODES-TDM-R008
 */
export function buildTDMScoreboard(): TDMScoreboardData {
  const state = getTDMMatchState();
  if (!state) {
    return {
      title: 'tdm',
      teamScoreboard: { red: { team: 'red', score: 0, playerCount: 0, aliveCount: 0 }, blue: { team: 'blue', score: 0, playerCount: 0, aliveCount: 0 }, leadTeam: 'tied', scoreDifference: 0 },
      playerRankings: [],
      matchState: 'ended',
    };
  }

  const teamScoreboard = buildTeamScoreboard();

  // Combine all players and rank by kills
  const allPlayers: Array<{ playerId: string; playerName: string; team: 'red' | 'blue'; kills: number; deaths: number; kdRatio: number }> = [];

  for (const player of state.redTeam.values()) {
    allPlayers.push({
      playerId: player.playerId,
      playerName: player.playerName,
      team: player.team,
      kills: player.kills,
      deaths: player.deaths,
      kdRatio: player.deaths > 0 ? player.kills / player.deaths : player.kills > 0 ? player.kills : 0,
    });
  }
  for (const player of state.blueTeam.values()) {
    allPlayers.push({
      playerId: player.playerId,
      playerName: player.playerName,
      team: player.team,
      kills: player.kills,
      deaths: player.deaths,
      kdRatio: player.deaths > 0 ? player.kills / player.deaths : player.kills > 0 ? player.kills : 0,
    });
  }

  allPlayers.sort((a, b) => b.kills - a.kills || b.kdRatio - a.kdRatio);

  const playerRankings: TDMPlayerRanking[] = allPlayers.map((p, i) => ({
    rank: i + 1,
    ...p,
  }));

  return {
    title: 'tdm',
    teamScoreboard,
    playerRankings,
    matchState: state.status,
  };
}

/**
 * Get a player's position on the combined scoreboard.
 */
export function getPlayerRank(playerId: string): number {
  const sb = buildTDMScoreboard();
  for (let i = 0; i < sb.playerRankings.length; i++) {
    if (sb.playerRankings[i].playerId === playerId) return i + 1;
  }
  return -1;
}

/**
 * Get only the rankings for a specific team.
 */
export function getTeamRankings(team: 'red' | 'blue'): TDMPlayerRanking[] {
  const sb = buildTDMScoreboard();
  return sb.playerRankings.filter((r) => r.team === team);
}
