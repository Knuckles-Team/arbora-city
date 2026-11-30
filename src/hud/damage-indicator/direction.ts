// Show an arrow indicating damage direction
// GAME-HUD-DAMAGE-INDICATOR-R002

import { DamageIndicatorState, DamageDirection } from '../types.ts';

export interface DirectionOptions {
  angle: number; // angle from player to damage source in degrees
  strength: number; // 0-1 intensity of damage
}

/**
 * Show an arrow indicating damage direction.
 * The game shows an arrow indicating damage direction.
 */
export function setDamageDirection(
  state: DamageIndicatorState,
  options: DirectionOptions,
): DamageIndicatorState {
  state.direction = {
    angle: options.angle,
    strength: Math.max(0, Math.min(1, options.strength)),
    visible: true,
  };

  return state;
}

/**
 * Clear the damage direction indicator.
 */
export function clearDamageDirection(
  state: DamageIndicatorState,
): DamageIndicatorState {
  state.direction = null;
  return state;
}

/**
 * Check if a damage direction indicator exists.
 */
export function hasDamageDirection(state: DamageIndicatorState): boolean {
  return state.direction !== null;
}

/**
 * Get the normalized angle for rendering the arrow.
 */
export function getDamageArrowAngle(
  state: DamageIndicatorState,
  playerHeading: number,
): number {
  if (!state.direction) return 0;
  return ((state.direction.angle - playerHeading) % 360 + 360) % 360;
}
