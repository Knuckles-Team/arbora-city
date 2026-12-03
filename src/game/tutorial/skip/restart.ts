// CITY-PROGRESSION-R006.5 — Allow restarting the tutorial

import { startTutorial } from '../core/start';

/**
 * Restart tutorial.
 * CITY-PROGRESSION-R006.5
 */
export function restartTutorial(): void {
  startTutorial();
}

/**
 * Check if tutorial can be restarted.
 */
export function canRestart(): boolean {
  // Can restart if tutorial was skipped or completed
  return true;
}
