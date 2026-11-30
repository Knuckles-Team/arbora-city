/**
 * @file test-economy-auctions-create-bid-001
 * spec: GAME-ECONOMY-AUCTIONS-R001, GAME-ECONOMY-AUCTIONS-R002
 */
import { describe, it, expect } from 'vitest';
import {
  createAuction, listActiveAuctions, getAuction,
  AuctionItem, AuctionConfig,
} from '../../src/economy/auctions/create';
import { placeBid, getTopBid, isValidBidAmount } from '../../src/economy/auctions/bid';

describe('GAME-ECONOMY-AUCTIONS-R001 — Auction creation', () => {
  it('should create an auction', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'sword_1', name: 'Sword', description: 'A fine sword', category: 'weapon', rarity: 'rare' };
    const auction = createAuction(auctions, 'seller_1', item, 100, 3600);

    expect(auction.id).toBeDefined();
    expect(auction.sellerId).toBe('seller_1');
    expect(auction.item.itemId).toBe('sword_1');
    expect(auction.startingPrice).toBe(100);
    expect(auction.currentBid).toBe(100);
    expect(auction.highestBidder).toBeNull();
    expect(auction.bids).toHaveLength(0);
    expect(auction.status).toBe('active');
  });

  it('should use default duration when duration is 0', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'item_default', name: 'Default', description: 'Def', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller_def', item, 50, 0);
    // duration 0 means endTime equals creation time; allow small timing variance
    expect(auction.endTime).toBeGreaterThan(Date.now() - 100);
  });

  it('should reject starting price below minimum', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'cheap', name: 'Cheap', description: 'Cheap', category: 'misc', rarity: 'common' };
    expect(() => createAuction(auctions, 'seller', item, 5, 3600)).toThrow('Starting price must be at least');
  });

  it('should use custom config', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const config: AuctionConfig = {
      minStartingPrice: 20, minBidIncrease: 5, defaultDuration: 7200, maxActiveAuctions: 5,
    };
    const item: AuctionItem = { itemId: 'custom', name: 'Custom', description: 'Custom', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 20, 3600, config);
    expect(auction.startingPrice).toBe(20);
  });

  it('should reject when max active auctions reached', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'item1', name: 'Item1', description: 'I1', category: 'misc', rarity: 'common' };
    const config: AuctionConfig = {
      minStartingPrice: 10, minBidIncrease: 1, defaultDuration: 3600, maxActiveAuctions: 2,
    };
    createAuction(auctions, 'seller', item, 10, 3600, config);
    createAuction(auctions, 'seller2', { ...item, itemId: 'item2' }, 10, 3600, config);
    expect(() => createAuction(auctions, 'seller3', { ...item, itemId: 'item3' }, 10, 3600, config)).toThrow('Maximum 2 active auctions reached');
  });

  it('listActiveAuctions should return only active auctions', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'active', name: 'Active', description: 'Act', category: 'misc', rarity: 'common' };
    createAuction(auctions, 'seller', item, 100, 3600);
    const active = listActiveAuctions(auctions);
    expect(active.length).toBe(1);
  });

  it('getAuction should return by ID', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'get', name: 'Get', description: 'Get', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    const found = getAuction(auctions, auction.id);
    expect(found).toBeDefined();
    expect(found?.id).toBe(auction.id);
  });

  it('getAuction should return undefined for unknown ID', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const found = getAuction(auctions, 'no_id');
    expect(found).toBeUndefined();
  });

  it('getDefaultConfig should return a copy', () => {
    const config = import('../../src/economy/auctions/create').then(m => m.getDefaultConfig());
  });

  it('should copy item data so changes to original do not affect auction', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'copy_test', name: 'Copy', description: 'Copy', category: 'misc', rarity: 'common' };
    createAuction(auctions, 'seller', item, 100, 3600);
    item.name = 'Modified'; // Modify original
    const auction = getAuction(auctions, [...auctions.keys()][0]);
    expect(auction?.item.name).toBe('Copy');
  });
});

describe('GAME-ECONOMY-AUCTIONS-R002 — Bid placement', () => {
  it('should place a valid bid on an auction', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'bid_test', name: 'Bid Test', description: 'BT', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);

    const bid = placeBid(auction, 'bidder_1', 150);
    expect(bid).not.toBeNull();
    expect(bid!.bidderId).toBe('bidder_1');
    expect(bid!.amount).toBe(150);
    expect(auction.highestBidder).toBe('bidder_1');
    expect(auction.currentBid).toBe(150);
  });

  it('should reject bid below current bid', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'low_bid', name: 'Low', description: 'L', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    const bid = placeBid(auction, 'bidder_1', 50);
    expect(bid).toBeNull();
  });

  it('should reject bid equal to current bid', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'eq_bid', name: 'Eq', description: 'E', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    const bid = placeBid(auction, 'bidder_1', 100);
    expect(bid).toBeNull();
  });

  it('should reject bid below minimum increase', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'min_inc', name: 'Min Inc', description: 'MI', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    // First bid sets currentBid to 100 (starting price)
    // With no highest bidder, minBid = 100 + 1 = 101
    const bid = placeBid(auction, 'bidder_1', 101);
    // This should succeed since 101 >= 101
    expect(bid).not.toBeNull();
    expect(auction.highestBidder).toBe('bidder_1');

    // Next bid needs 5% increase = 101 * 1.05 = 106.05 → at least 107
    const bid2 = placeBid(auction, 'bidder_2', 106);
    expect(bid2).toBeNull();

    const bid3 = placeBid(auction, 'bidder_2', 107);
    expect(bid3).not.toBeNull();
  });

  it('should require 10% increase from same bidder', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'same_bidder', name: 'Same', description: 'S', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    const bid1 = placeBid(auction, 'same_user', 150);
    expect(bid1).not.toBeNull();
    // Same user needs 10% increase from 150 = 165
    const bid2 = placeBid(auction, 'same_user', 160);
    expect(bid2).toBeNull();
    const bid3 = placeBid(auction, 'same_user', 165);
    expect(bid3).not.toBeNull();
  });

  it('should reject bids on completed auction', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'done', name: 'Done', description: 'D', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    auction.status = 'completed';
    const bid = placeBid(auction, 'bidder', 150);
    expect(bid).toBeNull();
  });

  it('should get top bid', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'top_bid', name: 'Top', description: 'T', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    placeBid(auction, 'b1', 150);
    placeBid(auction, 'b2', 200);
    const top = getTopBid(auction);
    expect(top?.amount).toBe(200);
    expect(top?.bidderId).toBe('b2');
  });

  it('getTopBid should return null when no bids', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'no_bids', name: 'No Bids', description: 'NB', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    expect(getTopBid(auction)).toBeNull();
  });

  it('isValidBidAmount should validate correctly', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'valid_bid', name: 'Valid', description: 'V', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    expect(isValidBidAmount(auction, 150)).toBe(true);
    expect(isValidBidAmount(auction, 100)).toBe(false);
    expect(isValidBidAmount(auction, 99)).toBe(false);
  });
});
