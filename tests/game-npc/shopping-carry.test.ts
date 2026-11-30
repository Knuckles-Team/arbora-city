import { describe, it, expect, beforeEach } from 'vitest';
import { carryPurchasedItem, getCarriedItems, getCarriedCount, clearCarried, clearAllCarried } from '../../src/npc/shopping/carry';

describe('GAME-NPC-SHOPPING-R005 — carryPurchasedItem', () => {
  beforeEach(() => {
    clearAllCarried();
  });

  it('should carry a purchased item', () => {
    const item = {
      itemId: 'sword',
      name: 'Iron Sword',
      price: 50,
      category: 'weapon',
      stock: 10,
      maxStock: 10,
    };
    const result = carryPurchasedItem('npc-1', item);
    expect(result.npcId).toBe('npc-1');
    expect(result.items).toHaveLength(1);
    expect(result.items[0].itemId).toBe('sword');
    expect(result.totalValue).toBe(50);
    expect(result.acquiredAt).toBeDefined();
  });

  it('should accumulate items across multiple calls', () => {
    const item1 = { itemId: 'sword', name: 'Sword', price: 50, category: 'weapon', stock: 5, maxStock: 5 };
    const item2 = { itemId: 'potion', name: 'Potion', price: 10, category: 'consumable', stock: 20, maxStock: 20 };

    carryPurchasedItem('npc-2', item1);
    const afterFirst = getCarriedItems('npc-2');
    expect(afterFirst!.items).toHaveLength(1);
    expect(afterFirst!.totalValue).toBe(50);

    carryPurchasedItem('npc-2', item2);
    const afterSecond = getCarriedItems('npc-2');
    expect(afterSecond!.items).toHaveLength(2);
    expect(afterSecond!.totalValue).toBe(60);
  });

  it('should create a separate tracked list for each NPC', () => {
    const item1 = { itemId: 'a', name: 'A', price: 10, category: 'misc', stock: 1, maxStock: 1 };
    const item2 = { itemId: 'b', name: 'B', price: 20, category: 'misc', stock: 1, maxStock: 1 };

    carryPurchasedItem('npc-a', item1);
    carryPurchasedItem('npc-b', item2);

    const carriedA = getCarriedItems('npc-a');
    const carriedB = getCarriedItems('npc-b');

    expect(carriedA!.items).toHaveLength(1);
    expect(carriedA!.items[0].itemId).toBe('a');
    expect(carriedB!.items).toHaveLength(1);
    expect(carriedB!.items[0].itemId).toBe('b');
  });

  it('should return an existing carried items list on duplicate call', () => {
    const item1 = { itemId: 'x', name: 'X', price: 5, category: 'misc', stock: 1, maxStock: 1 };
    const item2 = { itemId: 'y', name: 'Y', price: 15, category: 'misc', stock: 1, maxStock: 1 };

    const r1 = carryPurchasedItem('npc-x', item1);
    const r2 = carryPurchasedItem('npc-x', item2);
    expect(r1.npcId).toBe(r2.npcId);
    expect(r2.items).toHaveLength(2);
  });
});

describe('GAME-NPC-SHOPPING-R005 — getCarriedItems', () => {
  beforeEach(() => {
    clearAllCarried();
  });

  it('should return undefined for an NPC with no carried items', () => {
    expect(getCarriedItems('npc-empty')).toBeUndefined();
  });

  it('should return the carried items object', () => {
    const item = { itemId: 'bow', name: 'Bow', price: 30, category: 'weapon', stock: 5, maxStock: 5 };
    const carried = carryPurchasedItem('npc-archer', item);
    const retrieved = getCarriedItems('npc-archer');
    expect(retrieved).toBe(carried);
  });
});

describe('GAME-NPC-SHOPPING-R005 — getCarriedCount', () => {
  beforeEach(() => {
    clearAllCarried();
  });

  it('should return 0 for an NPC with no items', () => {
    expect(getCarriedCount('npc-no-items')).toBe(0);
  });

  it('should return the correct count of carried items', () => {
    carryPurchasedItem('npc-1', { itemId: 'a', name: 'A', price: 1, category: 'misc', stock: 1, maxStock: 1 });
    carryPurchasedItem('npc-1', { itemId: 'b', name: 'B', price: 2, category: 'misc', stock: 1, maxStock: 1 });
    carryPurchasedItem('npc-1', { itemId: 'c', name: 'C', price: 3, category: 'misc', stock: 1, maxStock: 1 });

    expect(getCarriedCount('npc-1')).toBe(3);
  });
});

describe('GAME-NPC-SHOPPING-R005 — clearCarried / clearAllCarried', () => {
  beforeEach(() => {
    clearAllCarried();
  });

  it('should remove carried items for a specific NPC', () => {
    carryPurchasedItem('npc-1', { itemId: 'i1', name: 'I1', price: 1, category: 'misc', stock: 1, maxStock: 1 });
    clearCarried('npc-1');
    expect(getCarriedItems('npc-1')).toBeUndefined();
    expect(getCarriedCount('npc-1')).toBe(0);
  });

  it('should not affect other NPCs when clearing one', () => {
    carryPurchasedItem('npc-a', { itemId: 'x', name: 'X', price: 1, category: 'misc', stock: 1, maxStock: 1 });
    carryPurchasedItem('npc-b', { itemId: 'y', name: 'Y', price: 2, category: 'misc', stock: 1, maxStock: 1 });
    clearCarried('npc-a');
    expect(getCarriedItems('npc-b')).toBeDefined();
    expect(getCarriedCount('npc-b')).toBe(1);
  });

  it('should clear all carried items', () => {
    carryPurchasedItem('npc-1', { itemId: 'i1', name: 'I1', price: 1, category: 'misc', stock: 1, maxStock: 1 });
    carryPurchasedItem('npc-2', { itemId: 'i2', name: 'I2', price: 2, category: 'misc', stock: 1, maxStock: 1 });
    clearAllCarried();
    expect(getCarriedItems('npc-1')).toBeUndefined();
    expect(getCarriedItems('npc-2')).toBeUndefined();
  });
});
