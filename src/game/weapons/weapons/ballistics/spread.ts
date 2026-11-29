// GAME-WEAPONS-BALLISTICS-R008

import type { WeaponDef } from '../types.js';

export function calculateBulletSpread(
  weaponDef: WeaponDef,
  isMoving: boolean,
  isSprinting: boolean,
  recoilAmount: number,
  accuracyBonus: number,
): number {
  let spread = weaponDef.spread;
  if (isSprinting) spread *= 3.0;
  else if (isMoving) spread *= 1.5;
  spread += recoilAmount * 0.01;
  if (accuracyBonus > 0) spread *= (1 - accuracyBonus * 0.1);
  spread *= (2 - weaponDef.accuracy);
  return Math.max(0.001, spread);
}
