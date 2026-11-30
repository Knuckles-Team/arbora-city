// spec: GAME-ITEMS-AMMO-R004
// spec: GAME-ITEMS
import { describe, it, expect } from 'vitest';
import { getAmmoCount, hasEnoughAmmo, AmmoCountResult } from '../../src/items/ammo-count';
import type { InventoryItem } from '../../src/items/types';

function createInventory(items: Array<{ instanceId: string; definitionId: string; quantity: number }>): Map<string, InventoryItem> {
  const map = new Map<string, InventoryItem>();
  for (const item of items) {
    map.set(item.instanceId, {
      instanceId: item.instanceId,
      definitionId: item.definitionId,
      quantity: item.quantity,
      durability: 0,
      customData: {},
      equipped: false,
      slotType: null,
    });
  }
  return map;
}

describe('GAME-ITEMS-AMMO-R004 — Check ammo count', () => {
  it('should return total count across all stacks', () => {
    const inventory = createInventory([
      { instanceId: 'ammo_1', definitionId: 'pistol_ammo', quantity: 15 },
      { instanceId: 'ammo_2', definitionId: 'pistol_ammo', quantity: 35 },
    ]);
    const result = getAmmoCount(inventory, 'pistol_ammo');
    expect(result.totalQuantity).toBe(50);
    expect(result.stacks.length).toBe(2);
  });

  it('should return zero for unknown ammo type', () => {
    const inventory = createInventory([
      { instanceId: 'ammo_1', definitionId: 'pistol_ammo', quantity: 10 },
    ]);
    const result = getAmmoCount(inventory, 'smg_ammo');
    expect(result.totalQuantity).toBe(0);
    expect(result.stacks.length).toBe(0);
  });

  it('should include ammo count in result', () => {
    const inventory = createInventory([
      { instanceId: 'ammo_1', definitionId: 'pistol_ammo', quantity: 20 },
    ]);
    const result = getAmmoCount(inventory, 'pistol_ammo');
    expect(result.ammoDefinitionId).toBe('pistol_ammo');
    expect(result.totalQuantity).toBe(20);
  });

  it('should only count stacks with quantity > 0', () => {
    const inventory = createInventory([
      { instanceId: 'ammo_1', definitionId: 'pistol_ammo', quantity: 20 },
      { instanceId: 'ammo_2', definitionId: 'pistol_ammo', quantity: 0 },
    ]);
    const result = getAmmoCount(inventory, 'pistol_ammo');
    expect(result.totalQuantity).toBe(20);
    expect(result.stacks.length).toBe(1);
  });

  it('should return stacks with instance ID and quantity', () => {
    const inventory = createInventory([
      { instanceId: 'ammo_1', definitionId: 'pistol_ammo', quantity: 25 },
      { instanceId: 'ammo_2', definitionId: 'pistol_ammo', quantity: 75 },
    ]);
    const result = getAmmoCount(inventory, 'pistol_ammo');
    expect(result.stacks[0].instanceId).toBe('ammo_1');
    expect(result.stacks[0].quantity).toBe(25);
    expect(result.stacks[1].instanceId).toBe('ammo_2');
    expect(result.stacks[1].quantity).toBe(75);
  });
});

describe('GAME-ITEMS — hasEnoughAmmo', () => {
  it('should return true when player has enough ammo', () => {
    const inventory = createInventory([
      { instanceId: 'ammo_1', definitionId: 'pistol_ammo', quantity: 50 },
    ]);
    expect(hasEnoughAmmo(inventory, 'pistol_ammo', 10)).toBe(true);
    expect(hasEnoughAmmo(inventory, 'pistol_ammo', 50)).toBe(true);
  });

  it('should return false when player lacks ammo', () => {
    const inventory = createInventory([
      { instanceId: 'ammo_1', definitionId: 'pistol_ammo', quantity: 5 },
    ]);
    expect(hasEnoughAmmo(inventory, 'pistol_ammo', 10)).toBe(false);
  });

  it('should return false for unknown ammo type', () => {
    const inventory = createInventory([
      { instanceId: 'ammo_1', definitionId: 'pistol_ammo', quantity: 50 },
    ]);
    expect(hasEnoughAmmo(inventory, 'smg_ammo', 10)).toBe(false);
  });

  it('should return true for zero minimum requirement', () => {
    const inventory = createInventory([
      { instanceId: 'ammo_1', definitionId: 'pistol_ammo', quantity: 0 },
    ]);
    expect(hasEnoughAmmo(inventory, 'pistol_ammo', 0)).toBe(true);
  });
});
