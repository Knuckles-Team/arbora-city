// GAME-WEAPONS-PISTOLS-R003

import type { WeaponInstance } from '../types.js';

/** Result of a pistol fire operation */
export interface FireResult {
  success: boolean;
  damage: number;
  spread: number;
  recoil: number;
  currentMagazine: number;
  hasAmmo: boolean;
  error?: string;
}

/** Calculate recoil for the current shot */
function calculateRecoil(
  pistol: WeaponInstance,
  patternIndex: number,
): number {
  const baseRecoil = pistol.definition.baseRecoilPattern[patternIndex % pistol.definition.baseRecoilPattern.length] ?? 0;
  const recoilPattern = pistol.definition.stats.recoilPattern;

  // Factor in attachments
  let recoilMultiplier = 1.0;
  for (const attachment of Object.values(pistol.attachments)) {
    if (attachment.modifications.recoilMultiplier) {
      recoilMultiplier *= attachment.modifications.recoilMultiplier;
    }
  }

  return baseRecoil * recoilPattern * recoilMultiplier;
}

/** Calculate spread for the current shot */
function calculateSpread(pistol: WeaponInstance): number {
  let spread = pistol.definition.stats.spread;

  // Factor in attachments
  for (const attachment of Object.values(pistol.attachments)) {
    if (attachment.modifications.spreadReduction) {
      spread -= attachment.modifications.spreadReduction;
    }
  }

  // Movement adds spread
  spread += pistol.definition.stats.moveSpeedPenalty * 10;

  return Math.max(0.1, spread);
}

/** Fire a single pistol shot */
export function firePistol(pistol: WeaponInstance): FireResult {
  // Check ammo
  if (pistol.currentMagazine <= 0) {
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

  // Check state
  if (pistol.state === 'reloading' || pistol.state === 'broken') {
    return {
      success: false,
      damage: 0,
      spread: 0,
      recoil: 0,
      currentMagazine: pistol.currentMagazine,
      hasAmmo: true,
      error: pistol.state === 'reloading' ? 'Cannot fire while reloading' : 'Weapon is broken',
    };
  }

  // Check fire mode cooldown
  const now = Date.now();
  const fireInterval = 60000 / pistol.definition.stats.fireRate; // ms between shots
  if (now - pistol.lastFireTime < fireInterval) {
    return {
      success: false,
      damage: 0,
      spread: 0,
      recoil: 0,
      currentMagazine: pistol.currentMagazine,
      hasAmmo: true,
      error: 'Fire rate not yet elapsed',
    };
  }

  // Consume ammo
  pistol.currentMagazine--;
  pistol.lastFireTime = now;
  pistol.state = 'firing';

  // Calculate shot parameters
  const damage = pistol.definition.stats.damage;
  const spread = calculateSpread(pistol);
  const recoil = calculateRecoil(pistol, 0);

  return {
    success: true,
    damage,
    spread,
    recoil,
    currentMagazine: pistol.currentMagazine,
    hasAmmo: pistol.currentMagazine > 0 || pistol.reserveAmmo > 0,
  };
}
