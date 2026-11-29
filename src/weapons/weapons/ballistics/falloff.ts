// GAME-WEAPONS-BALLISTICS-R003

import type { WeaponDef } from '../types.js';

export function calculateDamageFalloff(weaponDef: WeaponDef, distance: number): number {
  if (distance <= 0) return 1;
  if (distance <= weaponDef.range) {
    const falloffStart = weaponDef.range * 0.7;
    if (distance > falloffStart) {
      const t = (distance - falloffStart) / (weaponDef.range - falloffStart);
      return 1 - t * 0.2;
    }
    return 1;
  }
  const overRange = distance - weaponDef.range;
  return Math.max(0, 1 - overRange * 0.5 / weaponDef.range);
}

export function getDamageAtDistance(weaponDef: WeaponDef, distance: number): number {
  return weaponDef.damage * calculateDamageFalloff(weaponDef, distance);
}
