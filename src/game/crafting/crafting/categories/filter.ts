// GAME-CRAFTING-CATEGORIES-R003
// Filter recipes by category.

import { type CategoryId, type Recipe, type RecipeId } from '../types.js';

/**
 * Internal recipe store used by the filter.
 * Populated by the engine when recipes are defined.
 */
const recipeStore: Map<RecipeId, Recipe> = new Map();

/**
 * Register a recipe in the store for filtering.
 * Called by the engine during recipe registration.
 */
export function registerRecipe(recipe: Recipe): void {
  recipeStore.set(recipe.id, recipe);
}

/**
 * Filter recipes by category.
 * Implements GAME-CRAFTING-CATEGORIES-R003.
 * @param recipes - All recipes to filter from.
 * @param categoryId - The category to filter by.
 * @returns Recipes that belong to the given category.
 */
export function filterByCategory(
  recipes: Recipe[],
  categoryId: CategoryId,
): Recipe[] {
  if (!categoryId || categoryId.length === 0) {
    return recipes;
  }
  return recipes.filter((r) => r.category === categoryId);
}

/**
 * Filter recipes by multiple categories (union).
 */
export function filterByCategories(
  recipes: Recipe[],
  categoryIds: CategoryId[],
): Recipe[] {
  if (categoryIds.length === 0) {
    return recipes;
  }
  const catSet = new Set(categoryIds);
  return recipes.filter((r) => catSet.has(r.category));
}

/**
 * Filter recipes that are not assigned to any category.
 */
export function filterUncategorized(recipes: Recipe[]): Recipe[] {
  return recipes.filter((r) => r.category.length === 0);
}

/**
 * Filter recipes that belong to the player's discovered recipes.
 */
export function filterDiscovered(
  recipes: Recipe[],
  playerRecipeIds: RecipeId[],
): Recipe[] {
  const playerSet = new Set(playerRecipeIds);
  return recipes.filter((r) => playerSet.has(r.id));
}

/**
 * Get the recipe count per category.
 */
export function getCategoryCounts(recipes: Recipe[]): Map<CategoryId, number> {
  const counts = new Map<CategoryId, number>();
  for (const recipe of recipes) {
    const cat = recipe.category;
    if (cat.length === 0) continue;
    counts.set(cat, (counts.get(cat) ?? 0) + 1);
  }
  return counts;
}

/**
 * Get the recipe count for a specific category.
 */
export function getCategoryCount(recipes: Recipe[], categoryId: CategoryId): number {
  return recipes.filter((r) => r.category === categoryId).length;
}
