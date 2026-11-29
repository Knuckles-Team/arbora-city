// GAME-CRAFTING-ENGINE-R006
// Consume ingredients on craft completion.

import { type Resource } from '../types.js';

/**
 * Consume ingredients from the player's inventory.
 * Implements GAME-CRAFTING-ENGINE-R006.
 * @param ingredients - Required ingredients.
 * @param playerInventory - Player's resource inventory (mutated).
 * @returns true if all ingredients were consumed successfully.
 */
export function consumeIngredients(
  ingredients: Resource[],
  playerInventory: Resource[],
): boolean {
  // First, validate all ingredients are available
  if (!hasIngredients(ingredients, playerInventory)) {
    return false;
  }

  // Then consume them
  for (const required of ingredients) {
    const idx = playerInventory.findIndex((r) => r.id === required.id);
    if (idx === -1) return false;

    playerInventory[idx].quantity -= required.quantity;

    // Remove zero-quantity items
    if (playerInventory[idx].quantity <= 0) {
      playerInventory.splice(idx, 1);
    }
  }

  return true;
}

/**
 * Check if the player has all required ingredients.
 */
export function hasIngredients(
  ingredients: Resource[],
  playerInventory: Resource[],
): boolean {
  const available = new Map<string, number>();

  for (const resource of playerInventory) {
    available.set(resource.id, (available.get(resource.id) ?? 0) + resource.quantity);
  }

  for (const required of ingredients) {
    const amount = available.get(required.id) ?? 0;
    if (amount < required.quantity) return false;
  }

  return true;
}

/**
 * Reserve ingredients (mark for later consumption).
 * @returns true if ingredients were reserved.
 */
export function reserveIngredients(
  ingredients: Resource[],
  playerInventory: Resource[],
): boolean {
  if (!hasIngredients(ingredients, playerInventory)) {
    return false;
  }

  // Subtract reserved amounts from available
  for (const required of ingredients) {
    const idx = playerInventory.findIndex((r) => r.id === required.id);
    if (idx !== -1) {
      playerInventory[idx].quantity -= required.quantity;
      if (playerInventory[idx].quantity <= 0) {
        playerInventory.splice(idx, 1);
      }
    }
  }

  return true;
}

/**
 * Release reserved ingredients back to inventory.
 */
export function releaseIngredients(
  ingredients: Resource[],
  playerInventory: Resource[],
): void {
  for (const required of ingredients) {
    const existing = playerInventory.find((r) => r.id === required.id);
    if (existing) {
      existing.quantity += required.quantity;
    } else {
      playerInventory.push({
        id: required.id,
        quantity: required.quantity,
      });
    }
  }
}

/**
 * Calculate the total cost of ingredients in a given currency.
 */
export function calculateCost(
  ingredients: Resource[],
  _currency: Resource[],
  exchangeRates: Map<string, number>,
): number {
  let totalCost = 0;
  for (const required of ingredients) {
    const rate = exchangeRates.get(required.id) ?? 1;
    totalCost += required.quantity * rate;
  }
  return totalCost;
}
