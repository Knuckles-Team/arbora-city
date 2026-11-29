// GAME-MODES-SURVIVAL-R006 — Handle player elimination during waves

import { type WorldPosition } from '../../types/mode';

export interface SurvivalPlayerRecord {
  playerId: string;
  eliminated: boolean;
  eliminationTime: number;
  eliminationPosition: WorldPosition | null;
}

const playerRecords: Map<string, SurvivalPlayerRecord> = new Map();

/**
 * Register a survival player.
 */
export function registerPlayer(playerId: string): void {
  if (!playerRecords.has(playerId)) {
    playerRecords.set(playerId, {
      playerId,
      eliminated: false,
      eliminationTime: 0,
      eliminationPosition: null,
    });
  }
}

/**
 * Handle player elimination during waves.
 * GAME-MODES-SURVIVAL-R006
 */
export function eliminatePlayer(playerId: string, position: WorldPosition): boolean {
  const record = playerRecords.get(playerId);
  if (!record || record.eliminated) return false;

  record.eliminated = true;
  record.eliminationTime = Date.now();
  record.eliminationPosition = { ...position };
  return true;
}

/**
 * Get the count of eliminated players.
 */
export function getEliminatedCount(_totalPlayers: number): number {
  let count = 0;
  for (const record of playerRecords.values()) {
    if (record.eliminated) count++;
  }
  return count;
}

/**
 * Get the count of alive players.
 */
export function getAlivePlayers(totalPlayers: number): number {
  return totalPlayers - getEliminatedCount(totalPlayers);
}

/**
 * Check if the last player is still alive.
 */
export function isLastPlayerAlive(totalPlayers: number): boolean {
  return getAlivePlayers(totalPlayers) > 0;
}

/**
 * Get all eliminated player IDs.
 */
export function getEliminatedPlayerIds(): string[] {
  const ids: string[] = [];
  for (const record of playerRecords.values()) {
    if (record.eliminated) {
      ids.push(record.playerId);
    }
  }
  return ids;
}

/**
 * Check if a player is eliminated.
 */
export function isPlayerEliminated(playerId: string): boolean {
  return playerRecords.get(playerId)?.eliminated ?? false;
}

/**
 * Clear player records (for testing).
 */
export function clearPlayerRecords(): void {
  playerRecords.clear();
}
