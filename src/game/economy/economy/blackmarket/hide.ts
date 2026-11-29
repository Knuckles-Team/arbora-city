// GAME-ECONOMY-BLACKMARKET-R006 — Hide black market shop locations on minimap
// spec: GAME-ECONOMY-BLACKMARKET-R006

import { type BlackMarketShop, getShop } from './define.js';

export interface MinimapState {
  visibleLocations: Set<string>;
  hiddenLocations: Set<string>;
  playerProximityThreshold: number; // distance to reveal a hidden shop
}

/**
 * Hide a black market shop's location on the minimap.
 */
export function hideLocation(
  minimap: MinimapState,
  shopId: string,
): boolean {
  const shop = getShop(shopId);
  if (!shop) return false;

  if (minimap.hiddenLocations.has(shopId)) return true;

  minimap.hiddenLocations.add(shopId);
  minimap.visibleLocations.delete(shopId);
  return true;
}

/**
 * Show a black market shop's location on the minimap
 * (e.g., when the player is near it or has unlocked it).
 */
export function showLocation(
  minimap: MinimapState,
  shopId: string,
): boolean {
  if (!minimap.hiddenLocations.has(shopId)) return false;
  minimap.hiddenLocations.delete(shopId);
  minimap.visibleLocations.add(shopId);
  return true;
}

/**
 * Check if a shop is visible on the minimap based on player proximity.
 * Shops within the threshold are revealed automatically.
 */
export function checkProximity(
  minimap: MinimapState,
  shop: BlackMarketShop,
  playerPos: { x: number; y: number; z: number },
): boolean {
  const dx = shop.location.x - playerPos.x;
  const dy = shop.location.y - playerPos.y;
  const dz = shop.location.z - playerPos.z;
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

  if (distance <= minimap.playerProximityThreshold) {
    return showLocation(minimap, shop.id);
  }
  return false;
}

/** Check if a shop is hidden. */
export function isHidden(minimap: MinimapState, shopId: string): boolean {
  return minimap.hiddenLocations.has(shopId);
}

/** Get all currently hidden shops. */
export function getHiddenShops(minimap: MinimapState): string[] {
  return Array.from(minimap.hiddenLocations);
}
