// GAME-MODES-FFA-R003 — Track FFA deaths

import { getFFAMatchState } from './start.ts';

/**
 * Track a death for the specified player (separate from kill tracking).
 * GAME-MODES-FFA-R003
 */
export function recordDeath(playerId: string): void {
  const state = getFFAMatchState();
  if (!state || state.status !== 'active') return;

  const player = state.players.get(playerId);
  if (!player) return;

  player.deaths += 1;
}

/**
 * Get the death count for a specific player.
 */
export function getPlayerDeaths(playerId: string): number {
  const state = getFFAMatchState();
  if (!state) return 0;

  const player = state.players.get(playerId);
  return player ? player.deaths : 0;
}

/**
 * Get the death count for a specific player from a given state.
 */
export function getDeathCountFromState(
  state: { players: Map<string, { kills: number; deaths: number; eliminated: boolean; respawnTimer: number; spawnIndex: number; playerId: string; playerName: string }> },
  playerId: string
): number {
  const player = state.players.get(playerId);
  return player ? player.deaths : 0;
}

/**
 * Get total deaths across all players.
 */
export function getTotalDeaths(): number {
  const state = getFFAMatchState();
  if (!state) return 0;

  let total = 0;
  for (const player of state.players.values()) {
    total += player.deaths;
  }
  return total;
}

/**
 * Get the K/D ratio for a player. Returns 0 if no deaths.
 */
export function getKDRatio(playerId: string): number {
  const state = getFFAMatchState();
  if (!state) return 0;

  const player = state.players.get(playerId);
  if (!player || player.deaths === 0) return 0;

  return player.kills / player.deaths;
}
