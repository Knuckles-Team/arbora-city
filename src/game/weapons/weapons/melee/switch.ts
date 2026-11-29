// GAME-WEAPONS-MELEE-R002

import type { WeaponInstance, WeaponState } from '../types.js';

/** Result of switching to a melee weapon */
export interface SwitchResult {
  success: boolean;
  previousState: WeaponState;
  newState: WeaponState;
  switchTimeMs: number;
  error?: string;
}

/** Switch a melee weapon to active state */
export function switchToMelee(melee: WeaponInstance): SwitchResult {
  if (melee.state === 'broken') {
    return {
      success: false,
      previousState: melee.state,
      newState: melee.state,
      switchTimeMs: 0,
      error: 'Weapon is broken',
    };
  }

  const previousState = melee.state;
  melee.state = 'drawing';
  const switchTimeMs = 150; // Fast draw for melee

  setTimeout(() => {
    melee.state = 'idle';
  }, switchTimeMs);

  return {
    success: true,
    previousState,
    newState: 'drawing',
    switchTimeMs,
  };
}
