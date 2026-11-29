// Animate health bar decreasing when damaged
// GAME-HUD-HEALTH-R004

import { type HealthBarState } from '../types';

export interface DecreaseOptions {
  damageAmount: number;
  animationSpeed: number;
}

/**
 * Animate the health bar decreasing when the player takes damage.
 * The game animates the health bar decreasing when damaged.
 */
export function animateHealthDecrease(
  state: HealthBarState,
  options: DecreaseOptions,
): HealthBarState {
  const clampedDamage = Math.max(0, Math.min(options.damageAmount, state.current));
  const newDisplay = Math.max(state.display - clampedDamage, 0);

  state.display = newDisplay;
  state.current = Math.max(state.current - clampedDamage, 0);
  state.decreaseProgress = 1.0;

  return { ...state, display: newDisplay, current: state.current, decreaseProgress: 1.0 };
}

/**
 * Tick the health bar decrease animation, interpolating display back to current.
 */
export function tickHealthDecrease(state: HealthBarState): HealthBarState {
  if (state.decreaseProgress <= 0) {
    return state;
  }

  const progressDelta = 0.05;
  const newProgress = Math.max(state.decreaseProgress - progressDelta, 0);

  const interpolatedDisplay =
    state.current + (state.display - state.current) * newProgress;

  return {
    ...state,
    display: interpolatedDisplay,
    decreaseProgress: newProgress,
  };
}
