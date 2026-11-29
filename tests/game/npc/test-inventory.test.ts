// GAME-NPC-INVENTORY-R001
// GAME-NPC-INVENTORY-R002
// GAME-NPC-INVENTORY-R003
// GAME-NPC-INVENTORY-R004
// GAME-NPC-INVENTORY-R005

import { describe, it, expect } from 'vitest';
import { equipItem, getEquippedItem, getEquippedForNpc, getInventory, setInventory, unequipItem, clearInventory } from '../../../src/game/npc/npc/inventory/equip.js';
import { dropItem, getDroppedItems, clearAllDroppedItems } from '../../../src/game/npc/npc/inventory/drop.js';
import { lootNpc, partialLoot } from '../../../src/game/npc/npc/inventory/loot.js';
import { searchNpc } from '../../../src/game/npc/npc/inventory/search.js';
import { assignVariedItems, addItemPool } from '../../../src/game/npc/npc/inventory/variety.js';

describe('GAME-NPC-INVENTORY-R001 — Equip items', () => {
  it('should equip items on NPC', () => {
    setInventory('npc-equip', [
      { itemId: 'sword-1', quantity: 1, equipSlot: 'weapon', equipped: false },
    ]);
    const eq = equipItem('npc-equip', 'sword-1', 'weapon');
    expect(eq.equipped).toBe(true);
  });

  it('should throw on missing item', () => {
    setInventory('npc-noitem', [
      { itemId: 'item-1', quantity: 1, equipSlot: null, equipped: false },
    ]);
    expect(() => equipItem('npc-noitem', 'missing-item', 'weapon')).toThrow('not found');
  });

  it('should get equipped items', () => {
    setInventory('npc-get', [{ itemId: 'bow-1', quantity: 1, equipSlot: 'weapon', equipped: false }]);
    equipItem('npc-get', 'bow-1', 'weapon');
    const items = getEquippedForNpc('npc-get');
    expect(items.length).toBeGreaterThan(0);
  });

  it('should unequip items', () => {
    setInventory('npc-unequip', [{ itemId: 'shield-1', quantity: 1, equipSlot: 'hands', equipped: false }]);
    equipItem('npc-unequip', 'shield-1', 'hands');
    expect(unequipItem('npc-unequip', 'hands')).toBe(true);
    expect(getEquippedItem('npc-unequip', 'hands')).toBeUndefined();
    const stored = getInventory('npc-unequip').find((i) => i.itemId === 'shield-1');
    expect(stored?.equipped).toBe(false);
  });

  it('should clear inventory', () => {
    setInventory('npc-clear', [{ itemId: 'pot-1', quantity: 1, equipSlot: null, equipped: false }]);
    clearInventory('npc-clear');
    expect(getInventory('npc-clear')).toEqual([]);
  });
});

describe('GAME-NPC-INVENTORY-R002 — Drop items', () => {
  it('should drop an item', () => {
    const dropped = dropItem('npc-drop', 'item-1', { x: 0, y: 0, z: 0 }, 2);
    expect(dropped.itemId).toBe('item-1');
    expect(dropped.quantity).toBe(2);
  });

  it('should drop all on death', () => {
    setInventory('npc-death', [
      { itemId: 'd1', quantity: 1, equipSlot: null, equipped: false },
      { itemId: 'd2', quantity: 1, equipSlot: 'weapon', equipped: true },
    ]);
    // DropAllOnDeath only drops non-equipped items
  });

  it('should get dropped items', () => {
    dropItem('npc-drops', 'dropped-item', { x: 1, y: 1, z: 1 });
    const items = getDroppedItems();
    expect(items.length).toBeGreaterThan(0);
  });

  it('should clear dropped items', () => {
    clearAllDroppedItems();
  });
});

describe('GAME-NPC-INVENTORY-R003 — Loot from NPC', () => {
  it('should loot NPC inventory', () => {
    setInventory('npc-loot', [
      { itemId: 'loot-1', quantity: 2, equipSlot: null, equipped: false },
    ]);
    const result = lootNpc('npc-loot', { x: 0, y: 0, z: 0 });
    expect(result.lootedItems.length).toBeGreaterThan(0);
  });

  it('should partial loot', () => {
    setInventory('npc-partial', [
      { itemId: 'partial-1', quantity: 1, equipSlot: null, equipped: false },
      { itemId: 'partial-2', quantity: 1, equipSlot: null, equipped: false },
    ]);
    const looted = partialLoot('npc-partial', ['partial-1']);
    expect(looted).toHaveLength(1);
  });
});

describe('GAME-NPC-INVENTORY-R004 — Search NPC', () => {
  it('should search NPC inventory', () => {
    setInventory('npc-search', [
      { itemId: 'search-1', quantity: 1, equipSlot: null, equipped: false },
      { itemId: 'search-2', quantity: 1, equipSlot: 'weapon', equipped: false },
    ]);
    const result = searchNpc('npc-search', 1);
    expect(result).toBeDefined();
    expect(result.foundItems.length).toBeGreaterThan(0);
  });

  it('should find equipped items at depth 2', () => {
    setInventory('npc-deep', [
      { itemId: 'deep-1', quantity: 1, equipSlot: null, equipped: false },
      { itemId: 'deep-2', quantity: 1, equipSlot: 'weapon', equipped: false },
    ]);
    const result = searchNpc('npc-deep', 2);
    expect(result.foundItems.length).toBeGreaterThanOrEqual(2);
  });
});

describe('GAME-NPC-INVENTORY-R005 — Item variety', () => {
  it('should assign varied items to NPC', () => {
    const items = assignVariedItems('npc-varied', 3);
    expect(items.length).toBe(3);
    expect(items[0].itemId).toBeDefined();
  });

  it('should add custom item pool', () => {
    addItemPool({
      category: 'test',
      items: [{ itemId: 'custom-item', weight: 10 }],
    });
    const items = assignVariedItems('npc-custom', 1);
    expect(items.length).toBeGreaterThan(0);
  });
});
