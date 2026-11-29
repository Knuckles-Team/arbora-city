// GAME-ITEMS-HEALTH-R002 — Use health item to apply healing
// spec: GAME-ITEMS-HEALTH-R002

import { type InventoryItem, type HealthItemDefinition } from '../types.js';

export interface HealthUseResult {
  success: boolean;
  healthBefore: number;
  healthAfter: number;
  healAmount: number;
  error?: string;
}

/**
 * Apply healing from a health item to the player.
 * Respects max health cap and heal type (instant or over time).
 */
export function useHealthItem(
  inventory: Map<string, InventoryItem>,
  healthInstanceId: string,
  currentHealth: number,
  maxHealth: number,
  definition: HealthItemDefinition,
): HealthUseResult {
  const item = inventory.get(healthInstanceId);
  if (!item) {
    return { success: false, healthBefore: currentHealth, healthAfter: currentHealth, healAmount: 0, error: `Health item ${healthInstanceId} not found in inventory` };
  }

  const emptyStack = item.quantity <= 0;
  if (emptyStack) {
    return { success: false, healthBefore: currentHealth, healthAfter: currentHealth, healAmount: 0, error: `Health item ${healthInstanceId} is empty` };
  }

  let healAmount: number;
  let healthAfter: number;

  if (definition.healType === 'instant') {
    healAmount = definition.healAmount;
    healthAfter = Math.min(currentHealth + healAmount, maxHealth);
  } else {
    // overTime: start healing per second, return metadata for tick updates
    healAmount = definition.healPerSecond ?? 1;
    healthAfter = Math.min(currentHealth + healAmount, maxHealth);
  }

  // Consume one unit from the stack
  item.quantity -= 1;
  if (item.quantity <= 0) {
    inventory.delete(healthInstanceId);
  }

  return {
    success: true,
    healthBefore: currentHealth,
    healthAfter,
    healAmount: healthAfter - currentHealth,
  };
}
