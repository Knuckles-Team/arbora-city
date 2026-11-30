// GAME-TUTORIAL-SKIP-R001 — Show a skip tutorial option

import { canSkip } from '../core/skip.ts';

/**
 * Display skip option.
 * GAME-TUTORIAL-SKIP-R001
 */
export function shouldShowSkip(): boolean {
  return canSkip();
}

/**
 * Get skip button text.
 */
export function getSkipText(): string {
  return 'Skip Tutorial';
}

/**
 * Check if skip is available.
 */
export function isSkipAvailable(): boolean {
  return canSkip();
}
