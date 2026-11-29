// GAME-WEAPONS-SHOTGUNS-R002

import type { WeaponInstance, WeaponState } from '../types.js';

/** Result of a shotgun switch operation */
export interface SwitchResult {
  success: boolean;
  previousState: WeaponState;
  newState: WeaponState;
  switchTimeMs: number;
  error?: string;
}

/** Switch a shotgun instance to active state */
export function switchToShotgun(
  shotgun: WeaponInstance,
): SwitchResult {
  if (shotgun.state === 'broken') {
    return {
      success: false,
      previousState: shotgun.state,
      newState: shotgun.state,
      switchTimeMs: 0,
      error: 'Weapon is broken and cannot be switched to',
    };
  }

  const previousState = shotgun.state;

  // Shotguns have a longer draw time due to size
  shotgun.state = 'drawing';
  const switchTimeMs = 350;

  setTimeout(() => {
    shotgun.state = 'idle';
  }, switchTimeMs);

  return {
    success: true,
    previousState,
    newState: 'drawing',
    switchTimeMs,
  };
}
