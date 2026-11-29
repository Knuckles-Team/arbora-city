// GAME-WEAPONS-KILL-XP-R002

import { displayXpGain } from './award.js';

/**
 * Displays XP gain notification.
 */
export function displayXp(weaponId: string, xpAwarded: number): string {
  return displayXpGain(weaponId, xpAwarded);
}
