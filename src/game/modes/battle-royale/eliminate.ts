// GAME-MODES-BATTLE-ROYALE-R006 — Eliminate players who die

import { type WorldPosition } from '../../types/mode';

export interface BRPlayerRecord {
  playerId: string;
  eliminated: boolean;
  eliminationTime: number;
  eliminationPosition: WorldPosition | null;
}

const playerRecords: Map<string, BRPlayerRecord> = new Map();

/**
 * Register a player in the match.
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
 * Eliminate a player who dies.
 * GAME-MODES-BATTLE-ROYALE-R006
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
 * Get a player's elimination status.
 */
export function isEliminated(playerId: string): boolean {
  return playerRecords.get(playerId)?.eliminated ?? false;
}

/**
 * Get the count of eliminated players.
 */
export function getEliminatedCount(): number {
  let count = 0;
  for (const record of playerRecords.values()) {
    if (record.eliminated) count++;
  }
  return count;
}

/**
 * Get the count of surviving players.
 */
export function getAliveCount(totalPlayers: number): number {
  return totalPlayers - getEliminatedCount();
}

/**
 * Check if the match should end (only one player remains).
 */
export function isLastPlayerStanding(totalPlayers: number): boolean {
  return getAliveCount(totalPlayers) <= 1;
}

/**
 * Get all eliminated players.
 */
export function getEliminatedPlayers(): string[] {
  const result: string[] = [];
  for (const record of playerRecords.values()) {
    if (record.eliminated) {
      result.push(record.playerId);
    }
  }
  return result;
}

/**
 * Get the last survivor (winner).
 */
export function getWinner(_totalPlayers: number): string | null {
  let lastSurvivor: string | null = null;
  for (const record of playerRecords.values()) {
    if (!record.eliminated) {
      if (lastSurvivor !== null) return null; // multiple survivors, shouldn't happen
      lastSurvivor = record.playerId;
    }
  }
  return lastSurvivor;
}

/**
 * Clear all player records (for testing).
 */
export function clearPlayerRecords(): void {
  playerRecords.clear();
}
