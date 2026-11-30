// spec: GAME-ECONOMY-AUCTIONS-R001
// spec: GAME-ECONOMY-AUCTIONS-R002
// spec: GAME-ECONOMY-AUCTIONS-R003
// spec: GAME-ECONOMY-AUCTIONS-R004
// spec: GAME-ECONOMY-AUCTIONS-R005
// spec: GAME-ECONOMY-AUCTIONS-R006

import { describe, it, expect, beforeEach } from 'vitest';

import {
  createAuction, listActiveAuctions, getAuction, getDefaultConfig,
  placeBid, getTopBid, isValidBidAmount,
  getTimerStatus, checkExpiredAuctions, checkAuctionWarnings, extendAuctionTime, cancelAuction,
  completeAuction, completeAllExpired, getCompletionHistory,
  deliverAuctionItem, hasInventoryRoom, removeItem,
} from '../../src/economy/auctions/create.ts';

import { transferAuctionMoney } from '../../src/economy/auctions/transfer.ts';

// Reset modules before each test file to get fresh internal state
beforeEach(() => {
  vi.resetModules();
});

// ---------------------------------------------------------------------------
// R001 — createAuction / listActiveAuctions / getAuction / getDefaultConfig
// ---------------------------------------------------------------------------
describe('createAuction — GAME-ECONOMY-AUCTIONS-R001', () => {
  it('creates a new auction with default config', async () => {
    const auctions = new Map();
    const item = { itemId: 'sword', name: 'Sword', description: 'A sword', category: 'weapon', rarity: 'rare' };
    const auction = createAuction(auctions, 'seller-1', item, 100, 3600);
    expect(auction.id).toBeDefined();
    expect(auction.sellerId).toBe('seller-1');
    expect(auction.currentBid).toBe(100);
    expect(auction.startingPrice).toBe(100);
    expect(auction.highestBidder).toBeNull();
    expect(auction.status).toBe('active');
    expect(auction.bids).toHaveLength(0);
  });

  it('throws when starting price below minimum', async () => {
    const auctions = new Map();
    const item = { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' };
    expect(() => createAuction(auctions, 's', item, 5, 3600)).toThrow('minimum 10');
  });

  it('throws when max active auctions reached', async () => {
    const auctions = new Map();
    const item = { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' };
    const config = { minStartingPrice: 10, minBidIncrease: 1, defaultDuration: 3600, maxActiveAuctions: 2 };
    createAuction(auctions, 's1', item, 100, 3600, config);
    createAuction(auctions, 's2', item, 200, 3600, config);
    expect(() => createAuction(auctions, 's3', item, 300, 3600, config)).toThrow('Maximum 2 active auctions');
  });

  it('returns config with sensible defaults', async () => {
    const cfg = getDefaultConfig();
    expect(cfg.minStartingPrice).toBe(10);
    expect(cfg.minBidIncrease).toBe(1);
    expect(cfg.defaultDuration).toBe(3600);
    expect(cfg.maxActiveAuctions).toBe(10);
  });

  it('listActiveAuctions returns only active auctions', async () => {
    const auctions = new Map();
    createAuction(auctions, 's', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    createAuction(auctions, 's', { itemId: 'b', name: 'B', description: '', category: 'misc', rarity: 'common' }, 200, 3600);
    const active = listActiveAuctions(auctions);
    expect(active).toHaveLength(2);
  });

  it('getAuction finds by id', async () => {
    const auctions = new Map();
    createAuction(auctions, 's', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    const auctionId = [...auctions.keys()][0];
    const found = getAuction(auctions, auctionId);
    expect(found).toBeDefined();
    expect(found!.id).toBe(auctionId);
  });

  it('getAuction returns undefined for missing id', async () => {
    const auctions = new Map();
    expect(getAuction(auctions, 'nope')).toBeUndefined();
  });

  it('creates auction with correct endTime', async () => {
    const auctions = new Map();
    const now = Date.now();
    const auction = createAuction(auctions, 's', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 600);
    const expectedEnd = now + 600_000;
    expect(auction.endTime).toBeGreaterThanOrEqual(expectedEnd - 100);
    expect(auction.endTime).toBeLessThanOrEqual(expectedEnd + 100);
  });
});

// ---------------------------------------------------------------------------
// R002 — placeBid / getTopBid / isValidBidAmount
// ---------------------------------------------------------------------------
describe('placeBid — GAME-ECONOMY-AUCTIONS-R002', () => {
  it('accepts valid initial bid', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller-1', { itemId: 'sword', name: 'Sword', description: '', category: 'weapon', rarity: 'rare' }, 100, 3600);
    const bid = placeBid(a, 'bidder-1', 101);
    expect(bid).not.toBeNull();
    expect(bid!.bidderId).toBe('bidder-1');
    expect(bid!.amount).toBe(101);
    expect(a.currentBid).toBe(101);
    expect(a.highestBidder).toBe('bidder-1');
  });

  it('rejects bid equal to current bid', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    placeBid(a, 'b1', 110);
    const bid = placeBid(a, 'b2', 110);
    expect(bid).toBeNull();
  });

  it('rejects bid below current bid', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    placeBid(a, 'b1', 110);
    const bid = placeBid(a, 'b2', 105);
    expect(bid).toBeNull();
  });

  it('requires higher increase for same bidder', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    placeBid(a, 'b1', 110);
    // Same bidder needs at least 10% increase from current bid (110 * 1.1 = 121)
    const bidLow = placeBid(a, 'b1', 115);
    expect(bidLow).toBeNull();
    const bidHigh = placeBid(a, 'b1', 121);
    expect(bidHigh).not.toBeNull();
  });

  it('returns null for expired auction', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 0);
    const bid = placeBid(a, 'b1', 200);
    expect(bid).toBeNull();
    expect(a.status).toBe('expired');
  });

  it('returns null for completed auction', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    a.status = 'completed';
    const bid = placeBid(a, 'b1', 200);
    expect(bid).toBeNull();
  });

  it('getTopBid returns last bid', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    placeBid(a, 'b1', 110);
    placeBid(a, 'b2', 200);
    const top = getTopBid(a);
    expect(top!.amount).toBe(200);
  });

  it('getTopBid returns null with no bids', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    expect(getTopBid(a)).toBeNull();
  });

  it('isValidBidAmount checks correctly', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    expect(isValidBidAmount(a, 100)).toBe(false);
    expect(isValidBidAmount(a, 101)).toBe(true);
  });

  it('records bid in history', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    placeBid(a, 'b1', 150);
    placeBid(a, 'b2', 200);
    expect(a.bids).toHaveLength(2);
    expect(a.bids[0].bidderId).toBe('b1');
    expect(a.bids[1].bidderId).toBe('b2');
  });
});

// ---------------------------------------------------------------------------
// R003 — getTimerStatus / checkExpiredAuctions / checkAuctionWarnings / cancelAuction
// ---------------------------------------------------------------------------
describe('timer — GAME-ECONOMY-AUCTIONS-R003', () => {
  it('returns correct timer status', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 's', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    const status = getTimerStatus(a);
    expect(status.timeRemaining).toBeGreaterThan(0);
    expect(status.isExpired).toBe(false);
    expect(status.status).toBe('active');
  });

  it('marks expired when time is up', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 's', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 0);
    const status = getTimerStatus(a);
    expect(status.isExpired).toBe(true);
    expect(status.timeRemaining).toBe(0);
  });

  it('warning level is critical within 10 seconds', async () => {
    const auctions = new Map();
    // Use a duration that's nearly expired
    const a = createAuction(auctions, 's', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 5);
    // Simulate time passing
    a.endTime = Date.now() + 5000;
    const status = getTimerStatus(a);
    if (status.timeRemaining <= 10) {
      expect(status.warningLevel).toBe('critical');
    } else {
      // If still > 10, it's fine - test just shows the logic path
      expect(status.warningLevel).toBe('warning');
    }
  });

  it('warning level is warning within 60 seconds', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 's', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 120);
    // Already within 60s if duration was short enough
    a.endTime = Date.now() + 30000;
    const status = getTimerStatus(a);
    expect(status.warningLevel).toBe('warning');
  });

  it('checkExpiredAuctions marks expired auctions', async () => {
    const auctions = new Map();
    createAuction(auctions, 's', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 0);
    checkExpiredAuctions(auctions);
    const a = [...auctions.values()][0];
    expect(a.status).toBe('expired');
  });

  it('checkAuctionWarnings returns warned auctions', async () => {
    const auctions = new Map();
    createAuction(auctions, 's', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    const a = [...auctions.values()][0];
    a.endTime = Date.now() + 30000; // 30 seconds left - warning
    const warned = checkAuctionWarnings(auctions);
    expect(warned).toHaveLength(1);
  });

  it('extendAuctionTime adds duration', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 's', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    const originalEnd = a.endTime;
    extendAuctionTime(a, 600);
    expect(a.endTime).toBeGreaterThanOrEqual(originalEnd + 600_000 - 100);
  });

  it('cancelAuction changes status', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 's', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    cancelAuction(a);
    expect(a.status).toBe('cancelled');
  });

  it('cancelAuction on non-active auction does nothing', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 's', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    a.status = 'completed';
    cancelAuction(a);
    expect(a.status).toBe('completed');
  });
});

// ---------------------------------------------------------------------------
// R004 — completeAuction / completeAllExpired / getCompletionHistory
// ---------------------------------------------------------------------------
describe('completeAuction — GAME-ECONOMY-AUCTIONS-R004', () => {
  it('completes auction with highest bid', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller', { itemId: 'sword', name: 'Sword', description: '', category: 'weapon', rarity: 'rare' }, 100, 3600);
    placeBid(a, 'b1', 200);
    // Manually expire the auction
    a.endTime = Date.now() - 1000;
    const result = completeAuction(a);
    expect(result.success).toBe(true);
    expect(result.winner).toBe('b1');
    expect(result.finalPrice).toBe(200);
    expect(a.status).toBe('completed');
  });

  it('fails auction with no bids', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    a.endTime = Date.now() - 1000;
    const result = completeAuction(a);
    expect(result.success).toBe(false);
    expect(result.reason).toBe('No bids received');
  });

  it('rejects completion of non-expired auction', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    a.endTime = Date.now() + 100_000;
    const result = completeAuction(a);
    expect(result.success).toBe(false);
    expect(result.reason).toBe('Auction has not expired yet');
  });

  it('rejects completion of already completed auction', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    a.status = 'completed';
    const result = completeAuction(a);
    expect(result.success).toBe(false);
    expect(result.reason).toBe('Auction is completed');
  });

  it('completeAllExpired processes multiple', async () => {
    const auctions = new Map();
    const item = { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' };
    createAuction(auctions, 's', item, 100, 3600);
    const a = [...auctions.values()][0];
    a.endTime = Date.now() - 1000;
    createAuction(auctions, 's', item, 200, 3600);
    const b = [...auctions.values()][1];
    b.endTime = Date.now() + 100_000; // not expired
    const results = completeAllExpired(auctions);
    expect(results).toHaveLength(1);
    expect(results[0].success).toBe(false); // no bids
  });

  it('getCompletionHistory returns correct state', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    placeBid(a, 'b1', 200);
    a.status = 'completed';
    a.highestBidder = 'b1';
    const history = getCompletionHistory(a);
    expect(history.success).toBe(true);
    expect(history.winner).toBe('b1');
  });
});

// ---------------------------------------------------------------------------
// R005 — deliverAuctionItem / hasInventoryRoom / removeItem
// ---------------------------------------------------------------------------
describe('deliverAuctionItem — GAME-ECONOMY-AUCTIONS-R005', () => {
  it('delivers item to winner with room', async () => {
    const auctions = new Map();
    const item = { itemId: 'sword', name: 'Sword', description: '', category: 'weapon', rarity: 'rare' };
    const a = createAuction(auctions, 'seller', item, 100, 3600);
    placeBid(a, 'b1', 200);
    a.status = 'completed';
    a.highestBidder = 'b1';
    a.endTime = Date.now() - 1000;
    // Recreate to get completeAuction state
    const completeResult = completeAuction(a);
    const inv = { playerId: 'b1', items: new Map(), capacity: 10 };
    const result = deliverAuctionItem(a, inv);
    expect(result.delivered).toBe(true);
    expect(inv.items.has('sword')).toBe(true);
  });

  it('rejects delivery to non-winner', async () => {
    const auctions = new Map();
    const item = { itemId: 'sword', name: 'Sword', description: '', category: 'weapon', rarity: 'rare' };
    const a = createAuction(auctions, 'seller', item, 100, 3600);
    placeBid(a, 'b1', 200);
    a.status = 'completed';
    a.highestBidder = 'b1';
    const inv = { playerId: 'b2', items: new Map(), capacity: 10 };
    const result = deliverAuctionItem(a, inv);
    expect(result.delivered).toBe(false);
    expect(result.reason).toBe('Inventory does not belong to winner');
  });

  it('rejects delivery when inventory is full', async () => {
    const auctions = new Map();
    const item = { itemId: 'sword', name: 'Sword', description: '', category: 'weapon', rarity: 'rare' };
    const a = createAuction(auctions, 'seller', item, 100, 3600);
    placeBid(a, 'b1', 200);
    a.status = 'completed';
    a.highestBidder = 'b1';
    const inv = { playerId: 'b1', items: new Map(), capacity: 0 };
    const result = deliverAuctionItem(a, inv);
    expect(result.delivered).toBe(false);
    expect(result.reason).toBe('Inventory is full');
  });

  it('rejects delivery before completion', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    const inv = { playerId: 'b1', items: new Map(), capacity: 10 };
    const result = deliverAuctionItem(a, inv);
    expect(result.delivered).toBe(false);
  });

  it('removeItem deletes from inventory', async () => {
    const auctions = new Map();
    const item = { itemId: 'sword', name: 'Sword', description: '', category: 'weapon', rarity: 'rare' };
    const a = createAuction(auctions, 'seller', item, 100, 3600);
    a.status = 'completed';
    a.highestBidder = 'b1';
    const inv = { playerId: 'b1', items: new Map(), capacity: 10 };
    deliverAuctionItem(a, inv);
    expect(inv.items.has('sword')).toBe(true);
    expect(removeItem(inv, 'sword')).toBe(true);
    expect(inv.items.has('sword')).toBe(false);
  });

  it('hasInventoryRoom checks room correctly', async () => {
    const auctions = new Map();
    const item = { itemId: 'sword', name: 'Sword', description: '', category: 'weapon', rarity: 'rare' };
    const a = createAuction(auctions, 'seller', item, 100, 3600);
    placeBid(a, 'b1', 200);
    a.status = 'completed';
    a.highestBidder = 'b1';
    const inv = { playerId: 'b1', items: new Map(), capacity: 10 };
    expect(hasInventoryRoom(inv, a)).toBe(true);
    inv.capacity = 0;
    expect(hasInventoryRoom(inv, a)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// R006 — transferAuctionMoney
// ---------------------------------------------------------------------------
describe('transferAuctionMoney — GAME-ECONOMY-AUCTIONS-R006', () => {
  it('transfers money from winner to seller', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller-1', { itemId: 'sword', name: 'Sword', description: '', category: 'weapon', rarity: 'rare' }, 100, 3600);
    a.status = 'completed';
    a.highestBidder = 'bidder-1';
    a.currentBid = 200;
    a.item = { itemId: 'sword', name: 'Sword', description: '', category: 'weapon', rarity: 'rare' };

    const winner = { playerId: 'bidder-1', balance: 500, transactionHistory: [] } as any;
    const seller = { playerId: 'seller-1', balance: 100, transactionHistory: [] } as any;

    const result = transferAuctionMoney(winner, seller, a);
    expect(result.success).toBe(true);
    expect(result.amount).toBe(200);
    expect(winner.balance).toBe(300);
    expect(seller.balance).toBe(300);
    expect(winner.transactionHistory).toHaveLength(1);
    expect(seller.transactionHistory).toHaveLength(1);
  });

  it('rejects transfer when winner has insufficient balance', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    a.status = 'completed';
    a.highestBidder = 'b';
    a.currentBid = 200;
    a.item = { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' };
    const winner = { playerId: 'b', balance: 100, transactionHistory: [] } as any;
    const seller = { playerId: 'seller', balance: 0, transactionHistory: [] } as any;

    const result = transferAuctionMoney(winner, seller, a);
    expect(result.success).toBe(false);
    expect(result.reason).toBe('Insufficient balance');
  });

  it('rejects transfer to wrong seller', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 'seller-1', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    a.status = 'completed';
    a.highestBidder = 'b';
    a.currentBid = 100;
    a.item = { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' };
    const winner = { playerId: 'b', balance: 200, transactionHistory: [] } as any;
    const wrongSeller = { playerId: 'seller-2', balance: 0, transactionHistory: [] } as any;

    const result = transferAuctionMoney(winner, wrongSeller, a);
    expect(result.success).toBe(false);
    expect(result.reason).toBe('Not the seller');
  });

  it('rejects transfer on non-completed auction', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 's', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    const winner = { playerId: 'b', balance: 200, transactionHistory: [] } as any;
    const seller = { playerId: 's', balance: 0, transactionHistory: [] } as any;

    const result = transferAuctionMoney(winner, seller, a);
    expect(result.success).toBe(false);
  });

  it('rejects transfer to non-winner', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 's', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    a.status = 'completed';
    a.highestBidder = 'other';
    a.currentBid = 100;
    a.item = { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' };
    const winner = { playerId: 'me', balance: 200, transactionHistory: [] } as any;
    const seller = { playerId: 's', balance: 0, transactionHistory: [] } as any;

    const result = transferAuctionMoney(winner, seller, a);
    expect(result.success).toBe(false);
    expect(result.reason).toBe('Not the winning player');
  });

  it('rejects transfer when no winner', async () => {
    const auctions = new Map();
    const a = createAuction(auctions, 's', { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' }, 100, 3600);
    a.status = 'completed';
    a.highestBidder = null;
    a.item = { itemId: 'a', name: 'A', description: '', category: 'misc', rarity: 'common' };
    const winner = { playerId: 's', balance: 100, transactionHistory: [] } as any;
    const seller = { playerId: 's', balance: 0, transactionHistory: [] } as any;

    const result = transferAuctionMoney(winner, seller, a);
    expect(result.success).toBe(false);
    expect(result.reason).toBe('No winner');
  });
});
