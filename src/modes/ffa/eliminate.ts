// GAME-MODES-FFA-R005 — Eliminate a player when they die in FFA mode

import { getFFAMatchState } from './start.ts';

/**
 * Eliminate a player in FFA mode.
 * GAME-MODES-FFA-R005
 */
export function eliminatePlayer(playerId: string): void {
  const state = getFFAMatchState();
  if (!state || state.status !== 'active') return;

  const player = state.players.get(playerId);
  if (!player) return;

  player.eliminated = true;
  player.respawnTimer = state.settings.respawnDelayMs;
}

/**
 * Get whether a specific player is currently eliminated.
 */
export function isPlayerEliminated(playerId: string): boolean {
  const state = getFFAMatchState();
  if (!state) return false;

  const player = state.players.get(playerId);
  return player ? player.eliminated : false;
}

/**
 * Get the number of eliminated players.
 */
export function getEliminatedCount(): number {
  const state = getFFAMatchState();
  if (!state) return 0;

  let count = 0;
  for (const player of state.players.values()) {
    if (player.eliminated) count++;
  }
  return count;
}

/**
 * Get the number of remaining (non-eliminated) players.
 */
export function getRemainingPlayers(): number {
  const state = getFFAMatchState();
  if (!state) return 0;

  let count = 0;
  for (const player of state.players.values()) {
    if (!player.eliminated) count++;
  }
  return count;
}

/**
 * Check if only one player remains (last man standing condition).
 */
export function isLastManStanding(): boolean {
  return getRemainingPlayers() === 1;
}

/**
 * Get the ID of the last remaining player.
 */
export function getLastManStanding(): string | null {
  const state = getFFAMatchState();
  if (!state) return null;

  let survivor: string | null = null;
  for (const player of state.players.values()) {
    if (!player.eliminated) {
      survivor = player.playerId;
      break;
    }
  }
  return survivor;
}
