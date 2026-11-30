// GAME-ECONOMY-AUCTIONS-R004 — Auction completion
// spec: GAME-ECONOMY-AUCTIONS-R004

import { Auction, AuctionStatus, getDefaultConfig } from './create.js';

export interface AuctionCompletionResult {
  success: boolean;
  auctionId: string;
  winner: string | null;
  finalPrice: number;
  reason: string;
}

/**
 * Complete an auction when the timer expires.
 * If there's a highest bidder, the auction sells.
 * Otherwise, the auction fails (no bids).
 */
export function completeAuction(auction: Auction): AuctionCompletionResult {
  // Check status first so we catch already-completed/cancelled/auctions
  if (auction.status !== 'active' && auction.status !== 'expired') {
    return {
      success: false,
      auctionId: auction.id,
      winner: null,
      finalPrice: 0,
      reason: `Auction is ${auction.status}`,
    };
  }

  const now = Date.now();
  if (now < auction.endTime) {
    return {
      success: false,
      auctionId: auction.id,
      winner: null,
      finalPrice: 0,
      reason: 'Auction has not expired yet',
    };
  }

  if (!auction.highestBidder || auction.bids.length === 0) {
    auction.status = 'expired';
    return {
      success: false,
      auctionId: auction.id,
      winner: null,
      finalPrice: 0,
      reason: 'No bids received',
    };
  }

  auction.status = 'completed';

  return {
    success: true,
    auctionId: auction.id,
    winner: auction.highestBidder,
    finalPrice: auction.currentBid,
    reason: 'Auction completed with highest bid',
  };
}

/**
 * Complete all expired auctions in a collection.
 */
export function completeAllExpired(auctions: Map<string, Auction>): AuctionCompletionResult[] {
  const results: AuctionCompletionResult[] = [];

  for (const auction of auctions.values()) {
    if (auction.status !== 'active') continue;
    if (Date.now() >= auction.endTime) {
      const result = completeAuction(auction);
      results.push(result);
    }
  }

  return results;
}

/**
 * Get completion history for an auction.
 */
export function getCompletionHistory(auction: Auction): AuctionCompletionResult {
  if (auction.status === 'completed' && auction.highestBidder) {
    return {
      success: true,
      auctionId: auction.id,
      winner: auction.highestBidder,
      finalPrice: auction.currentBid,
      reason: 'Auction completed successfully',
    };
  }

  return {
    success: false,
    auctionId: auction.id,
    winner: null,
    finalPrice: auction.currentBid,
    reason: `Auction ${auction.status}`,
  };
}
