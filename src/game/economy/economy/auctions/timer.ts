// GAME-ECONOMY-AUCTIONS-R003 — Auction timer tracking
// spec: GAME-ECONOMY-AUCTIONS-R003

import { type Auction, type AuctionStatus } from './create.js';

export interface TimerStatus {
  timeRemaining: number; // seconds
  isExpired: boolean;
  status: AuctionStatus;
  warningLevel: 'none' | 'warning' | 'critical';
}

/**
 * Track the remaining time on an auction.
 * Returns timer status without mutating the auction.
 */
export function getTimerStatus(auction: Auction): TimerStatus {
  const now = Date.now();
  const remainingMs = auction.endTime - now;
  const remainingSeconds = Math.max(0, remainingMs / 1000);

  if (remainingSeconds <= 0) {
    return {
      timeRemaining: 0,
      isExpired: true,
      status: 'expired',
      warningLevel: 'none',
    };
  }

  let warningLevel: TimerStatus['warningLevel'] = 'none';
  if (remainingSeconds <= 10) {
    warningLevel = 'critical';
  } else if (remainingSeconds <= 60) {
    warningLevel = 'warning';
  }

  return {
    timeRemaining: remainingSeconds,
    isExpired: false,
    status: auction.status,
    warningLevel,
  };
}

/**
 * Check all auctions and update expired ones.
 */
export function checkExpiredAuctions(auctions: Map<string, Auction>): void {
  const now = Date.now();
  for (const auction of auctions.values()) {
    if (auction.status !== 'active') continue;
    if (now >= auction.endTime) {
      auction.status = 'expired';
    }
  }
}

/**
 * Check for warnings on active auctions.
 */
export function checkAuctionWarnings(auctions: Map<string, Auction>): Auction[] {
  const warned: Auction[] = [];
  for (const auction of auctions.values()) {
    if (auction.status !== 'active') continue;
    const status = getTimerStatus(auction);
    if (status.warningLevel !== 'none') {
      warned.push(auction);
    }
  }
  return warned;
}

/**
 * Extend an auction's time.
 */
export function extendAuctionTime(
  auction: Auction,
  additionalSeconds: number,
): Auction {
  const newEnd = auction.endTime + (additionalSeconds * 1000);
  auction.endTime = newEnd;
  return auction;
}

/**
 * Cancel an auction before it expires.
 */
export function cancelAuction(auction: Auction): Auction {
  if (auction.status !== 'active') {
    return auction;
  }
  auction.status = 'cancelled';
  return auction;
}
