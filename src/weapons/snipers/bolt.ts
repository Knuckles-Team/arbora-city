// GAME-WEAPONS-SNIPERS-R006

import type { WeaponInstance } from '../types.js';

/** Result of bolt-action operation */
export interface BoltResult {
  success: boolean;
  boltTimeMs: number;
  error?: string;
}

/** Whether a sniper is bolt-action */
export function isBoltAction(sniper: WeaponInstance): boolean {
  return sniper.definition.id === 'sniper_bolt_action';
}

/** Operate the bolt action between shots */
export function operateBolt(sniper: WeaponInstance): BoltResult {
  if (!isBoltAction(sniper)) {
    return {
      success: false,
      boltTimeMs: 0,
      error: 'This is not a bolt-action sniper',
    };
  }

  if (sniper.state === 'broken') {
    return {
      success: false,
      boltTimeMs: 0,
      error: 'Weapon is broken',
    };
  }

  // Bolt animation time
  const boltTimeMs = 800;

  sniper.state = 'reloading';
  setTimeout(() => {
    sniper.state = 'idle';
  }, boltTimeMs);

  return {
    success: true,
    boltTimeMs,
  };
}
