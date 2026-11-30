/**
 * @file test-crafting-categories-display
 * spec: GAME-CRAFTING-CATEGORIES-R004
 */
import { describe, it, expect } from 'vitest';
import {
  registerCategory,
  displayCategories,
  searchCategories,
  getDisplayList,
  getDefaultCategories,
  hasCategories,
} from '../../src/crafting/categories/display';

describe('registerCategory', () => {
  it('registers a category for display', () => {
    registerCategory({
      id: 'hud-test',
      name: 'HUD Test',
      description: 'A test category',
      color: '#FF00FF',
      sortOrder: 10,
    });
    const found = displayCategories().find((c) => c.id === 'hud-test');
    expect(found).toBeDefined();
  });

  it('overwrites existing category with same ID', () => {
    registerCategory({
      id: 'overwrite',
      name: 'Original',
      description: 'Desc',
      color: '#000000',
      sortOrder: 1,
    });
    registerCategory({
      id: 'overwrite',
      name: 'Updated',
      description: 'New Desc',
      color: '#FFFFFF',
      sortOrder: 5,
    });

    const found = displayCategories().find((c) => c.id === 'overwrite');
    expect(found!.name).toBe('Updated');
    expect(found!.sortOrder).toBe(5);
  });
});

describe('displayCategories (R004)', () => {
  it('returns categories sorted by sortOrder ascending', () => {
    registerCategory({ id: 'z', name: 'Z', description: '', color: '#FFF', sortOrder: 3 });
    registerCategory({ id: 'a', name: 'A', description: '', color: '#FFF', sortOrder: 1 });
    registerCategory({ id: 'm', name: 'M', description: '', color: '#FFF', sortOrder: 2 });

    const sorted = displayCategories();
    // Find positions of our categories
    const idxA = sorted.findIndex((c) => c.id === 'a');
    const idxM = sorted.findIndex((c) => c.id === 'm');
    const idxZ = sorted.findIndex((c) => c.id === 'z');
    expect(idxA).toBeLessThan(idxM);
    expect(idxM).toBeLessThan(idxZ);
  });

  it('includes default categories', () => {
    const sorted = displayCategories();
    const ids = sorted.map((c) => c.id);
    expect(ids).toContain('combat');
    expect(ids).toContain('survival');
    expect(ids).toContain('tools');
    expect(ids).toContain('special');
  });
});

describe('searchCategories', () => {
  it('searches by category name', () => {
    const results = searchCategories('combat');
    expect(results).not.toHaveLength(0);
    expect(results.some((c) => c.id === 'combat')).toBe(true);
  });

  it('searches by category description', () => {
    // 'Survival' category has description 'Health, stamina, and survival items'
    const results = searchCategories('stamina');
    expect(results.some((c) => c.id === 'survival')).toBe(true);
  });

  it('is case-insensitive', () => {
    const results1 = searchCategories('COMBAT');
    const results2 = searchCategories('combat');
    expect(results1.length).toBe(results2.length);
    expect(results1.length).toBeGreaterThan(0);
  });

  it('returns empty array for non-matching query', () => {
    const results = searchCategories('zzzznonexistentzzzz');
    expect(results).toHaveLength(0);
  });
});

describe('getDisplayList', () => {
  it('returns formatted display entries', () => {
    const list = getDisplayList();
    expect(Array.isArray(list)).toBe(true);
    expect(list.length).toBeGreaterThan(0);
  });

  it('each entry has required fields', () => {
    const list = getDisplayList();
    for (const entry of list) {
      expect(entry).toHaveProperty('id');
      expect(entry).toHaveProperty('name');
      expect(entry).toHaveProperty('color');
      expect(entry).toHaveProperty('sortOrder');
      expect(entry).toHaveProperty('recipeCount');
    }
  });

  it('recipeCount is 0 (computed by filter module)', () => {
    const list = getDisplayList();
    for (const entry of list) {
      expect(entry.recipeCount).toBe(0);
    }
  });

  it('entries are sorted by sortOrder', () => {
    const list = getDisplayList();
    for (let i = 1; i < list.length; i++) {
      expect(list[i].sortOrder).toBeGreaterThanOrEqual(list[i - 1].sortOrder);
    }
  });
});

describe('getDefaultCategories', () => {
  it('returns the same list as displayCategories', () => {
    const defaultCats = getDefaultCategories();
    const displayCats = displayCategories();
    expect(defaultCats.length).toBe(displayCats.length);
  });
});

describe('hasCategories', () => {
  it('returns true when categories exist', () => {
    expect(hasCategories()).toBe(true);
  });
});
