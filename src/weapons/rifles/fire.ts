// GAME-WEAPONS-RIFLES-R003

import type { WeaponInstance } from '../types.js';

/** Result of a rifle fire operation */
export interface FireResult {
  success: boolean;
  damage: number;
  spread: number;
  recoil: number;
  currentMagazine: number;
  hasAmmo: boolean;
  error?: string;
}

/** Calculate recoil for the current shot based on pattern */
function calculateRecoil(
  rifle: WeaponInstance,
  patternIndex: number,
): number {
  const baseRecoil = rifle.definition.baseRecoilPattern[patternIndex % rifle.definition.baseRecoilPattern.length] ?? 0;
  const recoilPattern = rifle.definition.stats.recoilPattern;

  let recoilMultiplier = 1.0;
  for (const attachment of Object.values(rifle.attachments)) {
    if (attachment.modifications.recoilMultiplier) {
      recoilMultiplier *= attachment.modifications.recoilMultiplier;
    }
  }

  return baseRecoil * recoilPattern * recoilMultiplier;
}

/** Calculate spread for the current shot */
function calculateSpread(rifle: WeaponInstance): number {
  let spread = rifle.definition.stats.spread;

  for (const attachment of Object.values(rifle.attachments)) {
    if (attachment.modifications.spreadReduction) {
      spread -= attachment.modifications.spreadReduction;
    }
  }

  // Movement penalty
  spread += rifle.definition.stats.moveSpeedPenalty * 8;

  return Math.max(0.05, spread);
}

/** Fire a single rifle shot */
export function fireRifle(rifle: WeaponInstance, patternIndex: number = 0): FireResult {
  if (rifle.currentMagazine <= 0) {
    return {
      success: false,
      damage: 0,
      spread: 0,
      recoil: 0,
      currentMagazine: 0,
      hasAmmo: false,
      error: 'No ammo in magazine',
    };
  }

  if (rifle.state === 'reloading' || rifle.state === 'broken') {
    return {
      success: false,
      damage: 0,
      spread: 0,
      recoil: 0,
      currentMagazine: rifle.currentMagazine,
      hasAmmo: true,
      error: rifle.state === 'reloading' ? 'Cannot fire while reloading' : 'Weapon is broken',
    };
  }

  const now = Date.now();
  const fireInterval = 60000 / rifle.definition.stats.fireRate;

  if (now - rifle.lastFireTime < fireInterval) {
    return {
      success: false,
      damage: 0,
      spread: 0,
      recoil: 0,
      currentMagazine: rifle.currentMagazine,
      hasAmmo: true,
      error: 'Fire rate not yet elapsed',
    };
  }

  rifle.currentMagazine--;
  rifle.lastFireTime = now;
  rifle.state = 'firing';

  const damage = rifle.definition.stats.damage;
  const spread = calculateSpread(rifle);
  const recoil = calculateRecoil(rifle, patternIndex);

  return {
    success: true,
    damage,
    spread,
    recoil,
    currentMagazine: rifle.currentMagazine,
    hasAmmo: rifle.currentMagazine > 0 || rifle.reserveAmmo > 0,
  };
}
