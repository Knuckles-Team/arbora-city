// GAME-ECONOMY-MARKET-R002
// Update supply. The game updates the supply level of an item.

import { getMarketState } from './price.js';

export { getMarketState };

export interface SupplyUpdate {
  itemId: string;
  oldSupply: number;
  newSupply: number;
}

export function updateSupply(itemId: string, supply: number): SupplyUpdate {
  if (supply < 0) {
    throw new Error('Supply cannot be negative');
  }

  const state = getMarketState();
  const oldSupply = state.supply.get(itemId) ?? 50;
  state.supply.set(itemId, supply);

  // Track price history
  if (!state.history.has(itemId)) {
    state.history.set(itemId, []);
  }

  return { itemId, oldSupply, newSupply: supply };
}
