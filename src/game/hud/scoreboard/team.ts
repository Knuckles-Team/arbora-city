// Show team aggregate scores
// GAME-HUD-SCOREBOARD-R004

import { type ScoreboardState, type TeamScore, type PlayerStats } from '../types';

/**
 * Show team aggregate scores.
 * The game shows team aggregate scores.
 */
export function getTeamScores(state: ScoreboardState): TeamScore[] {
  return calculateTeamScores(state.players);
}

/**
 * Calculate team scores from player list.
 */
function calculateTeamScores(players: PlayerStats[]): TeamScore[] {
  const teamMap = new Map<string, { score: number; count: number; pingSum: number }>();

  for (const player of players) {
    const teamData = teamMap.get(player.team) ?? { score: 0, count: 0, pingSum: 0 };
    teamData.score += player.score;
    teamData.count += 1;
    teamData.pingSum += player.ping;
    teamMap.set(player.team, teamData);
  }

  return Array.from(teamMap.entries())
    .map(([team, data]) => ({
      team,
      totalScore: data.score,
      playerCount: data.count,
      averagePing: data.count > 0 ? Math.round(data.pingSum / data.count) : 0,
    }))
    .sort((a, b) => b.totalScore - a.totalScore);
}

/**
 * Get a specific team's score.
 */
export function getTeamScore(
  state: ScoreboardState,
  teamName: string,
): TeamScore | null {
  const scores = calculateTeamScores(state.players);
  return scores.find((t) => t.team === teamName) ?? null;
}

/**
 * Get the winning team.
 */
export function getWinningTeam(state: ScoreboardState): string | null {
  const scores = calculateTeamScores(state.players);
  if (scores.length === 0) return null;
  return scores[0].totalScore > 0 ? scores[0].team : null;
}
