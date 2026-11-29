// Update the health bar to reflect current health
// GAME-HUD-DAMAGE-INDICATOR-R003

import { type HealthBarState } from '../types';

export interface DamageHealthOptions {
  health: number;
  maximum: number;
}

/**
 * Update the health bar to reflect current health.
 * The game updates the health bar to reflect current health.
 */
export function updateHealthOnDamage(
  state: HealthBarState,
  options: DamageHealthOptions,
): HealthBarState {
  const { health, maximum } = options;

  state.current = Math.max(0, Math.min(maximum ?? state.maximum, health));
  state.maximum = maximum ?? state.maximum;

  if (state.current < state.display) {
    state.display = state.current;
  }

  state.healthBarUpdated = true;

  return state;
}

/**
 * Get the health percentage.
 */
export function getHealthPercentage(state: HealthBarState): number {
  if (state.maximum <= 0) return 0;
  return (state.current / state.maximum) * 100;
}

/**
 * Check if the player is critically injured.
 */
export function isCriticalHealth(state: HealthBarState, threshold: number): boolean {
  return getHealthPercentage(state) <= threshold;
}
