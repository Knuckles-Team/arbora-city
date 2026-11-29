// GAME-ECONOMY-BLACKMARKET-R004 — Mark up prices at black market shops
// spec: GAME-ECONOMY-BLACKMARKET-R004

import { type BlackMarketShop, type BlackMarketItem } from './define.js';

export interface MarkupResult {
  success: boolean;
  originalPrice: number;
  markedUpPrice: number;
  markupMultiplier: number;
  error?: string;
}

/**
 * Apply a price markup to a black market item.
 * Black market items are typically 2-5x normal price.
 */
export function markUpPrice(
  _shop: BlackMarketShop,
  item: BlackMarketItem,
  multiplier: number = 3.0,
): MarkupResult {
  if (multiplier < 1.0) {
    return { success: false, originalPrice: item.basePrice, markedUpPrice: item.basePrice, markupMultiplier: 1, error: 'Multiplier must be >= 1.0' };
  }

  const markedUpPrice = Math.round(item.basePrice * multiplier);

  return {
    success: true,
    originalPrice: item.basePrice,
    markedUpPrice,
    markupMultiplier: multiplier,
  };
}

/**
 * Get the marked-up price for all items in a shop.
 */
export function getMarkedUpPrices(
  shop: BlackMarketShop,
  multiplier: number = 3.0,
): Array<{ itemId: string; basePrice: number; markedUpPrice: number }> {
  return shop.items.map(item => {
    const markedUp = Math.round(item.basePrice * multiplier);
    return { itemId: item.itemId, basePrice: item.basePrice, markedUpPrice: markedUp };
  });
}

/**
 * Calculate a dynamic markup based on wanted level.
 * Higher wanted level = higher markup (risk premium).
 */
export function dynamicMarkup(basePrice: number, wantedLevel: number, baseMultiplier: number = 3.0): number {
  // Add 10% markup per wanted star (0-5 stars)
  const riskMultiplier = 1 + (wantedLevel * 0.1);
  return Math.round(basePrice * baseMultiplier * riskMultiplier);
}

/**
 * Check if an item's price is marked up beyond a threshold.
 */
export function isMarkedUp(basePrice: number, markedUpPrice: number, threshold: number = 1.5): boolean {
  return markedUpPrice > basePrice * threshold;
}
