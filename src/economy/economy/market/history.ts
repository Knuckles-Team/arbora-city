// <SPEC-ID>-R005
// GAME-ECONOMY-MARKET-R005
// Track price history. The game tracks historical prices for an item.

import { getMarketState } from './supply.js';

export interface PriceRecord {
  price: number;
  timestamp: number;
}

export function trackPrice(
  itemId: string,
  price: number,
  timestamp: number,
): PriceRecord {
  const state = getMarketState();

  if (!state.history.has(itemId)) {
    state.history.set(itemId, []);
  }

  const record: PriceRecord = { price, timestamp };
  state.history.get(itemId)!.push(record);

  // Cap at 100 records
  const history = state.history.get(itemId)!;
  if (history.length > 100) {
    state.history.set(itemId, history.slice(-100));
  }

  return record;
}

export function getPriceHistory(
  itemId: string,
  limit: number = 20,
): PriceRecord[] {
  return getMarketState().history.get(itemId)?.slice(-limit) ?? [];
}
