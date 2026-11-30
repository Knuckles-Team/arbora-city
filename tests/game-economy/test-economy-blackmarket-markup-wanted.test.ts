/**
 * @file test-economy-blackmarket-markup-wanted-003
 * spec: GAME-ECONOMY-BLACKMARKET-R004, GAME-ECONOMY-BLACKMARKET-R005, GAME-ECONOMY-BLACKMARKET-R006
 */
import { describe, it, expect } from 'vitest';
import { defineShop } from '../../src/economy/blackmarket/define';
import { markUpPrice, getMarkedUpPrices, dynamicMarkup, isMarkedUp } from '../../src/economy/blackmarket/markup';
import { increaseWanted, decayWanted, isWanted, getStarDisplay, type WantedLevelState } from '../../src/economy/blackmarket/wanted';
import { hideLocation, showLocation, checkProximity, isHidden, getHiddenShops } from '../../src/economy/blackmarket/hide';
import type { BlackMarketItem } from '../../src/economy/blackmarket/define';

describe('GAME-ECONOMY-BLACKMARKET-R004 — Black market markup', () => {
  it('should mark up an item price', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'mark_item', name: 'Marked Item', description: 'Marked up', category: 'misc', basePrice: 100, restricted: true, wantedIncrease: 1 },
    ];
    const result = defineShop('bm_markup', 'Markup Shop', { x: 0, y: 0, z: 0 }, items);
    const shop = result.shop!;
    const item = shop.items[0];

    const markUp = markUpPrice(shop, item, 3.0);
    expect(markUp.success).toBe(true);
    expect(markUp.originalPrice).toBe(100);
    expect(markUp.markedUpPrice).toBe(300);
    expect(markUp.markupMultiplier).toBe(3.0);
  });

  it('should fail when multiplier is less than 1.0', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'fail_mul', name: 'Fail', description: 'Fail', category: 'misc', basePrice: 100, restricted: true, wantedIncrease: 1 },
    ];
    const result = defineShop('bm_mul_fail', 'Fail Shop', { x: 0, y: 0, z: 0 }, items);
    const shop = result.shop!;
    const markUp = markUpPrice(shop, shop.items[0], 0.5);
    expect(markUp.success).toBe(false);
    expect(markUp.error).toContain('>= 1.0');
  });

  it('should use default multiplier of 3.0', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'default_mul', name: 'Default', description: 'Default', category: 'misc', basePrice: 200, restricted: true, wantedIncrease: 1 },
    ];
    const result = defineShop('bm_default_mul', 'Default Mul', { x: 0, y: 0, z: 0 }, items);
    const shop = result.shop!;
    const markUp = markUpPrice(shop, shop.items[0]);
    expect(markUp.markedUpPrice).toBe(600); // 200 * 3
  });

  it('getMarkedUpPrices should return prices for all items', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'multi_1', name: 'M1', description: 'M1', category: 'misc', basePrice: 100, restricted: true, wantedIncrease: 1 },
      { itemId: 'multi_2', name: 'M2', description: 'M2', category: 'misc', basePrice: 200, restricted: true, wantedIncrease: 1 },
      { itemId: 'multi_3', name: 'M3', description: 'M3', category: 'misc', basePrice: 300, restricted: true, wantedIncrease: 1 },
    ];
    const result = defineShop('bm_multi', 'Multi Shop', { x: 0, y: 0, z: 0 }, items);
    const prices = getMarkedUpPrices(result.shop!, 3.0);
    expect(prices.length).toBe(3);
    expect(prices[0].markedUpPrice).toBe(300);
    expect(prices[1].markedUpPrice).toBe(600);
    expect(prices[2].markedUpPrice).toBe(900);
  });

  it('dynamicMarkup should increase with wanted level', () => {
    expect(dynamicMarkup(100, 0, 3.0)).toBe(300);   // 100 * 3 * 1.0
    expect(dynamicMarkup(100, 1, 3.0)).toBe(330);   // 100 * 3 * 1.1
    expect(dynamicMarkup(100, 2, 3.0)).toBe(360);   // 100 * 3 * 1.2
    expect(dynamicMarkup(100, 5, 3.0)).toBe(450);   // 100 * 3 * 1.5
  });

  it('isMarkedUp should detect prices above threshold', () => {
    expect(isMarkedUp(100, 200, 1.5)).toBe(true);   // 200 > 150
    expect(isMarkedUp(100, 150, 1.5)).toBe(false);  // 150 is not > 150
    expect(isMarkedUp(100, 300, 1.5)).toBe(true);
  });
});

describe('GAME-ECONOMY-BLACKMARKET-R005 — Wanted level', () => {
  it('should increase wanted level on buy', () => {
    const state: WantedLevelState = { level: 0, wantedAmount: 0, decayRate: 0.5, lastActivity: 0 };
    const result = increaseWanted(state, 500, 'buy');
    expect(result.newLevel).toBe(1);
    expect(result.increased).toBe(true);
  });

  it('should cap wanted level at 5', () => {
    const state: WantedLevelState = { level: 5, wantedAmount: 0, decayRate: 1, lastActivity: 0 };
    const result = increaseWanted(state, 1000, 'sell');
    expect(result.newLevel).toBe(5);
    expect(result.previousLevel).toBe(5);
  });

  it('should increase more for selling than buying', () => {
    const stateBuy: WantedLevelState = { level: 0, wantedAmount: 0, decayRate: 1, lastActivity: 0 };
    const stateSell: WantedLevelState = { level: 0, wantedAmount: 0, decayRate: 1, lastActivity: 0 };

    increaseWanted(stateBuy, 2000, 'buy');
    increaseWanted(stateSell, 2000, 'sell');

    // Sell of 2000 is severity 3, buy of 2000 is severity 2
    expect(stateSell.level).toBe(3);
    expect(stateBuy.level).toBe(2);
  });

  it('should decay wanted level over time', () => {
    const state: WantedLevelState = { level: 3, wantedAmount: 500, decayRate: 1, lastActivity: 0 };
    decayWanted(state, 2); // 2 minutes * 1 = 2 stars decay
    expect(state.level).toBe(1);
  });

  it('should not decay below zero', () => {
    const state: WantedLevelState = { level: 1, wantedAmount: 100, decayRate: 2, lastActivity: 0 };
    decayWanted(state, 10);
    expect(state.level).toBe(0);
    expect(state.wantedAmount).toBe(0);
  });

  it('isWanted should return true when level > 0', () => {
    expect(isWanted({ level: 0, wantedAmount: 0, decayRate: 1, lastActivity: 0 })).toBe(false);
    expect(isWanted({ level: 1, wantedAmount: 100, decayRate: 1, lastActivity: 0 })).toBe(true);
    expect(isWanted({ level: 5, wantedAmount: 5000, decayRate: 1, lastActivity: 0 })).toBe(true);
  });

  it('getStarDisplay should return star characters', () => {
    expect(getStarDisplay(0)).toBe('☆☆☆☆☆');
    expect(getStarDisplay(1)).toBe('★☆☆☆☆');
    expect(getStarDisplay(3)).toBe('★★★☆☆');
    expect(getStarDisplay(5)).toBe('★★★★★');
  });

  it('should track wanted amount', () => {
    const state: WantedLevelState = { level: 0, wantedAmount: 0, decayRate: 1, lastActivity: 0 };
    increaseWanted(state, 300, 'buy');
    increaseWanted(state, 200, 'buy');
    expect(state.wantedAmount).toBe(500);
  });
});

describe('GAME-ECONOMY-BLACKMARKET-R006 — Hide locations', () => {
  it('should hide a black market shop', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'hid_item', name: 'Hidden Item', description: 'Hidden', category: 'misc', basePrice: 100, restricted: true, wantedIncrease: 1 },
    ];
    defineShop('bm_hid_shop', 'Hidden Shop', { x: 10, y: 10, z: 10 }, items);

    const minimap = {
      visibleLocations: new Set<string>(),
      hiddenLocations: new Set<string>(),
      playerProximityThreshold: 20,
    };

    const result = hideLocation(minimap, 'bm_hid_shop');
    expect(result).toBe(true);
    expect(isHidden(minimap, 'bm_hid_shop')).toBe(true);
  });

  it('should fail to hide non-existent shop', () => {
    const minimap = { visibleLocations: new Set(), hiddenLocations: new Set(), playerProximityThreshold: 10 };
    const result = hideLocation(minimap, 'no_shop');
    expect(result).toBe(false);
  });

  it('should show a hidden shop', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'show_item', name: 'Show Item', description: 'Show', category: 'misc', basePrice: 100, restricted: true, wantedIncrease: 1 },
    ];
    defineShop('bm_show_shop', 'Show Shop', { x: 10, y: 10, z: 10 }, items);

    const minimap = {
      visibleLocations: new Set<string>(),
      hiddenLocations: new Set(['bm_show_shop']),
      playerProximityThreshold: 20,
    };

    const result = showLocation(minimap, 'bm_show_shop');
    expect(result).toBe(true);
    expect(isHidden(minimap, 'bm_show_shop')).toBe(false);
  });

  it('showLocation should return false if not hidden', () => {
    const minimap = { visibleLocations: new Set<string>(), hiddenLocations: new Set<string>(), playerProximityThreshold: 10 };
    const result = showLocation(minimap, 'not_hidden');
    expect(result).toBe(false);
  });

  it('checkProximity should reveal nearby shops', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'prox_item', name: 'Proximity', description: 'Nearby', category: 'misc', basePrice: 100, restricted: true, wantedIncrease: 1 },
    ];
    defineShop('bm_prox_shop', 'Proximity Shop', { x: 0, y: 0, z: 0 }, items);

    const minimap = {
      visibleLocations: new Set<string>(),
      hiddenLocations: new Set(['bm_prox_shop']),
      playerProximityThreshold: 10,
    };

    const result = checkProximity(minimap, { id: 'bm_prox_shop', name: '', location: { x: 0, y: 0, z: 0 }, hiddenOnMap: false, items: [], isActive: true, cooldownMs: 60000 } as any, { x: 1, y: 1, z: 1 });
    expect(result).toBe(true);
  });

  it('getHiddenShops should list all hidden shops', () => {
    const items: BlackMarketItem[] = [
      { itemId: 'h1', name: 'H1', description: 'H1', category: 'misc', basePrice: 10, restricted: true, wantedIncrease: 1 },
      { itemId: 'h2', name: 'H2', description: 'H2', category: 'misc', basePrice: 20, restricted: true, wantedIncrease: 1 },
    ];
    defineShop('bm_g1', 'G1', { x: 0, y: 0, z: 0 }, items);
    defineShop('bm_g2', 'G2', { x: 1, y: 1, z: 1 }, items);

    const minimap = {
      visibleLocations: new Set<string>(),
      hiddenLocations: new Set(['bm_g1', 'bm_g2']),
      playerProximityThreshold: 20,
    };

    const hidden = getHiddenShops(minimap);
    expect(hidden).toContain('bm_g1');
    expect(hidden).toContain('bm_g2');
  });
});
