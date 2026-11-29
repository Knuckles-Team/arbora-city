// GAME-WEAPONS-MAG-SWAP-R003

import { interruptMagazineSwap } from './start.js';

/**
 * Interrupt a magazine swap.
 * @param weaponId - The weapon ID
 * @returns true if interrupted
 */
export function interrupt(weaponId: string): boolean {
  return interruptMagazineSwap(weaponId, 0);
}
