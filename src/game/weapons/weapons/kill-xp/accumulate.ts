// GAME-WEAPONS-KILL-XP-R003

import { accumulateWeaponXp } from './award.js';

/**
 * Accumulates weapon XP toward progression.
 */
export function accumulateXp(playerId: string, weaponId: string, amount: number): number {
  return accumulateWeaponXp(playerId, weaponId, amount);
}
