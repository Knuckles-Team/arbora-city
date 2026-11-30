/**
 * @file test-crafting-categories-filter
 * spec: GAME-CRAFTING-CATEGORIES-R003
 */
import { describe, it, expect } from 'vitest';
import {
  filterByCategory,
  filterByCategories,
  filterUncategorized,
  filterDiscovered,
  getCategoryCounts,
  getCategoryCount,
} from '../../src/crafting/categories/filter';
import type { Recipe } from '../../src/crafting/types';

function makeRecipe(id: string, category: string, discovered = true): Recipe {
  return {
    id,
    name: id,
    category,
    ingredients: [],
    output: { id: `${id}_item`, name: `${id}_item`, quantity: 1, metadata: {} },
    craftTime: 10,
    requiresStation: false,
    isDiscovered: discovered,
    unlocks: [],
  };
}

describe('filterByCategory (R003)', () => {
  it('returns recipes matching the given category', () => {
    const recipes = [
      makeRecipe('sword', 'combat'),
      makeRecipe('potion', 'survival'),
      makeRecipe('bow', 'combat'),
    ];

    const filtered = filterByCategory(recipes, 'combat');
    expect(filtered).toHaveLength(2);
    expect(filtered.map((r) => r.id)).toContain('sword');
    expect(filtered.map((r) => r.id)).toContain('bow');
  });

  it('returns all recipes when category ID is empty', () => {
    const recipes = [
      makeRecipe('a', 'combat'),
      makeRecipe('b', 'survival'),
    ];
    expect(filterByCategory(recipes, '')).toHaveLength(2);
  });

  it('returns empty array when no recipes match', () => {
    const recipes = [makeRecipe('sword', 'combat')];
    expect(filterByCategory(recipes, 'tools')).toHaveLength(0);
  });
});

describe('filterByCategories', () => {
  it('returns recipes matching any of the given categories (union)', () => {
    const recipes = [
      makeRecipe('sword', 'combat'),
      makeRecipe('potion', 'survival'),
      makeRecipe('hammer', 'tools'),
      makeRecipe('ring', 'special'),
    ];

    const filtered = filterByCategories(recipes, ['combat', 'tools']);
    expect(filtered).toHaveLength(2);
    expect(filtered.map((r) => r.id)).toContain('sword');
    expect(filtered.map((r) => r.id)).toContain('hammer');
  });

  it('returns all recipes when category list is empty', () => {
    const recipes = [makeRecipe('a', 'combat'), makeRecipe('b', 'survival')];
    expect(filterByCategories(recipes, [])).toHaveLength(2);
  });
});

describe('filterUncategorized', () => {
  it('returns recipes with empty category', () => {
    const recipes = [
      makeRecipe('sword', 'combat'),
      makeRecipe('unknown', ''),
      makeRecipe('mystery', ''),
    ];

    const filtered = filterUncategorized(recipes);
    expect(filtered).toHaveLength(2);
    expect(filtered.map((r) => r.id)).toContain('unknown');
    expect(filtered.map((r) => r.id)).toContain('mystery');
  });

  it('returns empty array when all recipes have categories', () => {
    const recipes = [
      makeRecipe('sword', 'combat'),
      makeRecipe('bow', 'combat'),
    ];
    expect(filterUncategorized(recipes)).toHaveLength(0);
  });
});

describe('filterDiscovered', () => {
  it('returns recipes in the player discovered list', () => {
    const recipes = [
      makeRecipe('sword', 'combat'),
      makeRecipe('bow', 'combat'),
      makeRecipe('staff', 'special'),
    ];
    const discovered = ['sword', 'staff'];

    const filtered = filterDiscovered(recipes, discovered);
    expect(filtered).toHaveLength(2);
  });

  it('returns empty array when no recipes match', () => {
    const recipes = [
      makeRecipe('sword', 'combat'),
    ];
    expect(filterDiscovered(recipes, ['bow'])).toHaveLength(0);
  });
});

describe('getCategoryCounts', () => {
  it('returns count of recipes per category', () => {
    const recipes = [
      makeRecipe('sword', 'combat'),
      makeRecipe('bow', 'combat'),
      makeRecipe('potion', 'survival'),
      makeRecipe('hammer', 'tools'),
    ];

    const counts = getCategoryCounts(recipes);
    expect(counts.get('combat')).toBe(2);
    expect(counts.get('survival')).toBe(1);
    expect(counts.get('tools')).toBe(1);
  });

  it('skips recipes with empty category', () => {
    const recipes = [
      makeRecipe('sword', 'combat'),
      makeRecipe('unknown', ''),
    ];
    const counts = getCategoryCounts(recipes);
    expect(counts.has('')).toBe(false);
    expect(counts.get('combat')).toBe(1);
  });

  it('returns an empty map when no recipes exist', () => {
    const counts = getCategoryCounts([]);
    expect(counts.size).toBe(0);
  });
});

describe('getCategoryCount', () => {
  it('returns the count for a specific category', () => {
    const recipes = [
      makeRecipe('sword', 'combat'),
      makeRecipe('bow', 'combat'),
      makeRecipe('potion', 'survival'),
    ];

    expect(getCategoryCount(recipes, 'combat')).toBe(2);
    expect(getCategoryCount(recipes, 'survival')).toBe(1);
    expect(getCategoryCount(recipes, 'tools')).toBe(0);
  });
});
