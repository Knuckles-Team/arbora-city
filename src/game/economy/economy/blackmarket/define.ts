// GAME-ECONOMY-BLACKMARKET-R001 — Define a black market shop with restricted items
// spec: GAME-ECONOMY-BLACKMARKET-R001

export interface BlackMarketItem {
  itemId: string;
  name: string;
  description: string;
  category: string;
  basePrice: number;
  restricted: true;
  requiredReputation?: number; // minimum reputation to access
  wantedIncrease: number; // how much wanted level increases on purchase
}

export interface BlackMarketShop {
  id: string;
  name: string;
  location: { x: number; y: number; z: number };
  hiddenOnMap: boolean;
  items: BlackMarketItem[];
  isActive: boolean;
  cooldownMs: number; // minimum time between transactions
}

export interface ShopResult {
  success: boolean;
  shop: BlackMarketShop | null;
  error?: string;
}

const shopRegistry: Map<string, BlackMarketShop> = new Map();

/**
 * Define a black market shop with restricted items.
 */
export function defineShop(
  id: string,
  name: string,
  location: { x: number; y: number; z: number },
  items: BlackMarketItem[],
  cooldownMs: number = 60000,
): ShopResult {
  if (shopRegistry.has(id)) {
    return { success: false, shop: shopRegistry.get(id)!, error: `Shop ${id} already exists` };
  }

  const shop: BlackMarketShop = {
    id,
    name,
    location,
    hiddenOnMap: true,
    items,
    isActive: true,
    cooldownMs,
  };

  shopRegistry.set(id, shop);
  return { success: true, shop };
}

/** Get a shop by ID. */
export function getShop(id: string): BlackMarketShop | undefined {
  return shopRegistry.get(id);
}

/** List all black market shops. */
export function listShops(): BlackMarketShop[] {
  return Array.from(shopRegistry.values());
}

/** Get all restricted items across all shops. */
export function getAllRestrictedItems(): BlackMarketItem[] {
  const items: BlackMarketItem[] = [];
  for (const shop of shopRegistry.values()) {
    items.push(...shop.items);
  }
  return items;
}

/** Check if an item is restricted (available in any black market). */
export function isRestricted(itemId: string): boolean {
  return getAllRestrictedItems().some(item => item.itemId === itemId);
}
