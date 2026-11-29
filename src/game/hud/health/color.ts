// Change health bar color based on health percentage
// GAME-HUD-HEALTH-R003

import { type HealthBarState, type Color } from '../types';

export interface ColorChangeOptions {
  healthPercentage: number;
}

/**
 * Change the health bar color based on health percentage.
 * The game changes health bar color based on health percentage.
 */
export function changeHealthBarColor(
  state: HealthBarState,
  options: ColorChangeOptions,
): HealthBarState {
  const percentage = options.healthPercentage;

  let color: Color;
  if (percentage > 0.6) {
    color = { r: 34, g: 255, b: 34, a: 1.0 };
  } else if (percentage > 0.3) {
    color = { r: 255, g: 200, b: 34, a: 1.0 };
  } else {
    color = { r: 255, g: 34, b: 34, a: 1.0 };
  }

  return { ...state, color };
}

/**
 * Get the color that corresponds to a given health percentage.
 */
export function getColorForHealth(healthPercentage: number): Color {
  return changeHealthBarColor(
    { current: 0, maximum: 100, display: 0, visible: true, color: { r: 0, g: 0, b: 0, a: 0 } } as HealthBarState,
    { healthPercentage },
  ).color;
}
