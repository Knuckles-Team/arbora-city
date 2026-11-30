// GAME-ECONOMY-AUCTIONS-R002 — Bid placement on auctions
// spec: GAME-ECONOMY-AUCTIONS-R002

import { Auction, AuctionBid, getDefaultConfig } from './create.js';

/**
 * Place a bid on an auction item.
 * The bid must exceed the current bid by at least the minimum increase.
 */
export function placeBid(
  auction: Auction,
  bidderId: string,
  amount: number,
): AuctionBid | null {
  if (auction.status !== 'active') {
    return null;
  }

  if (Date.now() >= auction.endTime) {
    auction.status = 'expired';
    return null;
  }

  const cfg = getDefaultConfig();
  if (amount <= auction.currentBid) {
    return null;
  }

  const minBid = auction.currentBid + (auction.highestBidder === null ? cfg.minBidIncrease : auction.currentBid * 0.05);
  if (amount < minBid) {
    return null;
  }

  if (auction.highestBidder === bidderId) {
    // Same bidder: require a meaningful increase (at least 10%)
    const requiredIncrease = Math.round(auction.currentBid * 1.1 * 100) / 100;
    if (amount < requiredIncrease) {
      return null;
    }
  }

  const bid: AuctionBid = {
    bidderId,
    amount,
    timestamp: Date.now(),
  };

  auction.bids.push(bid);
  auction.currentBid = amount;
  auction.highestBidder = bidderId;

  return bid;
}

/**
 * Get the current top bid for an auction.
 */
export function getTopBid(auction: Auction): AuctionBid | null {
  if (auction.bids.length === 0) return null;
  return auction.bids[auction.bids.length - 1];
}

/**
 * Check if a bid amount is valid for an auction.
 */
export function isValidBidAmount(auction: Auction, amount: number): boolean {
  if (auction.status !== 'active') return false;
  if (Date.now() >= auction.endTime) return false;

  const minBid = auction.currentBid + (auction.highestBidder === null ? getDefaultConfig().minBidIncrease : auction.currentBid * 0.05);
  return amount > auction.currentBid && amount >= minBid;
}
