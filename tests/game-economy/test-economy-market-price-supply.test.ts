/**
 * @file test-economy-market-price-supply-001
 * spec: GAME-ECONOMY-MARKET-R001, GAME-ECONOMY-MARKET-R002, GAME-ECONOMY-MARKET-R003
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { calculatePrice } from '../../src/economy/market/price';
import { updateSupply } from '../../src/economy/market/supply';
import { updateDemand } from '../../src/economy/market/demand';
import type { PriceInfo } from '../../src/economy/market/price';
import type { SupplyUpdate } from '../../src/economy/market/supply';

describe('GAME-ECONOMY-MARKET-R001 — Calculate price', () => {
  it('should return default price when item has no market data', () => {
    const price = calculatePrice('new_item');
    expect(price.itemId).toBe('new_item');
    expect(price.basePrice).toBe(100); // default base price
    expect(price.supply).toBe(50); // default supply
    expect(price.demand).toBe(50); // default demand
    expect(price.currentPrice).toBe(100); // 100 * 50/50 * 50/50 = 100
  });

  it('should adjust price based on supply', () => {
    updateSupply('supply_test', 25); // Supply below default = price increase
    const price = calculatePrice('supply_test');
    expect(price.currentPrice).toBe(200); // 100 * 50/25 * 50/50 = 200
  });

  it('should adjust price based on high supply', () => {
    updateSupply('high_supply', 100);
    const price = calculatePrice('high_supply');
    expect(price.currentPrice).toBe(50); // 100 * 50/100 * 50/50 = 50
  });

  it('should adjust price based on demand', () => {
    updateDemand('demand_test', 100);
    const price = calculatePrice('demand_test');
    expect(price.currentPrice).toBe(200); // 100 * 50/50 * 100/50 = 200
  });

  it('should adjust price based on low demand', () => {
    updateDemand('low_demand', 25);
    const price = calculatePrice('low_demand');
    expect(price.currentPrice).toBe(50); // 100 * 50/50 * 25/50 = 50
  });

  it('should combine supply and demand effects', () => {
    updateSupply('combo', 25);
    updateDemand('combo', 100);
    const price = calculatePrice('combo');
    expect(price.currentPrice).toBe(400); // 100 * 50/25 * 100/50 = 400
  });

  it('should return price info with correct fields', () => {
    const price = calculatePrice('fields_test');
    expect(price).toHaveProperty('itemId');
    expect(price).toHaveProperty('basePrice');
    expect(price).toHaveProperty('currentPrice');
    expect(price).toHaveProperty('supply');
    expect(price).toHaveProperty('demand');
    expect(price).toHaveProperty('lastUpdated');
  });

  it('should never return zero or negative price', () => {
    updateSupply('min_price', 1000); // Very high supply
    updateDemand('min_price', 0);   // Very low demand
    const price = calculatePrice('min_price');
    expect(price.currentPrice).toBeGreaterThanOrEqual(1);
  });
});

describe('GAME-ECONOMY-MARKET-R002 — Update supply', () => {
  it('should update supply level', () => {
    const result: SupplyUpdate = updateSupply('supply_upd', 75);
    expect(result.itemId).toBe('supply_upd');
    expect(result.oldSupply).toBe(50); // default
    expect(result.newSupply).toBe(75);
  });

  it('should use old supply value on subsequent updates', () => {
    updateSupply('supp_multi', 75);
    const result = updateSupply('supp_multi', 100);
    expect(result.oldSupply).toBe(75);
    expect(result.newSupply).toBe(100);
  });

  it('should throw on negative supply', () => {
    expect(() => updateSupply('neg_supply', -1)).toThrow('Supply cannot be negative');
  });

  it('should allow zero supply', () => {
    const result = updateSupply('zero_supply', 0);
    expect(result.newSupply).toBe(0);
  });
});

describe('GAME-ECONOMY-MARKET-R003 — Update demand', () => {
  it('should update demand level', () => {
    const result = updateDemand('demand_upd', 75);
    expect(result.itemId).toBe('demand_upd');
    expect(result.oldDemand).toBe(50);
    expect(result.newDemand).toBe(75);
  });

  it('should use old demand value on subsequent updates', () => {
    updateDemand('dem_multi', 75);
    const result = updateDemand('dem_multi', 100);
    expect(result.oldDemand).toBe(75);
    expect(result.newDemand).toBe(100);
  });

  it('should throw on negative demand', () => {
    expect(() => updateDemand('neg_demand', -1)).toThrow('Demand cannot be negative');
  });

  it('should allow zero demand', () => {
    const result = updateDemand('zero_demand', 0);
    expect(result.newDemand).toBe(0);
  });
});
