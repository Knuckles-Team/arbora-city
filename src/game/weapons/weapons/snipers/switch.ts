// GAME-WEAPONS-SNIPERS-R002

import type { WeaponInstance, WeaponState } from '../types.js';

/** Result of a sniper switch operation */
export interface SwitchResult {
  success: boolean;
  previousState: WeaponState;
  newState: WeaponState;
  switchTimeMs: number;
  error?: string;
}

/** Switch a sniper rifle to active state */
export function switchToSniper(sniper: WeaponInstance): SwitchResult {
  if (sniper.state === 'broken') {
    return {
      success: false,
      previousState: sniper.state,
      newState: sniper.state,
      switchTimeMs: 0,
      error: 'Weapon is broken',
    };
  }

  const previousState = sniper.state;
  sniper.state = 'drawing';
  const switchTimeMs = 350; // Slow draw for large weapon

  setTimeout(() => {
    sniper.state = 'idle';
  }, switchTimeMs);

  return {
    success: true,
    previousState,
    newState: 'drawing',
    switchTimeMs,
  };
}
