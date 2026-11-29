// GAME-WEAPONS-RIFLES-R002

import type { WeaponInstance, WeaponState } from '../types.js';

/** Result of a rifle switch operation */
export interface SwitchResult {
  success: boolean;
  previousState: WeaponState;
  newState: WeaponState;
  switchTimeMs: number;
  error?: string;
}

/** Switch a rifle instance to active state */
export function switchToRifle(
  rifle: WeaponInstance,
): SwitchResult {
  if (rifle.state === 'broken') {
    return {
      success: false,
      previousState: rifle.state,
      newState: rifle.state,
      switchTimeMs: 0,
      error: 'Weapon is broken and cannot be switched to',
    };
  }

  const previousState = rifle.state;

  // Slightly longer draw time for larger weapon
  rifle.state = 'drawing';
  const switchTimeMs = 250;

  setTimeout(() => {
    rifle.state = 'idle';
  }, switchTimeMs);

  return {
    success: true,
    previousState,
    newState: 'drawing',
    switchTimeMs,
  };
}
