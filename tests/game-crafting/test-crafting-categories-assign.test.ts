/**
 * @file test-crafting-categories-assign
 * spec: GAME-CRAFTING-CATEGORIES-R002
 */
import { describe, it, expect } from 'vitest';
import {
  assignRecipeToCategory,
  getRecipeCategory,
  removeFromCategory,
  getRecipesByCategory,
  reassignRecipe,
  getCategoriesWithRecipes,
} from '../../src/crafting/categories/assign';
import { defineCategory } from '../../src/crafting/categories/define';

describe('assignRecipeToCategory (R002)', () => {
  it('assigns a recipe to a category and returns true', () => {
    defineCategory('test-cat', 'Test', 'Testing');
    expect(assignRecipeToCategory('sword', 'test-cat')).toBe(true);
  });

  it('pre-registered categories work without explicit define', () => {
    // The predefined categories (combat, survival, tools, special) already exist
    expect(assignRecipeToCategory('iron_sword', 'combat')).toBe(true);
  });

  it('returns false for non-existent category', () => {
    // Empty string should fail validation
    expect(assignRecipeToCategory('sword', '')).toBe(false);
  });

  it('can reassign an already-assigned recipe', () => {
    defineCategory('cat-a', 'Category A', 'A');
    defineCategory('cat-b', 'Category B', 'B');

    assignRecipeToCategory('axe', 'cat-a');
    expect(getRecipeCategory('axe')).toBe('cat-a');

    // Reassign
    assignRecipeToCategory('axe', 'cat-b');
    expect(getRecipeCategory('axe')).toBe('cat-b');
  });
});

describe('getRecipeCategory', () => {
  it('returns the category ID for an assigned recipe', () => {
    defineCategory('query-cat', 'Query', 'Query');
    assignRecipeToCategory('staff', 'query-cat');
    expect(getRecipeCategory('staff')).toBe('query-cat');
  });

  it('returns null for an unassigned recipe', () => {
    expect(getRecipeCategory('unassigned_recipe')).toBeNull();
  });
});

describe('removeFromCategory', () => {
  it('removes a recipe from its category and returns true', () => {
    defineCategory('unassign-cat', 'Unassign', 'Testing');
    assignRecipeToCategory('dagger', 'unassign-cat');
    expect(removeFromCategory('dagger')).toBe(true);
    expect(getRecipeCategory('dagger')).toBeNull();
  });

  it('returns false for an unassigned recipe', () => {
    expect(removeFromCategory('never-assigned')).toBe(false);
  });
});

describe('getRecipesByCategory', () => {
  it('returns recipes assigned to a category', () => {
    defineCategory('filter-cat', 'Filter', 'Filtering');
    assignRecipeToCategory('sword-a', 'filter-cat');
    assignRecipeToCategory('sword-b', 'filter-cat');
    assignRecipeToCategory('axe', 'tools'); // different category

    const recipes = getRecipesByCategory('filter-cat');
    expect(recipes).toHaveLength(2);
    expect(recipes).toContain('sword-a');
    expect(recipes).toContain('sword-b');
  });

  it('returns empty array when no recipes in category', () => {
    defineCategory('empty-cat', 'Empty', 'Empty');
    expect(getRecipesByCategory('empty-cat')).toHaveLength(0);
  });

  it('returns empty array for non-existent category', () => {
    expect(getRecipesByCategory('ghost-cat')).toHaveLength(0);
  });
});

describe('reassignRecipe', () => {
  it('reassigns a recipe from one category to another', () => {
    defineCategory('from-cat', 'From', 'Source');
    defineCategory('to-cat', 'To', 'Destination');

    assignRecipeToCategory('hammer', 'from-cat');
    expect(reassignRecipe('hammer', 'from-cat', 'to-cat')).toBe(true);
    expect(getRecipeCategory('hammer')).toBe('to-cat');
  });

  it('returns false when recipe is not in the source category', () => {
    defineCategory('source', 'Source', 'Src');
    defineCategory('dest', 'Dest', 'Dst');

    assignRecipeToCategory('mace', 'source');
    expect(reassignRecipe('mace', 'dest', 'source')).toBe(false); // mace is in 'source', not 'dest'
  });

  it('returns false when source category does not match', () => {
    assignRecipeToCategory('spear', 'combat');
    expect(reassignRecipe('spear', 'survival', 'combat')).toBe(false);
  });
});

describe('getCategoriesWithRecipes', () => {
  it('returns unique categories that have recipes', () => {
    defineCategory('cw-cat-a', 'A', 'A');
    defineCategory('cw-cat-b', 'B', 'B');

    assignRecipeToCategory('r1', 'cw-cat-a');
    assignRecipeToCategory('r2', 'cw-cat-a');
    assignRecipeToCategory('r3', 'cw-cat-b');

    const cats = getCategoriesWithRecipes();
    expect(cats).toContain('cw-cat-a');
    expect(cats).toContain('cw-cat-b');
  });

  it('returns only unique category IDs', () => {
    defineCategory('unique-cat', 'Unique', 'Unique');
    assignRecipeToCategory('x1', 'unique-cat');
    assignRecipeToCategory('x2', 'unique-cat');
    assignRecipeToCategory('x3', 'unique-cat');

    const cats = getCategoriesWithRecipes();
    const count = cats.filter((c) => c === 'unique-cat').length;
    expect(count).toBe(1);
  });
});
