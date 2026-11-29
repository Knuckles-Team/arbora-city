// GAME-WEAPONS-SHOTGUNS-R003

import type { WeaponInstance } from '../types.js';

/** A single pellet hit result */
export interface PelletHit {
  damage: number;
  spreadOffset: number;
  hit: boolean;
  distance: number;
}

/** Result of a shotgun fire operation */
export interface FireResult {
  success: boolean;
  pellets: PelletHit[];
  totalDamage: number;
  spread: number;
  recoil: number;
  currentMagazine: number;
  hasAmmo: boolean;
  error?: string;
}

/** Calculate spread for the current shot, adjusted by attachments */
function calculateSpread(shotgun: WeaponInstance): number {
  let spread = shotgun.definition.stats.spread;

  for (const attachment of Object.values(shotgun.attachments)) {
    if (attachment.modifications.spreadReduction) {
      spread -= attachment.modifications.spreadReduction;
    }
    if (attachment.modifications.rangeBonus) {
      // Extended barrel slightly tightens spread
      spread *= 0.9;
    }
  }

  return Math.max(5.0, spread);
}

/** Generate pellets for a shotgun blast */
function generatePellets(shotgun: WeaponInstance): PelletHit[] {
  const pelletCount = getPelletCountInternal(shotgun);
  const baseSpread = calculateSpread(shotgun);
  const pellets: PelletHit[] = [];

  for (let i = 0; i < pelletCount; i++) {
    // Random spread offset within the shot pattern
    const spreadAngle = (Math.random() - 0.5) * baseSpread;
    const distance = Math.random() * 0.3 + 0.85; // variation factor
    const damage = shotgun.definition.stats.damage * distance;

    // Check if pellet hits (based on random spread vs spread threshold)
    const hit = Math.abs(spreadAngle) < baseSpread * 0.8;

    pellets.push({
      damage: hit ? Math.round(damage) : Math.round(damage * 0.5),
      spreadOffset: spreadAngle,
      hit,
      distance: Math.round(distance * 100) / 100,
    });
  }

  return pellets;
}

/** Internal: get pellet count for a shotgun */
function getPelletCountInternal(shotgun: WeaponInstance): number {
  const id = shotgun.definition.id;
  if (id === 'shotgun_pump') return 8;
  if (id === 'shotgun_semiauto') return 6;
  if (id === 'shotgun_burst') return 10;
  return 6;
}

/** Fire a single shotgun blast */
export function fireShotgun(shotgun: WeaponInstance): FireResult {
  // Check ammo
  if (shotgun.currentMagazine <= 0) {
    return {
      success: false,
      pellets: [],
      totalDamage: 0,
      spread: 0,
      recoil: 0,
      currentMagazine: 0,
      hasAmmo: false,
      error: 'No ammo in magazine',
    };
  }

  // Check state
  if (shotgun.state === 'reloading' || shotgun.state === 'broken') {
    return {
      success: false,
      pellets: [],
      totalDamage: 0,
      spread: 0,
      recoil: 0,
      currentMagazine: shotgun.currentMagazine,
      hasAmmo: true,
      error: shotgun.state === 'reloading' ? 'Cannot fire while reloading' : 'Weapon is broken',
    };
  }

  // Check fire mode cooldown
  const now = Date.now();
  const fireInterval = 60000 / shotgun.definition.stats.fireRate;
  if (now - shotgun.lastFireTime < fireInterval) {
    return {
      success: false,
      pellets: [],
      totalDamage: 0,
      spread: 0,
      recoil: 0,
      currentMagazine: shotgun.currentMagazine,
      hasAmmo: true,
      error: 'Fire rate not yet elapsed',
    };
  }

  // Consume ammo
  shotgun.currentMagazine--;
  shotgun.lastFireTime = now;
  shotgun.state = 'firing';

  // Generate pellets
  const pellets = generatePellets(shotgun);
  const totalDamage = pellets.reduce((sum, p) => sum + p.damage, 0);

  // Calculate recoil
  const baseRecoil = shotgun.definition.baseRecoilPattern[0] ?? 0;
  const recoil = baseRecoil * shotgun.definition.stats.recoilPattern;

  return {
    success: true,
    pellets,
    totalDamage,
    spread: calculateSpread(shotgun),
    recoil,
    currentMagazine: shotgun.currentMagazine,
    hasAmmo: shotgun.currentMagazine > 0 || shotgun.reserveAmmo > 0,
  };
}

/** Get the pellet count for a shotgun instance */
export function getPelletCount(shotgun: WeaponInstance): number {
  return getPelletCountInternal(shotgun);
}
