// GAME-DIALOGUE-CHOICES-R007

import { getChoiceDef } from './define.js';

const disabledChoices: Set<string> = new Set();

/**
 * Disable a choice by ID. The choice cannot be selected.
 * @param choiceId - The choice to disable.
 * @returns true if the choice was found and disabled.
 */
export function disable(choiceId: string): boolean {
  if (!getChoiceDef(choiceId)) return false;
  disabledChoices.add(choiceId);
  return true;
}

/**
 * Check if a choice is currently disabled.
 */
export function isDisabled(choiceId: string): boolean {
  return disabledChoices.has(choiceId);
}

/**
 * Re-enable a previously disabled choice.
 */
export function enable(choiceId: string): boolean {
  disabledChoices.delete(choiceId);
  return true;
}

/**
 * Get the count of disabled choices.
 */
export function disabledCount(): number {
  return disabledChoices.size;
}

/**
 * Clear all disabled choices.
 */
export function clearDisabled(): void {
  disabledChoices.clear();
}

/**
 * Check if a choice is both disabled and persistent (can never be used again).
 * Persistent choices are permanently used, while disabled choices can be re-enabled.
 */
export function isPermanentlyUsed(choiceId: string, persistent: boolean): boolean {
  if (persistent && disabledChoices.has(choiceId)) {
    return true;
  }
  return disabledChoices.has(choiceId);
}
