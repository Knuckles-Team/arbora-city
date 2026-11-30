// <SPEC-ID>-R008
// GAME-ECONOMY-MARKET-R008
// Display market prices. The game displays current market prices to the player.

import { calculatePrice } from './price.js';
import { findPriceTrend, type PriceTrend } from './trends.js';
import { updateDemand } from './demand.js';
import { trackPrice } from './history.js';

export interface MarketPriceDisplay {
  itemId: string;
  currentPrice: number;
  basePrice: number;
  trend: PriceTrend;
  changePercent: number;
}

export function displayMarketPrice(itemId: string): MarketPriceDisplay {
  const price = calculatePrice(itemId);
  const trend = findPriceTrend(itemId);

  const changePercent = price.basePrice > 0
    ? ((price.currentPrice - price.basePrice) / price.basePrice) * 100
    : 0;

  return {
    itemId,
    currentPrice: price.currentPrice,
    basePrice: price.basePrice,
    trend,
    changePercent: Math.round(changePercent * 100) / 100,
  };
}

// Re-export so tests can import from display.js
export { updateDemand } from './demand.js';
export { trackPrice } from './history.js';
