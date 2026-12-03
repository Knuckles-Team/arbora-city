// CITY-COMBAT-R014.5

import { getSwapProgress } from './start.js';

/**
 * Shows swap progress during magazine swap.
 * @param weaponId - The weapon ID
 * @returns Progress 0-1, or -1 if not swapping
 */
export function showProgress(weaponId: string): number {
  return getSwapProgress(weaponId);
}
