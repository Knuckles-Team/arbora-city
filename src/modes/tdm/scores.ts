// GAME-MODES-TDM-R004 — Show team scores in real time

import { getTDMMatchState } from './start.ts';

export interface TeamScore {
  team: 'red' | 'blue';
  score: number;
  playerCount: number;
  aliveCount: number;
  topScorer?: { playerId: string; playerName: string; kills: number };
}

export interface TeamScoreboard {
  red: TeamScore;
  blue: TeamScore;
  leadTeam: 'red' | 'blue' | 'tied';
  scoreDifference: number;
}

/**
 * Build the real-time team scoreboard.
 * GAME-MODES-TDM-R004
 */
export function buildTeamScoreboard(): TeamScoreboard {
  const state = getTDMMatchState();
  if (!state) {
    return {
      red: createEmptyTeamScore('red'),
      blue: createEmptyTeamScore('blue'),
      leadTeam: 'tied',
      scoreDifference: 0,
    };
  }

  const redScore = computeTeamScore(state, 'red');
  const blueScore = computeTeamScore(state, 'blue');

  let leadTeam: 'red' | 'blue' | 'tied' = 'tied';
  if (redScore.score > blueScore.score) leadTeam = 'red';
  else if (blueScore.score > redScore.score) leadTeam = 'blue';

  return {
    red: redScore,
    blue: blueScore,
    leadTeam,
    scoreDifference: Math.abs(redScore.score - blueScore.score),
  };
}

/**
 * Get the score for a single team.
 */
export function getTeamScore(team: 'red' | 'blue'): number {
  const state = getTDMMatchState();
  if (!state) return 0;

  let score = 0;
  const teamMap = team === 'red' ? state.redTeam : state.blueTeam;
  for (const player of teamMap.values()) {
    score += player.kills;
  }
  return score;
}

/**
 * Check if a team has reached the score limit.
 */
export function hasTeamReachedScoreLimit(team: 'red' | 'blue'): boolean {
  const state = getTDMMatchState();
  if (!state) return false;
  return getTeamScore(team) >= state.settings.scoreLimit;
}

function createEmptyTeamScore(team: 'red' | 'blue'): TeamScore {
  return { team, score: 0, playerCount: 0, aliveCount: 0 };
}

function computeTeamScore(state: { redTeam: Map<string, { kills: number; deaths: number; alive: boolean; playerId: string; playerName: string }>; blueTeam: Map<string, { kills: number; deaths: number; alive: boolean; playerId: string; playerName: string }> }, team: 'red' | 'blue'): TeamScore {
  const teamMap = team === 'red' ? state.redTeam : state.blueTeam;

  let score = 0;
  let aliveCount = 0;
  let topScorer: { playerId: string; playerName: string; kills: number } | undefined;

  for (const player of teamMap.values()) {
    score += player.kills;
    if (player.alive) aliveCount++;

    if (!topScorer || player.kills > topScorer.kills) {
      topScorer = {
        playerId: player.playerId,
        playerName: player.playerName,
        kills: player.kills,
      };
    }
  }

  return {
    team,
    score,
    playerCount: teamMap.size,
    aliveCount,
    topScorer,
  };
}
