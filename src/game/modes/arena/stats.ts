// GAME-MODES-ARENA-R005 — Track kills and deaths in arena mode

export interface ArenaStats {
  kills: Map<string, number>;
  deaths: Map<string, number>;
  killStreak: Map<string, number>;
  bestStreak: Map<string, number>;
}

const stats: ArenaStats = {
  kills: new Map(),
  deaths: new Map(),
  killStreak: new Map(),
  bestStreak: new Map(),
};

/**
 * Record a kill for the specified player.
 * GAME-MODES-ARENA-R005
 */
export function recordKill(killerId: string, victimId?: string): void {
  stats.kills.set(killerId, (stats.kills.get(killerId) ?? 0) + 1);

  // Increment kill streak
  const currentStreak = stats.killStreak.get(killerId) ?? 0;
  stats.killStreak.set(killerId, currentStreak + 1);

  // Update best streak
  const currentBest = stats.bestStreak.get(killerId) ?? 0;
  if (stats.killStreak.get(killerId)! > currentBest) {
    stats.bestStreak.set(killerId, stats.killStreak.get(killerId)!);
  }

  // Reset victim's streak
  if (victimId) {
    stats.deaths.set(victimId, (stats.deaths.get(victimId) ?? 0) + 1);
    stats.killStreak.set(victimId, 0);
  }
}

/**
 * Reset a player's kill streak (on death).
 */
export function resetKillStreak(playerId: string): void {
  stats.killStreak.set(playerId, 0);
}

/**
 * Get a player's kill count.
 */
export function getKillCount(playerId: string): number {
  return stats.kills.get(playerId) ?? 0;
}

/**
 * Get a player's death count.
 */
export function getDeathCount(playerId: string): number {
  return stats.deaths.get(playerId) ?? 0;
}

/**
 * Get the top scorer.
 */
export function getTopScorer(): string | null {
  let topId: string | null = null;
  let topKills = -1;
  for (const [id, count] of stats.kills) {
    if (count > topKills) {
      topKills = count;
      topId = id;
    }
  }
  return topId;
}

/**
 * Get a leaderboard of players sorted by kills.
 */
export function getLeaderboard(): Array<{ playerId: string; kills: number; deaths: number }> {
  const allPlayers = new Set([...stats.kills.keys(), ...stats.deaths.keys()]);
  return Array.from(allPlayers)
    .map(id => ({
      playerId: id,
      kills: stats.kills.get(id) ?? 0,
      deaths: stats.deaths.get(id) ?? 0,
    }))
    .sort((a, b) => b.kills - a.kills);
}

/**
 * Reset all arena stats (for testing).
 */
export function resetArenaStats(): void {
  stats.kills.clear();
  stats.deaths.clear();
  stats.killStreak.clear();
  stats.bestStreak.clear();
}
