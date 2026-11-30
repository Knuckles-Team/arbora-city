// spec: GAME-ITEMS-DESTROY-R001
import { describe, it, expect, beforeEach } from 'vitest';
import { destroyItem, destroyAllOfType, DestroyResult } from '../../src/items/destroy/destroy';
import { registerEffect } from '../../src/items/destroy/effect';
import type { InventoryItem } from '../../src/items/types';

function makeInventoryItem(id: string, definitionId: string, quantity: number): InventoryItem {
  return {
    instanceId: id,
    definitionId,
    quantity,
    durability: 0,
    customData: {},
    equipped: false,
    slotType: null,
  };
}

describe('GAME-ITEMS-DESTROY-R001 — Destroy an item', () => {
  beforeEach(() => {
    // Reset the effect registry
    for (const id of ['fire', 'smoke', 'dissolve']) {
      // Effects might be registered by other tests, so we can't easily clean them
    }
  });

  describe('destroyItem', () => {
    it('should destroy an item and remove it from inventory', () => {
      const inventory = new Map([['item_1', makeInventoryItem('item_1', 'sword', 1)]]);
      const result = destroyItem(inventory, 'item_1');
      expect(result.success).toBe(true);
      expect(result.quantityDestroyed).toBe(1);
      expect(result.effectPlayed).toBe(false);
      expect(inventory.has('item_1')).toBe(false);
    });

    it('should reduce quantity when destroying part of a stack', () => {
      const inventory = new Map([['item_1', makeInventoryItem('item_1', 'arrows', 20)]]);
      const result = destroyItem(inventory, 'item_1', 5);
      expect(result.success).toBe(true);
      expect(result.quantityDestroyed).toBe(5);
      expect(inventory.get('item_1')?.quantity).toBe(15);
    });

    it('should not remove the instance when quantity > 0 after destruction', () => {
      const inventory = new Map([['item_1', makeInventoryItem('item_1', 'arrows', 20)]]);
      destroyItem(inventory, 'item_1', 5);
      expect(inventory.has('item_1')).toBe(true);
      expect(inventory.get('item_1')?.quantity).toBe(15);
    });

    it('should return error for unknown instance', () => {
      const inventory = new Map<string, InventoryItem>();
      const result = destroyItem(inventory, 'unknown');
      expect(result.success).toBe(false);
      expect(result.error).toContain('not found');
    });

    it('should return error when requesting more than available', () => {
      const inventory = new Map([['item_1', makeInventoryItem('item_1', 'arrows', 5)]]);
      const result = destroyItem(inventory, 'item_1', 10);
      expect(result.success).toBe(false);
      expect(result.error).toContain('Not enough items');
    });

    it('should use default quantity of 1', () => {
      const inventory = new Map([['item_1', makeInventoryItem('item_1', 'arrows', 10)]]);
      destroyItem(inventory, 'item_1');
      expect(inventory.get('item_1')?.quantity).toBe(9);
    });

    it('should return the correct itemId', () => {
      const inventory = new Map([['item_1', makeInventoryItem('item_1', 'potion', 1)]]);
      const result = destroyItem(inventory, 'item_1');
      expect(result.itemId).toBe('potion');
    });

    it('should remove instance when quantity reaches zero', () => {
      const inventory = new Map([['item_1', makeInventoryItem('item_1', 'potion', 1)]]);
      destroyItem(inventory, 'item_1');
      expect(inventory.has('item_1')).toBe(false);
    });
  });

  describe('destroyAllOfType', () => {
    it('should destroy all items of a given type', () => {
      const inventory = new Map([
        ['item_1', makeInventoryItem('item_1', 'arrows', 10)],
        ['item_2', makeInventoryItem('item_2', 'arrows', 5)],
        ['item_3', makeInventoryItem('item_3', 'potion', 3)],
      ]);
      const result = destroyAllOfType(inventory, 'arrows');
      expect(result.success).toBe(true);
      expect(result.quantityDestroyed).toBe(15);
      expect(inventory.size).toBe(1);
      expect(inventory.has('item_3')).toBe(true);
    });

    it('should handle non-existent type', () => {
      const inventory = new Map([['item_1', makeInventoryItem('item_1', 'arrows', 10)]]);
      const result = destroyAllOfType(inventory, 'potion');
      expect(result.success).toBe(false);
      expect(result.quantityDestroyed).toBe(0);
    });

    it('should return empty instanceId when nothing found', () => {
      const inventory = new Map<string, InventoryItem>();
      const result = destroyAllOfType(inventory, 'arrows');
      expect(result.success).toBe(false);
      expect(result.instanceId).toBe('');
    });

    it('should report the definitionId as itemId', () => {
      const inventory = new Map([['item_1', makeInventoryItem('item_1', 'arrows', 10)]]);
      const result = destroyAllOfType(inventory, 'arrows');
      expect(result.itemId).toBe('arrows');
    });
  });
});
