/**
 * @file test-economy-blackmarket-define-001
 * spec: GAME-ECONOMY-BLACKMARKET-R001
 */
import { describe, it, expect } from 'vitest';
import { defineShop, getShop, listShops, getAllRestrictedItems, isRestricted } from '../../src/economy/blackmarket/define';
import type { BlackMarketShop, BlackMarketItem } from '../../src/economy/blackmarket/define';

describe('GAME-ECONOMY-BLACKMARKET-R001 — Black market shop definition', () => {
  it('should define a black market shop', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'stolen_gear', name: 'Stolen Gear', description: 'Fenced equipment', category: 'gear', basePrice: 500, restricted: true, wantedIncrease: 1 },
    ];
    const result = defineShop('bm_shop_1', 'The Fence', { x: 10, y: 20, z: 30 }, items, 30000);
    expect(result.success).toBe(true);
    expect(result.shop).not.toBeNull();
  });

  it('should reject duplicate shop IDs', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'drugs', name: 'Drugs', description: 'Narcotics', category: 'drugs', basePrice: 200, restricted: true, wantedIncrease: 2 },
    ];
    defineShop('bm_dup', 'Duplicate Shop', { x: 0, y: 0, z: 0 }, items);
    const result = defineShop('bm_dup', 'Another Shop', { x: 1, y: 1, z: 1 }, items);
    expect(result.success).toBe(false);
    expect(result.error).toContain('already exists');
  });

  it('should store all shop properties', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'cyberdeck', name: 'Cyberdeck', description: 'Hacking tool', category: 'tech', basePrice: 2000, restricted: true, wantedIncrease: 3, requiredReputation: 50 },
    ];
    const result = defineShop('bm_props', 'Tech Dealer', { x: 100, y: 200, z: 300 }, items, 60000);
    const shop = result.shop!;
    expect(shop.id).toBe('bm_props');
    expect(shop.name).toBe('Tech Dealer');
    expect(shop.location).toEqual({ x: 100, y: 200, z: 300 });
    expect(shop.hiddenOnMap).toBe(true);
    expect(shop.isActive).toBe(true);
    expect(shop.cooldownMs).toBe(60000);
    expect(shop.items).toHaveLength(1);
  });

  it('should use default cooldown of 60 seconds', () => {
    const items: BlackMarketItem[] = [];
    const result = defineShop('bm_default', 'Default Shop', { x: 0, y: 0, z: 0 }, items);
    expect(result.shop!.cooldownMs).toBe(60000);
  });

  it('getShop should return the defined shop', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'weapon', name: 'Black Gun', description: 'Unregistered', category: 'weapon', basePrice: 1000, restricted: true, wantedIncrease: 2 },
    ];
    defineShop('bm_get', 'Gun Dealer', { x: 5, y: 5, z: 5 }, items);
    const shop = getShop('bm_get');
    expect(shop).toBeDefined();
    expect(shop?.id).toBe('bm_get');
  });

  it('getShop should return undefined for non-existent shop', () => {
    const shop = getShop('no_shop');
    expect(shop).toBeUndefined();
  });

  it('listShops should include all defined shops', () => {
    const item1: BlackMarketItem = { itemId: 'a', name: 'A', description: 'A', category: 'misc', basePrice: 10, restricted: true, wantedIncrease: 1 };
    const item2: BlackMarketItem = { itemId: 'b', name: 'B', description: 'B', category: 'misc', basePrice: 20, restricted: true, wantedIncrease: 1 };
    defineShop('bm_l1', 'Shop 1', { x: 0, y: 0, z: 0 }, [item1]);
    defineShop('bm_l2', 'Shop 2', { x: 1, y: 1, z: 1 }, [item2]);
    const shops = listShops();
    const ids = shops.map(s => s.id);
    expect(ids).toContain('bm_l1');
    expect(ids).toContain('bm_l2');
  });

  it('getAllRestrictedItems should return items from all shops', () => {
    const item1: BlackMarketItem = { itemId: 'r1', name: 'R1', description: 'R1', category: 'misc', basePrice: 10, restricted: true, wantedIncrease: 1 };
    const item2: BlackMarketItem = { itemId: 'r2', name: 'R2', description: 'R2', category: 'misc', basePrice: 20, restricted: true, wantedIncrease: 2 };
    defineShop('bm_gather1', 'Shop A', { x: 0, y: 0, z: 0 }, [item1]);
    defineShop('bm_gather2', 'Shop B', { x: 1, y: 1, z: 1 }, [item2]);
    const items = getAllRestrictedItems();
    expect(items.length).toBeGreaterThanOrEqual(2);
  });

  it('isRestricted should return true for known items', () => {
    const item: BlackMarketItem = { itemId: 'restricted_item', name: 'Restricted', description: 'Restricted item', category: 'special', basePrice: 500, restricted: true, wantedIncrease: 1 };
    defineShop('bm_restricted', 'Restricted Dealer', { x: 0, y: 0, z: 0 }, [item]);
    expect(isRestricted('restricted_item')).toBe(true);
  });

  it('isRestricted should return false for unknown items', () => {
    expect(isRestricted('free_item')).toBe(false);
  });
});
