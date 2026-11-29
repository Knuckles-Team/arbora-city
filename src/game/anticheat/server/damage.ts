// <GAME-ANTICHEAT-SERVER-R002>
// Damage validation — validates damage dealt on the server side.

import type { ServerDamageRecord, DamageResult } from './types.js';

/** Maximum reasonable damage per single hit (base, before modifiers) */
export const MAX_SINGLE_HIT_DAMAGE = 100;
/** Minimum damage to register at all */
export const MIN_DAMAGE = 0.5;
/** Maximum valid target distance for melee (world units) */
export const MAX_MELEE_RANGE = 5;
/** Maximum valid target distance for ranged (world units) */
export const MAX_RANGED_RANGE = 500;

/**
 * Validates a damage record on the server.
 * Checks damage amount, distance, hitbox validity, and attacker-target relationship.
 */
export function validateDamage(
  record: ServerDamageRecord,
  maxDamage: number = MAX_SINGLE_HIT_DAMAGE,
): DamageResult {
  // Check damage amount is reasonable
  if (record.damage < MIN_DAMAGE) {
    return {
      valid: false,
      damage: record.damage,
      maxDamage,
      reason: 'Damage below minimum threshold',
    };
  }

  if (record.damage > maxDamage) {
    return {
      valid: false,
      damage: record.damage,
      maxDamage,
      reason: `Damage exceeds maximum allowed (${maxDamage})`,
    };
  }

  // Check distance feasibility
  if (record.distance > MAX_RANGED_RANGE) {
    return {
      valid: false,
      damage: record.damage,
      maxDamage,
      reason: `Distance (${record.distance}) exceeds maximum ranged range`,
    };
  }

  // Check hitbox geometry
  if (!isValidHitbox(record.hitbox)) {
    return {
      valid: false,
      damage: record.damage,
      maxDamage,
      reason: 'Invalid hitbox geometry',
    };
  }

  // Same attacker and target is invalid
  if (record.attackerId === record.targetId) {
    return {
      valid: false,
      damage: record.damage,
      maxDamage,
      reason: 'Attacker and target are the same player',
    };
  }

  return {
    valid: true,
    damage: record.damage,
    maxDamage,
    reason: '',
  };
}

/**
 * Validates hitbox geometry — all values must be positive and radius must be reasonable.
 */
export function isValidHitbox(
  hitbox: { x: number; y: number; z: number; radius: number },
): boolean {
  if (hitbox.x < -5000 || hitbox.x > 5000) return false;
  if (hitbox.y < -5000 || hitbox.y > 5000) return false;
  if (hitbox.z < 0 || hitbox.z > 5000) return false;
  return hitbox.radius > 0 && hitbox.radius <= 20;
}

/**
 * Calculates distance between attacker and target for validation.
 */
export function calculateDistance(
  attackerPos: { x: number; y: number; z: number },
  targetPos: { x: number; y: number; z: number },
): number {
  const dx = targetPos.x - attackerPos.x;
  const dy = targetPos.y - attackerPos.y;
  const dz = targetPos.z - attackerPos.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}
