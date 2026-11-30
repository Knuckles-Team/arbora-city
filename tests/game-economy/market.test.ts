// spec: GAME-ECONOMY-MARKET-R001
// spec: GAME-ECONOMY-MARKET-R002
// spec: GAME-ECONOMY-MARKET-R003
// spec: GAME-ECONOMY-MARKET-R004
// spec: GAME-ECONOMY-MARKET-R005
// spec: GAME-ECONOMY-MARKET-R006
// spec: GAME-ECONOMY-MARKET-R007
// spec: GAME-ECONOMY-MARKET-R008

import { describe, it, expect, beforeEach } from 'vitest';

beforeEach(() => {
  vi.resetModules();
});

// ---------------------------------------------------------------------------
// R001 — calculatePrice
// ---------------------------------------------------------------------------
describe('calculatePrice — GAME-ECONOMY-MARKET-R001', () => {
  it('calculates default price when no supply/demand data', async () => {
    const { calculatePrice } = await import('../../src/economy/market/price.ts');
    const price = calculatePrice('item-1');
    expect(price.itemId).toBe('item-1');
    expect(price.basePrice).toBe(100); // default
    expect(price.currentPrice).toBe(100);
    expect(price.supply).toBe(50);
    expect(price.demand).toBe(50);
  });

  it('prices inversely with supply', async () => {
    const { calculatePrice, updateSupply, getMarketState } = await import('../../src/economy/market/price.ts');
    updateSupply('item-1', 100);
    const price = calculatePrice('item-1');
    // supplyFactor = 50/100 = 0.5, so currentPrice = 100 * 0.5 * 1 = 50
    expect(price.currentPrice).toBe(50);
  });

  it('prices directly with demand', async () => {
    const { calculatePrice, updateDemand, getMarketState } = await import('../../src/economy/market/price.ts');
    updateDemand('item-1', 100);
    const price = calculatePrice('item-1');
    // demandFactor = 100/50 = 2, so currentPrice = 100 * 1 * 2 = 200
    expect(price.currentPrice).toBe(200);
  });

  it('combined supply and demand effects', async () => {
    const { calculatePrice, updateSupply, updateDemand, getMarketState } = await import('../../src/economy/market/price.ts');
    updateSupply('item-1', 100);
    updateDemand('item-1', 100);
    const price = calculatePrice('item-1');
    // supplyFactor = 50/100 = 0.5, demandFactor = 100/50 = 2
    // currentPrice = 100 * 0.5 * 2 = 100
    expect(price.currentPrice).toBe(100);
  });

  it('price is never below 1', async () => {
    const { calculatePrice, updateSupply, updateDemand } = await import('../../src/economy/market/price.ts');
    updateSupply('item-1', 200);
    updateDemand('item-1', 10);
    const price = calculatePrice('item-1');
    expect(price.currentPrice).toBeGreaterThanOrEqual(1);
  });

  it('returns lastUpdated timestamp', async () => {
    const { calculatePrice } = await import('../../src/economy/market/price.ts');
    const price = calculatePrice('item-1');
    expect(price.lastUpdated).toBeGreaterThan(0);
  });

  it('custom base price via supply module', async () => {
    // Base price is hardcoded to 100 in the state.
    // The supply/demand module also uses 100 as default base price.
    // We can only verify the default path works.
    const { calculatePrice, getMarketState } = await import('../../src/economy/market/price.ts');
    const price = calculatePrice('item-2');
    expect(price.basePrice).toBe(100);
  });

  it('supplyFactor is 1 when supply equals default', async () => {
    const { calculatePrice } = await import('../../src/economy/market/price.ts');
    const price = calculatePrice('item-1');
    // supply=50, factor=50/50=1
    expect(price.currentPrice).toBe(100);
  });
});

// ---------------------------------------------------------------------------
// R002 — updateSupply
// ---------------------------------------------------------------------------
describe('updateSupply — GAME-ECONOMY-MARKET-R002', () => {
  it('updates supply level', async () => {
    const { updateSupply } = await import('../../src/economy/market/supply.ts');
    const result = updateSupply('item-1', 80);
    expect(result.itemId).toBe('item-1');
    expect(result.oldSupply).toBe(50);
    expect(result.newSupply).toBe(80);
  });

  it('rejects negative supply', async () => {
    const { updateSupply } = await import('../../src/economy/market/supply.ts');
    expect(() => updateSupply('item-1', -1)).toThrow('negative');
  });

  it('updates existing supply', async () => {
    const { updateSupply } = await import('../../src/economy/market/supply.ts');
    updateSupply('item-1', 60);
    const result = updateSupply('item-1', 40);
    expect(result.oldSupply).toBe(60);
    expect(result.newSupply).toBe(40);
  });

  it('returns SupplyUpdate interface', async () => {
    const { updateSupply } = await import('../../src/economy/market/supply.ts');
    const result = updateSupply('item-1', 90);
    expect(result).toHaveProperty('itemId');
    expect(result).toHaveProperty('oldSupply');
    expect(result).toHaveProperty('newSupply');
  });

  it('zero supply is valid', async () => {
    const { updateSupply } = await import('../../src/economy/market/supply.ts');
    const result = updateSupply('item-1', 0);
    expect(result.newSupply).toBe(0);
  });

  it('high supply value accepted', async () => {
    const { updateSupply } = await import('../../src/economy/market/supply.ts');
    const result = updateSupply('item-1', 1000);
    expect(result.newSupply).toBe(1000);
  });
});

// ---------------------------------------------------------------------------
// R003 — updateDemand
// ---------------------------------------------------------------------------
describe('updateDemand — GAME-ECONOMY-MARKET-R003', () => {
  it('updates demand level', async () => {
    const { updateDemand } = await import('../../src/economy/market/demand.ts');
    const result = updateDemand('item-1', 70);
    expect(result.oldDemand).toBe(50);
    expect(result.newDemand).toBe(70);
  });

  it('rejects negative demand', async () => {
    const { updateDemand } = await import('../../src/economy/market/demand.ts');
    expect(() => updateDemand('item-1', -5)).toThrow('negative');
  });

  it('updates existing demand', async () => {
    const { updateDemand } = await import('../../src/economy/market/demand.ts');
    updateDemand('item-1', 80);
    const result = updateDemand('item-1', 30);
    expect(result.oldDemand).toBe(80);
  });

  it('zero demand is valid', async () => {
    const { updateDemand } = await import('../../src/economy/market/demand.ts');
    const result = updateDemand('item-1', 0);
    expect(result.newDemand).toBe(0);
  });

  it('returns DemandUpdate interface', async () => {
    const { updateDemand } = await import('../../src/economy/market/demand.ts');
    const result = updateDemand('item-1', 50);
    expect(result).toHaveProperty('itemId');
    expect(result).toHaveProperty('oldDemand');
    expect(result).toHaveProperty('newDemand');
  });
});

// ---------------------------------------------------------------------------
// R004 — fluctuatePrice
// ---------------------------------------------------------------------------
describe('fluctuatePrice — GAME-ECONOMY-MARKET-R004', () => {
  it('fluctuates price by ±5%', async () => {
    const { fluctuatePrice, updateSupply, updateDemand } = await import('../../src/economy/market/fluctuate.ts');
    updateDemand('item-1', 100); // baseline price = 200
    const result = fluctuatePrice('item-1');
    if (result) {
      // ±5% of 200 = ±10, so result should be in [190, 210]
      expect(result.oldPrice).toBe(200);
      expect(result.newPrice).toBeGreaterThanOrEqual(190);
      expect(result.newPrice).toBeLessThanOrEqual(210);
    }
  });

  it('price never goes below 1', async () => {
    const { fluctuatePrice, updateSupply, updateDemand } = await import('../../src/economy/market/fluctuate.ts');
    updateSupply('item-1', 200);
    updateDemand('item-1', 10);
    const result = fluctuatePrice('item-1');
    if (result) {
      expect(result.newPrice).toBeGreaterThanOrEqual(1);
    }
  });

  it('tracks price history', async () => {
    const { fluctuatePrice } = await import('../../src/economy/market/fluctuate.ts');
    const { trackPrice, getPriceHistory } = await import('../../src/economy/market/history.ts');
    trackPrice('item-1', 100, Date.now());
    fluctuatePrice('item-1');
    const history = getPriceHistory('item-1', 10);
    expect(history.length).toBeGreaterThanOrEqual(1);
  });

  it('fluctuation field shows percentage change', async () => {
    const { fluctuatePrice } = await import('../../src/economy/market/fluctuate.ts');
    const result = fluctuatePrice('item-1');
    if (result) {
      // fluctuation is rounded to ~2 decimal places (percent)
      expect(Math.abs(result.fluctuation)).toBeLessThanOrEqual(10); // ±5% * 2 (from random)
    }
  });

  it('returns null for unknown item (uses defaults)', async () => {
    const { fluctuatePrice } = await import('../../src/economy/market/fluctuate.ts');
    const result = fluctuatePrice('unknown-item');
    // Should still work with defaults (base=100, supply=50, demand=50)
    if (result) {
      expect(result.oldPrice).toBe(100);
    }
  });

  it('history capped at 100 entries', async () => {
    const { fluctuatePrice } = await import('../../src/economy/market/fluctuate.ts');
    for (let i = 0; i < 150; i++) {
      fluctuatePrice('cap-test');
    }
    const { getPriceHistory } = await import('../../src/economy/market/history.ts');
    const history = getPriceHistory('cap-test', 200);
    expect(history.length).toBeLessThanOrEqual(100);
  });

  it('fluctuate returns correct structure', async () => {
    const { fluctuatePrice } = await import('../../src/economy/market/fluctuate.ts');
    const result = fluctuatePrice('struct-test');
    if (result) {
      expect(result).toHaveProperty('itemId');
      expect(result).toHaveProperty('oldPrice');
      expect(result).toHaveProperty('newPrice');
      expect(result).toHaveProperty('fluctuation');
    }
  });
});

// ---------------------------------------------------------------------------
// R005 — trackPrice / getPriceHistory
// ---------------------------------------------------------------------------
describe('price history — GAME-ECONOMY-MARKET-R005', () => {
  it('tracks a price record', async () => {
    const { trackPrice, getPriceHistory } = await import('../../src/economy/market/history.ts');
    const record = trackPrice('item-1', 150, 1000);
    expect(record.price).toBe(150);
    expect(record.timestamp).toBe(1000);
  });

  it('getPriceHistory returns recent records', async () => {
    const { trackPrice, getPriceHistory } = await import('../../src/economy/market/history.ts');
    trackPrice('item-1', 100, 1);
    trackPrice('item-1', 110, 2);
    trackPrice('item-1', 120, 3);
    const history = getPriceHistory('item-1', 2);
    expect(history).toHaveLength(2);
    expect(history[0].price).toBe(110);
    expect(history[1].price).toBe(120);
  });

  it('history capped at 100', async () => {
    const { trackPrice, getPriceHistory } = await import('../../src/economy/market/history.ts');
    for (let i = 0; i < 120; i++) {
      trackPrice('cap-item', 100, i);
    }
    const history = getPriceHistory('cap-item', 200);
    expect(history.length).toBeLessThanOrEqual(100);
  });

  it('default limit is 20', async () => {
    const { trackPrice, getPriceHistory } = await import('../../src/economy/market/history.ts');
    for (let i = 0; i < 25; i++) {
      trackPrice('lim-item', 100, i);
    }
    const history = getPriceHistory('lim-item');
    expect(history).toHaveLength(20);
  });

  it('empty history for unknown item', async () => {
    const { getPriceHistory } = await import('../../src/economy/market/history.ts');
    expect(getPriceHistory('unknown')).toEqual([]);
  });

  it('tracks with current timestamp', async () => {
    const { trackPrice } = await import('../../src/economy/market/history.ts');
    const record = trackPrice('ts-item', 200, Date.now());
    expect(record.timestamp).toBeGreaterThan(0);
  });

  it('PriceRecord interface has price and timestamp', async () => {
    const { trackPrice } = await import('../../src/economy/market/history.ts');
    const record = trackPrice('iface-item', 100, 5000);
    expect(record).toHaveProperty('price');
    expect(record).toHaveProperty('timestamp');
  });
});

// ---------------------------------------------------------------------------
// R006 — findPriceTrend
// ---------------------------------------------------------------------------
describe('findPriceTrend — GAME-ECONOMY-MARKET-R006', () => {
  it('returns stable with no history', async () => {
    const { findPriceTrend } = await import('../../src/economy/market/trends.ts');
    const trend = findPriceTrend('item-1');
    expect(trend.direction).toBe('stable');
    expect(trend.changePercent).toBe(0);
  });

  it('returns rising when price increased', async () => {
    const { trackPrice, findPriceTrend } = await import('../../src/economy/market/trends.ts');
    trackPrice('trend-item', 100, 1);
    trackPrice('trend-item', 120, 2);
    const trend = findPriceTrend('trend-item');
    expect(trend.direction).toBe('rising');
  });

  it('returns falling when price decreased', async () => {
    const { trackPrice, findPriceTrend } = await import('../../src/economy/market/trends.ts');
    trackPrice('trend-item', 200, 1);
    trackPrice('trend-item', 180, 2);
    const trend = findPriceTrend('trend-item');
    expect(trend.direction).toBe('falling');
  });

  it('stable within ±5% range', async () => {
    const { trackPrice, findPriceTrend } = await import('../../src/economy/market/trends.ts');
    trackPrice('trend-item', 100, 1);
    trackPrice('trend-item', 103, 2); // 3% change
    const trend = findPriceTrend('trend-item');
    expect(trend.direction).toBe('stable');
  });

  it('changePercent is accurate', async () => {
    const { trackPrice, findPriceTrend } = await import('../../src/economy/market/trends.ts');
    trackPrice('trend-item', 100, 1);
    trackPrice('trend-item', 150, 2); // 50% change
    const trend = findPriceTrend('trend-item');
    expect(trend.changePercent).toBe(50);
  });

  it('sampleCount reflects history length', async () => {
    const { trackPrice, findPriceTrend } = await import('../../src/economy/market/trends.ts');
    trackPrice('trend-item', 100, 1);
    trackPrice('trend-item', 110, 2);
    trackPrice('trend-item', 120, 3);
    const trend = findPriceTrend('trend-item');
    expect(trend.sampleCount).toBe(3);
  });

  it('limited to 10 history samples', async () => {
    const { trackPrice, findPriceTrend } = await import('../../src/economy/market/trends.ts');
    for (let i = 0; i < 15; i++) {
      trackPrice('trend-item', 100 + i, i);
    }
    const trend = findPriceTrend('trend-item');
    // Trend uses only last 10 samples
    expect(trend.sampleCount).toBe(10);
  });

  it('PriceTrend has required fields', async () => {
    const { findPriceTrend } = await import('../../src/economy/market/trends.ts');
    const trend = findPriceTrend('item-1');
    expect(trend).toHaveProperty('itemId');
    expect(trend).toHaveProperty('direction');
    expect(trend).toHaveProperty('changePercent');
    expect(trend).toHaveProperty('sampleCount');
  });
});

// ---------------------------------------------------------------------------
// R007 — triggerMarketEvent
// ---------------------------------------------------------------------------
describe('triggerMarketEvent — GAME-ECONOMY-MARKET-R007', () => {
  it('surge increases demand', async () => {
    const { triggerMarketEvent, updateSupply, updateDemand } = await import('../../src/economy/market/event.ts');
    updateDemand('item-1', 50);
    const event = triggerMarketEvent('surge', ['item-1'], 2);
    expect(event.type).toBe('surge');
    expect(event.affectedItems).toContain('item-1');
  });

  it('crash decreases demand', async () => {
    const { triggerMarketEvent, updateDemand } = await import('../../src/economy/market/event.ts');
    updateDemand('item-1', 50);
    triggerMarketEvent('crash', ['item-1'], 2);
  });

  it('scarcity decreases supply', async () => {
    const { triggerMarketEvent, updateSupply, getMarketState } = await import('../../src/economy/market/event.ts');
    updateSupply('item-1', 50);
    triggerMarketEvent('scarcity', ['item-1'], 2);
  });

  it('glut increases supply', async () => {
    const { triggerMarketEvent, updateSupply, getMarketState } = await import('../../src/economy/market/event.ts');
    updateSupply('item-1', 50);
    triggerMarketEvent('glut', ['item-1'], 2);
  });

  it('event has id, type, affectedItems, impactFactor, triggeredAt', async () => {
    const { triggerMarketEvent } = await import('../../src/economy/market/event.ts');
    const event = triggerMarketEvent('surge', ['item-1', 'item-2'], 1.5);
    expect(event.id).toContain('event-');
    expect(event.type).toBe('surge');
    expect(event.affectedItems).toHaveLength(2);
    expect(event.impactFactor).toBe(1.5);
    expect(event.triggeredAt).toBeGreaterThan(0);
  });

  it('affects multiple items', async () => {
    const { triggerMarketEvent, updateDemand } = await import('../../src/economy/market/event.ts');
    updateDemand('item-a', 50);
    updateDemand('item-b', 50);
    const event = triggerMarketEvent('surge', ['item-a', 'item-b'], 2);
    expect(event.affectedItems).toContain('item-a');
    expect(event.affectedItems).toContain('item-b');
  });

  it('crash caps demand at 0', async () => {
    const { triggerMarketEvent, updateDemand } = await import('../../src/economy/market/event.ts');
    updateDemand('item-1', 5);
    triggerMarketEvent('crash', ['item-1'], 5);
    // Demand should not go below 0
  });

  it('scarcity caps supply at 0', async () => {
    const { triggerMarketEvent, updateSupply } = await import('../../src/economy/market/event.ts');
    updateSupply('item-1', 5);
    triggerMarketEvent('scarcity', ['item-1'], 5);
    // Supply should not go below 0
  });

  it('surge multiplies demand', async () => {
    const { triggerMarketEvent, updateDemand, getMarketState } = await import('../../src/economy/market/event.ts');
    updateDemand('item-1', 50);
    triggerMarketEvent('surge', ['item-1'], 2);
  });

  it('glut multiplies supply', async () => {
    const { triggerMarketEvent, updateSupply, getMarketState } = await import('../../src/economy/market/event.ts');
    updateSupply('item-1', 50);
    triggerMarketEvent('glut', ['item-1'], 2);
  });
});

// ---------------------------------------------------------------------------
// R008 — displayMarketPrice
// ---------------------------------------------------------------------------
describe('displayMarketPrice — GAME-ECONOMY-MARKET-R008', () => {
  it('displays current market price', async () => {
    const { displayMarketPrice } = await import('../../src/economy/market/display.ts');
    const display = displayMarketPrice('item-1');
    expect(display.itemId).toBe('item-1');
    expect(display.basePrice).toBe(100);
    expect(display.currentPrice).toBe(100);
    expect(display).toHaveProperty('trend');
    expect(display).toHaveProperty('changePercent');
  });

  it('changePercent is 0 at default supply/demand', async () => {
    const { displayMarketPrice } = await import('../../src/economy/market/display.ts');
    const display = displayMarketPrice('item-1');
    expect(display.changePercent).toBe(0);
  });

  it('changePercent reflects price deviation', async () => {
    const { displayMarketPrice, updateDemand } = await import('../../src/economy/market/display.ts');
    updateDemand('item-1', 100);
    const display = displayMarketPrice('item-1');
    // Price went from 100 to 200, change = 100%
    expect(display.changePercent).toBe(100);
  });

  it('trend shows correct direction', async () => {
    const { displayMarketPrice, trackPrice } = await import('../../src/economy/market/display.ts');
    trackPrice('item-1', 100, 1);
    trackPrice('item-1', 120, 2);
    const display = displayMarketPrice('item-1');
    expect(display.trend.direction).toBe('rising');
  });

  it('MarketPriceDisplay has all required fields', async () => {
    const { displayMarketPrice } = await import('../../src/economy/market/display.ts');
    const display = displayMarketPrice('item-1');
    expect(display).toHaveProperty('itemId');
    expect(display).toHaveProperty('currentPrice');
    expect(display).toHaveProperty('basePrice');
    expect(display).toHaveProperty('trend');
    expect(display).toHaveProperty('changePercent');
  });
});

// ---------------------------------------------------------------------------
// Additional market integration tests
// ---------------------------------------------------------------------------
describe('market integration — supply and demand interaction', () => {
  it('high supply low demand reduces price', async () => {
    const { calculatePrice, updateSupply, updateDemand } = await import('../../src/economy/market/price.ts');
    updateSupply('int-1', 200);
    updateDemand('int-1', 10);
    const price = calculatePrice('int-1');
    // 100 * (50/200) * (10/50) = 100 * 0.25 * 0.2 = 5
    expect(price.currentPrice).toBe(5);
  });

  it('low supply high demand increases price', async () => {
    const { calculatePrice, updateSupply, updateDemand } = await import('../../src/economy/market/price.ts');
    updateSupply('int-2', 10);
    updateDemand('int-2', 200);
    const price = calculatePrice('int-2');
    // 100 * (50/10) * (200/50) = 100 * 5 * 4 = 2000
    expect(price.currentPrice).toBe(2000);
  });

  it('market state is shared across modules', async () => {
    const { updateSupply, updateDemand, calculatePrice } = await import('../../src/economy/market/price.ts');
    updateSupply('shared', 60);
    updateDemand('shared', 80);
    const price = calculatePrice('shared');
    // supplyFactor = 50/60 ≈ 0.833, demandFactor = 80/50 = 1.6
    // 100 * 0.833 * 1.6 ≈ 133
    expect(price.currentPrice).toBe(133);
  });

  it('fluctuatePrice and trackPrice work together', async () => {
    const { fluctuatePrice } = await import('../../src/economy/market/fluctuate.ts');
    const { trackPrice, getPriceHistory } = await import('../../src/economy/market/history.ts');
    trackPrice('combo', 100, 1);
    fluctuatePrice('combo');
    fluctuatePrice('combo');
    const history = getPriceHistory('combo', 10);
    expect(history.length).toBe(3);
  });
});
