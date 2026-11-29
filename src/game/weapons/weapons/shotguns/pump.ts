// GAME-WEAPONS-SHOTGUNS-R007

import type { WeaponInstance } from '../types.js';

/** Result of pumping a shotgun */
export interface PumpResult {
  success: boolean;
  pumpTimeMs: number;
  error?: string;
}

/** Whether a shotgun is a pump-action type */
export function isPumpAction(shotgun: WeaponInstance): boolean {
  return shotgun.definition.id === 'shotgun_pump';
}

/** Pump the shotgun between shots */
export function pumpShotgun(shotgun: WeaponInstance): PumpResult {
  if (!isPumpAction(shotgun)) {
    return {
      success: false,
      pumpTimeMs: 0,
      error: 'This is not a pump-action shotgun',
    };
  }

  if (shotgun.state === 'broken') {
    return {
      success: false,
      pumpTimeMs: 0,
      error: 'Weapon is broken',
    };
  }

  // Pump animation time (simulated)
  const pumpTimeMs = 500;

  // Animate pump state
  shotgun.state = 'reloading';
  setTimeout(() => {
    shotgun.state = 'idle';
  }, pumpTimeMs);

  return {
    success: true,
    pumpTimeMs,
  };
}
