// <SPEC-ID>-R004
// GAME-ECONOMY-MARKET-R004
// Fluctuate prices. The game adjusts prices based on supply and demand changes.

import { getMarketState } from './price.js';
import { updateSupply } from './supply.js';
import { updateDemand } from './demand.js';
import type { PriceInfo } from './price.js';

export interface PriceFluctuation {
  itemId: string;
  oldPrice: number;
  newPrice: number;
  fluctuation: number;
}

export function fluctuatePrice(itemId: string): PriceFluctuation | null {
  const state = getMarketState();

  const basePrice = state.basePrices.get(itemId) ?? 100;
  const supply = state.supply.get(itemId) ?? 50;
  const demand = state.demand.get(itemId) ?? 50;

  const supplyFactor = supply > 0 ? 50 / supply : 1;
  const demandFactor = demand > 0 ? demand / 50 : 1;
  const oldPrice = basePrice * supplyFactor * demandFactor;

  // Small random fluctuation (±5%)
  const fluctuationPercent = 0.05;
  const fluctuation = (Math.random() - 0.5) * 2 * fluctuationPercent;
  const newPrice = Math.max(1, Math.round(oldPrice * (1 + fluctuation)));

  // Track history
  if (!state.history.has(itemId)) {
    state.history.set(itemId, []);
  }
  state.history.get(itemId)!.push({ price: oldPrice, timestamp: Date.now() });

  // Cap history at 100 entries
  const history = state.history.get(itemId)!;
  if (history.length > 100) {
    state.history.set(itemId, history.slice(-100));
  }

  return {
    itemId,
    oldPrice: Math.round(oldPrice),
    newPrice,
    fluctuation: Math.round(fluctuation * 10000) / 100,
  };
}

// Re-export so tests can import these from fluctuate.js
export { updateSupply } from './supply.js';
export { updateDemand } from './demand.js';
export { trackPrice, getPriceHistory } from './history.js';
