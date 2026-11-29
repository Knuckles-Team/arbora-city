// GAME-ITEMS-CONSUMABLES-R002 — Use a consumable to apply effects
// spec: GAME-ITEMS-CONSUMABLES-R002

import { type InventoryItem, type ConsumableDefinition } from '../types.js';

export interface BuffState {
  effectId: string;
  effectName: string;
  value: number;
  durationRemaining: number; // seconds remaining
  maxStacks: number;
  currentStacks: number;
}

export interface ConsumableUseResult {
  success: boolean;
  buff: BuffState | null;
  consumed: boolean;
  error?: string;
}

/**
 * Apply a consumable effect to the player.
 * Creates or stacks a buff based on the consumable definition.
 */
export function useConsumable(
  inventory: Map<string, InventoryItem>,
  consumableInstanceId: string,
  maxStacks: number,
  definition: ConsumableDefinition,
): ConsumableUseResult {
  const item = inventory.get(consumableInstanceId);
  if (!item) {
    return { success: false, buff: null, consumed: false, error: `Consumable ${consumableInstanceId} not found` };
  }

  if (item.quantity <= 0) {
    return { success: false, buff: null, consumed: false, error: `Consumable ${consumableInstanceId} is empty` };
  }

  // Consume one unit
  item.quantity -= 1;
  if (item.quantity <= 0) {
    inventory.delete(consumableInstanceId);
  }

  const buff: BuffState = {
    effectId: definition.effectId ?? `consumable_${definition.id}`,
    effectName: definition.name || definition.id,
    value: definition.effectValue,
    durationRemaining: definition.effectDuration,
    maxStacks,
    currentStacks: 1,
  };

  return { success: true, buff, consumed: true };
}

/**
 * Stack an existing buff if the effect is the same and stack limit not reached.
 * Returns the updated buff state (stacks incremented), or null if stacking blocked.
 */
export function stackBuff(existing: BuffState, newEffectId: string, maxStacks: number): BuffState | null {
  if (existing.effectId !== newEffectId) return null;
  if (existing.currentStacks >= maxStacks) return null;

  return { ...existing, currentStacks: existing.currentStacks + 1 };
}

/** Get all active buffs with remaining duration. */
export function getActiveBuffs(buffs: Map<string, BuffState>): BuffState[] {
  const active: BuffState[] = [];
  for (const buff of buffs.values()) {
    if (buff.durationRemaining > 0) {
      active.push(buff);
    }
  }
  return active;
}

/** Apply a global time tick to all buffs, reducing duration. */
export function tickBuffs(buffs: Map<string, BuffState>, tickMs: number): Map<string, BuffState> {
  const tickSeconds = tickMs / 1000;
  for (const buff of buffs.values()) {
    buff.durationRemaining -= tickSeconds;
    if (buff.durationRemaining < 0) {
      buff.durationRemaining = 0;
    }
  }
  return buffs;
}
