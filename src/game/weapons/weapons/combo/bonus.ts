// GAME-WEAPONS-COMBO-R003

import { getComboCount } from './start.js';

/**
 * Applies bonus damage for combo hits.
 * 10% bonus per hit, max 50%.
 * @param comboId - The combo/weapon ID
 * @param baseDamage - Base damage
 * @returns Bonus damage amount
 */
export function getComboBonus(comboId: string, baseDamage: number): number {
  const count = getComboCount(comboId);
  if (count < 2) return 0;
  const bonusPct = Math.min(count, 5) * 0.1;
  return Math.round(baseDamage * bonusPct * 100) / 100;
}
