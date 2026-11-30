import { describe, it, expect, beforeEach } from 'vitest';
import { randomShopSelection, selectShopByCategory, addShop, getAllShops } from '../../src/npc/shopping/random';
import { getActiveSession, getVisit } from '../../src/npc/shopping/visit';

describe('GAME-NPC-SHOPPING-R006 — randomShopSelection', () => {
  beforeEach(() => {
    // No explicit cleanup needed for shop list
  });

  it('should return one of the available shops', () => {
    const selected = randomShopSelection('npc-1');
    expect(selected).toBeDefined();
    expect(['shop-weapon', 'shop-general', 'shop-food', 'shop-clothing', 'shop-alcohol']).toContain(selected.id);
  });

  it('should create a shopping session for the NPC', () => {
    const selected = randomShopSelection('npc-2', 100);
    expect(getActiveSession('npc-2')).toBeDefined();
    expect(getActiveSession('npc-2')!.budget).toBe(100);
  });

  it('should return a valid shop definition', () => {
    for (let i = 0; i < 20; i++) {
      const shop = randomShopSelection(`npc-2-${i}`, 75);
      expect(shop.id).toBeDefined();
      expect(shop.name).toBeDefined();
      expect(shop.category).toBeDefined();
      expect(shop.hasItems).toBe(true);
    }
  });
});

describe('GAME-NPC-SHOPPING-R006 — selectShopByCategory', () => {
  it('should select a shop by matching category', () => {
    const selected = selectShopByCategory('npc-3', 'food', 50);
    expect(selected.id).toBe('shop-food');
    expect(selected.category).toBe('food');
  });

  it('should create a shopping session with the given budget', () => {
    const selected = selectShopByCategory('npc-4', 'weapons', 200);
    expect(selected.category).toBe('weapons');
    expect(getActiveSession('npc-4')!.budget).toBe(200);
  });

  it('should fallback to random shop when category not found', () => {
    const selected = selectShopByCategory('npc-5', 'nonexistent-category', 30);
    // Should return one of the existing shops
    expect(['shop-weapon', 'shop-general', 'shop-food', 'shop-clothing', 'shop-alcohol']).toContain(selected.id);
  });
});

describe('GAME-NPC-SHOPPING-R006 — addShop / getAllShops', () => {
  it('should list all available shops', () => {
    const shops = getAllShops();
    expect(shops.length).toBeGreaterThanOrEqual(5);
    // Check default shops are present
    const categories = shops.map(s => s.category);
    expect(categories).toContain('weapons');
    expect(categories).toContain('general');
    expect(categories).toContain('food');
  });

  it('should allow adding custom shops', () => {
    addShop({ id: 'shop-custom', name: 'Custom Shop', category: 'custom', hasItems: false });
    const shops = getAllShops();
    const custom = shops.find(s => s.id === 'shop-custom');
    expect(custom).toBeDefined();
    expect(custom!.name).toBe('Custom Shop');
  });

  it('should return a copy of the shops array', () => {
    const shops = getAllShops();
    addShop({ id: 'shop-test', name: 'Test', category: 'test', hasItems: false });
    // Original shops array should not be mutated directly
    const shops2 = getAllShops();
    expect(shops2.length).toBe(shops.length + 1);
  });
});
