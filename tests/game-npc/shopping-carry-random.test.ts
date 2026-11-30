// GAME-NPC-SHOPPING-R005 / R006 — Carry items and random shop
import { describe, it, expect, beforeEach } from 'vitest';
import type { ShopItem } from '../../src/npc/base-types.ts';

describe('GAME-NPC-SHOPPING-R005 — Carrying purchased items', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should carry a purchased item', async () => {
    const { carryPurchasedItem, getCarriedItems, clearCarried } =
      await import('../../src/npc/shopping/carry.ts');

    const item: ShopItem = { itemId: 'item-1', name: 'Item', price: 50, category: 'misc', stock: 5, maxStock: 10 };
    const result = carryPurchasedItem('npc-carry', item);
    expect(result.npcId).toBe('npc-carry');
    expect(result.items).toHaveLength(1);
    expect(result.totalValue).toBe(50);
    clearCarried('npc-carry');
  });

  it('should accumulate items', async () => {
    const { carryPurchasedItem, getCarriedItems, clearCarried } =
      await import('../../src/npc/shopping/carry.ts');

    carryPurchasedItem('npc-accum', { itemId: 'a', name: 'A', price: 10, category: 'misc', stock: 5, maxStock: 10 });
    carryPurchasedItem('npc-accum', { itemId: 'b', name: 'B', price: 20, category: 'misc', stock: 5, maxStock: 10 });
    const result = getCarriedItems('npc-accum');
    expect(result!.items).toHaveLength(2);
    expect(result!.totalValue).toBe(30);
    clearCarried('npc-accum');
  });

  it('should return count of carried items', async () => {
    const { carryPurchasedItem, getCarriedCount, clearCarried } =
      await import('../../src/npc/shopping/carry.ts');

    carryPurchasedItem('npc-count', { itemId: 'item', name: 'Item', price: 10, category: 'misc', stock: 5, maxStock: 10 });
    expect(getCarriedCount('npc-count')).toBe(1);
    clearCarried('npc-count');
  });

  it('should return undefined for NPC without carried items', async () => {
    const { getCarriedItems } = await import('../../src/npc/shopping/carry.ts');
    expect(getCarriedItems('npc-none')).toBeUndefined();
  });

  it('should return 0 count for NPC without carried items', async () => {
    const { getCarriedCount } = await import('../../src/npc/shopping/carry.ts');
    expect(getCarriedCount('npc-none')).toBe(0);
  });

  it('should clear carried items', async () => {
    const { carryPurchasedItem, getCarriedCount, clearCarried } =
      await import('../../src/npc/shopping/carry.ts');

    carryPurchasedItem('npc-clear', { itemId: 'item', name: 'Item', price: 10, category: 'misc', stock: 5, maxStock: 10 });
    clearCarried('npc-clear');
    expect(getCarriedCount('npc-clear')).toBe(0);
  });

  it('should clear all carried items', async () => {
    const { carryPurchasedItem, clearAllCarried, getCarriedCount } =
      await import('../../src/npc/shopping/carry.ts');

    carryPurchasedItem('npc-all-a', { itemId: 'a', name: 'A', price: 10, category: 'misc', stock: 5, maxStock: 10 });
    carryPurchasedItem('npc-all-b', { itemId: 'b', name: 'B', price: 20, category: 'misc', stock: 5, maxStock: 10 });
    clearAllCarried();
    expect(getCarriedCount('npc-all-a')).toBe(0);
    expect(getCarriedCount('npc-all-b')).toBe(0);
  });
});

describe('GAME-NPC-SHOPPING-R006 — Random shop selection', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should select a random shop', async () => {
    const { randomShopSelection } = await import('../../src/npc/shopping/random.ts');

    const shop = randomShopSelection('npc-random', 100);
    expect(shop.id).toBeTruthy();
    expect(shop.name).toBeTruthy();
    expect(shop.category).toBeTruthy();
  });

  it('should use default budget', async () => {
    const { getActiveSession } = await import('../../src/npc/shopping/visit.ts');
    const { randomShopSelection } = await import('../../src/npc/shopping/random.ts');

    randomShopSelection('npc-budget', 50);
    const session = getActiveSession('npc-budget');
    expect(session!.budget).toBe(50);
  });

  it('should select by category', async () => {
    const { selectShopByCategory } = await import('../../src/npc/shopping/random.ts');

    const shop = selectShopByCategory('npc-cat', 'weapons');
    expect(shop.category).toBe('weapons');
  });

  it('should fallback to random for unknown category', async () => {
    const { selectShopByCategory } = await import('../../src/npc/shopping/random.ts');

    const shop = selectShopByCategory('npc-cat2', 'nonexistent');
    // Should still succeed with a random shop
    expect(shop).toBeDefined();
  });

  it('should add a custom shop', async () => {
    const { addShop, getAllShops } = await import('../../src/npc/shopping/random.ts');

    addShop({ id: 'shop-custom', name: 'Custom Shop', category: 'custom', hasItems: true });
    const shops = getAllShops();
    expect(shops.length).toBeGreaterThan(0);
  });

  it('should list all available shops', async () => {
    const { getAllShops } = await import('../../src/npc/shopping/random.ts');

    const shops = getAllShops();
    expect(shops).toHaveLength(5); // weapon, general, food, clothing, alcohol
  });
});
