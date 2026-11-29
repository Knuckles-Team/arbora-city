// GAME-WEAPONS-BALLISTICS-R001
// GAME-WEAPONS-BALLISTICS-R002
// GAME-WEAPONS-BALLISTICS-R003
// GAME-WEAPONS-BALLISTICS-R004
// GAME-WEAPONS-BALLISTICS-R005
// GAME-WEAPONS-BALLISTICS-R006
// GAME-WEAPONS-BALLISTICS-R007
// GAME-WEAPONS-BALLISTICS-R008

import type { WeaponDef, BallisticsResult } from '../types.js';

/** Gravity constant in game units per second squared */
const GRAVITY = 9.81;

/**
 * Calculates muzzle velocity based on weapon type.
 */
export function calculateMuzzleVelocity(weaponDef: WeaponDef): number {
  const baseVelocities: Record<string, number> = {
    pistol: 300,
    rifle: 850,
    shotgun: 350,
    smg: 330,
    sniper: 900,
    bow: 60,
  };
  return baseVelocities[weaponDef.type] ?? 350;
}

/**
 * Calculates bullet trajectory based on weapon type, distance, and direction.
 */
export function calculateTrajectory(
  weaponDef: WeaponDef,
  distance: number,
  direction: number,
): { hit: boolean; endPoint: { x: number; y: number }; drop: number } {
  const muzzleVel = calculateMuzzleVelocity(weaponDef);
  const timeOfFlight = distance / muzzleVel;
  const drop = applyBulletDrop(muzzleVel, timeOfFlight);

  return {
    hit: true,
    endPoint: {
      x: direction * distance,
      y: drop,
    },
    drop,
  };
}

/**
 * Applies gravity-based bullet drop.
 * drop = 0.5 * gravity * time^2
 */
export function applyBulletDrop(muzzleVelocity: number, timeOfFlight: number): number {
  return 0.5 * GRAVITY * timeOfFlight * timeOfFlight;
}

/**
 * Calculates damage falloff based on distance.
 */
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

/**
 * Applies armor penetration based on weapon and armor type.
 */
export function applyArmorPenetration(weaponDef: WeaponDef, armorLevel: number): number {
  const basePenetration: Record<string, number> = {
    pistol: 0.3,
    rifle: 0.6,
    shotgun: 0.2,
    smg: 0.35,
    sniper: 0.9,
    bow: 0.15,
  };
  const penetration = basePenetration[weaponDef.type] ?? 0.3;
  return Math.max(0, penetration - armorLevel * 0.15);
}

/**
 * Handles ricochet when a bullet hits a reflective surface.
 */
export function handleRicochet(
  bulletAngle: number,
  surfaceNormal: number,
  bulletSpeed: number,
): { ricochet: boolean; newAngle: number; speedMultiplier: number } {
  const impactAngle = Math.abs(bulletAngle - surfaceNormal);
  const maxRicochetAngle = Math.PI / 4;

  if (impactAngle > maxRicochetAngle || bulletSpeed < 50) {
    return { ricochet: false, newAngle: bulletAngle, speedMultiplier: 0 };
  }

  const reflectedAngle = 2 * surfaceNormal - bulletAngle;
  const speedMultiplier = 0.6 + (1 - impactAngle / maxRicochetAngle) * 0.2;

  return {
    ricochet: true,
    newAngle: reflectedAngle,
    speedMultiplier: Math.max(0.3, speedMultiplier),
  };
}

/**
 * Calculates wind drift for bullet trajectory.
 */
export function calculateWindDrift(timeOfFlight: number): number {
  if (windStrength <= 0) return 0;
  return windStrength * timeOfFlight * timeOfFlight * 0.01;
}

let windDirection: number = 0;
let windStrength: number = 0;

/**
 * Calculates bullet spread based on weapon type and player state.
 */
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

  if (accuracyBonus > 0) {
    spread *= (1 - accuracyBonus * 0.1);
  }

  spread *= (2 - weaponDef.accuracy);

  return Math.max(0.001, spread);
}

/**
 * BallisticsEngine: calculates all ballistics results for a shot.
 */
export class BallisticsEngine {
  private _windDirection = 0;
  private _windStrength = 0;

  setWind(direction: number, strength: number): void {
    this._windDirection = direction;
    this._windStrength = strength;
  }

  calculateShot(
    weaponDef: WeaponDef,
    distance: number,
    direction: number,
    isMoving: boolean,
    isSprinting: boolean,
    recoilAmount: number,
    accuracyBonus: number,
    armorLevel: number,
  ): BallisticsResult {
    const muzzleVel = calculateMuzzleVelocity(weaponDef);
    const timeOfFlight = distance / muzzleVel;
    const drop = applyBulletDrop(muzzleVel, timeOfFlight);
    const windDriftVal = calculateWindDrift(timeOfFlight);
    const falloff = calculateDamageFalloff(weaponDef, distance);
    const penetration = applyArmorPenetration(weaponDef, armorLevel);
    const spread = calculateBulletSpread(
      weaponDef,
      isMoving,
      isSprinting,
      recoilAmount,
      accuracyBonus,
    );
    const finalDamage = Math.max(0, weaponDef.damage * falloff * (1 - armorLevel * 0.1));

    return {
      hit: distance > 0 && distance < 1000,
      distance,
      damage: Math.round(finalDamage * 10) / 10,
      bulletDrop: Math.round(drop * 1000) / 1000,
      windDrift: Math.round(windDriftVal * 100) / 100,
      ricochet: false,
      penetrationLevel: penetration,
      finalSpread: spread,
    };
  }
}
