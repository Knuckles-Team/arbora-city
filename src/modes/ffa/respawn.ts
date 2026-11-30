// GAME-MODES-FFA-R006 — Respawn a player after a delay

import { getFFAMatchState, WorldPosition } from './start.ts';
import { spawnPlayer } from './spawn.ts';

/**
 * Respawn an eliminated player after the delay has elapsed.
 * GAME-MODES-FFA-R006
 */
export function respawnPlayer(playerId: string): WorldPosition | null {
  const state = getFFAMatchState();
  if (!state || state.status !== 'active') return null;

  const player = state.players.get(playerId);
  if (!player || !player.eliminated) return null;

  player.respawnTimer -= 16; // approximate delta time

  if (player.respawnTimer > 0) {
    return null; // still waiting
  }

  return spawnPlayer(playerId);
}

/**
 * Update respawn timers for all eliminated players.
 * Returns positions of newly respawned players.
 */
export function updateRespawnTimers(): WorldPosition[] {
  const state = getFFAMatchState();
  if (!state || state.status !== 'active') return [];

  const respawned: WorldPosition[] = [];

  for (const player of state.players.values()) {
    if (!player.eliminated) continue;

    player.respawnTimer -= 16;
    if (player.respawnTimer <= 0) {
      const pos = spawnPlayer(player.playerId);
      if (pos) respawned.push(pos);
    }
  }

  return respawned;
}

/**
 * Get the remaining respawn time for a player in milliseconds.
 */
export function getRespawnRemaining(playerId: string): number {
  const state = getFFAMatchState();
  if (!state) return 0;

  const player = state.players.get(playerId);
  return player && player.eliminated ? player.respawnTimer : 0;
}

/**
 * Check if a player is ready to respawn (timer expired).
 */
export function isRespawnReady(playerId: string): boolean {
  const remaining = getRespawnRemaining(playerId);
  return remaining <= 0;
}
