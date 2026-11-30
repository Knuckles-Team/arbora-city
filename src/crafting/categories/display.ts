// GAME-CRAFTING-CATEGORIES-R004
// Display the list of recipe categories.

import { Category } from '../types.js';
import { getAllCategories } from './define.js';

/**
 * Internal category store for display.
 * Shares state with define.ts so that registered and defined categories appear together.
 */
const categories: Map<string, Category> = new Map();

/**
 * Register a category for display.
 */
export function registerCategory(category: Category): void {
  categories.set(category.id, category);
}

/**
 * Display all categories sorted by sortOrder.
 * Implements GAME-CRAFTING-CATEGORIES-R004.
 * @returns Categories sorted by sort order (ascending).
 */
export function displayCategories(): Category[] {
  // Merge categories from define.ts store with our display store.
  const merged = new Map<string, Category>();
  for (const cat of getAllCategories()) {
    merged.set(cat.id, cat);
  }
  for (const cat of categories.values()) {
    merged.set(cat.id, cat);
  }
  const sorted = [...merged.values()];
  sorted.sort((a, b) => a.sortOrder - b.sortOrder);
  return sorted;
}

/**
 * Display categories matching a search query.
 */
export function searchCategories(query: string): Category[] {
  const lower = query.toLowerCase();
  return displayCategories().filter(
    (c) =>
      c.name.toLowerCase().includes(lower) ||
      c.description.toLowerCase().includes(lower),
  );
}

/**
 * Get a formatted category list for HUD display.
 * Each entry contains the fields needed for rendering.
 */
export function getDisplayList(): Array<{
  id: string;
  name: string;
  color: string;
  sortOrder: number;
  recipeCount: number;
}> {
  return displayCategories().map((c) => ({
    id: c.id,
    name: c.name,
    color: c.color,
    sortOrder: c.sortOrder,
    recipeCount: 0, // Count is computed by the filter module.
  }));
}

/**
 * Get the default set of display categories.
 */
export function getDefaultCategories(): Category[] {
  return displayCategories();
}

/**
 * Check if the category list has entries.
 */
export function hasCategories(): boolean {
  return displayCategories().length > 0;
}
