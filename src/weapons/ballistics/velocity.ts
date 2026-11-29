// GAME-WEAPONS-BALLISTICS-R006

import type { WeaponDef } from '../types.js';

const BASE_VELOCITIES: Record<string, number> = {
  pistol: 300,
  rifle: 850,
  shotgun: 350,
  smg: 330,
  sniper: 900,
  bow: 60,
};

export function calculateMuzzleVelocity(weaponDef: WeaponDef): number {
  return BASE_VELOCITIES[weaponDef.type] ?? 350;
}

export function getTimeOfFlight(distance: number, muzzleVelocity: number): number {
  if (muzzleVelocity <= 0) return 0;
  return distance / muzzleVelocity;
}
