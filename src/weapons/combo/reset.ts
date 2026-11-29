// GAME-WEAPONS-COMBO-R004

import { checkComboTimeout } from './start.js';

/**
 * Resets the combo on miss/timeout.
 * @param comboId - The combo/weapon ID
 * @returns true if combo was removed
 */
export function resetCombo(comboId: string): boolean {
  return checkComboTimeout(comboId);
}
