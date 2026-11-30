// GAME-WEAPONS-BALLISTICS-R001
// GAME-WEAPONS-BALLISTICS-R002
// GAME-WEAPONS-BALLISTICS-R003
// GAME-WEAPONS-BALLISTICS-R004
// GAME-WEAPONS-BALLISTICS-R005
// GAME-WEAPONS-BALLISTICS-R006
// GAME-WEAPONS-BALLISTICS-R007
// GAME-WEAPONS-BALLISTICS-R008

import type { WeaponInstance, BulletProjectile } from '../types.js';

/** Gravity constant for bullet drop */
const GRAVITY = 9.81;

/** Default muzzle velocity for different weapon categories */
const MUZZLE_VELOCITY: Record<string, number> = {
  pistol: 300,
  smg: 350,
  rifle: 850,
  shotgun: 380,
  sniper: 900,
  bow: 60,
};

/** Default spread per category (degrees) */
const CATEGORY_SPREAD: Record<string, number> = {
  pistol: 2.0,
  smg: 3.5,
  rifle: 1.0,
  shotgun: 25.0,
  sniper: 0.1,
  bow: 1.5,
};

/**
 * Calculate bullet trajectory based on weapon type and distance.
 * Returns trajectory points for rendering and hit detection.
 */
export function calculateTrajectory(
  weapon: WeaponInstance,
  distance: number,
  origin: { x: number; y: number; z: number },
  direction: { x: number; y: number; z: number },
): { points: { x: number; y: number; z: number }[]; drop: number; spread: number } {
  const velocity = MUZZLE_VELOCITY[weapon.type] ?? 350;
  const flightTime = distance / velocity;

  // Calculate bullet drop: drop = 0.5 * gravity * time^2
  const drop = 0.5 * GRAVITY * flightTime * flightTime;

  // Calculate spread at distance
  const spreadDeg = calculateSpread(weapon);
  const spreadRad = (spreadDeg * Math.PI) / 180;
  const spreadOffset = distance * Math.tan(spreadRad / 2);

  // Generate trajectory points
  const points: { x: number; y: number; z: number }[] = [];
  const steps = 5;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * distance;
    const tt = t / velocity;
    const tDrop = 0.5 * GRAVITY * tt * tt;
    points.push({
      x: origin.x + direction.x * t,
      y: origin.y + direction.y * t - tDrop,
      z: origin.z + direction.z * t,
    });
  }

  return { points, drop, spread: spreadOffset };
}

/**
 * Apply gravity-based bullet drop to the trajectory.
 */
export function applyBulletDrop(
  distance: number,
  muzzleVelocity: number,
): number {
  const flightTime = distance / muzzleVelocity;
  return 0.5 * GRAVITY * flightTime * flightTime;
}

/**
 * Calculate damage falloff based on distance from shooter.
 * Damage decreases linearly after the effective range.
 */
export function calculateDamageFalloff(
  baseDamage: number,
  distance: number,
  effectiveRange: number,
): number {
  if (distance <= effectiveRange * 0.5) {
    return baseDamage; // No falloff at close range
  }
  if (distance <= effectiveRange) {
    // Linear falloff between half and full effective range
    const falloffStart = effectiveRange * 0.5;
    const falloffRange = effectiveRange * 0.5;
    const falloffFactor = 1 - ((distance - falloffStart) / falloffRange) * 0.5;
    return baseDamage * falloffFactor;
  }
  // Beyond effective range: 50% damage at 2x range, fading to 10%
  const beyondRange = distance - effectiveRange;
  const falloffFactor = 0.5 - (beyondRange / effectiveRange) * 0.4;
  return Math.max(baseDamage * 0.1, baseDamage * falloffFactor);
}

/**
 * Apply armor penetration based on weapon and armor type.
 * Returns penetration factor (0-1).
 */
export function applyArmorPenetration(
  weaponCategory: string,
  armorType: string,
): number {
  // Category-based penetration base
  const penetrationBase: Record<string, number> = {
    pistol: 0.3,
    smg: 0.4,
    rifle: 0.7,
    shotgun: 0.2,
    sniper: 0.8,
    bow: 0.15,
  };

  // Armor type resistance
  const armorResistance: Record<string, number> = {
    light: 0.5,
    medium: 0.7,
    heavy: 0.9,
    plate: 0.95,
  };

  const basePenetration = penetrationBase[weaponCategory] ?? 0.4;
  const resistance = armorResistance[armorType] ?? 0.6;

  return Math.max(0, basePenetration * (1 - resistance + 0.5));
}

/**
 * Handle ricochet when a bullet hits a reflective surface.
 * Returns ricochet direction or null if no ricochet occurs.
 */
export function handleRicochet(
  impactAngle: number, // degrees relative to surface normal
  surfaceReflectivity: number, // 0-1
): { x: number; y: number; z: number } | null {
  const ricochetThreshold = 60; // degrees

  if (impactAngle > ricochetThreshold && surfaceReflectivity > 0.5) {
    // Calculate ricochet direction (simplified: reflect off normal)
    const angle = ((impactAngle - ricochetThreshold) / (90 - ricochetThreshold)) * Math.PI / 4;
    return {
      x: Math.cos(angle),
      y: Math.sin(angle),
      z: 0,
    };
  }
  return null;
}

/**
 * Calculate the initial velocity of a bullet from the weapon.
 */
export function calculateMuzzleVelocity(weapon: WeaponInstance): number {
  return MUZZLE_VELOCITY[weapon.definition.category] ?? 300;
}

/**
 * Calculate wind drift for bullet trajectory.
 * Returns lateral drift in meters at the given distance.
 */
export function calculateWindDrift(
  distance: number,
  windSpeed: number,
  windAngle: number, // degrees relative to bullet direction
): number {
  const velocity = calculateMuzzleVelocity({ definition: { stats: { damage: 10, fireRate: 600, magazineCapacity: 30, reloadTime: 1000, recoilPattern: 1, spread: 1, range: 100, moveSpeedPenalty: 0, weight: 3, soundLevel: 70 } } as any, currentMagazine: 30, reserveAmmo: 120, attachments: {}, durability: 100, maxDurability: 100, state: 'idle', overheated: false, heat: 0, jammed: false, currentFireMode: 'single', killCount: 0, xpEarned: 0, xpAccumulated: 0, lastFireTime: 0, lastReloadTime: 0, lastJamCheck: 0, overheatTimer: 0 });
  const flightTime = distance / velocity;
  const windAngleRad = (windAngle * Math.PI) / 180;
  return windSpeed * Math.sin(windAngleRad) * flightTime * 0.3;
}

/**
 * Calculate bullet spread based on weapon type and player state.
 * Returns spread in degrees.
 */
export function calculateSpread(weapon: WeaponInstance): number {
  const baseSpread = weapon.definition.stats.spread;

  // Factor in attachments
  let spread = baseSpread;
  for (const attachment of Object.values(weapon.attachments)) {
    if (attachment.modifications.spreadReduction) {
      spread -= attachment.modifications.spreadReduction;
    }
  }

  return Math.max(0.05, spread);
}

/**
 * Create a bullet projectile with type-specific effects.
 */
export function createBulletProjectile(
  id: string,
  position: { x: number; y: number; z: number },
  direction: { x: number; y: number; z: number },
  velocity: number,
  damage: number,
  penetrateArmor: boolean,
): BulletProjectile {
  return {
    id,
    type: 'standard',
    damage,
    velocity,
    position: { ...position },
    direction: { ...direction },
    tracerVisible: false,
    incendiary: false,
    penetrateArmor,
    trailPoints: [position],
  };
}
