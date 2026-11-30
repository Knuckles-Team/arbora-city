import { describe, it, expect, beforeEach } from 'vitest';
import { buyItem, buyAll } from '../../src/npc/shopping/buy';
import { visitShop, getActiveSession } from '../../src/npc/shopping/visit';
import { spendMoney, setBalance, getBalance } from '../../src/npc/shopping/spend';

describe('GAME-NPC-SHOPPING-R003 — buyItem', () => {
  beforeEach(() => {
    setBalance('npc-buy-1', 100);
    setBalance('npc-buy-2', 100);
  });

  it('should successfully buy an item when there is an active session and sufficient funds', () => {
    visitShop('npc-buy-1', 'shop-general', 100);
    setBalance('npc-buy-1', 100);

    const result = buyItem('npc-buy-1', 'sword', 50);
    expect(result.successful).toBe(true);
    expect(result.npcId).toBe('npc-buy-1');
    expect(result.itemId).toBe('sword');
    expect(result.price).toBe(50);
    expect(result.reason).toBeUndefined();

    const session = getActiveSession('npc-buy-1');
    expect(session!.currentStep).toBe(1);
  });

  it('should fail when there is no active session', () => {
    const result = buyItem('npc-no-session', 'sword', 50);
    expect(result.successful).toBe(false);
    expect(result.reason).toBe('no_active_session');
  });

  it('should fail when the NPC does not have sufficient funds', () => {
    visitShop('npc-buy-2', 'shop-general', 20);
    setBalance('npc-buy-2', 20);

    const result = buyItem('npc-buy-2', 'expensive-sword', 50);
    expect(result.successful).toBe(false);
    expect(result.reason).toBe('insufficient_funds');
  });

  it('should allow multiple purchases within budget', () => {
    visitShop('npc-buy-1', 'shop-general', 100);
    setBalance('npc-buy-1', 100);

    const r1 = buyItem('npc-buy-1', 'item-a', 30);
    const r2 = buyItem('npc-buy-1', 'item-b', 40);
    expect(r1.successful).toBe(true);
    expect(r2.successful).toBe(true);
    expect(getBalance('npc-buy-1')).toBe(30);
  });

  it('should exhaust budget on a final purchase', () => {
    visitShop('npc-buy-1', 'shop-general', 100);
    setBalance('npc-buy-1', 100);

    buyItem('npc-buy-1', 'item', 100);
    expect(getBalance('npc-buy-1')).toBe(0);
  });

  it('should increment currentStep on each successful purchase', () => {
    visitShop('npc-buy-1', 'shop-general', 200);
    setBalance('npc-buy-1', 200);

    buyItem('npc-buy-1', 'item-a', 50);
    buyItem('npc-buy-1', 'item-b', 50);
    buyItem('npc-buy-1', 'item-c', 50);

    const session = getActiveSession('npc-buy-1');
    expect(session!.currentStep).toBe(3);
  });
});

describe('GAME-NPC-SHOPPING-R003 — buyAll', () => {
  it('should buy multiple items at once', () => {
    visitShop('npc-buy-1', 'shop-general', 200);
    setBalance('npc-buy-1', 200);

    const items = [
      { itemId: 'a', price: 50 },
      { itemId: 'b', price: 60 },
      { itemId: 'c', price: 70 },
    ];

    const results = buyAll('npc-buy-1', items);
    expect(results).toHaveLength(3);
    for (const r of results) {
      expect(r.successful).toBe(true);
    }
  });

  it('should stop at first failure when budget insufficient', () => {
    visitShop('npc-buy-1', 'shop-general', 100);
    setBalance('npc-buy-1', 100);

    const results = buyAll('npc-buy-1', [
      { itemId: 'a', price: 30 },
      { itemId: 'b', price: 40 },
      { itemId: 'c', price: 60 }, // This will fail
    ]);

    expect(results[0].successful).toBe(true);
    expect(results[1].successful).toBe(true);
    expect(results[2].successful).toBe(false);
    expect(['insufficient_funds', 'spend_failed']).toContain(results[2].reason);
  });

  it('should return failure for all items when no active session', () => {
    const results = buyAll('npc-no-session', [
      { itemId: 'x', price: 10 },
      { itemId: 'y', price: 20 },
    ]);

    for (const r of results) {
      expect(r.successful).toBe(false);
      expect(r.reason).toBe('no_active_session');
    }
  });

  it('should return correct npcId and itemId on each result', () => {
    visitShop('npc-buy-1', 'shop-general', 100);
    setBalance('npc-buy-1', 100);

    const results = buyAll('npc-buy-1', [
      { itemId: 'first', price: 10 },
    ]);

    expect(results[0].npcId).toBe('npc-buy-1');
    expect(results[0].itemId).toBe('first');
    expect(results[0].price).toBe(10);
  });
});
