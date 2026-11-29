// GAME-WEAPONS-SNIPERS-R003

import type { WeaponInstance } from '../types.js';

/** Result of a sniper fire operation */
export interface FireResult {
  success: boolean;
  damage: number;
  bulletDrop: number;
  spread: number;
  recoil: number;
  currentMagazine: number;
  hasAmmo: boolean;
  error?: string;
}

/** Fire a sniper rifle shot */
export function fireSniper(
  sniper: WeaponInstance,
  distance: number = 0,
  bulletVelocity: number = 900,
): FireResult {
  if (sniper.currentMagazine <= 0) {
    return {
      success: false,
      damage: 0,
      bulletDrop: 0,
      spread: 0,
      recoil: 0,
      currentMagazine: 0,
      hasAmmo: false,
      error: 'No ammo in magazine',
    };
  }

  if (sniper.state === 'reloading' || sniper.state === 'broken') {
    return {
      success: false,
      damage: 0,
      bulletDrop: 0,
      spread: 0,
      recoil: 0,
      currentMagazine: sniper.currentMagazine,
      hasAmmo: true,
      error: sniper.state === 'reloading' ? 'Cannot fire while reloading' : 'Weapon is broken',
    };
  }

  const now = Date.now();
  const fireInterval = 60000 / sniper.definition.stats.fireRate;

  if (now - sniper.lastFireTime < fireInterval) {
    return {
      success: false,
      damage: 0,
      bulletDrop: 0,
      spread: 0,
      recoil: 0,
      currentMagazine: sniper.currentMagazine,
      hasAmmo: true,
      error: 'Fire rate not yet elapsed',
    };
  }

  sniper.currentMagazine--;
  sniper.lastFireTime = now;
  sniper.state = 'firing';

  // Calculate bullet drop based on distance
  const bulletDrop = calculateBulletDrop(distance, bulletVelocity);

  // Recoil for bolt-action is high, semi-auto is lower
  const recoil = sniper.definition.stats.recoilPattern;
  const damage = sniper.definition.stats.damage;
  const spread = sniper.definition.stats.spread;

  return {
    success: true,
    damage,
    bulletDrop,
    spread,
    recoil,
    currentMagazine: sniper.currentMagazine,
    hasAmmo: sniper.currentMagazine > 0 || sniper.reserveAmmo > 0,
  };
}

/** Calculate bullet drop using gravity model */
function calculateBulletDrop(distance: number, velocity: number): number {
  if (distance <= 0 || velocity <= 0) return 0;
  const flightTime = distance / velocity;
  return 0.5 * 9.81 * flightTime * flightTime;
}
