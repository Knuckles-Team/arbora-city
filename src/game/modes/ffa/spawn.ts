// GAME-MODES-FFA-R004 — Spawn a player at a random location in FFA mode

import { getFFAMatchState, type WorldPosition } from './start';

/**
 * Spawn a player at a random spawn point in FFA mode.
 * GAME-MODES-FFA-R004
 */
export function spawnPlayer(playerId: string): WorldPosition | null {
  const state = getFFAMatchState();
  if (!state || state.status !== 'active') return null;

  const player = state.players.get(playerId);
  if (!player) return null;

  if (state.spawnPoints.length === 0) return null;

  // Pick a random spawn point
  const spawnIndex = Math.floor(Math.random() * state.spawnPoints.length);
  const position = state.spawnPoints[spawnIndex];

  player.spawnIndex = spawnIndex;
  player.eliminated = false;
  player.respawnTimer = 0;

  return { ...position };
}

/**
 * Spawn all alive players at random spawn points.
 */
export function spawnAllPlayers(): WorldPosition[] {
  const state = getFFAMatchState();
  if (!state || state.status !== 'active') return [];

  const positions: WorldPosition[] = [];
  for (const player of state.players.values()) {
    if (!player.eliminated) continue;

    const pos = spawnPlayer(player.playerId);
    if (pos) positions.push(pos);
  }

  return positions;
}

/**
 * Get the spawn position for a player.
 */
export function getPlayerSpawn(playerId: string): WorldPosition | null {
  const state = getFFAMatchState();
  if (!state || !state.spawnPoints.length) return null;

  const player = state.players.get(playerId);
  if (!player) return null;

  return { ...state.spawnPoints[player.spawnIndex] };
}
