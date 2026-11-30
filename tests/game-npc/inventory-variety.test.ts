// GAME-NPC-INVENTORY-R005 — Item variety and pools
import { describe, it, expect, beforeEach } from 'vitest';
import { clearAllItemPools, assignVariedItems } from '../../src/npc/inventory/variety.ts';
import { clearInventory } from '../../src/npc/inventory/equip.ts';

describe('GAME-NPC-INVENTORY-R005 — Item pools and variety', () => {
  beforeEach(() => {
    vi.resetModules();
    clearAllItemPools();
    clearInventory('npc-variety');
    clearInventory('npc-weapon');
    clearInventory('npc-consumable');
    clearInventory('npc-fake');
    clearInventory('npc-custom');
  });

  it('should assign varied items to an NPC', async () => {
    const { assignVariedItems, clearAllItemPools } =
      await import('../../src/npc/inventory/variety.ts');
    const { getInventory, clearInventory } =
      await import('../../src/npc/inventory/equip.ts');

    const items = assignVariedItems('npc-variety', 3);
    expect(items).toHaveLength(3);
    for (const item of items) {
      expect(item.itemId).toBeTruthy();
      expect(item.quantity).toBe(1);
    }
    clearInventory('npc-variety');
  });

  it('should assign a custom count of items', async () => {
    const { assignVariedItems } =
      await import('../../src/npc/inventory/variety.ts');
    const { clearInventory } =
      await import('../../src/npc/inventory/equip.ts');

    const items = assignVariedItems('npc-count', 5);
    expect(items).toHaveLength(5);
    clearInventory('npc-count');
  });

  it('should set equipSlot for weapons', async () => {
    const { assignItemsByCategory } =
      await import('../../src/npc/inventory/variety.ts');
    const { getInventory, clearInventory } =
      await import('../../src/npc/inventory/equip.ts');

    const items = assignItemsByCategory('npc-weapon', 'weapons', 2);
    for (const item of items) {
      expect(item.equipSlot).toBe('weapon');
    }
    clearInventory('npc-weapon');
  });

  it('should not set equipSlot for non-weapons', async () => {
    const { assignItemsByCategory } =
      await import('../../src/npc/inventory/variety.ts');
    const { clearInventory } =
      await import('../../src/npc/inventory/equip.ts');

    const items = assignItemsByCategory('npc-consumable', 'consumables', 2);
    for (const item of items) {
      expect(item.equipSlot).toBeNull();
    }
    clearInventory('npc-consumable');
  });

  it('should return empty array for unknown category', async () => {
    const { assignItemsByCategory } = await import('../../src/npc/inventory/variety.ts');

    const items = assignItemsByCategory('npc-fake', 'nonexistent');
    expect(items).toEqual([]);
  });

  it('should add a custom item pool', async () => {
    const { addItemPool, assignItemsByCategory } = await import('../../src/npc/inventory/variety.ts');

    addItemPool({
      category: 'test-category',
      items: [
        { itemId: 'test-item', weight: 10 },
      ],
    });

    const items = assignItemsByCategory('npc-custom', 'test-category', 1);
    expect(items[0].itemId).toBe('test-item');
  });

  it('should use weighted random selection', async () => {
    const { addItemPool, assignItemsByCategory } =
      await import('../../src/npc/inventory/variety.ts');
    const { clearInventory } =
      await import('../../src/npc/inventory/equip.ts');

    addItemPool({
      category: 'weighted-test',
      items: [
        { itemId: 'common', weight: 90 },
        { itemId: 'rare', weight: 1 },
      ],
    });

    // Run many times to check that common items appear more often
    let commonCount = 0;
    for (let i = 0; i < 50; i++) {
      const items = assignItemsByCategory(`npc-w-${i}`, 'weighted-test', 1);
      if (items[0]?.itemId === 'common') commonCount++;
    }

    // Should be mostly common (allowing for randomness)
    expect(commonCount).toBeGreaterThan(30);
  });
});
