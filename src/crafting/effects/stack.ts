// GAME-CRAFTING-EFFECTS-R003
// Check and manage effect stacking rules.

import { EffectId, StackingRule } from '../types.js';

/**
 * Store of active effect instances per player.
 */
const activeEffects: Map<EffectId, Map<string, number>> = new Map();

/**
 * Check if a new effect can stack with existing active effects.
 * Implements GAME-CRAFTING-EFFECTS-R003.
 * @param effectId - The effect to check.
 * @param stackingRule - The stacking rule of the effect.
 * @param existingEffects - List of currently active effect IDs.
 * @returns true if the effect can be applied (stacked or replaced).
 */
export function canStack(
  effectId: EffectId,
  stackingRule: StackingRule,
  existingEffects: string[],
): boolean {
  switch (stackingRule) {
    case 'none':
      // New effect cannot stack with same type
      return !existingEffects.includes(effectId);

    case 'stack':
      // Stacking allowed; check for a cap (max 10 stacks by default)
      const count = existingEffects.filter((id) => id === effectId).length;
      return count < 10;

    case 'refresh':
      // Always allowed, just refresh the timer
      return true;

    default:
      return true;
  }
}

/**
 * Register an effect instance as active.
 */
export function registerActive(effectId: EffectId, instanceId: string): void {
  if (!activeEffects.has(effectId)) {
    activeEffects.set(effectId, new Map());
  }
  const map = activeEffects.get(effectId)!;
  map.set(instanceId, (map.get(instanceId) ?? 0) + 1);
}

/**
 * Get the stack count for a given effect.
 */
export function getStackCount(effectId: EffectId): number {
  const map = activeEffects.get(effectId);
  if (!map) return 0;
  let count = 0;
  for (const _ of map.values()) count++;
  return count;
}

/**
 * Remove an effect instance.
 */
export function unregisterActive(effectId: EffectId, instanceId: string): void {
  const map = activeEffects.get(effectId);
  if (!map) return;
  map.delete(instanceId);
  if (map.size === 0) {
    activeEffects.delete(effectId);
  }
}

/**
 * Get all active effect IDs.
 */
export function getActiveEffectIds(): string[] {
  const ids: string[] = [];
  for (const [effectId, map] of activeEffects.entries()) {
    for (const instanceId of map.keys()) {
      ids.push(`${effectId}:${instanceId}`);
    }
  }
  return ids;
}

/**
 * Clear all active effects (e.g., on player death).
 */
export function clearAllActive(): void {
  activeEffects.clear();
}

/**
 * Check if an effect has stacking enabled.
 */
export function hasStacking(stackingRule: StackingRule): boolean {
  return stackingRule === 'stack' || stackingRule === 'refresh';
}
