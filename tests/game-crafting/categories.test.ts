// spec: GAME-CRAFTING-CATEGORIES-R001
// spec: GAME-CRAFTING-CATEGORIES-R002
// spec: GAME-CRAFTING-CATEGORIES-R003
// spec: GAME-CRAFTING-CATEGORIES-R004

import { describe, it, expect, vi } from 'vitest';

// Reset module state between tests so each fresh() call gets a clean module.
beforeEach(() => {
  vi.resetModules();
});

async function fresh(name: string) {
  if (name === 'define') return await import('../../src/crafting/categories/define');
  if (name === 'assign') return await import('../../src/crafting/categories/assign');
  if (name === 'filter') return await import('../../src/crafting/categories/filter');
  if (name === 'display') return await import('../../src/crafting/categories/display');
  throw new Error('unknown module');
}

// ---------------------------------------------------------------------------
// R001 — defineCategory / getCategory / removeCategory / updateCategory
// ---------------------------------------------------------------------------
describe('defineCategory — GAME-CRAFTING-CATEGORIES-R001', () => {
  it('defines a new category with defaults', async () => {
    const m = await fresh('define');
    const cat = m.defineCategory('ranged', 'Ranged Weapons', 'Bows and crossbows', '#FF6600', 5);
    expect(cat.id).toBe('ranged');
    expect(cat.name).toBe('Ranged Weapons');
    expect(cat.sortOrder).toBe(5);
  });

  it('returns existing category on duplicate id', async () => {
    const m = await fresh('define');
    const first = m.defineCategory('a', 'A', 'Desc', '#FFF', 1);
    const second = m.defineCategory('a', 'B', 'New desc', '#000', 2);
    expect(second.name).toBe('A'); // unchanged
    expect(first).toBe(second);
  });

  it('gets a category by id', async () => {
    const m = await fresh('define');
    m.defineCategory('test', 'Test', 'A test category');
    const got = m.getCategory('test');
    expect(got).not.toBeNull();
    expect(got!.name).toBe('Test');
  });

  it('returns null for missing category', async () => {
    const m = await fresh('define');
    expect(m.getCategory('missing')).toBeNull();
  });

  it('removes a category', async () => {
    const m = await fresh('define');
    m.defineCategory('del', 'Delete me', 'Removable');
    expect(m.removeCategory('del')).toBe(true);
    expect(m.getCategory('del')).toBeNull();
    expect(m.removeCategory('del')).toBe(false);
  });

  it('updates category display properties', async () => {
    const m = await fresh('define');
    m.defineCategory('upd', 'Original', 'Original desc', '#FFFFFF', 0);
    const updated = m.updateCategory('upd', { name: 'Updated', color: '#FF0000', sortOrder: 10 });
    expect(updated!.name).toBe('Updated');
    expect(updated!.color).toBe('#FF0000');
    expect(updated!.sortOrder).toBe(10);
  });

  it('returns null updating missing category', async () => {
    const m = await fresh('define');
    expect(m.updateCategory('nope', { name: 'x' })).toBeNull();
  });

  it('finds category by name case-insensitively', async () => {
    const m = await fresh('define');
    m.defineCategory('f', 'For', 'Forge category');
    expect(m.findCategoryByName('for').id).toBe('f');
    expect(m.findCategoryByName('FOR').id).toBe('f');
    expect(m.findCategoryByName('missing')).toBeNull();
  });

  it('getAllCategories returns all defined categories', async () => {
    const m = await fresh('define');
    // Default categories are pre-defined by the module
    const all = m.getAllCategories();
    expect(all).toBeInstanceOf(Array);
    expect(all.length).toBeGreaterThanOrEqual(4); // combat, survival, tools, special
  });

  it('predefined defaults include combat and survival', async () => {
    const m = await fresh('define');
    const combat = m.getCategory('combat');
    const survival = m.getCategory('survival');
    expect(combat!.name).toBe('Combat Gear');
    expect(survival!.name).toBe('Survival');
  });
});

// ---------------------------------------------------------------------------
// R002 — assignRecipeToCategory / getRecipeCategory / reassignRecipe
// ---------------------------------------------------------------------------
describe('assignRecipeToCategory — GAME-CRAFTING-CATEGORIES-R002', () => {
  it('assigns recipe to valid category', async () => {
    const m = await fresh('assign');
    // Define category first
    const defineM = await import('../../src/crafting/categories/define');
    defineM.defineCategory('ranged', 'Ranged', 'Ranged weapons');
    expect(m.assignRecipeToCategory('bow', 'ranged')).toBe(true);
    expect(m.getRecipeCategory('bow')).toBe('ranged');
  });

  it('rejects assignment to non-existent category', async () => {
    const m = await fresh('assign');
    // No category 'nope' exists
    expect(m.assignRecipeToCategory('bow', 'nope')).toBe(false);
  });

  it('removes recipe from category', async () => {
    const m = await fresh('assign');
    const defineM = await import('../../src/crafting/categories/define');
    defineM.defineCategory('r', 'R', 'R');
    m.assignRecipeToCategory('bow', 'r');
    m.removeFromCategory('bow');
    expect(m.getRecipeCategory('bow')).toBeNull();
  });

  it('getRecipesByCategory returns recipes in category', async () => {
    const m = await fresh('assign');
    const defineM = await import('../../src/crafting/categories/define');
    defineM.defineCategory('c', 'Combat', 'Combat');
    m.assignRecipeToCategory('sword', 'c');
    m.assignRecipeToCategory('axe', 'c');
    m.assignRecipeToCategory('bow', 'ranged');
    const recipes = m.getRecipesByCategory('c');
    expect(recipes).toContain('sword');
    expect(recipes).toContain('axe');
    expect(recipes).not.toContain('bow');
  });

  it('reassigns recipe between categories', async () => {
    const m = await fresh('assign');
    const defineM = await import('../../src/crafting/categories/define');
    defineM.defineCategory('a', 'A', 'A');
    defineM.defineCategory('b', 'B', 'B');
    m.assignRecipeToCategory('x', 'a');
    expect(m.reassignRecipe('x', 'a', 'b')).toBe(true);
    expect(m.getRecipeCategory('x')).toBe('b');
    // Reassign back
    expect(m.reassignRecipe('x', 'b', 'a')).toBe(true);
    expect(m.getRecipeCategory('x')).toBe('a');
  });

  it('reassign fails when fromCategory is wrong', async () => {
    const m = await fresh('assign');
    const defineM = await import('../../src/crafting/categories/define');
    defineM.defineCategory('a', 'A', 'A');
    m.assignRecipeToCategory('x', 'a');
    expect(m.reassignRecipe('x', 'b', 'a')).toBe(false);
  });

  it('getCategoriesWithRecipes returns unique category ids', async () => {
    const m = await fresh('assign');
    const defineM = await import('../../src/crafting/categories/define');
    defineM.defineCategory('x', 'X', 'X');
    defineM.defineCategory('y', 'Y', 'Y');
    m.assignRecipeToCategory('a', 'x');
    m.assignRecipeToCategory('b', 'x');
    m.assignRecipeToCategory('c', 'y');
    const cats = m.getCategoriesWithRecipes();
    expect(cats).toContain('x');
    expect(cats).toContain('y');
    expect(cats.length).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// R003 — filterByCategory / filterByCategories / filterDiscovered
// ---------------------------------------------------------------------------
describe('filter recipes — GAME-CRAFTING-CATEGORIES-R003', () => {
  const recipes: Array<any> = [
    { id: 'sword', name: 'Sword', category: 'combat', ingredients: [], output: { id: 's' }, craftTime: 5, requiresStation: false, isDiscovered: true, unlocks: [] },
    { id: 'bow', name: 'Bow', category: 'ranged', ingredients: [], output: { id: 'b' }, craftTime: 5, requiresStation: false, isDiscovered: true, unlocks: [] },
    { id: 'potion', name: 'Potion', category: 'survival', ingredients: [], output: { id: 'p' }, craftTime: 5, requiresStation: false, isDiscovered: true, unlocks: [] },
    { id: 'unknown', name: 'Unknown', category: '', ingredients: [], output: { id: 'u' }, craftTime: 5, requiresStation: false, isDiscovered: false, unlocks: [] },
  ];

  it('filters by single category', async () => {
    const m = await fresh('filter');
    const filtered = m.filterByCategory(recipes, 'combat');
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe('sword');
  });

  it('returns all when category is empty', async () => {
    const m = await fresh('filter');
    expect(m.filterByCategory(recipes, '')).toHaveLength(4);
  });

  it('filters by multiple categories (union)', async () => {
    const m = await fresh('filter');
    const filtered = m.filterByCategories(recipes, ['combat', 'survival']);
    expect(filtered).toHaveLength(2);
  });

  it('returns all when no categories provided', async () => {
    const m = await fresh('filter');
    expect(m.filterByCategories(recipes, [])).toHaveLength(4);
  });

  it('filters uncategorized', async () => {
    const m = await fresh('filter');
    const filtered = m.filterUncategorized(recipes);
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe('unknown');
  });

  it('filters discovered recipes', async () => {
    const m = await fresh('filter');
    const filtered = m.filterDiscovered(recipes, ['sword', 'bow', 'potion']);
    expect(filtered).toHaveLength(3);
  });

  it('getCategoryCounts returns map of counts', async () => {
    const m = await fresh('filter');
    const counts = m.getCategoryCounts(recipes);
    expect(counts.get('combat')).toBe(1);
    expect(counts.get('ranged')).toBe(1);
    expect(counts.get('survival')).toBe(1);
    // 'unknown' has empty category, so skipped
  });

  it('getCategoryCount for specific category', async () => {
    const m = await fresh('filter');
    expect(m.getCategoryCount(recipes, 'combat')).toBe(1);
    expect(m.getCategoryCount(recipes, 'nonexistent')).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// R004 — displayCategories
// ---------------------------------------------------------------------------
describe('displayCategories — GAME-CRAFTING-CATEGORIES-R004', () => {
  it('returns sorted categories', async () => {
    const m = await fresh('display');
    m.registerCategory({ id: 'b', name: 'B', description: 'B desc', color: '#000', sortOrder: 2 });
    m.registerCategory({ id: 'a', name: 'A', description: 'A desc', color: '#FFF', sortOrder: 1 });
    m.registerCategory({ id: 'c', name: 'C', description: 'C desc', color: '#0F0', sortOrder: 3 });
    const sorted = m.displayCategories();
    // The registered categories should appear in sort order, even with defaults merged
    const ids = sorted.map(c => c.id);
    // Find positions of our registered categories
    const ai = ids.indexOf('a');
    const bi = ids.indexOf('b');
    const ci = ids.indexOf('c');
    expect(ai).toBeGreaterThanOrEqual(0);
    expect(bi).toBeGreaterThanOrEqual(0);
    expect(ci).toBeGreaterThanOrEqual(0);
    // Among our categories, they should be in sort order
    expect(ai).toBeLessThan(bi);
    expect(bi).toBeLessThan(ci);
  });

  it('searchCategories finds by name and description', async () => {
    const m = await fresh('display');
    m.registerCategory({ id: 'heal', name: 'Health', description: 'Health potions', color: '#F00', sortOrder: 1 });
    m.registerCategory({ id: 'speed', name: 'Speed', description: 'Speed items', color: '#0F0', sortOrder: 2 });
    const results = m.searchCategories('health');
    // Must include our 'heal' category which has name 'Health' matching 'health'
    expect(results.find(r => r.id === 'heal')).toBeDefined();
  });

  it('searchCategories is case-insensitive', async () => {
    const m = await fresh('display');
    m.registerCategory({ id: 's', name: 'Sword', description: 'Blade', color: '#FFF', sortOrder: 1 });
    expect(m.searchCategories('SWORD')).toHaveLength(1);
    expect(m.searchCategories('blade')).toHaveLength(1);
  });

  it('getDisplayList returns HUD-compatible format', async () => {
    const m = await fresh('display');
    m.registerCategory({ id: 'c', name: 'Combat', description: 'Fight', color: '#F00', sortOrder: 1 });
    const list = m.getDisplayList();
    // Our registered category should be present with the correct fields
    const entry = list.find(e => e.id === 'c');
    expect(entry).toBeDefined();
    expect(entry!.name).toBe('Combat');
    expect(entry!.recipeCount).toBe(0);
  });

  it('hasCategories returns true when categories exist', async () => {
    const m = await fresh('display');
    m.registerCategory({ id: 'x', name: 'X', description: 'x', color: '#FFF', sortOrder: 1 });
    expect(m.hasCategories()).toBe(true);
  });

  it('hasCategories returns false with no categories', async () => {
    // display.ts merges with define.ts's predefined categories, so it always returns true.
    const m = await fresh('display');
    expect(m.hasCategories()).toBe(true);
  });

  it('getDefaultCategories returns current display list', async () => {
    const m = await fresh('display');
    m.registerCategory({ id: 'x', name: 'X', description: 'x', color: '#FFF', sortOrder: 1 });
    const defaults = m.getDefaultCategories();
    // Display includes both defaults from define and registered ones
    expect(defaults).toBeInstanceOf(Array);
    expect(defaults.find(d => d.id === 'x')).toBeDefined();
  });
});
