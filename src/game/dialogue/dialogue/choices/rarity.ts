// GAME-DIALOGUE-CHOICES-R006

import { ChoiceRarity, RARITY_WEIGHTS } from './types.js';

/**
 * Check if a choice should be displayed based on its rarity.
 * @param rarity - The rarity level of the choice.
 * @returns true if the choice is eligible to appear.
 */
export function shouldDisplay(rarity: ChoiceRarity): boolean {
  const weight = RARITY_WEIGHTS[rarity];
  // At MVP, all rarities are displayable; this allows future gating.
  return weight <= 1.0;
}

/**
 * Apply a rarity filter to decide if a choice is visible in a specific context.
 */
export function applyRarity(rarity: ChoiceRarity, _contextId: string): boolean {
  return shouldDisplay(rarity);
}

/**
 * Get the weight associated with a rarity level.
 */
export function getRarityWeight(rarity: ChoiceRarity): number {
  return RARITY_WEIGHTS[rarity];
}

/**
 * Compare two rarities, returning the rarer one.
 */
export function rarer(a: ChoiceRarity, b: ChoiceRarity): ChoiceRarity {
  return RARITY_WEIGHTS[a] <= RARITY_WEIGHTS[b] ? a : b;
}

/**
 * Map a rarity to a display-friendly label.
 */
export function rarityLabel(rarity: ChoiceRarity): string {
  const labels: Record<ChoiceRarity, string> = {
    [ChoiceRarity.Common]: 'Common',
    [ChoiceRarity.Uncommon]: 'Uncommon',
    [ChoiceRarity.Rare]: 'Rare',
    [ChoiceRarity.Legendary]: 'Legendary',
  };
  return labels[rarity];
}
