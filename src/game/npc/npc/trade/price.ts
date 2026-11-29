// GAME-NPC-TRADE-R003

/**
 * Calculate the trade price.
 * GAME-NPC-TRADE-R003
 */

import type { TradeItem } from './open.js';
import { getSelectedItemsForSession } from './select.js';

export interface PriceCalculation {
  basePrice: number;
  markup: number;
  discount: number;
  totalPrice: number;
}

export interface TradePriceConfig {
  merchantMarkup: number;    // 0-1 markup percentage
  merchantDiscount: number;  // 0-1 discount percentage
  reputationBonus: number;   // price reduction based on reputation
}

const defaultConfig: TradePriceConfig = {
  merchantMarkup: 0.2,
  merchantDiscount: 0.05,
  reputationBonus: 0.1,
};

/**
 * Calculate the trade price.
 * GAME-NPC-TRADE-R003
 */
export function calculateTradePrice(
  items: TradeItem[],
  reputation: number = 0
): PriceCalculation {
  const basePrice = items.reduce(
    (sum, item) => sum + item.pricePerUnit * item.quantity,
    0
  );

  const markup = basePrice * defaultConfig.merchantMarkup;
  const reputationDiscount = basePrice * reputation * defaultConfig.reputationBonus;
  const discount = markup - reputationDiscount;

  return {
    basePrice,
    markup,
    discount,
    totalPrice: Math.max(0, basePrice + markup - reputationDiscount),
  };
}

/**
 * Calculate price with selected items.
 * GAME-NPC-TRADE-R003
 */
export function calculateSelectedPrice(
  items: TradeItem[],
  sessionId: string,
  reputation: number = 0
): PriceCalculation {
  const selected = getSelectedItemsForSession(sessionId);
  const filtered = items.filter(item =>
    selected.some(s => s.itemId === item.itemId)
  );
  return calculateTradePrice(filtered, reputation);
}
