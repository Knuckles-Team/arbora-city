// GAME-WEAPONS-SMGS-R002

import type { WeaponInstance, WeaponState } from '../types.js';

/** Result of an SMG switch operation */
export interface SwitchResult {
  success: boolean;
  previousState: WeaponState;
  newState: WeaponState;
  switchTimeMs: number;
  error?: string;
}

/** Switch an SMG to active state */
export function switchToSmg(smg: WeaponInstance): SwitchResult {
  if (smg.state === 'broken') {
    return {
      success: false,
      previousState: smg.state,
      newState: smg.state,
      switchTimeMs: 0,
      error: 'Weapon is broken',
    };
  }

  const previousState = smg.state;
  smg.state = 'drawing';
  const switchTimeMs = 220;

  setTimeout(() => {
    smg.state = 'idle';
  }, switchTimeMs);

  return {
    success: true,
    previousState,
    newState: 'drawing',
    switchTimeMs,
  };
}
