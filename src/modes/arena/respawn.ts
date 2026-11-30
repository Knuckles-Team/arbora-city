// GAME-MODES-ARENA-R004 — Respawn players at random spawn points

import { getRandomSpawnPoint, spawnPlayer } from './spawn.ts';

export interface RespawnRecord {
  playerId: string;
  position: { x: number; y: number; z: number };
  respawnTime: number;
}

const respawnHistory: RespawnRecord[] = [];

/**
 * Respawn a player at a random spawn point.
 * GAME-MODES-ARENA-R004
 */
export function respawnPlayer(playerId: string): { x: number; y: number; z: number } {
  const position = spawnPlayer(playerId);
  const record: RespawnRecord = {
    playerId,
    position,
    respawnTime: Date.now(),
  };
  respawnHistory.push(record);
  return position;
}

/**
 * Get the last respawn position for a player.
 */
export function getLastRespawnPosition(playerId: string): { x: number; y: number; z: number } | null {
  for (let i = respawnHistory.length - 1; i >= 0; i--) {
    if (respawnHistory[i].playerId === playerId) {
      return { ...respawnHistory[i].position };
    }
  }
  return null;
}

/**
 * Get the total respawn count for a player.
 */
export function getRespawnCount(playerId: string): number {
  return respawnHistory.filter(r => r.playerId === playerId).length;
}

/**
 * Clear respawn history (for testing).
 */
export function clearRespawnHistory(): void {
  respawnHistory.length = 0;
}
