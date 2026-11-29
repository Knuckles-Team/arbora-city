// GAME-WEAPONS-MAG-SWAP-R004

import { completeMagazineSwap } from './start.js';

/**
 * Complete a magazine swap.
 * @param weaponId - The weapon ID
 */
export function complete(weaponId: string): void {
  completeMagazineSwap(weaponId);
}
