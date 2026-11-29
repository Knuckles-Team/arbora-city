// GAME-WEAPONS-SMGS-R003

import type { WeaponInstance } from '../types.js';

/** Result of an SMG fire operation */
export interface FireResult {
  success: boolean;
  damage: number;
  spread: number;
  recoil: number;
  currentMagazine: number;
  hasAmmo: boolean;
  error?: string;
}

/** Calculate spread for the current shot */
function calculateSpread(smg: WeaponInstance): number {
  let spread = smg.definition.stats.spread;

  for (const attachment of Object.values(smg.attachments)) {
    if (attachment.modifications.spreadReduction) {
      spread -= attachment.modifications.spreadReduction;
    }
  }

  spread += smg.definition.stats.moveSpeedPenalty * 6;
  return Math.max(0.1, spread);
}

/** Calculate recoil for the current shot */
function calculateRecoil(smg: WeaponInstance, patternIndex: number): number {
  const baseRecoil = smg.definition.baseRecoilPattern[patternIndex % smg.definition.baseRecoilPattern.length] ?? 0;
  const recoilPattern = smg.definition.stats.recoilPattern;

  let recoilMultiplier = 1.0;
  for (const attachment of Object.values(smg.attachments)) {
    if (attachment.modifications.recoilMultiplier) {
      recoilMultiplier *= attachment.modifications.recoilMultiplier;
    }
  }

  return baseRecoil * recoilPattern * recoilMultiplier;
}

/** Fire an SMG shot */
export function fireSmg(smg: WeaponInstance, patternIndex: number = 0): FireResult {
  if (smg.currentMagazine <= 0) {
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

  if (smg.state === 'reloading' || smg.state === 'broken') {
    return {
      success: false,
      damage: 0,
      spread: 0,
      recoil: 0,
      currentMagazine: smg.currentMagazine,
      hasAmmo: true,
      error: smg.state === 'reloading' ? 'Cannot fire while reloading' : 'Weapon is broken',
    };
  }

  const now = Date.now();
  const fireInterval = 60000 / smg.definition.stats.fireRate;

  if (now - smg.lastFireTime < fireInterval) {
    return {
      success: false,
      damage: 0,
      spread: 0,
      recoil: 0,
      currentMagazine: smg.currentMagazine,
      hasAmmo: true,
      error: 'Fire rate not yet elapsed',
    };
  }

  smg.currentMagazine--;
  smg.lastFireTime = now;
  smg.state = 'firing';

  const damage = smg.definition.stats.damage;
  const spread = calculateSpread(smg);
  const recoil = calculateRecoil(smg, patternIndex);

  return {
    success: true,
    damage,
    spread,
    recoil,
    currentMagazine: smg.currentMagazine,
    hasAmmo: smg.currentMagazine > 0 || smg.reserveAmmo > 0,
  };
}
