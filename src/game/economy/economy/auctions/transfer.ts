// GAME-ECONOMY-AUCTIONS-R006 — Transfer auction money to seller
// spec: GAME-ECONOMY-AUCTIONS-R006

import { type Auction } from './create.js';

export interface PlayerWallet {
  playerId: string;
  balance: number;
  transactionHistory: AuctionTransaction[];
}

export interface AuctionTransaction {
  id: string;
  type: 'deposit' | 'withdrawal' | 'transfer';
  amount: number;
  fromId: string;
  toId: string;
  auctionId: string;
  timestamp: number;
  description: string;
}

/**
 * Transfer auction money from the winner to the seller.
 * The system deducts from the winner's balance and credits the seller.
 */
export function transferAuctionMoney(
  winner: PlayerWallet,
  seller: PlayerWallet,
  auction: Auction,
): TransferResult {
  if (auction.status !== 'completed') {
    return { success: false, reason: 'Auction not completed' };
  }

  if (!auction.highestBidder) {
    return { success: false, reason: 'No winner' };
  }

  if (auction.highestBidder !== winner.playerId) {
    return { success: false, reason: 'Not the winning player' };
  }

  if (seller.playerId !== auction.sellerId) {
    return { success: false, reason: 'Not the seller' };
  }

  if (winner.balance < auction.currentBid) {
    return { success: false, reason: 'Insufficient balance' };
  }

  const transactionId = `tx_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

  // Deduct from winner
  winner.balance -= auction.currentBid;
  winner.transactionHistory.push({
    id: transactionId,
    type: 'withdrawal',
    amount: auction.currentBid,
    fromId: winner.playerId,
    toId: seller.playerId,
    auctionId: auction.id,
    timestamp: Date.now(),
    description: `Auction payment for ${auction.item.name}`,
  });

  // Credit to seller
  seller.balance += auction.currentBid;
  seller.transactionHistory.push({
    id: transactionId,
    type: 'deposit',
    amount: auction.currentBid,
    fromId: winner.playerId,
    toId: seller.playerId,
    auctionId: auction.id,
    timestamp: Date.now(),
    description: `Auction proceeds from ${auction.item.name}`,
  });

  return {
    success: true,
    amount: auction.currentBid,
    transactionId,
    reason: 'Transfer completed successfully',
  };
}

export interface TransferResult {
  success: boolean;
  amount?: number;
  transactionId?: string;
  reason: string;
}
