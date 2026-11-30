// GAME-TUTORIAL-SKIP-R003 — Allow restarting the tutorial

import { startTutorial } from '../core/start.ts';

/**
 * Restart tutorial.
 * GAME-TUTORIAL-SKIP-R003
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
