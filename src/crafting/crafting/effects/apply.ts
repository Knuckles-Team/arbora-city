// GAME-CRAFTING-EFFECTS-R004
// Apply a crafted item's effect to a player.

import { EffectId, EffectDefinition, ActiveEffect } from '../types.js';
import { getEffect } from './define.js';
import { setDuration, getRemainingDuration, updateDurations } from './duration.js';
import { canStack, registerActive, unregisterActive } from './stack.js';

/**
 * Apply an effect to a player.
 * Implements GAME-CRAFTING-EFFECTS-R004.
 * @param effectId - The effect to apply.
 * @param playerId - The player receiving the effect.
 * @param now - Current timestamp in milliseconds.
 * @param existingEffects - Active effect IDs for this player.
 * @returns true if the effect was applied successfully.
 */
export function applyEffect(
  effectId: EffectId,
  playerId: string,
  now: number,
  existingEffects: string[],
): boolean {
  const definition = getEffect(effectId);
  if (!definition) return false;

  // Check stacking rules
  if (!canStack(effectId, definition.stacking, existingEffects)) {
    return false;
  }

  // Register the active effect
  const instanceId = `${playerId}-${effectId}-${now}`;
  registerActive(effectId, instanceId);

  // Set the duration
  setDuration(effectId, definition.duration, now);

  return true;
}

/**
 * Remove an effect from a player (e.g., on cancel or consumption).
 */
export function removeEffect(
  effectId: EffectId,
  playerId: string,
): void {
  const instanceId = `${playerId}-${effectId}`;
  unregisterActive(effectId, instanceId);
}

/**
 * Get the current value of an active effect.
 */
export function getEffectValue(effectId: EffectId): number {
  const definition = getEffect(effectId);
  if (!definition) return 0;
  return definition.value;
}

/**
 * Get all active effects for a player with their remaining times.
 */
export function getPlayerEffects(
  playerId: string,
  now: number,
): ActiveEffect[] {
  const result: ActiveEffect[] = [];

  for (const definition of getEffectsForPlayer(playerId, now)) {
    const remaining = getRemainingDuration(definition.id, now);
    if (remaining > 0) {
      result.push({
        effectId: definition.id,
        instanceId: `${playerId}-${definition.id}`,
        value: definition.value,
        remainingTime: remaining,
        appliedAt: now - remaining * 1000,
      });
    }
  }

  return result;
}

/**
 * Get all active effect definitions for a player.
 */
function getEffectsForPlayer(
  _playerId: string,
  _now: number,
): EffectDefinition[] {
  // In the full implementation, this would query per-player state.
  // For now, return all defined effects.
  return getAllEffects();
}

function getAllEffects(): EffectDefinition[] {
  return [...getEffect('')];
}

/**
 * Tick all effect durations (called each frame or at 1Hz).
 */
export function tickEffects(now: number): string[] {
  return updateDurations(now);
}

/**
 * Get the total effect value applied to a stat from all active effects.
 */
export function getTotalEffectValue(
  effectId: EffectId,
  playerId: string,
): number {
  // Count how many stacks of this effect the player has
  return 1 * getEffectValue(effectId);
}
