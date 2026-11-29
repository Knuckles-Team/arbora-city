// Change crosshair visual style
// GAME-HUD-CROSSHAIR-R002

import { type CrosshairState, type CrosshairStyle } from '../types';

export interface StyleChangeOptions {
  style: CrosshairStyle;
  color?: { r: number; g: number; b: number; a: number };
}

/**
 * Change the crosshair visual style.
 * The game changes the crosshair visual style.
 */
export function setCrosshairStyle(
  state: CrosshairState,
  options: StyleChangeOptions,
): CrosshairState {
  state.style = options.style;
  if (options.color) {
    state.color = { ...options.color };
  }
  return state;
}

/**
 * Get available crosshair styles.
 */
export function getAvailableStyles(): CrosshairStyle[] {
  return ['classic', 'dots', 'ring', 'dynamic', 'minimal'];
}

/**
 * Validate a crosshair style.
 */
export function isValidStyle(style: string): style is CrosshairStyle {
  return ['classic', 'dots', 'ring', 'dynamic', 'minimal'].includes(style);
}
