/**
 * @file test-economy-blackmarket-buy-sell-002
 * spec: GAME-ECONOMY-BLACKMARKET-R003, GAME-ECONOMY-BLACKMARKET-R002
 */
import { describe, it, expect } from 'vitest';
import { defineShop } from '../../src/economy/blackmarket/define';
import { buyFromBlackMarket } from '../../src/economy/blackmarket/buy';
import { sellToBlackMarket } from '../../src/economy/blackmarket/sell';
import type { BlackMarketItem } from '../../src/economy/blackmarket/define';
import type { InventoryItem } from '../../src/items/types';

describe('GAME-ECONOMY-BLACKMARKET-R003 — Buy from black market', () => {
  it('should buy a restricted item', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'stolen_data', name: 'Stolen Data', description: 'Corporate secrets', category: 'data', basePrice: 500, restricted: true, wantedIncrease: 2 },
    ];
    defineShop('bm_buy_a', 'Data Dealer', { x: 0, y: 0, z: 0 }, items);
    const inventory = new Map<string, InventoryItem>();
    const result = buyFromBlackMarket(inventory, 'bm_buy_a', 'stolen_data', 1, 1000, 0);
    expect(result.success).toBe(true);
    expect(result.newItemId).toBeDefined();
    expect(result.wantedIncrease).toBe(2);
    expect(result.amount).toBe(500);
    expect(inventory.size).toBe(1);
  });

  it('should fail when shop does not exist', () => {
    const inventory = new Map<string, InventoryItem>();
    const result = buyFromBlackMarket(inventory, 'no_shop_c', 'item', 1, 100, 0);
    expect(result.success).toBe(false);
    expect(result.error).toContain('not found');
  });

  it('should fail when item not available at shop', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'guns', name: 'Guns', description: 'Firearms', category: 'weapon', basePrice: 1000, restricted: true, wantedIncrease: 3 },
    ];
    defineShop('bm_buy_b', 'Weapons Dealer', { x: 0, y: 0, z: 0 }, items);
    const inventory = new Map<string, InventoryItem>();
    const result = buyFromBlackMarket(inventory, 'bm_buy_b', 'no_item', 1, 100, 0);
    expect(result.success).toBe(false);
    expect(result.error).toContain('not available');
  });

  it('should fail with insufficient funds', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'luxury', name: 'Luxury Item', description: 'Expensive', category: 'luxury', basePrice: 5000, restricted: true, wantedIncrease: 1 },
    ];
    defineShop('bm_buy_c', 'Luxury Dealer', { x: 0, y: 0, z: 0 }, items);
    const inventory = new Map<string, InventoryItem>();
    const result = buyFromBlackMarket(inventory, 'bm_buy_c', 'luxury', 1, 100, 0);
    expect(result.success).toBe(false);
    expect(result.error).toContain('Insufficient funds');
  });

  it('should create item with blackmarket source data', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'item_x', name: 'Item X', description: 'Test item', category: 'misc', basePrice: 100, restricted: true, wantedIncrease: 1 },
    ];
    defineShop('bm_buy_d', 'Source Shop', { x: 0, y: 0, z: 0 }, items);
    const inventory = new Map<string, InventoryItem>();
    buyFromBlackMarket(inventory, 'bm_buy_d', 'item_x', 1, 500, 0);
    const item = [...inventory.values()][0];
    expect(item.customData.source).toBe('blackmarket');
    expect(item.customData.shopId).toBe('bm_buy_d');
  });

  it('should buy multiple items', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'bulk_item', name: 'Bulk Item', description: 'Buy in quantity', category: 'misc', basePrice: 50, restricted: true, wantedIncrease: 1 },
    ];
    defineShop('bm_buy_e', 'Bulk Dealer', { x: 0, y: 0, z: 0 }, items);
    const inventory = new Map<string, InventoryItem>();
    const result = buyFromBlackMarket(inventory, 'bm_buy_e', 'bulk_item', 5, 500, 0);
    expect(result.success).toBe(true);
    expect(result.amount).toBe(250); // 50 * 5
  });
});

describe('GAME-ECONOMY-BLACKMARKET-R002 — Sell to black market', () => {
  it('should sell an item to black market', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'sellable_item', name: 'Sellable', description: 'For sale', category: 'gear', basePrice: 300, restricted: true, wantedIncrease: 1 },
    ];
    defineShop('bm_sell_a', 'Buyer Dealer', { x: 0, y: 0, z: 0 }, items);

    const inventory = new Map<string, InventoryItem>();
    inventory.set('inv_item', {
      instanceId: 'inv_item',
      definitionId: 'sellable_item',
      quantity: 2,
      durability: 100,
      customData: {},
      equipped: false,
      slotType: null,
    });

    const result = sellToBlackMarket(inventory, 'bm_sell_a', 'sellable_item', 1, 0);
    expect(result.success).toBe(true);
    expect(result.amount).toBe(300);
    expect(result.wantedIncrease).toBe(1);
  });

  it('should fail when shop does not exist', () => {
    const inventory = new Map<string, InventoryItem>();
    const result = sellToBlackMarket(inventory, 'no_shop_d', 'item', 1, 0);
    expect(result.success).toBe(false);
    expect(result.error).toContain('not found');
  });

  it('should fail when shop is not active', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'closed_item', name: 'Closed', description: 'Closed shop', category: 'misc', basePrice: 100, restricted: true, wantedIncrease: 1 },
    ];
    const result = defineShop('bm_sell_b', 'Closed Shop', { x: 0, y: 0, z: 0 }, items);
    const shop = result.shop!;
    shop.isActive = false;

    const inventory = new Map<string, InventoryItem>();
    const sResult = sellToBlackMarket(inventory, 'bm_sell_b', 'closed_item', 1, 0);
    expect(sResult.success).toBe(false);
    expect(sResult.error).toContain('not active');
  });

  it('should fail when item is not available at the shop', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'special_item', name: 'Special', description: 'Special only', category: 'special', basePrice: 1000, restricted: true, wantedIncrease: 2 },
    ];
    defineShop('bm_sell_c', 'Special Dealer', { x: 0, y: 0, z: 0 }, items);
    const inventory = new Map<string, InventoryItem>();
    const result = sellToBlackMarket(inventory, 'bm_sell_c', 'unknown_item', 1, 0);
    expect(result.success).toBe(false);
    expect(result.error).toContain('not sold at this shop');
  });

  it('should fail when player does not have the item', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'needed_item', name: 'Needed', description: 'Need this', category: 'misc', basePrice: 100, restricted: true, wantedIncrease: 1 },
      { itemId: 'other_item', name: 'Other', description: 'Other', category: 'misc', basePrice: 50, restricted: true, wantedIncrease: 1 },
    ];
    defineShop('bm_sell_d', 'Item Shop', { x: 0, y: 0, z: 0 }, items);
    const inventory = new Map<string, InventoryItem>();
    inventory.set('inv_other', {
      instanceId: 'inv_other',
      definitionId: 'other_item',
      quantity: 1,
      durability: 100,
      customData: {},
      equipped: false,
      slotType: null,
    });
    const result = sellToBlackMarket(inventory, 'bm_sell_d', 'needed_item', 1, 0);
    expect(result.success).toBe(false);
    expect(result.error).toContain('Player does not have');
  });

  it('should reduce item quantity on sell', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'qty_item', name: 'Qty', description: 'Quantity test', category: 'misc', basePrice: 100, restricted: true, wantedIncrease: 1 },
    ];
    defineShop('bm_sell_e', 'Qty Shop', { x: 0, y: 0, z: 0 }, items);
    const inventory = new Map<string, InventoryItem>();
    inventory.set('inv_qty', {
      instanceId: 'inv_qty',
      definitionId: 'qty_item',
      quantity: 3,
      durability: 100,
      customData: {},
      equipped: false,
      slotType: null,
    });
    sellToBlackMarket(inventory, 'bm_sell_e', 'qty_item', 2, 0);
    const item = inventory.get('inv_qty');
    expect(item?.quantity).toBe(1);
  });
});
