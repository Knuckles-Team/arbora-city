// GAME-CRAFTING-ENGINE-R003
// Complete crafting and grant the output item.

import { type CraftSession, type CraftedItem, type Recipe } from '../types.js';
import { consumeIngredients } from './start.js';

/**
 * Internal recipe store.
 */
const recipes: Map<string, Recipe> = new Map();

/**
 * Internal session store.
 */
const sessions: Map<string, CraftSession> = new Map();

/**
 * Register a recipe for completion processing.
 */
export function registerRecipe(recipe: Recipe): void {
  recipes.set(recipe.id, recipe);
}

/**
 * Register a craft session.
 */
export function registerSession(session: CraftSession): void {
  sessions.set(session.recipeId, session);
}

/**
 * Complete a craft and generate the output items.
 * Implements GAME-CRAFTING-ENGINE-R003.
 * @param recipeId - The recipe to complete.
 * @param playerId - The player receiving the output.
 * @param playerInventory - The player's resource inventory (for ingredient consumption).
 * @returns The crafted output items, or null if completion failed.
 */
export function completeCraft(
  recipeId: string,
  playerId: string,
  playerInventory: Array<{ id: string; quantity: number }>,
): CraftedItem[] | null {
  const session = sessions.get(recipeId);
  if (!session) return null;
  if (!session.completed) return null;

  const recipe = recipes.get(recipeId);
  if (!recipe) return null;

  // Consume ingredients
  if (!consumeIngredients(recipe.ingredients, playerInventory)) {
    return null;
  }

  // Generate output items
  const outputItems: CraftedItem[] = [];
  for (let i = 0; i < session.quantity; i++) {
    outputItems.push({
      id: recipe.output.id,
      name: recipe.output.name,
      quantity: recipe.output.quantity,
      metadata: { ...recipe.output.metadata, craftedBy: playerId, recipeId },
    });
  }

  // Clean up session
  sessions.delete(recipeId);

  return outputItems;
}

/**
 * Get the output definition for a recipe.
 */
export function getRecipeOutput(recipeId: string): CraftedItem | null {
  const recipe = recipes.get(recipeId);
  if (!recipe) return null;
  return { ...recipe.output };
}

/**
 * Check if a recipe exists.
 */
export function recipeExists(recipeId: string): boolean {
  return recipes.has(recipeId);
}

/**
 * Get all registered recipe IDs.
 */
export function getAllRecipeIds(): string[] {
  return [...recipes.keys()];
}
