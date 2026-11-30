// GAME-ECONOMY-AUCTIONS-R001 — Auction creation
// spec: GAME-ECONOMY-AUCTIONS-R001

export type AuctionStatus = 'active' | 'completed' | 'cancelled' | 'expired';

export interface AuctionItem {
  itemId: string;
  name: string;
  description: string;
  category: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  metadata?: Record<string, unknown>;
}

export interface AuctionBid {
  bidderId: string;
  amount: number;
  timestamp: number;
}

export interface Auction {
  id: string;
  sellerId: string;
  item: AuctionItem;
  startingPrice: number;
  currentBid: number;
  highestBidder: string | null;
  bids: AuctionBid[];
  endTime: number; // Unix timestamp
  createdAt: number;
  status: AuctionStatus;
  category: string;
}

export interface AuctionConfig {
  minStartingPrice: number;
  minBidIncrease: number;
  defaultDuration: number; // seconds
  maxActiveAuctions: number;
}

const DEFAULT_CONFIG: AuctionConfig = {
  minStartingPrice: 10,
  minBidIncrease: 1,
  defaultDuration: 3600, // 1 hour
  maxActiveAuctions: 10,
};

export function getDefaultConfig(): Readonly<AuctionConfig> {
  return { ...DEFAULT_CONFIG };
}

/**
 * Create a new auction with an item and starting price.
 */
export function createAuction(
  auctions: Map<string, Auction>,
  sellerId: string,
  item: AuctionItem,
  startingPrice: number,
  durationSeconds: number,
  config?: AuctionConfig,
): Auction {
  const cfg = config ?? DEFAULT_CONFIG;

  if (startingPrice < cfg.minStartingPrice) {
    throw new Error(`Starting price must be at least ${cfg.minStartingPrice} (minimum ${cfg.minStartingPrice})`);
  }

  if (auctions.size >= cfg.maxActiveAuctions) {
    throw new Error(`Maximum ${cfg.maxActiveAuctions} active auctions reached`);
  }

  const now = Date.now();
  const id = `auction_${now}_${Math.random().toString(36).substr(2, 6)}`;
  const auction: Auction = {
    id,
    sellerId,
    item: { ...item },
    startingPrice,
    currentBid: startingPrice,
    highestBidder: null,
    bids: [],
    endTime: now + (durationSeconds * 1000), // 0 → now, negative duration → past
    createdAt: now,
    status: 'active',
    category: item.category,
  };

  auctions.set(id, auction);
  return auction;
}

/**
 * List all active auctions.
 */
export function listActiveAuctions(auctions: Map<string, Auction>): Auction[] {
  const result: Auction[] = [];
  for (const auction of auctions.values()) {
    if (auction.status === 'active') {
      result.push(auction);
    }
  }
  return result;
}

/**
 * Get an auction by ID.
 */
export function getAuction(auctions: Map<string, Auction>, id: string): Auction | undefined {
  return auctions.get(id);
}

// Re-export related functions so tests can import everything from create.js
export { placeBid, getTopBid, isValidBidAmount } from './bid.js';
export { TimerStatus, getTimerStatus, checkExpiredAuctions, checkAuctionWarnings, extendAuctionTime, cancelAuction } from './timer.js';
export { AuctionCompletionResult, completeAuction, completeAllExpired, getCompletionHistory } from './complete.js';
export { DeliveryResult, PlayerInventory, deliverAuctionItem, hasInventoryRoom, removeItem } from './deliver.js';
