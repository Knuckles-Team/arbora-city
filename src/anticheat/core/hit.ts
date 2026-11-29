// spec: GAME-ANTICHEAT-CORE-R003
// Hit timing — checks if hit timing is consistent with human reaction time.

import type { HitRecord, HitTimingResult } from './types.js';

/** Average human reaction time in milliseconds (lower bound for suspicion) */
export const MIN_REACTION_TIME_MS = 150;
/** Exceptional reaction time threshold (above this is suspicious) */
export const MAX_REACTION_TIME_MS = 250;
/** Hitbox hit tolerance */
export const HITBOX_TOLERANCE = 2.0;

/**
 * Checks if hit timing is consistent with a human reaction time.
 * Returns whether the hit is consistent and the measured reaction time.
 */
export function checkHitTiming(
  hit: HitRecord,
  clientTimestamp: number,
): HitTimingResult {
  const reactionTime = clientTimestamp - hit.timestamp;

  if (reactionTime < 0) {
    return {
      isConsistent: false,
      reactionTimeMs: 0,
      thresholdMs: MIN_REACTION_TIME_MS,
    };
  }

  if (reactionTime < MIN_REACTION_TIME_MS) {
    return {
      isConsistent: false,
      reactionTimeMs: reactionTime,
      thresholdMs: MIN_REACTION_TIME_MS,
    };
  }

  if (reactionTime > MAX_REACTION_TIME_MS) {
    return {
      isConsistent: true,
      reactionTimeMs: reactionTime,
      thresholdMs: MAX_REACTION_TIME_MS,
    };
  }

  return {
    isConsistent: true,
    reactionTimeMs: reactionTime,
    thresholdMs: MAX_REACTION_TIME_MS,
  };
}

/**
 * Checks if a hitbox overlap is geometrically valid.
 */
export function validateHitboxOverlap(
  attackerHitbox: HitRecord['hitbox'],
  targetPosition: { x: number; y: number; z: number },
): boolean {
  const dx = targetPosition.x - attackerHitbox.x;
  const dy = targetPosition.y - attackerHitbox.y;
  const dz = targetPosition.z - attackerHitbox.z;
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
  return distance <= attackerHitbox.radius + HITBOX_TOLERANCE;
}
