// GAME-WEAPONS-PISTOLS-R002

import type { WeaponInstance, WeaponState } from '../types.js';

/** Result of a weapon switch operation */
export interface SwitchResult {
  success: boolean;
  previousState: WeaponState;
  newState: WeaponState;
  switchTimeMs: number;
  error?: string;
}

/** Switch a pistol instance to active state */
export function switchToPistol(
  pistol: WeaponInstance,
): SwitchResult {
  if (pistol.state === 'broken') {
    return {
      success: false,
      previousState: pistol.state,
      newState: pistol.state,
      switchTimeMs: 0,
      error: 'Weapon is broken and cannot be switched to',
    };
  }

  const previousState = pistol.state;

  // Brief draw animation time
  pistol.state = 'drawing';
  const switchTimeMs = 200; // 200ms draw time

  setTimeout(() => {
    pistol.state = 'idle';
  }, switchTimeMs);

  return {
    success: true,
    previousState,
    newState: 'drawing',
    switchTimeMs,
  };
}
