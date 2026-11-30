// Flash the screen red on taking damage
// GAME-HUD-DAMAGE-INDICATOR-R001

import { DamageIndicatorState, Color } from '../types.ts';

export interface FlashOptions {
  opacity: number;
  duration: number;
  color?: Color;
}

/**
 * Flash the screen red on taking damage.
 * The game flashes the screen red on taking damage.
 */
export function flashDamageScreen(
  state: DamageIndicatorState,
  options: FlashOptions,
): DamageIndicatorState {
  const { opacity = 0.4, duration = 200, color } = options;

  state.flashActive = true;
  state.flashOpacity = color
    ? Math.min(1, color.a * opacity)
    : Math.min(1, opacity);

  return state;
}

/**
 * Tick the damage flash — decreases opacity over time.
 */
export function tickDamageFlash(
  state: DamageIndicatorState,
  deltaTime: number,
  decayRate: number = 0.005,
): DamageIndicatorState {
  if (!state.flashActive) return state;

  state.flashOpacity -= deltaTime * decayRate;

  if (state.flashOpacity <= 0) {
    state.flashActive = false;
    state.flashOpacity = 0;
  }

  return state;
}

/**
 * Check if damage flash is active.
 */
export function isDamageFlashActive(state: DamageIndicatorState): boolean {
  return state.flashActive;
}

/**
 * Create default damage indicator state.
 */
export function createDamageIndicatorState(): DamageIndicatorState {
  return {
    flashActive: false,
    flashOpacity: 0,
    pulseActive: false,
    pulseOpacity: 0,
    direction: null,
    healthBarUpdated: false,
  };
}
