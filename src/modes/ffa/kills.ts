// GAME-MODES-FFA-R002 — Track FFA kills

import { getFFAMatchState } from './start.ts';

/**
 * Track a kill for the specified player.
 * GAME-MODES-FFA-R002
 */
export function recordKill(killerId: string, victimId: string): void {
  const state = getFFAMatchState();
  if (!state || state.status !== 'active') return;

  const killer = state.players.get(killerId);
  if (!killer) return;

  killer.kills += 1;

  const victim = state.players.get(victimId);
  if (victim) {
    victim.deaths += 1;
    victim.eliminated = true;
    victim.respawnTimer = 0;
  }
}

/**
 * Get the kill count for a specific player.
 */
export function getPlayerKills(playerId: string): number {
  const state = getFFAMatchState();
  if (!state) return 0;

  const player = state.players.get(playerId);
  return player ? player.kills : 0;
}

/**
 * Get the total kill count across all players.
 */
export function getTotalKills(): number {
  const state = getFFAMatchState();
  if (!state) return 0;

  let total = 0;
  for (const player of state.players.values()) {
    total += player.kills;
  }
  return total;
}

/**
 * Get kill count for a specific player from a given state.
 */
export function getKillCountFromState(
  state: { players: Map<string, { kills: number; deaths: number; eliminated: boolean; respawnTimer: number; spawnIndex: number; playerId: string; playerName: string }> },
  playerId: string
): number {
  const player = state.players.get(playerId);
  return player ? player.kills : 0;
}

/**
 * Get all kill statistics sorted by kills descending.
 */
export function getKillLeaderboard(): Array<{ playerId: string; playerName: string; kills: number }> {
  const state = getFFAMatchState();
  if (!state) return [];

  const entries: Array<{ playerId: string; playerName: string; kills: number }> = [];
  for (const player of state.players.values()) {
    entries.push({
      playerId: player.playerId,
      playerName: player.playerName,
      kills: player.kills,
    });
  }

  entries.sort((a, b) => b.kills - a.kills);
  return entries;
}
