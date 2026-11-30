// GAME-NPC-SHOPPING-R001 / R002 — Shop visit and browse
import { describe, it, expect, beforeEach } from 'vitest';
import type { ShopItem } from '../../src/npc/base-types.ts';

describe('GAME-NPC-SHOPPING-R001 — Shop visit', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should visit a shop', async () => {
    const { visitShop, getVisit, getAllVisits, abortVisit } =
      await import('../../src/npc/shopping/visit.ts');

    const visit = visitShop('npc-shop', 'shop-1', 100);
    expect(visit.npcId).toBe('npc-shop');
    expect(visit.shopId).toBe('shop-1');
    expect(visit.completed).toBe(false);
    expect(visit.itemsBought).toBe(0);
  });

  it('should return visit by session id', async () => {
    const { visitShop, getVisit, abortVisit } =
      await import('../../src/npc/shopping/visit.ts');

    const visit = visitShop('npc-visit', 'shop-1', 50);
    const fetched = getVisit(visit.sessionId);
    expect(fetched!.npcId).toBe('npc-visit');
    abortVisit(visit.sessionId);
  });

  it('should get all visits', async () => {
    const { visitShop, getAllVisits, abortVisit } =
      await import('../../src/npc/shopping/visit.ts');

    visitShop('npc-a', 'shop-1', 50);
    visitShop('npc-b', 'shop-2', 100);
    expect(getAllVisits()).toHaveLength(2);
    abortVisit(getAllVisits()[0].sessionId);
    abortVisit(getAllVisits()[0].sessionId);
  });

  it('should complete a visit', async () => {
    const { visitShop, completeVisit, getVisit } =
      await import('../../src/npc/shopping/visit.ts');

    const visit = visitShop('npc-complete', 'shop-1', 50);
    completeVisit(visit.sessionId);
    expect(getVisit(visit.sessionId)!.completed).toBe(true);
  });

  it('should return false completing non-existent visit', async () => {
    const { completeVisit } = await import('../../src/npc/shopping/visit.ts');
    expect(completeVisit('nope')).toBe(false);
  });

  it('should abort a visit', async () => {
    const { visitShop, abortVisit, getAllVisits } =
      await import('../../src/npc/shopping/visit.ts');

    const visit = visitShop('npc-abort', 'shop-1', 50);
    abortVisit(visit.sessionId);
    // Visit should be removed
    expect(getAllVisits().find(v => v.sessionId === visit.sessionId)).toBeUndefined();
  });

  it('should create active session', async () => {
    const { visitShop, getActiveSession, abortVisit } =
      await import('../../src/npc/shopping/visit.ts');

    visitShop('npc-sess', 'shop-1', 200);
    const session = getActiveSession('npc-sess');
    expect(session).toBeDefined();
    expect(session!.budget).toBe(200);
    expect(session!.state).toBe('browsing');
    abortVisit(session!.sessionId);
  });

  it('should remove session on complete', async () => {
    const { visitShop, completeVisit, getActiveSession } =
      await import('../../src/npc/shopping/visit.ts');

    visitShop('npc-sess-remove', 'shop-1', 50);
    completeVisit(getActiveSession('npc-sess-remove')!.sessionId);
    expect(getActiveSession('npc-sess-remove')).toBeUndefined();
  });
});

describe('GAME-NPC-SHOPPING-R002 — Shop browsing', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should browse items at a shop', async () => {
    const { visitShop, getActiveSession } = await import('../../src/npc/shopping/visit.ts');
    const { browseItems } = await import('../../src/npc/shopping/browse.ts');

    const shopItems: ShopItem[] = [
      { itemId: 'item-1', name: 'Item 1', price: 10, category: 'misc', stock: 5, maxStock: 10 },
      { itemId: 'item-2', name: 'Item 2', price: 20, category: 'misc', stock: 3, maxStock: 5 },
    ];

    visitShop('npc-browse', 'shop-1', 100);
    const result = browseItems('npc-browse', shopItems, 2);
    expect(result.npcId).toBe('npc-browse');
    expect(result.itemsBrowsed).toBe(2);
    expect(result.sessionActive).toBe(true);
  });

  it('should return zero when no active session', async () => {
    const { browseItems } = await import('../../src/npc/shopping/browse.ts');
    const shopItems: ShopItem[] = [
      { itemId: 'item-1', name: 'Item 1', price: 10, category: 'misc', stock: 5, maxStock: 10 },
    ];

    const result = browseItems('npc-no-sess', shopItems);
    expect(result.sessionActive).toBe(false);
    expect(result.itemsBrowsed).toBe(0);
  });

  it('should respect item count limit', async () => {
    const { visitShop } = await import('../../src/npc/shopping/visit.ts');
    const { browseItems } = await import('../../src/npc/shopping/browse.ts');

    const shopItems: ShopItem[] = [];
    for (let i = 0; i < 10; i++) {
      shopItems.push({ itemId: `item-${i}`, name: `Item ${i}`, price: 10, category: 'misc', stock: 5, maxStock: 10 });
    }

    visitShop('npc-count', 'shop-1', 100);
    const result = browseItems('npc-count', shopItems, 1);
    expect(result.itemsBrowsed).toBe(1);
  });

  it('should set browsing state', async () => {
    const { visitShop, getActiveSession } = await import('../../src/npc/shopping/visit.ts');
    const { browseItems } = await import('../../src/npc/shopping/browse.ts');

    visitShop('npc-state', 'shop-1', 50);
    browseItems('npc-state', [], 1);
    expect(getActiveSession('npc-state')!.state).toBe('browsing');
  });
});
