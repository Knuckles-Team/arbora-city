// GAME-NPC-INVENTORY-R001 — Equip and unequip items
import { describe, it, expect, beforeEach } from 'vitest';

describe('GAME-NPC-INVENTORY-R001 — Equipment management', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should equip an item from the NPC inventory', async () => {
    const { setInventory, equipItem, getEquippedItem, getInventory, clearInventory } =
      await import('../../src/npc/inventory/equip.ts');

    setInventory('npc-1', [
      { itemId: 'sword', quantity: 1, equipSlot: null, equipped: false },
    ]);

    const eq = equipItem('npc-1', 'sword', 'weapon');
    expect(eq.npcId).toBe('npc-1');
    expect(eq.slot).toBe('weapon');
    expect(eq.equipped).toBe(true);

    const equipped = getEquippedItem('npc-1', 'weapon');
    expect(equipped).toBeDefined();
    expect(equipped!.itemId).toBe('sword');
    clearInventory('npc-1');
  });

  it('should throw when equipping an item not in inventory', async () => {
    const { setInventory, equipItem, clearInventory } =
      await import('../../src/npc/inventory/equip.ts');

    setInventory('npc-2', [
      { itemId: 'shield', quantity: 1, equipSlot: null, equipped: false },
    ]);

    expect(() => equipItem('npc-2', 'nonexistent', 'weapon')).toThrow('not found');
    clearInventory('npc-2');
  });

  it('should return all equipped items for an NPC', async () => {
    const { setInventory, equipItem, getEquippedForNpc, clearInventory } =
      await import('../../src/npc/inventory/equip.ts');

    setInventory('npc-3', [
      { itemId: 'helmet', quantity: 1, equipSlot: null, equipped: false },
      { itemId: 'boots', quantity: 1, equipSlot: null, equipped: false },
    ]);

    equipItem('npc-3', 'helmet', 'head');
    equipItem('npc-3', 'boots', 'feet');
    const equipped = getEquippedForNpc('npc-3');
    expect(equipped).toHaveLength(2);
    clearInventory('npc-3');
  });

  it('should return empty array for NPC with no equipped items', async () => {
    const { setInventory, getEquippedForNpc, clearInventory } =
      await import('../../src/npc/inventory/equip.ts');

    setInventory('npc-4', []);
    expect(getEquippedForNpc('npc-4')).toEqual([]);
    clearInventory('npc-4');
  });

  it('should return inventory for an NPC', async () => {
    const { setInventory, getInventory, clearInventory } =
      await import('../../src/npc/inventory/equip.ts');

    const items = [
      { itemId: 'apple', quantity: 5, equipSlot: null, equipped: false },
    ];
    setInventory('npc-5', items);
    const inv = getInventory('npc-5');
    expect(inv).toHaveLength(1);
    expect(inv[0].itemId).toBe('apple');
    clearInventory('npc-5');
  });

  it('should return empty array for non-existent NPC', async () => {
    const { getInventory } = await import('../../src/npc/inventory/equip.ts');
    expect(getInventory('npc-ghost')).toEqual([]);
  });

  it('should unequip an item', async () => {
    const { setInventory, equipItem, unequipItem, getEquippedItem, clearInventory } =
      await import('../../src/npc/inventory/equip.ts');

    setInventory('npc-6', [
      { itemId: 'bow', quantity: 1, equipSlot: null, equipped: false },
    ]);

    equipItem('npc-6', 'bow', 'weapon');
    const unequipped = unequipItem('npc-6', 'weapon');
    expect(unequipped).toBe(true);

    const eqAfter = getEquippedItem('npc-6', 'weapon');
    expect(eqAfter).toBeUndefined();
    clearInventory('npc-6');
  });

  it('should return false for unequipping a non-equipped slot', async () => {
    const { setInventory, unequipItem, clearInventory } =
      await import('../../src/npc/inventory/equip.ts');

    setInventory('npc-7', []);
    expect(unequipItem('npc-7', 'weapon')).toBe(false);
    clearInventory('npc-7');
  });
});
