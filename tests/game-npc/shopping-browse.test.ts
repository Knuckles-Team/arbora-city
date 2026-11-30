import { describe, it, expect, beforeEach } from 'vitest';
import { browseItems, browseRandomCount } from '../../src/npc/shopping/browse';
import { visitShop, getActiveSession, completeVisit } from '../../src/npc/shopping/visit';

describe('GAME-NPC-SHOPPING-R002 — browseItems', () => {
  beforeEach(() => {
    // No explicit cleanup needed
  });

  it('should browse items when there is an active session', () => {
    visitShop('npc-1', 'shop-general', 100);
    const shopItems = [
      { itemId: 'item-1', name: 'Sword', price: 50, category: 'weapon', stock: 10, maxStock: 10 },
      { itemId: 'item-2', name: 'Shield', price: 30, category: 'armor', stock: 5, maxStock: 5 },
      { itemId: 'item-3', name: 'Potion', price: 10, category: 'consumable', stock: 20, maxStock: 20 },
    ];

    const result = browseItems('npc-1', shopItems, 2);
    expect(result.npcId).toBe('npc-1');
    expect(result.itemsBrowsed).toBe(2);
    expect(result.itemsAvailable).toBe(3);
    expect(result.sessionActive).toBe(true);

    const session = getActiveSession('npc-1');
    expect(session!.state).toBe('browsing');
    expect(session!.items.length).toBe(2);
  });

  it('should browse fewer items than available when count exceeds shop items', () => {
    visitShop('npc-2', 'shop-general', 50);
    const shopItems = [
      { itemId: 'item-1', name: 'Apple', price: 5, category: 'food', stock: 10, maxStock: 10 },
    ];

    const result = browseItems('npc-2', shopItems, 10);
    expect(result.itemsBrowsed).toBe(1);
    const session = getActiveSession('npc-2');
    expect(session!.items.length).toBe(1);
  });

  it('should return sessionActive false when no session exists', () => {
    const shopItems = [
      { itemId: 'item-1', name: 'Bread', price: 3, category: 'food', stock: 10, maxStock: 10 },
    ];
    const result = browseItems('npc-no-session', shopItems);
    expect(result.sessionActive).toBe(false);
    expect(result.itemsBrowsed).toBe(0);
    expect(result.itemsAvailable).toBe(0);
  });

  it('should default browse count to 3', () => {
    visitShop('npc-3', 'shop-general', 80);
    const shopItems = [
      { itemId: 'i1', name: 'A', price: 1, category: 'misc', stock: 1, maxStock: 1 },
      { itemId: 'i2', name: 'B', price: 2, category: 'misc', stock: 1, maxStock: 1 },
      { itemId: 'i3', name: 'C', price: 3, category: 'misc', stock: 1, maxStock: 1 },
      { itemId: 'i4', name: 'D', price: 4, category: 'misc', stock: 1, maxStock: 1 },
      { itemId: 'i5', name: 'E', price: 5, category: 'misc', stock: 1, maxStock: 1 },
    ];
    const result = browseItems('npc-3', shopItems);
    expect(result.itemsBrowsed).toBe(3);
  });

  it('should add random items from the shop to the session', () => {
    visitShop('npc-4', 'shop-general', 60);
    const shopItems = [
      { itemId: 'item-1', name: 'Item A', price: 10, category: 'misc', stock: 5, maxStock: 5 },
      { itemId: 'item-2', name: 'Item B', price: 20, category: 'misc', stock: 5, maxStock: 5 },
      { itemId: 'item-3', name: 'Item C', price: 30, category: 'misc', stock: 5, maxStock: 5 },
    ];

    browseItems('npc-4', shopItems, 2);
    const session = getActiveSession('npc-4');
    for (const item of session!.items) {
      expect(shopItems.some(si => si.itemId === item.itemId)).toBe(true);
    }
  });
});

describe('GAME-NPC-SHOPPING-R002 — browseRandomCount', () => {
  it('should browse a random number of items (1-3)', () => {
    visitShop('npc-5', 'shop-general', 40);
    const shopItems = [
      { itemId: 'i1', name: 'A', price: 1, category: 'misc', stock: 5, maxStock: 5 },
      { itemId: 'i2', name: 'B', price: 2, category: 'misc', stock: 5, maxStock: 5 },
      { itemId: 'i3', name: 'C', price: 3, category: 'misc', stock: 5, maxStock: 5 },
      { itemId: 'i4', name: 'D', price: 4, category: 'misc', stock: 5, maxStock: 5 },
      { itemId: 'i5', name: 'E', price: 5, category: 'misc', stock: 5, maxStock: 5 },
    ];

    for (let run = 0; run < 10; run++) {
      const result = browseRandomCount('npc-5', shopItems);
      expect(result.itemsBrowsed).toBeGreaterThanOrEqual(1);
      expect(result.itemsBrowsed).toBeLessThanOrEqual(3);
    }
  });

  it('should return sessionActive true for valid session', () => {
    visitShop('npc-6', 'shop-general', 30);
    const shopItems = [
      { itemId: 'i1', name: 'A', price: 1, category: 'misc', stock: 5, maxStock: 5 },
    ];
    const result = browseRandomCount('npc-6', shopItems);
    expect(result.sessionActive).toBe(true);
  });

  it('should browse fewer items than available', () => {
    visitShop('npc-7', 'shop-general', 20);
    const shopItems = [
      { itemId: 'i1', name: 'A', price: 1, category: 'misc', stock: 1, maxStock: 1 },
    ];
    const result = browseRandomCount('npc-7', shopItems);
    expect(result.itemsBrowsed).toBeLessThanOrEqual(1);
  });
});
