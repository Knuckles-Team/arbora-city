/**
 * @file test-economy-auctions-timer-complete-002
 * spec: GAME-ECONOMY-AUCTIONS-R003, GAME-ECONOMY-AUCTIONS-R004
 */
import { describe, it, expect, vi } from 'vitest';
import { createAuction, AuctionItem } from '../../src/economy/auctions/create';
import { placeBid } from '../../src/economy/auctions/bid';
import {
  getTimerStatus, checkExpiredAuctions, checkAuctionWarnings,
  extendAuctionTime, cancelAuction,
} from '../../src/economy/auctions/timer';
import { completeAuction, completeAllExpired, getCompletionHistory } from '../../src/economy/auctions/complete';

vi.useFakeTimers();

beforeEach(() => {
  vi.setSystemTime(1_000_000_000);
});

describe('GAME-ECONOMY-AUCTIONS-R003 — Auction timer', () => {
  it('should show positive time remaining', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'timer_test', name: 'Timer', description: 'T', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    const status = getTimerStatus(auction);
    expect(status.timeRemaining).toBeGreaterThan(0);
    expect(status.isExpired).toBe(false);
    expect(status.status).toBe('active');
  });

  it('should detect expired auction', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'expired_test', name: 'Expired', description: 'E', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 0);
    vi.advanceTimersByTime(100);
    const status = getTimerStatus(auction);
    expect(status.isExpired).toBe(true);
    expect(status.status).toBe('expired');
    expect(status.timeRemaining).toBe(0);
  });

  it('should show critical warning when under 10 seconds', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'crit_warn', name: 'Crit', description: 'C', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 5);
    const status = getTimerStatus(auction);
    expect(status.warningLevel).toBe('critical');
  });

  it('should show warning when under 60 seconds', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'warn_test', name: 'Warn', description: 'W', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 30);
    const status = getTimerStatus(auction);
    expect(status.warningLevel).toBe('warning');
  });

  it('should show no warning when far from expiry', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'no_warn', name: 'No Warn', description: 'NW', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 7200);
    const status = getTimerStatus(auction);
    expect(status.warningLevel).toBe('none');
  });

  it('checkExpiredAuctions should mark expired auctions', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'chk_exp', name: 'Check Exp', description: 'CE', category: 'misc', rarity: 'common' };
    createAuction(auctions, 'seller', item, 100, 1); // 1 second duration
    vi.advanceTimersByTime(1500); // Advance past 1 second
    checkExpiredAuctions(auctions);
    const auction = auctions.values().next().value;
    expect(auction?.status).toBe('expired');
  });

  it('checkExpiredAuctions should not modify already ended auctions', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'not_end', name: 'Not End', description: 'NE', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    auction.status = 'completed';
    checkExpiredAuctions(auctions);
    expect(auction.status).toBe('completed');
  });

  it('extendAuctionTime should add time', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'extend', name: 'Extend', description: 'Ex', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    const oldEnd = auction.endTime;
    extendAuctionTime(auction, 600);
    expect(auction.endTime).toBeGreaterThan(oldEnd);
  });

  it('cancelAuction should cancel active auctions', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'cancel', name: 'Cancel', description: 'C', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    cancelAuction(auction);
    expect(auction.status).toBe('cancelled');
  });

  it('cancelAuction should not change completed auctions', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'cancel_done', name: 'Cancel Done', description: 'CD', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    auction.status = 'completed';
    cancelAuction(auction);
    expect(auction.status).toBe('completed');
  });

  it('checkAuctionWarnings should return auction when under warning', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'wrn_1', name: 'W1', description: '1', category: 'misc', rarity: 'common' };
    createAuction(auctions, 'seller', item, 100, 30); // Under 60 seconds
    const warned = checkAuctionWarnings(auctions);
    expect(warned.length).toBeGreaterThan(0);
  });
});

describe('GAME-ECONOMY-AUCTIONS-R004 — Auction completion', () => {
  it('should complete an expired auction with bids', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'comp_bid', name: 'Comp Bid', description: 'CB', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 1);
    placeBid(auction, 'bidder_1', 150); // Place bid before advancing time
    vi.advanceTimersByTime(1100); // Advance past 1 second
    const result = completeAuction(auction);
    expect(result.success).toBe(true);
    expect(result.winner).toBe('bidder_1');
    expect(result.finalPrice).toBe(150);
  });

  it('should fail when auction has not expired', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'not_expired', name: 'Not Exp', description: 'NE', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    const result = completeAuction(auction);
    expect(result.success).toBe(false);
    expect(result.reason).toContain('not expired');
  });

  it('should fail when no bids received', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'no_bids', name: 'No Bids', description: 'NB', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 1);
    vi.advanceTimersByTime(1100); // Advance past 1 second
    const result = completeAuction(auction);
    expect(result.success).toBe(false);
    expect(result.reason).toBe('No bids received');
  });

  it('should fail on already completed auction', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'already_comp', name: 'Already', description: 'AC', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 1);
    placeBid(auction, 'bidder', 150); // Place bid before advancing
    vi.advanceTimersByTime(1100);
    completeAuction(auction);
    const result = completeAuction(auction);
    expect(result.success).toBe(false);
    expect(result.reason).toContain('completed');
  });

  it('completeAllExpired should process all expired auctions', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item1: AuctionItem = { itemId: 'all_1', name: 'All1', description: 'A1', category: 'misc', rarity: 'common' };
    const item2: AuctionItem = { itemId: 'all_2', name: 'All2', description: 'A2', category: 'misc', rarity: 'common' };
    const a1 = createAuction(auctions, 'seller1', item1, 100, 1);
    const a2 = createAuction(auctions, 'seller2', item2, 100, 1);
    placeBid(a1, 'b1', 150); // Place bids before advancing
    placeBid(a2, 'b2', 200);
    vi.advanceTimersByTime(1100); // Advance past 1 second
    const results = completeAllExpired(auctions);
    expect(results.length).toBe(2);
    results.forEach(r => expect(r.success).toBe(true));
  });

  it('getCompletionHistory should show completed auction', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'hist_comp', name: 'Hist', description: 'H', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 1);
    placeBid(auction, 'bidder', 150); // Place bid before advancing
    vi.advanceTimersByTime(1100);
    completeAuction(auction);
    const hist = getCompletionHistory(auction);
    expect(hist.success).toBe(true);
    expect(hist.winner).toBe('bidder');
  });

  it('getCompletionHistory should show non-completed auction', () => {
    const auctions = new Map<string, import('../../src/economy/auctions/create').Auction>();
    const item: AuctionItem = { itemId: 'hist_not', name: 'Hist Not', description: 'HN', category: 'misc', rarity: 'common' };
    const auction = createAuction(auctions, 'seller', item, 100, 3600);
    const hist = getCompletionHistory(auction);
    expect(hist.success).toBe(false);
  });
});
