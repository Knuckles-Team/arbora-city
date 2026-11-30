// spec: GAME-ITEMS-AMMO-R003
import { describe, it, expect } from 'vitest';
import { consumeAmmo, ConsumeResult } from '../../src/items/ammo-consume';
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

describe('GAME-ITEMS-AMMO-R003 — Ammo consumption on fire', () => {
  it('should consume one round from a stack', () => {
    const inventory = createInventory([{ instanceId: 'ammo_1', definitionId: 'pistol_ammo', quantity: 30 }]);
    const result = consumeAmmo(inventory, 'pistol_ammo', 'weapon_pistol');
    expect(result.success).toBe(true);
    expect(result.remainingQuantity).toBe(29);
    expect(result.ammoInstanceId).toBe('ammo_1');
  });

  it('should remove the instance when quantity reaches zero', () => {
    const inventory = createInventory([{ instanceId: 'ammo_1', definitionId: 'pistol_ammo', quantity: 1 }]);
    const result = consumeAmmo(inventory, 'pistol_ammo', 'weapon_pistol');
    expect(result.success).toBe(true);
    expect(result.remainingQuantity).toBe(0);
    expect(inventory.size).toBe(0);
  });

  it('should return error when no matching ammo exists', () => {
    const inventory = createInventory([{ instanceId: 'ammo_1', definitionId: 'pistol_ammo', quantity: 10 }]);
    const result = consumeAmmo(inventory, 'smg_ammo', 'weapon_smg');
    expect(result.success).toBe(false);
    expect(result.error).toContain('No ammo instance found');
    expect(result.ammoInstanceId).toBeNull();
  });

  it('should consume from the first matching instance found', () => {
    const inventory = createInventory([
      { instanceId: 'ammo_1', definitionId: 'pistol_ammo', quantity: 10 },
      { instanceId: 'ammo_2', definitionId: 'pistol_ammo', quantity: 20 },
    ]);
    const result = consumeAmmo(inventory, 'pistol_ammo', 'weapon_pistol');
    expect(result.success).toBe(true);
    expect(result.ammoInstanceId).toBe('ammo_1');
    expect(result.remainingQuantity).toBe(9);
  });

  it('should not consume ammo with zero quantity', () => {
    const inventory = createInventory([{ instanceId: 'ammo_1', definitionId: 'pistol_ammo', quantity: 0 }]);
    const result = consumeAmmo(inventory, 'pistol_ammo', 'weapon_pistol');
    expect(result.success).toBe(false);
  });

  it('should return success with zero remaining when consuming last round', () => {
    const inventory = createInventory([{ instanceId: 'ammo_1', definitionId: 'pistol_ammo', quantity: 1 }]);
    const result = consumeAmmo(inventory, 'pistol_ammo', 'weapon_pistol');
    expect(result.success).toBe(true);
    expect(result.remainingQuantity).toBe(0);
  });
});
