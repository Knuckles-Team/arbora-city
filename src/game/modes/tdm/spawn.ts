// GAME-MODES-TDM-R005 — Spawn players at team spawn points in TDM mode

import { getTDMMatchState, type TDMSpawnPoint, type TDMPlayerState } from './start';

/**
 * Spawn an alive player at a team-appropriate spawn point.
 * GAME-MODES-TDM-R005
 */
export function spawnPlayerAtTeam(playerId: string): { x: number; y: number; z: number } | null {
  const state = getTDMMatchState();
  if (!state || state.status !== 'active') return null;

  const player = getTeamPlayer(state, playerId);
  if (!player || player.alive) return null;

  if (state.settings.spawnPoints.length === 0) return null;

  // Filter spawn points for the player's team
  const teamSpawns = state.settings.spawnPoints.filter(
    (sp) => sp.team === player.team
  );

  if (teamSpawns.length === 0) return null;

  // Pick random spawn from team's spawns
  const spawn = teamSpawns[Math.floor(Math.random() * teamSpawns.length)];
  player.alive = true;
  player.respawnTimer = 0;

  return { ...spawn.position };
}

/**
 * Get the list of valid spawn points for a team.
 */
export function getTeamSpawnPoints(team: 'red' | 'blue'): TDMSpawnPoint[] {
  const state = getTDMMatchState();
  if (!state || !state.settings.spawnPoints.length) return [];

  return state.settings.spawnPoints.filter((sp) => sp.team === team);
}

/**
 * Spawn all dead players on their team's side.
 */
export function spawnAllDeadPlayers(): Array<{ playerId: string; position: { x: number; y: number; z: number } }> {
  const state = getTDMMatchState();
  if (!state || state.status !== 'active') return [];

  const results: Array<{ playerId: string; position: { x: number; y: number; z: number } }> = [];

  for (const player of [...state.redTeam.values(), ...state.blueTeam.values()]) {
    if (!player.alive) {
      player.respawnTimer -= 16;
      if (player.respawnTimer <= 0) {
        const pos = spawnPlayerAtTeam(player.playerId);
        if (pos) {
          results.push({ playerId: player.playerId, position: pos });
        }
      }
    }
  }

  return results;
}

/**
 * Helper: find a player by ID in either team.
 */
function getTeamPlayer(state: { redTeam: Map<string, TDMPlayerState>; blueTeam: Map<string, TDMPlayerState> }, playerId: string): TDMPlayerState | null {
  return (state.redTeam.get(playerId) ?? state.blueTeam.get(playerId)) ?? null;
}
