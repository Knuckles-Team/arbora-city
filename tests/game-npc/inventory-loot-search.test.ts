// GAME-NPC-INVENTORY-R002 / R003 / R004 — Drop, loot, and search
import { describe, it, expect, beforeEach } from 'vitest';

describe('GAME-NPC-INVENTORY-R002 — Dropping items', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should drop an item at a position', async () => {
    const { dropItem, getDroppedItems, clearAllDroppedItems } =
      await import('../../src/npc/inventory/drop.ts');

    const dropped = dropItem('npc-1', 'coin', { x: 5, y: 10, z: 0 }, 3);
    expect(dropped.itemId).toBe('coin');
    expect(dropped.position.x).toBe(5);
    expect(dropped.droppedBy).toBe('npc-1');
    expect(dropped.quantity).toBe(3);

    const all = getDroppedItems();
    expect(all).toHaveLength(1);
    clearAllDroppedItems();
  });

  it('should drop all non-equipped items on death', async () => {
    const { dropAllOnDeath, getDroppedItems, clearAllDroppedItems } =
      await import('../../src/npc/inventory/drop.ts');
    const { setInventory, clearInventory, equipItem } =
      await import('../../src/npc/inventory/equip.ts');

    setInventory('npc-death', [
      { itemId: 'coin', quantity: 10, equipSlot: null, equipped: false },
      { itemId: 'ring', quantity: 1, equipSlot: null, equipped: false },
      { itemId: 'armor', quantity: 1, equipSlot: 'torso', equipped: true },
    ]);

    const dropped = dropAllOnDeath('npc-death', { x: 1, y: 2, z: 0 });
    expect(dropped).toHaveLength(2);
    expect(dropped.map(d => d.itemId)).toContain('coin');
    expect(dropped.map(d => d.itemId)).toContain('ring');
    expect(dropped.map(d => d.itemId)).not.toContain('armor');
    clearInventory('npc-death');
    clearAllDroppedItems();
  });

  it('should clear a dropped item by itemId', async () => {
    const { dropItem, clearDroppedItem, getDroppedItems } =
      await import('../../src/npc/inventory/drop.ts');

    dropItem('npc-1', 'sword', { x: 0, y: 0, z: 0 });
    expect(getDroppedItems()).toHaveLength(1);

    clearDroppedItem('sword');
    expect(getDroppedItems()).toHaveLength(0);
  });

  it('should return false clearing non-existent dropped item', async () => {
    const { clearDroppedItem } = await import('../../src/npc/inventory/drop.ts');
    expect(clearDroppedItem('nope')).toBe(false);
  });

  it('should clear all dropped items', async () => {
    const { dropItem, clearAllDroppedItems, getDroppedItems } =
      await import('../../src/npc/inventory/drop.ts');

    dropItem('npc-1', 'a', { x: 0, y: 0, z: 0 });
    dropItem('npc-1', 'b', { x: 0, y: 0, z: 0 });
    clearAllDroppedItems();
    expect(getDroppedItems()).toHaveLength(0);
  });

  it('should default quantity to 1', async () => {
    const { dropItem, getDroppedItems } =
      await import('../../src/npc/inventory/drop.ts');

    const dropped = dropItem('npc-q', 'gem', { x: 0, y: 0, z: 0 });
    expect(dropped.quantity).toBe(1);
    const all = getDroppedItems();
    expect(all[0].quantity).toBe(1);
    all[0].itemId = ''; // clear
  });
});

describe('GAME-NPC-INVENTORY-R003 — Looting items', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should loot all items from an NPC', async () => {
    const { setInventory, getInventory } = await import('../../src/npc/inventory/equip.ts');
    const { lootNpc } = await import('../../src/npc/inventory/loot.ts');

    setInventory('npc-loot', [
      { itemId: 'gem', quantity: 2, equipSlot: null, equipped: false },
      { itemId: 'potion', quantity: 1, equipSlot: null, equipped: false },
    ]);

    const result = lootNpc('npc-loot', { x: 0, y: 0, z: 0 });
    expect(result.npcId).toBe('npc-loot');
    expect(result.lootedItems).toHaveLength(2);
    expect(result.lootedItems.map(i => i.itemId)).toContain('gem');
    expect(result.droppedItems).toHaveLength(2);
    expect(getInventory('npc-loot')).toEqual([]);
  });

  it('should return empty results for an NPC with no inventory', async () => {
    const { setInventory } = await import('../../src/npc/inventory/equip.ts');
    const { lootNpc } = await import('../../src/npc/inventory/loot.ts');

    setInventory('npc-empty', []);
    const result = lootNpc('npc-empty', { x: 0, y: 0, z: 0 });
    expect(result.lootedItems).toEqual([]);
    expect(result.droppedItems).toEqual([]);
  });

  it('should do partial loot of specific items', async () => {
    const { setInventory } = await import('../../src/npc/inventory/equip.ts');
    const { partialLoot } = await import('../../src/npc/inventory/loot.ts');

    setInventory('npc-partial', [
      { itemId: 'key', quantity: 1, equipSlot: null, equipped: false },
      { itemId: 'gold', quantity: 100, equipSlot: null, equipped: false },
      { itemId: 'scroll', quantity: 1, equipSlot: null, equipped: false },
    ]);

    const looted = partialLoot('npc-partial', ['key', 'scroll']);
    expect(looted).toHaveLength(2);
    expect(looted.map(i => i.itemId)).toEqual(['key', 'scroll']);

    // Key and scroll should be removed from inventory
    const { getInventory } = await import('../../src/npc/inventory/equip.ts');
    const remaining = getInventory('npc-partial');
    expect(remaining).toHaveLength(1);
    expect(remaining[0].itemId).toBe('gold');
  });
});

describe('GAME-NPC-INVENTORY-R004 — Searching for items', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should find equipped items and hide bag items at depth 1', async () => {
    const { setInventory } = await import('../../src/npc/inventory/equip.ts');
    const { searchNpc, getAllItems } = await import('../../src/npc/inventory/search.ts');

    setInventory('npc-search', [
      { itemId: 'sword', quantity: 1, equipSlot: 'weapon', equipped: true },
      { itemId: 'potion', quantity: 2, equipSlot: null, equipped: false },
      { itemId: 'coin', quantity: 50, equipSlot: null, equipped: false },
    ]);

    const result = searchNpc('npc-search', 1);
    expect(result.foundItems).toHaveLength(1);
    expect(result.foundItems[0].itemId).toBe('sword');
    expect(result.hiddenItems).toHaveLength(2);
    expect(getAllItems('npc-search')).toHaveLength(3);
  });

  it('should reveal hidden items at deeper search', async () => {
    const { setInventory } = await import('../../src/npc/inventory/equip.ts');
    const { searchNpc } = await import('../../src/npc/inventory/search.ts');

    setInventory('npc-deep', [
      { itemId: 'hidden-key', quantity: 1, equipSlot: null, equipped: false },
      { itemId: 'equipped-bow', quantity: 1, equipSlot: 'weapon', equipped: true },
    ]);

    const result = searchNpc('npc-deep', 2);
    expect(result.foundItems).toHaveLength(2);
    expect(result.hiddenItems).toHaveLength(0);
  });

  it('should return empty results for NPC with no inventory', async () => {
    const { setInventory } = await import('../../src/npc/inventory/equip.ts');
    const { searchNpc } = await import('../../src/npc/inventory/search.ts');

    setInventory('npc-noinv', []);
    const result = searchNpc('npc-noinv');
    expect(result.foundItems).toEqual([]);
    expect(result.hiddenItems).toEqual([]);
  });
});
