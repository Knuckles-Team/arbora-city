// <SPEC-ID>-R006
// GAME-ECONOMY-MARKET-R006
// Find price trends. The game identifies price trends from historical data.

import { getPriceHistory, trackPrice } from './history.js';

// Re-export so tests can import from trends.js
export { trackPrice, getPriceHistory } from './history.js';

export type TrendDirection = 'rising' | 'falling' | 'stable';

export interface PriceTrend {
  itemId: string;
  direction: TrendDirection;
  changePercent: number;
  sampleCount: number;
}

export function findPriceTrend(itemId: string): PriceTrend {
  const history = getPriceHistory(itemId, 10);

  if (history.length < 2) {
    return {
      itemId,
      direction: 'stable',
      changePercent: 0,
      sampleCount: history.length,
    };
  }

  const first = history[0].price;
  const last = history[history.length - 1].price;
  const changePercent = first > 0 ? ((last - first) / first) * 100 : 0;

  let direction: TrendDirection = 'stable';
  if (changePercent > 5) {
    direction = 'rising';
  } else if (changePercent < -5) {
    direction = 'falling';
  }

  return {
    itemId,
    direction,
    changePercent: Math.round(changePercent * 100) / 100,
    sampleCount: history.length,
  };
}
