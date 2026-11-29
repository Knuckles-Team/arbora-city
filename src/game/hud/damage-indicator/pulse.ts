// Pulse the screen edge when hit
// GAME-HUD-DAMAGE-INDICATOR-R004

import { type DamageIndicatorState } from '../types';

export interface DamagePulseOptions {
  opacity: number;
  duration: number;
}

/**
 * Start the screen pulse effect when hit.
 * The game pulses the screen edge when hit.
 */
export function startDamagePulse(
  state: DamageIndicatorState,
  options: DamagePulseOptions,
): DamageIndicatorState {
  state.pulseActive = true;
  state.pulseOpacity = Math.min(1, options.opacity ?? 0.3);

  return state;
}

/**
 * Tick the pulse effect — decreases opacity over time.
 */
export function tickDamagePulse(
  state: DamageIndicatorState,
  deltaTime: number,
  decayRate: number = 0.008,
): DamageIndicatorState {
  if (!state.pulseActive) return state;

  state.pulseOpacity -= deltaTime * decayRate;

  if (state.pulseOpacity <= 0) {
    state.pulseActive = false;
    state.pulseOpacity = 0;
  }

  return state;
}

/**
 * Check if pulse effect is active.
 */
export function isDamagePulseActive(state: DamageIndicatorState): boolean {
  return state.pulseActive;
}
