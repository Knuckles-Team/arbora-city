// <SPEC-ID>-R008
// GAME-ECONOMY-MARKET-R008
// Display market prices. The game displays current market prices to the player.

import { calculatePrice } from './price.js';
import { findPriceTrend, type PriceTrend } from './trends.js';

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
