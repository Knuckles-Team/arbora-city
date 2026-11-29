// GAME-WEAPONS-KILL-COUNT-R003

import { getKillCount } from './count.js';

/**
 * Display the kill count for a weapon on the HUD.
 * @param playerId - The player ID
 * @param weaponId - The weapon ID
 * @returns Display string
 */
export function display(playerId: string, weaponId: string): string {
  const count = getKillCount(playerId, weaponId);
  return `Kills: ${count}`;
}
