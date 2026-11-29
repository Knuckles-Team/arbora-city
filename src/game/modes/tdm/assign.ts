// GAME-MODES-TDM-R002 — Assign players to teams for TDM mode

import { getTDMMatchState, type TDMPlayerState } from './start';

/**
 * Assign a player to a specific team in TDM mode.
 * GAME-MODES-TDM-R002
 */
export function assignTeam(playerId: string, team: 'red' | 'blue'): boolean {
  const state = getTDMMatchState();
  if (!state || state.status !== 'active') return false;

  const player = getExistingPlayer(state, playerId);
  if (!player) return false;

  const sourceTeam = player.team === 'red' ? state.redTeam : state.blueTeam;
  sourceTeam.delete(playerId);

  if (team === 'red') {
    state.redTeam.set(playerId, player);
  } else {
    state.blueTeam.set(playerId, player);
  }
  player.team = team;

  return true;
}

/**
 * Auto-assign a player to the team with fewer members (balanced assignment).
 */
export function autoAssignTeam(playerId: string): 'red' | 'blue' | null {
  const state = getTDMMatchState();
  if (!state || state.status !== 'active') return null;

  const player = getExistingPlayer(state, playerId);
  if (!player) return null;

  // Assign to the team with fewer players for balance
  const team: 'red' | 'blue' = state.redTeam.size <= state.blueTeam.size ? 'red' : 'blue';

  player.team = team;
  if (team === 'red') {
    state.redTeam.set(playerId, player);
    state.blueTeam.delete(playerId);
  } else {
    state.blueTeam.set(playerId, player);
    state.redTeam.delete(playerId);
  }

  return team;
}

/**
 * Get all players on a specific team.
 */
export function getTeamPlayers(team: 'red' | 'blue'): TDMPlayerState[] {
  const state = getTDMMatchState();
  if (!state) return [];

  const teamMap = team === 'red' ? state.redTeam : state.blueTeam;
  return Array.from(teamMap.values());
}

/**
 * Check if teams are balanced (difference of at most 1).
 */
export function isTeamsBalanced(): boolean {
  const state = getTDMMatchState();
  if (!state) return false;

  const diff = Math.abs(state.redTeam.size - state.blueTeam.size);
  return diff <= 1;
}

/**
 * Get team sizes.
 */
export function getTeamSizes(): { red: number; blue: number } {
  const state = getTDMMatchState();
  if (!state) return { red: 0, blue: 0 };

  return { red: state.redTeam.size, blue: state.blueTeam.size };
}

/**
 * Helper: find a player by ID across both teams.
 */
function getExistingPlayer(state: { redTeam: Map<string, TDMPlayerState>; blueTeam: Map<string, TDMPlayerState> }, playerId: string): TDMPlayerState | null {
  return state.redTeam.get(playerId) ?? state.blueTeam.get(playerId) ?? null;
}
