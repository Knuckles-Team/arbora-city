// GAME-WEAPONS-DAMAGE-R001
// GAME-WEAPONS-DAMAGE-R002
// GAME-WEAPONS-DAMAGE-R003
// GAME-WEAPONS-DAMAGE-R004
// GAME-WEAPONS-DAMAGE-R005
// GAME-WEAPONS-DAMAGE-R006
// GAME-WEAPONS-DAMAGE-R007
// GAME-WEAPONS-DAMAGE-R008

import type {
  WeaponInstance,
  HitZone,
  DamageType,
} from '../types.js';

/** Hit zone damage multipliers */
const HIT_ZONE_MULTIPLIERS: Record<HitZone, number> = {
  head: 2.5,
  chest: 1.0,
  gut: 1.2,
  limb: 0.7,
  arm: 0.6,
};

/** Armor mitigation factor (percentage of damage absorbed) */
const ARMOR_ABSORPTION_RATE = 0.6;

/**
 * Apply damage to a target based on weapon damage and hit zone.
 * Reduces target health, applies armor mitigation, tracks damage source.
 */
export function applyDamage(
  weapon: WeaponInstance,
  damage: number,
  hitZone: HitZone,
  armor: number,
  damageType: DamageType,
  damageSource: string,
  targetHealth: { current: number; max: number },
  targetArmor: { value: number; type: string },
): { finalDamage: number; damageToArmor: number; healthRemaining: number; armorRemaining: number; isHeadshot: boolean; dead: boolean } {
  // Apply hit zone multiplier
  const zoneMultiplier = HIT_ZONE_MULTIPLIERS[hitZone] ?? 1.0;
  let damageAfterZone = damage * zoneMultiplier;

  // Apply damage type modifiers
  let damageAfterType = damageAfterZone;
  if (damageType === 'explosive') {
    damageAfterType *= 1.3;
  } else if (damageType === 'fire') {
    damageAfterType *= 0.8;
  }

  // Mitigate with armor
  let damageToArmor = 0;
  let armorRemaining = targetArmor.value;
  if (armor > 0 && damageAfterType > 0) {
    damageToArmor = damageAfterType * ARMOR_ABSORPTION_RATE;
    if (damageToArmor > armor) {
      damageToArmor = armor;
    }
    armorRemaining = Math.max(0, armor - damageToArmor);
  }

  // Calculate final damage after armor
  const finalDamage = Math.max(0, damageAfterType - (armor > 0 ? damageToArmor * (1 - ARMOR_ABSORPTION_RATE) : 0));

  // Reduce health by damage
  const healthRemaining = Math.max(0, targetHealth.current - finalDamage);

  // Reduce armor by absorbed damage
  const armorAfter = Math.max(0, armor - damageToArmor);

  // Track damage source
  weapon.lastFireTime = Date.now();

  return {
    finalDamage,
    damageToArmor,
    healthRemaining,
    armorRemaining: armorAfter,
    isHeadshot: hitZone === 'head',
    dead: healthRemaining <= 0,
  };
}

/**
 * Get damage multiplier for a given hit zone.
 */
export function getHitZoneMultiplier(zone: HitZone): number {
  return HIT_ZONE_MULTIPLIERS[zone] ?? 1.0;
}
