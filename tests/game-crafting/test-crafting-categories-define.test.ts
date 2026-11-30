/**
 * @file test-crafting-categories-define
 * spec: GAME-CRAFTING-CATEGORIES-R001
 */
import { describe, it, expect, vi } from 'vitest';
import {
  defineCategory,
  getCategory,
  removeCategory,
  getAllCategories,
  updateCategory,
  findCategoryByName,
} from '../../src/crafting/categories/define';

// Reset module state between tests.
beforeEach(() => {
  vi.resetModules();
});

describe('defineCategory (R001)', () => {
  it('creates a new category and returns it', () => {
    const cat = defineCategory('armor', 'Armor', 'Armor crafting category', '#FF6600', 5);
    expect(cat.id).toBe('armor');
    expect(cat.name).toBe('Armor');
    expect(cat.description).toBe('Armor crafting category');
    expect(cat.color).toBe('#FF6600');
    expect(cat.sortOrder).toBe(5);
  });

  it('returns existing category when re-defined with same ID', () => {
    const cat1 = defineCategory('test-existing', 'First', 'Original');
    const cat2 = defineCategory('test-existing', 'Second', 'Overwritten');
    expect(cat2.name).toBe('First'); // Should return the original, not overwrite
  });

  it('uses default color when not specified', () => {
    const cat = defineCategory('test-color', 'Test', 'Description');
    expect(cat.color).toBe('#FFFFFF');
  });

  it('uses default sort order of 0', () => {
    const cat = defineCategory('test-sort', 'Test', 'Desc');
    expect(cat.sortOrder).toBe(0);
  });
});

describe('getCategory', () => {
  it('returns a category by ID', () => {
    defineCategory('get-test', 'TestCategory', 'A test category');
    const cat = getCategory('get-test');
    expect(cat).not.toBeNull();
    expect(cat!.name).toBe('TestCategory');
  });

  it('returns null for non-existent category', () => {
    expect(getCategory('non-existent')).toBeNull();
  });
});

describe('removeCategory', () => {
  it('removes a category and returns true', () => {
    defineCategory('remove-me', 'RemoveMe', 'Will be removed');
    expect(removeCategory('remove-me')).toBe(true);
    expect(getCategory('remove-me')).toBeNull();
  });

  it('returns false for non-existent category', () => {
    expect(removeCategory('ghost')).toBe(false);
  });
});

describe('getAllCategories', () => {
  it('returns all categories including defaults', () => {
    const categories = getAllCategories();
    // Default categories should be present
    const ids = categories.map((c) => c.id);
    expect(ids).toContain('combat');
    expect(ids).toContain('survival');
    expect(ids).toContain('tools');
    expect(ids).toContain('special');
  });

  it('includes user-defined categories', () => {
    defineCategory('user-cat', 'User Cat', 'Custom');
    const categories = getAllCategories();
    const ids = categories.map((c) => c.id);
    expect(ids).toContain('user-cat');
  });

  it('returns a copy (modifying external array does not affect internal state)', () => {
    const categories = getAllCategories();
    categories.length = 0;
    expect(getAllCategories().length).toBeGreaterThan(0);
  });
});

describe('updateCategory', () => {
  it('updates name', () => {
    defineCategory('updatable', 'Original', 'Desc');
    const updated = updateCategory('updatable', { name: 'Updated' });
    expect(updated!.name).toBe('Updated');
    expect(updated!.description).toBe('Desc'); // unchanged
  });

  it('updates multiple fields', () => {
    defineCategory('multi', 'Orig', 'Orig Desc', '#FF0000', 1);
    updateCategory('multi', {
      name: 'New Name',
      description: 'New Desc',
      color: '#00FF00',
      sortOrder: 5,
    });

    const cat = getCategory('multi');
    expect(cat!.name).toBe('New Name');
    expect(cat!.description).toBe('New Desc');
    expect(cat!.color).toBe('#00FF00');
    expect(cat!.sortOrder).toBe(5);
  });

  it('returns null for non-existent category', () => {
    expect(updateCategory('ghost', { name: 'New' })).toBeNull();
  });

  it('does not modify other fields when only updating some', () => {
    defineCategory('partial', 'Orig', 'Orig Desc', '#AABBCC', 3);
    updateCategory('partial', { color: '#DDDDDD' });

    const cat = getCategory('partial');
    expect(cat!.name).toBe('Orig');
    expect(cat!.description).toBe('Orig Desc');
    expect(cat!.color).toBe('#DDDDDD');
    expect(cat!.sortOrder).toBe(3);
  });
});

describe('findCategoryByName', () => {
  it('finds a category by display name', () => {
    defineCategory('search-id', 'SwordCraft', 'Swords');
    const found = findCategoryByName('SwordCraft');
    expect(found).not.toBeNull();
    expect(found!.id).toBe('search-id');
  });

  it('is case-insensitive', () => {
    defineCategory('case-test', 'CategorY', 'Testing');
    expect(findCategoryByName('category')).not.toBeNull();
    expect(findCategoryByName('CATEGORY')).not.toBeNull();
    expect(findCategoryByName('cAtEgOrY')).not.toBeNull();
  });

  it('returns null for non-matching name', () => {
    defineCategory('no-match-find', 'UniqueCategory_' + Date.now(), 'Swords');
    expect(findCategoryByName('zzz_not_found')).toBeNull();
  });

  it('finds default categories by name', () => {
    const combat = findCategoryByName('Combat Gear');
    expect(combat).not.toBeNull();
    expect(combat!.id).toBe('combat');
  });
});
