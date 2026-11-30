// <SPEC-ID>-R007
// GAME-ECONOMY-MARKET-R007
// Market event. The game triggers a market event that affects prices.

import { getMarketState } from './price.js';
import { updateSupply } from './supply.js';
import { updateDemand } from './demand.js';

export interface MarketEvent {
  id: string;
  type: 'surge' | 'crash' | 'scarcity' | 'glut';
  affectedItems: string[];
  impactFactor: number;
  triggeredAt: number;
}

export function triggerMarketEvent(
  type: MarketEvent['type'],
  affectedItems: string[],
  impactFactor: number,
): MarketEvent {
  const state = getMarketState();

  const event: MarketEvent = {
    id: `event-${Date.now()}`,
    type,
    affectedItems,
    impactFactor,
    triggeredAt: Date.now(),
  };

  for (const itemId of affectedItems) {
    switch (type) {
      case 'surge':
        state.demand.set(itemId, (state.demand.get(itemId) ?? 50) * impactFactor);
        break;
      case 'crash':
        state.demand.set(itemId, Math.max(0, (state.demand.get(itemId) ?? 50) - impactFactor * 30));
        break;
      case 'scarcity':
        state.supply.set(itemId, Math.max(0, (state.supply.get(itemId) ?? 50) - impactFactor * 10));
        break;
      case 'glut':
        state.supply.set(itemId, (state.supply.get(itemId) ?? 50) * impactFactor);
        break;
    }
  }

  return event;
}

// Re-export so tests can import from event.js
export { updateSupply } from './supply.js';
export { updateDemand } from './demand.js';
export { getMarketState } from './price.js';
