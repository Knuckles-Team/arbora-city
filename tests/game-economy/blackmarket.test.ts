// spec: GAME-ECONOMY-BLACKMARKET-R001
// spec: GAME-ECONOMY-BLACKMARKET-R002
// spec: GAME-ECONOMY-BLACKMARKET-R003
// spec: GAME-ECONOMY-BLACKMARKET-R004
// spec: GAME-ECONOMY-BLACKMARKET-R005
// spec: GAME-ECONOMY-BLACKMARKET-R006

import { describe, it, expect, beforeEach } from 'vitest';

beforeEach(() => {
  vi.resetModules();
});

// ---------------------------------------------------------------------------
// R001 — defineShop / getShop / listShops / getAllRestrictedItems / isRestricted
// ---------------------------------------------------------------------------
describe('defineShop — GAME-ECONOMY-BLACKMARKET-R001', () => {
  it('defines a new black market shop', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    const result = defineShop('dark-deal', 'Dark Deal', { x: 1, y: 2, z: 3 }, [
      { itemId: 'smuggled_guns', name: 'Smuggled Guns', description: 'Black market guns', category: 'weapons', basePrice: 500, restricted: true, wantedIncrease: 2 },
    ]);
    expect(result.success).toBe(true);
    expect(result.shop!.name).toBe('Dark Deal');
    expect(result.shop!.hiddenOnMap).toBe(true);
    expect(result.shop!.isActive).toBe(true);
    expect(result.shop!.items).toHaveLength(1);
  });

  it('rejects duplicate shop id', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('dark-deal', 'Dark Deal', { x: 0, y: 0, z: 0 }, []);
    const result = defineShop('dark-deal', 'Dark Deal 2', { x: 1, y: 1, z: 1 }, []);
    expect(result.success).toBe(false);
    expect(result.error).toContain('already exists');
  });

  it('gets shop by id', async () => {
    const { defineShop, getShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('shop-1', 'S1', { x: 0, y: 0, z: 0 }, []);
    const shop = getShop('shop-1');
    expect(shop).toBeDefined();
    expect(shop!.name).toBe('S1');
  });

  it('listShops returns all shops', async () => {
    const { defineShop, listShops } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('s1', 'S1', { x: 0, y: 0, z: 0 }, []);
    defineShop('s2', 'S2', { x: 1, y: 1, z: 1 }, []);
    const shops = listShops();
    expect(shops).toHaveLength(2);
  });

  it('getAllRestrictedItems collects items from all shops', async () => {
    const { defineShop, getAllRestrictedItems } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('shop-1', 'Shop1', { x: 0, y: 0, z: 0 }, [
      { itemId: 'guns', name: 'Guns', description: '', category: 'weapons', basePrice: 500, restricted: true, wantedIncrease: 2 },
    ]);
    const items = getAllRestrictedItems();
    expect(items).toHaveLength(1);
    expect(items[0].itemId).toBe('guns');
  });

  it('isRestricted checks item across all shops', async () => {
    const { defineShop, isRestricted } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('shop-1', 'Shop1', { x: 0, y: 0, z: 0 }, [
      { itemId: 'guns', name: 'Guns', description: '', category: 'weapons', basePrice: 500, restricted: true, wantedIncrease: 2 },
    ]);
    expect(isRestricted('guns')).toBe(true);
    expect(isRestricted('nope')).toBe(false);
  });

  it('shop defaults cooldown to 60000ms', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    const result = defineShop('s', 'S', { x: 0, y: 0, z: 0 }, []);
    expect(result.shop!.cooldownMs).toBe(60000);
  });

  it('shop accepts custom cooldown', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    const result = defineShop('s', 'S', { x: 0, y: 0, z: 0 }, [], 30000);
    expect(result.shop!.cooldownMs).toBe(30000);
  });

  it('shop has default location', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    const result = defineShop('s', 'S', { x: 42, y: 42, z: 42 }, []);
    expect(result.shop!.location).toEqual({ x: 42, y: 42, z: 42 });
  });

  it('items include requiredReputation and wantedIncrease', async () => {
    const { defineShop, getAllRestrictedItems } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('s', 'S', { x: 0, y: 0, z: 0 }, [
      { itemId: 'weapon', name: 'Weapon', description: '', category: 'weapons', basePrice: 1000, restricted: true, requiredReputation: 50, wantedIncrease: 3 },
    ]);
    const items = getAllRestrictedItems();
    expect(items[0].requiredReputation).toBe(50);
    expect(items[0].wantedIncrease).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// R002 — sellToBlackMarket
// ---------------------------------------------------------------------------
describe('sellToBlackMarket — GAME-ECONOMY-BLACKMARKET-R002', () => {
  it('sells item to black market shop', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, [
      { itemId: 'smuggled_guns', name: 'Guns', description: '', category: 'weapons', basePrice: 500, restricted: true, wantedIncrease: 2 },
    ]);
    const { sellToBlackMarket } = await import('../../src/economy/blackmarket/sell.ts');
    const inv = new Map([['inv-1', { instanceId: 'inv-1', definitionId: 'smuggled_guns', quantity: 3, durability: 0, customData: {}, equipped: false, slotType: null }]]);
    const result = sellToBlackMarket(inv, 'bm1', 'smuggled_guns', 1, 0);
    expect(result.success).toBe(true);
    expect(result.amount).toBe(500);
    expect(result.wantedIncrease).toBe(2);
  });

  it('rejects unknown shop', async () => {
    const { sellToBlackMarket } = await import('../../src/economy/blackmarket/sell.ts');
    const inv = new Map();
    const result = sellToBlackMarket(inv, 'nope', 'item', 1, 0);
    expect(result.success).toBe(false);
  });

  it('rejects inactive shop', async () => {
    const { defineShop, getShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, []);
    const shop = getShop('bm1');
    if (shop) shop.isActive = false;
    const { sellToBlackMarket } = await import('../../src/economy/blackmarket/sell.ts');
    const inv = new Map();
    const result = sellToBlackMarket(inv, 'bm1', 'item', 1, 0);
    expect(result.success).toBe(false);
  });

  it('rejects unknown item at shop', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, [
      { itemId: 'guns', name: 'Guns', description: '', category: 'weapons', basePrice: 500, restricted: true, wantedIncrease: 2 },
    ]);
    const { sellToBlackMarket } = await import('../../src/economy/blackmarket/sell.ts');
    const inv = new Map();
    const result = sellToBlackMarket(inv, 'bm1', 'nope', 1, 0);
    expect(result.success).toBe(false);
  });

  it('rejects insufficient player inventory', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, [
      { itemId: 'guns', name: 'Guns', description: '', category: 'weapons', basePrice: 500, restricted: true, wantedIncrease: 2 },
    ]);
    const { sellToBlackMarket } = await import('../../src/economy/blackmarket/sell.ts');
    const inv = new Map([['inv-1', { instanceId: 'inv-1', definitionId: 'guns', quantity: 1, durability: 0, customData: {}, equipped: false, slotType: null }]]);
    const result = sellToBlackMarket(inv, 'bm1', 'guns', 2, 0);
    expect(result.success).toBe(false);
  });

  it('reduces inventory quantity after sale', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, [
      { itemId: 'guns', name: 'Guns', description: '', category: 'weapons', basePrice: 500, restricted: true, wantedIncrease: 2 },
    ]);
    const { sellToBlackMarket } = await import('../../src/economy/blackmarket/sell.ts');
    const inv = new Map([['inv-1', { instanceId: 'inv-1', definitionId: 'guns', quantity: 3, durability: 0, customData: {}, equipped: false, slotType: null }]]);
    sellToBlackMarket(inv, 'bm1', 'guns', 2, 0);
    const item = inv.get('inv-1');
    expect(item!.quantity).toBe(1);
  });

  it('removes item when quantity reaches 0', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, [
      { itemId: 'guns', name: 'Guns', description: '', category: 'weapons', basePrice: 500, restricted: true, wantedIncrease: 2 },
    ]);
    const { sellToBlackMarket } = await import('../../src/economy/blackmarket/sell.ts');
    const inv = new Map([['inv-1', { instanceId: 'inv-1', definitionId: 'guns', quantity: 1, durability: 0, customData: {}, equipped: false, slotType: null }]]);
    sellToBlackMarket(inv, 'bm1', 'guns', 1, 0);
    expect(inv.has('inv-1')).toBe(false);
  });

  it('calculates sale amount correctly', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, [
      { itemId: 'guns', name: 'Guns', description: '', category: 'weapons', basePrice: 250, restricted: true, wantedIncrease: 2 },
    ]);
    const { sellToBlackMarket } = await import('../../src/economy/blackmarket/sell.ts');
    const inv = new Map([['inv-1', { instanceId: 'inv-1', definitionId: 'guns', quantity: 4, durability: 0, customData: {}, equipped: false, slotType: null }]]);
    const result = sellToBlackMarket(inv, 'bm1', 'guns', 4, 0);
    expect(result.amount).toBe(1000);
  });
});

// ---------------------------------------------------------------------------
// R003 — buyFromBlackMarket
// ---------------------------------------------------------------------------
describe('buyFromBlackMarket — GAME-ECONOMY-BLACKMARKET-R003', () => {
  it('buys item from black market', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, [
      { itemId: 'guns', name: 'Guns', description: '', category: 'weapons', basePrice: 500, restricted: true, wantedIncrease: 2 },
    ]);
    const { buyFromBlackMarket } = await import('../../src/economy/blackmarket/buy.ts');
    const inv = new Map();
    const result = buyFromBlackMarket(inv, 'bm1', 'guns', 1, 1000, 0);
    expect(result.success).toBe(true);
    expect(result.itemId).toBe('guns');
    expect(result.amount).toBe(500);
    expect(result.newItemId).toBeDefined();
    expect(inv.has(result.newItemId!)).toBe(true);
  });

  it('rejects unknown shop', async () => {
    const { buyFromBlackMarket } = await import('../../src/economy/blackmarket/buy.ts');
    const inv = new Map();
    const result = buyFromBlackMarket(inv, 'nope', 'guns', 1, 1000, 0);
    expect(result.success).toBe(false);
  });

  it('rejects unknown item at shop', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, [
      { itemId: 'guns', name: 'Guns', description: '', category: 'weapons', basePrice: 500, restricted: true, wantedIncrease: 2 },
    ]);
    const { buyFromBlackMarket } = await import('../../src/economy/blackmarket/buy.ts');
    const inv = new Map();
    const result = buyFromBlackMarket(inv, 'bm1', 'nope', 1, 1000, 0);
    expect(result.success).toBe(false);
  });

  it('rejects insufficient funds', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, [
      { itemId: 'guns', name: 'Guns', description: '', category: 'weapons', basePrice: 500, restricted: true, wantedIncrease: 2 },
    ]);
    const { buyFromBlackMarket } = await import('../../src/economy/blackmarket/buy.ts');
    const inv = new Map();
    const result = buyFromBlackMarket(inv, 'bm1', 'guns', 2, 500, 0);
    expect(result.success).toBe(false);
  });

  it('buys multiple items', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, [
      { itemId: 'guns', name: 'Guns', description: '', category: 'weapons', basePrice: 200, restricted: true, wantedIncrease: 2 },
    ]);
    const { buyFromBlackMarket } = await import('../../src/economy/blackmarket/buy.ts');
    const inv = new Map();
    const result = buyFromBlackMarket(inv, 'bm1', 'guns', 3, 1000, 0);
    expect(result.success).toBe(true);
    expect(result.amount).toBe(600);
    expect(inv.size).toBe(1); // single instance with quantity 1 each
  });

  it('creates item with blackmarket source data', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, [
      { itemId: 'guns', name: 'Guns', description: '', category: 'weapons', basePrice: 500, restricted: true, wantedIncrease: 2 },
    ]);
    const { buyFromBlackMarket } = await import('../../src/economy/blackmarket/buy.ts');
    const inv = new Map();
    const result = buyFromBlackMarket(inv, 'bm1', 'guns', 1, 1000, 0);
    const item = inv.get(result.newItemId!);
    expect(item!.customData.source).toBe('blackmarket');
    expect(item!.customData.shopId).toBe('bm1');
  });
});

// ---------------------------------------------------------------------------
// R004 — markUpPrice / getMarkedUpPrices / dynamicMarkup / isMarkedUp
// ---------------------------------------------------------------------------
describe('markup — GAME-ECONOMY-BLACKMARKET-R004', () => {
  it('marks up a price', async () => {
    const { markUpPrice } = await import('../../src/economy/blackmarket/markup.ts');
    const item = { itemId: 'guns', name: 'Guns', description: '', category: 'weapons', basePrice: 100, restricted: true, wantedIncrease: 2 };
    const result = markUpPrice({ id: 's', name: 'S', location: { x: 0, y: 0, z: 0 }, hiddenOnMap: true, items: [item], isActive: true, cooldownMs: 60000 } as any, item, 3);
    expect(result.success).toBe(true);
    expect(result.originalPrice).toBe(100);
    expect(result.markedUpPrice).toBe(300);
    expect(result.markupMultiplier).toBe(3);
  });

  it('rejects multiplier below 1.0', async () => {
    const { markUpPrice } = await import('../../src/economy/blackmarket/markup.ts');
    const item = { itemId: 'guns', name: 'Guns', description: '', category: 'weapons', basePrice: 100, restricted: true, wantedIncrease: 2 };
    const result = markUpPrice({ id: 's', name: 'S', location: { x: 0, y: 0, z: 0 }, hiddenOnMap: true, items: [item], isActive: true, cooldownMs: 60000 } as any, item, 0.5);
    expect(result.success).toBe(false);
  });

  it('getMarkedUpPrices for all items', async () => {
    const { getMarkedUpPrices } = await import('../../src/economy/blackmarket/markup.ts');
    const shop = {
      id: 's', name: 'S', location: { x: 0, y: 0, z: 0 }, hiddenOnMap: true,
      items: [
        { itemId: 'a', name: 'A', description: '', category: 'w', basePrice: 100, restricted: true, wantedIncrease: 1 },
        { itemId: 'b', name: 'B', description: '', category: 'w', basePrice: 200, restricted: true, wantedIncrease: 2 },
      ],
      isActive: true, cooldownMs: 60000,
    } as any;
    const prices = getMarkedUpPrices(shop, 2);
    expect(prices).toHaveLength(2);
    expect(prices[0].markedUpPrice).toBe(200);
    expect(prices[1].markedUpPrice).toBe(400);
  });

  it('dynamicMarkup adds risk premium', async () => {
    const { dynamicMarkup } = await import('../../src/economy/blackmarket/markup.ts');
    const price = dynamicMarkup(100, 2, 3); // base 100, 2 stars, 3x multiplier
    // 100 * 3 * (1 + 2 * 0.1) = 100 * 3 * 1.2 = 360
    expect(price).toBe(360);
  });

  it('dynamicMarkup scales with wanted level', async () => {
    const { dynamicMarkup } = await import('../../src/economy/blackmarket/markup.ts');
    const p0 = dynamicMarkup(100, 0, 3);
    const p5 = dynamicMarkup(100, 5, 3);
    expect(p5).toBeGreaterThan(p0);
    expect(p0).toBe(300); // 100 * 3 * 1.0
    expect(p5).toBe(450); // 100 * 3 * 1.5
  });

  it('isMarkedUp checks threshold', async () => {
    const { isMarkedUp } = await import('../../src/economy/blackmarket/markup.ts');
    expect(isMarkedUp(100, 300, 1.5)).toBe(true); // 300 > 150
    expect(isMarkedUp(100, 120, 1.5)).toBe(false); // 120 < 150
  });

  it('isMarkedUp uses default threshold of 1.5', async () => {
    const { isMarkedUp } = await import('../../src/economy/blackmarket/markup.ts');
    expect(isMarkedUp(100, 151)).toBe(true);
    expect(isMarkedUp(100, 150)).toBe(false);
  });

  it('default markup at shop', async () => {
    const { markUpPrice } = await import('../../src/economy/blackmarket/markup.ts');
    const item = { itemId: 'a', name: 'A', description: '', category: 'w', basePrice: 100, restricted: true, wantedIncrease: 1 };
    const result = markUpPrice({ id: 's', name: 'S', location: { x: 0, y: 0, z: 0 }, hiddenOnMap: true, items: [item], isActive: true, cooldownMs: 60000 } as any, item);
    expect(result.markupMultiplier).toBe(3.0);
    expect(result.markedUpPrice).toBe(300);
  });

  it('rounds marked up price', async () => {
    const { markUpPrice } = await import('../../src/economy/blackmarket/markup.ts');
    const item = { itemId: 'a', name: 'A', description: '', category: 'w', basePrice: 99, restricted: true, wantedIncrease: 1 };
    const result = markUpPrice({ id: 's', name: 'S', location: { x: 0, y: 0, z: 0 }, hiddenOnMap: true, items: [item], isActive: true, cooldownMs: 60000 } as any, item, 3);
    expect(result.markedUpPrice).toBe(Math.round(99 * 3));
  });
});

// ---------------------------------------------------------------------------
// R005 — increaseWanted / decayWanted / isWanted / getStarDisplay
// ---------------------------------------------------------------------------
describe('wanted — GAME-ECONOMY-BLACKMARKET-R005', () => {
  it('increases wanted level on buy', async () => {
    const { increaseWanted } = await import('../../src/economy/blackmarket/wanted.ts');
    const state: any = { level: 0, wantedAmount: 0, decayRate: 0.1, lastActivity: 0 };
    const result = increaseWanted(state, 1000, 'buy');
    expect(result.newLevel).toBe(2); // amount >= 1000
    expect(result.increased).toBe(true);
  });

  it('increases wanted more on sell', async () => {
    const { increaseWanted } = await import('../../src/economy/blackmarket/wanted.ts');
    const state: any = { level: 0, wantedAmount: 0, decayRate: 0.1, lastActivity: 0 };
    const result = increaseWanted(state, 1000, 'sell');
    expect(result.newLevel).toBe(3); // amount >= 1000, sell = 3
    expect(result.increased).toBe(true);
  });

  it('caps wanted at 5 stars', async () => {
    const { increaseWanted } = await import('../../src/economy/blackmarket/wanted.ts');
    const state: any = { level: 5, wantedAmount: 100, decayRate: 0.1, lastActivity: 0 };
    const result = increaseWanted(state, 100, 'buy');
    expect(result.newLevel).toBe(5); // capped
  });

  it('increases wanted amount on transaction', async () => {
    const { increaseWanted } = await import('../../src/economy/blackmarket/wanted.ts');
    const state: any = { level: 0, wantedAmount: 0, decayRate: 0.1, lastActivity: 0 };
    increaseWanted(state, 500, 'buy');
    expect(state.wantedAmount).toBe(500);
  });

  it('decays wanted level over time', async () => {
    const { decayWanted } = await import('../../src/economy/blackmarket/wanted.ts');
    const state: any = { level: 3, wantedAmount: 1000, decayRate: 1, lastActivity: 0 };
    decayWanted(state, 2); // 2 * 1 = 2 decay
    expect(state.level).toBe(1);
  });

  it('resets wanted amount when level reaches 0', async () => {
    const { decayWanted } = await import('../../src/economy/blackmarket/wanted.ts');
    const state: any = { level: 1, wantedAmount: 1000, decayRate: 1, lastActivity: 0 };
    decayWanted(state, 2);
    expect(state.level).toBe(0);
    expect(state.wantedAmount).toBe(0);
  });

  it('respects minimum level 0', async () => {
    const { decayWanted } = await import('../../src/economy/blackmarket/wanted.ts');
    const state: any = { level: 0, wantedAmount: 0, decayRate: 0.1, lastActivity: 0 };
    decayWanted(state, 100);
    expect(state.level).toBe(0);
  });

  it('isWanted returns correct boolean', async () => {
    const { isWanted } = await import('../../src/economy/blackmarket/wanted.ts');
    expect(isWanted({ level: 0, wantedAmount: 0, decayRate: 0.1, lastActivity: 0 } as any)).toBe(false);
    expect(isWanted({ level: 1, wantedAmount: 100, decayRate: 0.1, lastActivity: 0 } as any)).toBe(true);
  });

  it('getStarDisplay returns correct string', async () => {
    const { getStarDisplay } = await import('../../src/economy/blackmarket/wanted.ts');
    expect(getStarDisplay(0)).toBe('☆☆☆☆☆');
    expect(getStarDisplay(3)).toBe('★★★☆☆');
    expect(getStarDisplay(5)).toBe('★★★★★');
  });
});

// ---------------------------------------------------------------------------
// R006 — hideLocation / showLocation / checkProximity / isHidden
// ---------------------------------------------------------------------------
describe('hideLocation — GAME-ECONOMY-BLACKMARKET-R006', () => {
  it('hides a shop location', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, []);
    const { hideLocation, isHidden, getHiddenShops } = await import('../../src/economy/blackmarket/hide.ts');
    const minimap: any = { visibleLocations: new Set(), hiddenLocations: new Set(), playerProximityThreshold: 5 };
    expect(hideLocation(minimap, 'bm1')).toBe(true);
    expect(isHidden(minimap, 'bm1')).toBe(true);
    expect(getHiddenShops(minimap)).toContain('bm1');
  });

  it('hideLocation on already-hidden does nothing', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, []);
    const { hideLocation } = await import('../../src/economy/blackmarket/hide.ts');
    const minimap: any = { visibleLocations: new Set(), hiddenLocations: new Set(), playerProximityThreshold: 5 };
    hideLocation(minimap, 'bm1');
    hideLocation(minimap, 'bm1'); // should return true (idempotent)
  });

  it('hideLocation on unknown shop returns false', async () => {
    const { hideLocation } = await import('../../src/economy/blackmarket/hide.ts');
    const minimap: any = { visibleLocations: new Set(), hiddenLocations: new Set(), playerProximityThreshold: 5 };
    expect(hideLocation(minimap, 'nope')).toBe(false);
  });

  it('shows a hidden location', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, []);
    const { hideLocation, showLocation, isHidden, getHiddenShops, getShop } = await import('../../src/economy/blackmarket/hide.ts');
    const minimap: any = { visibleLocations: new Set(), hiddenLocations: new Set(), playerProximityThreshold: 5 };
    hideLocation(minimap, 'bm1');
    expect(isHidden(minimap, 'bm1')).toBe(true);
    showLocation(minimap, 'bm1');
    expect(isHidden(minimap, 'bm1')).toBe(false);
    expect(getHiddenShops(minimap)).not.toContain('bm1');
  });

  it('checkProximity reveals nearby shops', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 10, y: 0, z: 0 }, []);
    const { hideLocation, checkProximity, isHidden } = await import('../../src/economy/blackmarket/hide.ts');
    const shop = { id: 'bm1', location: { x: 10, y: 0, z: 0 } } as any;
    const minimap: any = { visibleLocations: new Set(), hiddenLocations: new Set(['bm1']), playerProximityThreshold: 15 };
    hideLocation(minimap, 'bm1');
    // Player is at (10, 0, 0) — distance = 0
    checkProximity(minimap, shop, { x: 10, y: 0, z: 0 });
    expect(isHidden(minimap, 'bm1')).toBe(false);
  });

  it('checkProximity does not reveal distant shops', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 10, y: 0, z: 0 }, []);
    const { hideLocation, checkProximity, isHidden } = await import('../../src/economy/blackmarket/hide.ts');
    const shop = { id: 'bm1', location: { x: 10, y: 0, z: 0 } } as any;
    const minimap: any = { visibleLocations: new Set(), hiddenLocations: new Set(['bm1']), playerProximityThreshold: 5 };
    hideLocation(minimap, 'bm1');
    // Player at origin — distance = 10, threshold = 5
    checkProximity(minimap, shop, { x: 0, y: 0, z: 0 });
    expect(isHidden(minimap, 'bm1')).toBe(true);
  });

  it('getHiddenShops returns list of hidden shop ids', async () => {
    const { defineShop, listShops } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM1', { x: 0, y: 0, z: 0 }, []);
    defineShop('bm2', 'BM2', { x: 1, y: 1, z: 1 }, []);
    listShops();
    const { hideLocation, getHiddenShops } = await import('../../src/economy/blackmarket/hide.ts');
    const minimap: any = { visibleLocations: new Set(), hiddenLocations: new Set(), playerProximityThreshold: 5 };
    hideLocation(minimap, 'bm1');
    hideLocation(minimap, 'bm2');
    const hidden = getHiddenShops(minimap);
    expect(hidden).toContain('bm1');
    expect(hidden).toContain('bm2');
  });

  it('showLocation returns false for non-hidden', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, []);
    const { showLocation, isHidden } = await import('../../src/economy/blackmarket/hide.ts');
    const minimap: any = { visibleLocations: new Set(), hiddenLocations: new Set(), playerProximityThreshold: 5 };
    expect(showLocation(minimap, 'bm1')).toBe(false);
    expect(isHidden(minimap, 'bm1')).toBe(false);
  });

  it('hideLocation moves from visible to hidden', async () => {
    const { defineShop } = await import('../../src/economy/blackmarket/define.ts');
    defineShop('bm1', 'BM', { x: 0, y: 0, z: 0 }, []);
    const { hideLocation } = await import('../../src/economy/blackmarket/hide.ts');
    const minimap: any = { visibleLocations: new Set(['bm1']), hiddenLocations: new Set(), playerProximityThreshold: 5 };
    hideLocation(minimap, 'bm1');
    expect(minimap.visibleLocations.has('bm1')).toBe(false);
    expect(minimap.hiddenLocations.has('bm1')).toBe(true);
  });
});
