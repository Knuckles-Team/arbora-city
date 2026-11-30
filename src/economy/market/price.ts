// <SPEC-ID>-R001
// GAME-ECONOMY-MARKET-R001
// Calculate item price. The game calculates the current price of an item based on supply and demand.

export interface PriceInfo {
  itemId: string;
  basePrice: number;
  currentPrice: number;
  supply: number;
  demand: number;
  lastUpdated: number;
}

interface MarketState {
  basePrices: Map<string, number>;
  supply: Map<string, number>;
  demand: Map<string, number>;
  history: Map<string, { price: number; timestamp: number }[]>;
}

const state: MarketState = {
  basePrices: new Map(),
  supply: new Map(),
  demand: new Map(),
  history: new Map(),
};

export function calculatePrice(itemId: string): PriceInfo {
  const basePrice = state.basePrices.get(itemId) ?? 100;
  const supply = state.supply.get(itemId) ?? 50;
  const demand = state.demand.get(itemId) ?? 50;

  const supplyFactor = supply > 0 ? 50 / supply : 1;
  const demandFactor = demand > 0 ? demand / 50 : 1;
  const currentPrice = Math.round(basePrice * supplyFactor * demandFactor);

  return {
    itemId,
    basePrice,
    currentPrice: Math.max(1, currentPrice),
    supply,
    demand,
    lastUpdated: Date.now(),
  };
}

/** Get the internal market state (used by supply, demand, etc.). */
export function getMarketState(): MarketState {
  return state;
}

// Re-export related functions so tests can import from price.js
export { updateSupply } from './supply.js';
export { updateDemand } from './demand.js';
