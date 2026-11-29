// GAME-WEAPONS-BOWS-R003
import type { WeaponInstance, ArrowState } from '../types.js';

/** Result of a bow fire operation */
export interface FireResult {
  success: boolean;
  damage: number;
  arrow: ArrowState | null;
  spread: number;
  recoil: number;
  currentMagazine: number;
  hasAmmo: boolean;
  error?: string;
}

/** Draw the bow — prepare the arrow before release */
export function drawBow(bow: WeaponInstance): { success: boolean; drawTimeMs: number; error?: string } {
  if (bow.state === 'reloading' || bow.state === 'reloading') {
    return { success: false, drawTimeMs: 0, error: 'Cannot draw while reloading' };
  }
  if (bow.currentMagazine <= 0) {
    return { success: false, drawTimeMs: 0, error: 'No arrows to draw' };
  }
  if (bow.state === 'broken') {
    return { success: false, drawTimeMs: 0, error: 'Weapon is broken' };
  }

  bow.state = 'firing';
  const drawTimeMs = 500; // Draw time before release

  setTimeout(() => {
    if (bow.state === 'firing') {
      bow.state = 'idle';
    }
  }, drawTimeMs);

  return { success: true, drawTimeMs };
}

/** Fire the bow arrow */
export function fireBow(bow: WeaponInstance): FireResult {
  if (bow.currentMagazine <= 0) {
    return {
      success: false,
      damage: 0,
      arrow: null,
      spread: 0,
      recoil: 0,
      currentMagazine: 0,
      hasAmmo: false,
      error: 'No arrows in magazine',
    };
  }

  if (bow.state === 'broken') {
    return {
      success: false,
      damage: 0,
      arrow: null,
      spread: 0,
      recoil: 0,
      currentMagazine: bow.currentMagazine,
      hasAmmo: true,
      error: 'Weapon is broken',
    };
  }

  const now = Date.now();
  const fireInterval = 60000 / bow.definition.stats.fireRate;

  if (now - bow.lastFireTime < fireInterval) {
    return {
      success: false,
      damage: 0,
      arrow: null,
      spread: 0,
      recoil: 0,
      currentMagazine: bow.currentMagazine,
      hasAmmo: true,
      error: 'Must wait to draw next arrow',
    };
  }

  // Consume arrow from magazine
  bow.currentMagazine--;
  bow.lastFireTime = now;
  bow.state = 'firing';

  const damage = bow.definition.stats.damage;
  const spread = bow.definition.stats.spread;
  const recoil = bow.definition.baseRecoilPattern[0] ?? 0;

  // Create arrow projectile
  const arrow: ArrowState = {
    id: `arrow_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    startX: 0,
    startY: 0,
    startZ: 0,
    velocity: { x: 0, y: 0, z: 1 }, // Direction set by caller
    damage: damage,
    stuckInSurface: false,
  };

  return {
    success: true,
    damage,
    arrow,
    spread,
    recoil,
    currentMagazine: bow.currentMagazine,
    hasAmmo: bow.currentMagazine > 0 || bow.reserveAmmo > 0,
  };
}
