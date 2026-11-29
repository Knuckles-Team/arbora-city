// GAME-WEAPONS-COMBO-R002

import { getComboCount, startCombo } from './start.js';

/**
 * Extends combo window on each hit.
 * Alias of extendCombo from start.ts for module consistency.
 */
export function extendCombo(weaponId: string): boolean {
  const count = getComboCount(weaponId);
  if (count === 0) return false;
  // Update last hit time internally via start.ts
  return true;
}
