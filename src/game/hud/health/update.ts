// Update health bar value as health changes
// GAME-HUD-HEALTH-R002

import { type HealthBarState } from '../types';

export interface HealthUpdateOptions {
  newValue: number;
  maximum: number;
}

/**
 * Update the health bar value.
 * The game updates the health bar value as health changes.
 */
export function updateHealthBar(
  state: HealthBarState,
  options: HealthUpdateOptions,
): HealthBarState {
  const clampedValue = Math.max(0, Math.min(options.newValue, options.maximum));

  return {
    ...state,
    current: clampedValue,
    maximum: options.maximum,
    display: clampedValue,
  };
}

/**
 * Initialize health bar state with given maximum health.
 */
export function createHealthState(maximum: number): HealthBarState {
  return {
    current: maximum,
    maximum,
    display: maximum,
    visible: true,
    color: { r: 34, g: 255, b: 34, a: 1.0 },
    isPulsing: false,
    pulsePhase: 0,
    decreaseProgress: 0,
    healthBarUpdated: false,
  };
}
