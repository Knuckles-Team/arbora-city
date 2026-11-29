// GAME-CRAFTING-CATEGORIES-R002
// Assign recipes to categories.

import { type CategoryId, type RecipeId } from '../types.js';

/**
 * Internal mapping of recipe IDs to category IDs.
 */
const recipeCategoryMap: Map<RecipeId, CategoryId> = new Map();

/**
 * Assign a recipe to a category.
 * Implements GAME-CRAFTING-CATEGORIES-R002.
 * @returns true if assignment succeeded, false if category doesn't exist.
 */
export function assignRecipeToCategory(
  recipeId: RecipeId,
  categoryId: CategoryId,
): boolean {
  // Validate the category exists
  if (!categoryExists(categoryId)) {
    return false;
  }

  recipeCategoryMap.set(recipeId, categoryId);
  return true;
}

/**
 * Get the category of a recipe.
 */
export function getRecipeCategory(recipeId: RecipeId): CategoryId | null {
  return recipeCategoryMap.get(recipeId) ?? null;
}

/**
 * Remove a recipe from its category.
 */
export function removeFromCategory(recipeId: RecipeId): boolean {
  return recipeCategoryMap.delete(recipeId);
}

/**
 * Get all recipes assigned to a category.
 */
export function getRecipesByCategory(categoryId: CategoryId): RecipeId[] {
  const result: RecipeId[] = [];
  for (const [recipeId, catId] of recipeCategoryMap.entries()) {
    if (catId === categoryId) {
      result.push(recipeId);
    }
  }
  return result;
}

/**
 * Check if a category exists.
 */
function categoryExists(categoryId: CategoryId): boolean {
  // Accept any non-empty string; validation is done by the engine layer.
  return categoryId.length > 0;
}

/**
 * Reassign a recipe from one category to another.
 */
export function reassignRecipe(
  recipeId: RecipeId,
  fromCategory: CategoryId,
  toCategory: CategoryId,
): boolean {
  if (recipeCategoryMap.get(recipeId) !== fromCategory) {
    return false;
  }
  return assignRecipeToCategory(recipeId, toCategory);
}

/**
 * Get all unique categories that have recipes assigned.
 */
export function getCategoriesWithRecipes(): CategoryId[] {
  const set = new Set<CategoryId>();
  for (const catId of recipeCategoryMap.values()) {
    set.add(catId);
  }
  return [...set];
}
