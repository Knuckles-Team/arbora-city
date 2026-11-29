// GAME-WEAPONS-KILL-COUNT-R002

import { storeKillStats, getKillCount, getKillStats } from './count.js';

/**
 * Store kill statistics for a weapon.
 */
export function store(playerId: string, weaponId: string) {
  return storeKillStats(playerId, weaponId);
}

/**
 * Get stored kill stats for display.
 */
export function getStore(playerId: string, weaponId: string) {
  const stats = getKillStats(playerId);
  const kills = getKillCount(playerId, weaponId);
  return { ...stats, weaponKills: kills };
}
