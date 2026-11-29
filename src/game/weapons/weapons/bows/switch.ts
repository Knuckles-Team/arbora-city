// GAME-WEAPONS-BOWS-R002
import type { WeaponInstance, WeaponState } from '../types.js';

/** Result of a bow switch operation */
export interface SwitchResult {
  success: boolean;
  previousState: WeaponState;
  newState: WeaponState;
  switchTimeMs: number;
  error?: string;
}

/** Switch a bow instance to active state */
export function switchToBow(
  bow: WeaponInstance,
): SwitchResult {
  if (bow.state === 'broken') {
    return {
      success: false,
      previousState: bow.state,
      newState: bow.state,
      switchTimeMs: 0,
      error: 'Weapon is broken and cannot be switched to',
    };
  }

  const previousState = bow.state;

  // Bows are compact weapons, quick draw
  bow.state = 'drawing';
  const switchTimeMs = 200;

  setTimeout(() => {
    bow.state = 'idle';
  }, switchTimeMs);

  return {
    success: true,
    previousState,
    newState: 'drawing',
    switchTimeMs,
  };
}
