// CITY-PROGRESSION-R006.5 — Show a skip tutorial option

import { canSkip } from '../core/skip';

/**
 * Display skip option.
 * CITY-PROGRESSION-R006.5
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
