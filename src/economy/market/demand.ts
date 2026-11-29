// <SPEC-ID>-R003
// GAME-ECONOMY-MARKET-R003
// Update demand. The game updates the demand level of an item.

import { getMarketState } from './supply.js';

export interface DemandUpdate {
  itemId: string;
  oldDemand: number;
  newDemand: number;
}

export function updateDemand(itemId: string, demand: number): DemandUpdate {
  if (demand < 0) {
    throw new Error('Demand cannot be negative');
  }

  const state = getMarketState();
  const oldDemand = state.demand.get(itemId) ?? 50;
  state.demand.set(itemId, demand);

  return { itemId, oldDemand, newDemand: demand };
}
