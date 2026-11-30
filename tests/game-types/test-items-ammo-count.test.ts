// spec: GAME-ITEMS
import { describe, it, expect } from 'vitest';
import { getAmmoCount, hasEnoughAmmo, AmmoCountResult } from '../../src/items/ammo-count.ts';
import type { InventoryItem } from '../../src/items/types.ts';

describe('GAME-ITEMS — Ammo count', () => {
  it('should return zero when no ammo stacks exist', () => {
    const inventory = new Map<string, InventoryItem>();
    const result: AmmoCountResult = getAmmoCount(inventory, 'ammo-pistol');
    expect(result.ammoDefinitionId).toBe('ammo-pistol');
    expect(result.totalQuantity).toBe(0);
    expect(result.stacks).toHaveLength(0);
  });

  it('should sum across multiple stacks of the same ammo', () => {
    const inventory = new Map<string, InventoryItem>([
      ['s1', { instanceId: 's1', definitionId: 'ammo-pistol', quantity: 12, durability: 100, customData: {}, equipped: false, slotType: null }],
      ['s2', { instanceId: 's2', definitionId: 'ammo-pistol', quantity: 6, durability: 100, customData: {}, equipped: false, slotType: null }],
    ]);
    const result = getAmmoCount(inventory, 'ammo-pistol');
    expect(result.totalQuantity).toBe(18);
    expect(result.stacks).toHaveLength(2);
    expect(result.stacks[0].instanceId).toBe('s1');
    expect(result.stacks[0].quantity).toBe(12);
    expect(result.stacks[1].instanceId).toBe('s2');
    expect(result.stacks[1].quantity).toBe(6);
  });

  it('should exclude items of wrong definition', () => {
    const inventory = new Map<string, InventoryItem>([
      ['s1', { instanceId: 's1', definitionId: 'ammo-pistol', quantity: 10, durability: 100, customData: {}, equipped: false, slotType: null }],
      ['s2', { instanceId: 's2', definitionId: 'ammo-rifle', quantity: 20, durability: 100, customData: {}, equipped: false, slotType: null }],
    ]);
    const result = getAmmoCount(inventory, 'ammo-pistol');
    expect(result.totalQuantity).toBe(10);
    expect(result.stacks).toHaveLength(1);
  });

  it('should exclude zero-quantity items', () => {
    const inventory = new Map<string, InventoryItem>([
      ['s1', { instanceId: 's1', definitionId: 'ammo-pistol', quantity: 0, durability: 100, customData: {}, equipped: false, slotType: null }],
      ['s2', { instanceId: 's2', definitionId: 'ammo-pistol', quantity: 5, durability: 100, customData: {}, equipped: false, slotType: null }],
    ]);
    const result = getAmmoCount(inventory, 'ammo-pistol');
    expect(result.totalQuantity).toBe(5);
    expect(result.stacks).toHaveLength(1);
  });

  it('hasEnoughAmmo should return true when sufficient ammo exists', () => {
    const inventory = new Map<string, InventoryItem>([
      ['s1', { instanceId: 's1', definitionId: 'ammo-pistol', quantity: 10, durability: 100, customData: {}, equipped: false, slotType: null }],
    ]);
    expect(hasEnoughAmmo(inventory, 'ammo-pistol', 5)).toBe(true);
  });

  it('hasEnoughAmmo should return false when ammo is insufficient', () => {
    const inventory = new Map<string, InventoryItem>([
      ['s1', { instanceId: 's1', definitionId: 'ammo-pistol', quantity: 3, durability: 100, customData: {}, equipped: false, slotType: null }],
    ]);
    expect(hasEnoughAmmo(inventory, 'ammo-pistol', 5)).toBe(false);
  });

  it('hasEnoughAmmo should return false when ammo definition is unknown', () => {
    const inventory = new Map<string, InventoryItem>();
    expect(hasEnoughAmmo(inventory, 'ammo-pistol', 1)).toBe(false);
  });

  it('hasEnoughAmmo should return true when ammo exactly matches minimum', () => {
    const inventory = new Map<string, InventoryItem>([
      ['s1', { instanceId: 's1', definitionId: 'ammo-pistol', quantity: 5, durability: 100, customData: {}, equipped: false, slotType: null }],
    ]);
    expect(hasEnoughAmmo(inventory, 'ammo-pistol', 5)).toBe(true);
  });

  it('AmmoCountResult should have correct structure', () => {
    const result: AmmoCountResult = {
      ammoDefinitionId: 'test',
      totalQuantity: 0,
      stacks: [],
    };
    expect(result).toHaveProperty('ammoDefinitionId');
    expect(result).toHaveProperty('totalQuantity');
    expect(result).toHaveProperty('stacks');
  });
});
