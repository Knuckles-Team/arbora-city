// GAME-CRAFTING-CATEGORIES-R001
// Define recipe categories for organizing recipes.

import { Category, CategoryId } from '../types.js';

const categories: Map<CategoryId, Category> = new Map();

/**
 * Define a new recipe category.
 * Implements GAME-CRAFTING-CATEGORIES-R001.
 */
export function defineCategory(
  id: CategoryId,
  name: string,
  description: string,
  color: string = '#FFFFFF',
  sortOrder: number = 0,
): Category {
  const existing = categories.get(id);
  if (existing) return existing;

  const category: Category = {
    id,
    name,
    description,
    color,
    sortOrder,
  };

  categories.set(id, category);
  return category;
}

/**
 * Get a category by ID.
 */
export function getCategory(id: CategoryId): Category | null {
  return categories.get(id) ?? null;
}

/**
 * Remove a category by ID.
 */
export function removeCategory(id: CategoryId): boolean {
  return categories.delete(id);
}

/**
 * Get all defined categories.
 */
export function getAllCategories(): Category[] {
  return [...categories.values()];
}

/**
 * Update a category's display properties.
 */
export function updateCategory(
  id: CategoryId,
  updates: Partial<Pick<Category, 'name' | 'description' | 'color' | 'sortOrder'>>,
): Category | null {
  const existing = categories.get(id);
  if (!existing) return null;

  if (updates.name !== undefined) existing.name = updates.name;
  if (updates.description !== undefined) existing.description = updates.description;
  if (updates.color !== undefined) existing.color = updates.color;
  if (updates.sortOrder !== undefined) existing.sortOrder = updates.sortOrder;

  return existing;
}

/**
 * Get a category by display name (case-insensitive).
 */
export function findCategoryByName(name: string): Category | null {
  const lower = name.toLowerCase();
  for (const cat of categories.values()) {
    if (cat.name.toLowerCase() === lower) return cat;
  }
  return null;
}

/**
 * Check if a category exists by ID.
 */
export function hasCategory(id: CategoryId): boolean {
  return categories.has(id);
}

// Predefined default categories
categories.set('combat', {
  id: 'combat',
  name: 'Combat Gear',
  description: 'Weapons and ammunition crafting',
  color: '#FF4444',
  sortOrder: 1,
});

categories.set('survival', {
  id: 'survival',
  name: 'Survival',
  description: 'Health, stamina, and survival items',
  color: '#44FF44',
  sortOrder: 2,
});

categories.set('tools', {
  id: 'tools',
  name: 'Tools',
  description: 'Tools and utility items',
  color: '#4444FF',
  sortOrder: 3,
});

categories.set('special', {
  id: 'special',
  name: 'Special',
  description: 'Special and unique recipes',
  color: '#FFD700',
  sortOrder: 4,
});
