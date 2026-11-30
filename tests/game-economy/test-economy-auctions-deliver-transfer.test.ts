/**
 * @file test-economy-auctions-deliver-transfer-003
 * spec: GAME-ECONOMY-AUCTIONS-R005, GAME-ECONOMY-AUCTIONS-R006
 */
import { describe, it, expect, vi } from 'vitest';
import { createAuction, AuctionItem } from '../../src/economy/auctions/create';
import { placeBid } from '../../src/economy/auctions/bid';
import { completeAuction } from '../../src/economy/auctions/complete';
import { deliverAuctionItem, hasInventoryRoom, removeItem, PlayerInventory } from '../../src/economy/auctions/deliver';
import { transferAuctionMoney, PlayerWallet, type TransferResult } from '../../src/economy/auctions/transfer';

vi.useFakeTimers();

// Helper to create an auction that's ready to complete (bidded and expired)
function createCompletedAuction(item: AuctionItem, durationSeconds = 1) {
  const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
  const auction = createAuction(auctions, 'seller_1', item, 100, durationSeconds);
  placeBid(auction, 'winner_1', 150);
  // Advance time past auction end
  vi.advanceTimersByTime(durationSeconds * 1000 + 100);
  completeAuction(auction);
  return { auction, auctions };
}

describe('GAME-ECONOMY-AUCTIONS-R005 — Auction delivery', () => {
  it('should deliver an auction item to the winner', () => {
    const item: AuctionItem = { itemId: 'deliver_item', name: 'Deliver Item', description: 'DI', category: 'misc', rarity: 'rare' };
    const { auction } = createCompletedAuction(item);

    const inventory: PlayerInventory = {
      playerId: 'winner_1', items: new Map(), capacity: 5,
    };
    const result = deliverAuctionItem(auction, inventory);
    expect(result.delivered).toBe(true);
    expect(result.itemId).toBe('deliver_item');
    expect(inventory.items.size).toBe(1);
  });

  it('should fail delivery when auction not completed', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'not_done', name: 'Not Done', description: 'ND', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    placeBid(auction, 'winner_1', 150);
    // Don't advance time, don't complete
    const inventory: PlayerInventory = { playerId: 'buyer', items: new Map(), capacity: 5 };
    const result = deliverAuctionItem(auction, inventory);
    expect(result.delivered).toBe(false);
    expect(result.reason).toContain('not been completed');
  });

  it('should fail delivery when no winner', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'no_winner', name: 'No Winner', description: 'NW', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 0);
    // Don't place any bids
    const inventory: PlayerInventory = { playerId: 'buyer', items: new Map(), capacity: 5 };
    // Complete the auction (expired with no bids -> status = 'expired')
    vi.advanceTimersByTime(100);
    completeAuction(auction);
    const result = deliverAuctionItem(auction, inventory);
    expect(result.delivered).toBe(false);
    expect(result.reason).toBe('No winner to receive item');
  });

  it('should fail delivery when inventory belongs to wrong player', () => {
    const item: AuctionItem = { itemId: 'wrong_player', name: 'Wrong', description: 'WP', category: 'misc', rarity: 'common' };
    const { auction } = createCompletedAuction(item);
    const inventory: PlayerInventory = { playerId: 'not_winner', items: new Map(), capacity: 5 };
    const result = deliverAuctionItem(auction, inventory);
    expect(result.delivered).toBe(false);
    expect(result.reason).toBe('Inventory does not belong to winner');
  });

  it('should fail delivery when inventory is full', () => {
    const item: AuctionItem = { itemId: 'full_inv', name: 'Full Inv', description: 'FI', category: 'misc', rarity: 'common' };
    const { auction } = createCompletedAuction(item);
    const inventory: PlayerInventory = {
      playerId: 'winner_1',
      items: new Map([['a', {} as any], ['b', {} as any]]),
      capacity: 2,
    };
    const result = deliverAuctionItem(auction, inventory);
    expect(result.delivered).toBe(false);
    expect(result.reason).toBe('Inventory is full');
  });

  it('hasInventoryRoom should check correctly', () => {
    const item: AuctionItem = { itemId: 'room_check', name: 'Room', description: 'RC', category: 'misc', rarity: 'common' };
    const { auction } = createCompletedAuction(item);

    const fullInv: PlayerInventory = {
      playerId: 'winner_1', items: new Map([['a', {} as any]]), capacity: 1,
    };
    expect(hasInventoryRoom(fullInv, auction)).toBe(false);

    const emptyInv: PlayerInventory = {
      playerId: 'winner_1', items: new Map(), capacity: 5,
    };
    expect(hasInventoryRoom(emptyInv, auction)).toBe(true);
  });

  it('removeItem should remove item from inventory', () => {
    const inventory: PlayerInventory = {
      playerId: 'player',
      items: new Map([['item_1', { itemId: 'item_1' } as any], ['item_2', { itemId: 'item_2' } as any]]),
      capacity: 5,
    };
    expect(removeItem(inventory, 'item_1')).toBe(true);
    expect(inventory.items.size).toBe(1);
    expect(removeItem(inventory, 'nonexistent')).toBe(false);
  });
});

describe('GAME-ECONOMY-AUCTIONS-R006 — Transfer auction money', () => {
  it('should transfer money from winner to seller', () => {
    const item: AuctionItem = { itemId: 'transfer_item', name: 'Transfer', description: 'TF', category: 'misc', rarity: 'common' };
    const { auction } = createCompletedAuction(item);

    const winner: PlayerWallet = { playerId: 'winner_1', balance: 1000, transactionHistory: [] };
    const seller: PlayerWallet = { playerId: 'seller_1', balance: 0, transactionHistory: [] };

    const result = transferAuctionMoney(winner, seller, auction);
    expect(result.success).toBe(true);
    expect(result.amount).toBe(150);
    expect(result.transactionId).toBeDefined();
    expect(winner.balance).toBe(850);
    expect(seller.balance).toBe(150);
  });

  it('should fail when auction not completed', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'not_comp', name: 'Not Comp', description: 'NC', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    placeBid(auction, 'buyer_1', 150);
    // Don't advance time, don't complete
    const winner: PlayerWallet = { playerId: 'buyer_1', balance: 1000, transactionHistory: [] };
    const seller: PlayerWallet = { playerId: 'seller', balance: 0, transactionHistory: [] };
    const result = transferAuctionMoney(winner, seller, auction);
    expect(result.success).toBe(false);
    expect(result.reason).toBe('Auction not completed');
  });

  it('should fail when no winner', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'no_win', name: 'No Win', description: 'NW', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 0);
    // Don't place any bids
    vi.advanceTimersByTime(100);
    completeAuction(auction);
    const winner: PlayerWallet = { playerId: 'buyer', balance: 1000, transactionHistory: [] };
    const seller: PlayerWallet = { playerId: 'seller', balance: 0, transactionHistory: [] };
    const result = transferAuctionMoney(winner, seller, auction);
    expect(result.success).toBe(false);
    expect(result.reason).toBe('No winner');
  });

  it('should fail when wrong winner', () => {
    const item: AuctionItem = { itemId: 'wrong_win', name: 'Wrong Win', description: 'WW', category: 'misc', rarity: 'common' };
    const { auction } = createCompletedAuction(item);
    const wrongWinner: PlayerWallet = { playerId: 'not_winner', balance: 1000, transactionHistory: [] };
    const seller: PlayerWallet = { playerId: 'seller_1', balance: 0, transactionHistory: [] };
    const result = transferAuctionMoney(wrongWinner, seller, auction);
    expect(result.success).toBe(false);
    expect(result.reason).toBe('Not the winning player');
  });

  it('should fail when wrong seller', () => {
    const item: AuctionItem = { itemId: 'wrong_seller', name: 'Wrong Seller', description: 'WS', category: 'misc', rarity: 'common' };
    const { auction } = createCompletedAuction(item);
    const winner: PlayerWallet = { playerId: 'winner_1', balance: 1000, transactionHistory: [] };
    const wrongSeller: PlayerWallet = { playerId: 'not_seller', balance: 0, transactionHistory: [] };
    const result = transferAuctionMoney(winner, wrongSeller, auction);
    expect(result.success).toBe(false);
    expect(result.reason).toBe('Not the seller');
  });

  it('should fail with insufficient balance', () => {
    const item: AuctionItem = { itemId: 'insuf_bal', name: 'Insuf Bal', description: 'IB', category: 'misc', rarity: 'common' };
    const { auction } = createCompletedAuction(item);
    const winner: PlayerWallet = { playerId: 'winner_1', balance: 100, transactionHistory: [] };
    const seller: PlayerWallet = { playerId: 'seller_1', balance: 0, transactionHistory: [] };
    const result = transferAuctionMoney(winner, seller, auction);
    expect(result.success).toBe(false);
    expect(result.reason).toBe('Insufficient balance');
  });

  it('should create transaction records', () => {
    const item: AuctionItem = { itemId: 'tx_records', name: 'TX Records', description: 'TR', category: 'misc', rarity: 'common' };
    const { auction } = createCompletedAuction(item);
    const winner: PlayerWallet = { playerId: 'winner_1', balance: 1000, transactionHistory: [] };
    const seller: PlayerWallet = { playerId: 'seller_1', balance: 0, transactionHistory: [] };
    transferAuctionMoney(winner, seller, auction);
    expect(winner.transactionHistory.length).toBe(1);
    expect(seller.transactionHistory.length).toBe(1);
    expect(winner.transactionHistory[0].type).toBe('withdrawal');
    expect(seller.transactionHistory[0].type).toBe('deposit');
  });
});
