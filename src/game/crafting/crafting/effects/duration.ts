// GAME-CRAFTING-EFFECTS-R002
// Set and manage effect duration.

import { type EffectId } from '../types.js';

/**
 * Internal store of active effect durations.
 */
const activeDurations: Map<EffectId, { duration: number; startTime: number }> = new Map();

/**
 * Set the duration for an active effect instance.
 * Implements GAME-CRAFTING-EFFECTS-R002.
 * @param effectId - The effect ID.
 * @param duration - Duration in seconds.
 * @param now - Current timestamp in milliseconds.
 * @returns true if duration was set successfully.
 */
export function setDuration(
  effectId: EffectId,
  duration: number,
  now: number,
): boolean {
  if (duration < 0) return false;

  activeDurations.set(effectId, {
    duration,
    startTime: now,
  });
  return true;
}

/**
 * Get the remaining duration of an effect.
 * @param effectId - The effect ID.
 * @param now - Current timestamp in milliseconds.
 * @returns Remaining duration in seconds, or 0 if expired.
 */
export function getRemainingDuration(effectId: EffectId, now: number): number {
  const entry = activeDurations.get(effectId);
  if (!entry) return 0;

  const elapsed = (now - entry.startTime) / 1000;
  const remaining = entry.duration - elapsed;
  return remaining > 0 ? remaining : 0;
}

/**
 * Check if an effect is still active.
 */
export function isActive(effectId: EffectId, now: number): boolean {
  return getRemainingDuration(effectId, now) > 0;
}

/**
 * Update all active durations and remove expired ones.
 * Returns the IDs of expired effects.
 */
export function updateDurations(now: number): string[] {
  const expired: string[] = [];

  for (const [effectId, entry] of activeDurations.entries()) {
    const elapsed = (now - entry.startTime) / 1000;
    if (elapsed >= entry.duration) {
      expired.push(effectId);
    }
  }

  for (const id of expired) {
    activeDurations.delete(id);
  }

  return expired;
}

/**
 * Get all currently active effects with remaining time.
 */
export function getActiveDurations(now: number): Array<{
  effectId: string;
  remaining: number;
}> {
  const result: Array<{ effectId: string; remaining: number }> = [];

  for (const [effectId, _entry] of activeDurations.entries()) {
    const remaining = getRemainingDuration(effectId, now);
    if (remaining > 0) {
      result.push({ effectId, remaining });
    }
  }

  return result;
}

/**
 * Reset all active durations.
 */
export function clearAllDurations(): void {
  activeDurations.clear();
}
