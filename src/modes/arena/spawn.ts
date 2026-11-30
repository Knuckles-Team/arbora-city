// GAME-MODES-ARENA-R002 — Spawn players at arena spawn points

import { getSpawnPoints, ArenaSpawnPoint } from './load.ts';

export interface ArenaPlayerState {
  playerId: string;
  position: { x: number; y: number; z: number };
  alive: boolean;
  respawnIndex: number;
}

/**
 * Spawn a player at an arena spawn point.
 * GAME-MODES-ARENA-R002
 */
export function spawnPlayer(playerId: string, index?: number): { x: number; y: number; z: number } {
  const spawnPoints = getSpawnPoints();
  if (spawnPoints.length === 0) {
    throw new Error('No spawn points available');
  }
  const point = index !== undefined ? spawnPoints[index % spawnPoints.length] : spawnPoints[Math.floor(Math.random() * spawnPoints.length)];
  return { ...point.position };
}

/**
 * Spawn multiple players, distributing across spawn points.
 */
export function spawnPlayers(players: string[]): Map<string, { x: number; y: number; z: number }> {
  const positions = new Map<string, { x: number; y: number; z: number }>();
  const spawnPoints = getSpawnPoints();
  if (spawnPoints.length === 0) throw new Error('No spawn points available');
  for (let i = 0; i < players.length; i++) {
    const point = spawnPoints[i % spawnPoints.length];
    positions.set(players[i], { ...point.position });
  }
  return positions;
}

/**
 * Get a random spawn point.
 */
export function getRandomSpawnPoint(): { x: number; y: number; z: number } | null {
  const spawnPoints = getSpawnPoints();
  if (spawnPoints.length === 0) return null;
  const point = spawnPoints[Math.floor(Math.random() * spawnPoints.length)];
  return { ...point.position };
}
