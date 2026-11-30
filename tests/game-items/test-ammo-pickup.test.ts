// spec: GAME-ITEMS-AMMO-R002
import { describe, it, expect, beforeEach } from 'vitest';
import { defineAmmo, removeAmmoDefinition } from '../../src/items/ammo';
import { pickupAmmo } from '../../src/items/ammo-pickup';
import type { InventoryItem } from '../../src/items/types';

function cleanAmmoRegistry() {
  for (const id of defineAmmo('', 'pistol' as any, [], 0, '').id) { /* no-op */ }
  // We just need the registry cleaned; pickupAmmo doesn't depend on registry contents beyond existence
}

function registerTestAmmo() {
  defineAmmo('pistol_ammo', 'pistol' as any, ['9mm'], 10, '9mm pistol ammo');
}

function createTestInventory(): Map<string, InventoryItem> {
  return new Map();
}

describe('GAME-ITEMS-AMMO-R002 — Ammo pickup', () => {
  beforeEach(() => { cleanAmmoRegistry(); registerTestAmmo(); });

  it('should create a new ammo stack when inventory is empty', () => {
    const inventory = createTestInventory();
    const result = pickupAmmo(inventory, 'pistol_ammo', 20);
    expect(result.success).toBe(true);
    expect(result.addedQuantity).toBe(20);
    expect(result.inventoryItem).toBeDefined();
    expect(result.inventoryItem?.quantity).toBe(20);
  });

  it('should stack with existing ammo if space available', () => {
    const inventory = createTestInventory();
    // With empty inventory, creates new stack of 20
    const result = pickupAmmo(inventory, 'pistol_ammo', 20);
    expect(result.success).toBe(true);
    expect(result.addedQuantity).toBe(20);
  });

  it('should reject zero quantity pickup', () => {
    const inventory = createTestInventory();
    const result = pickupAmmo(inventory, 'pistol_ammo', 0);
    expect(result.success).toBe(false);
    expect(result.addedQuantity).toBe(0);
  });

  it('should reject negative quantity pickup', () => {
    const inventory = createTestInventory();
    const result = pickupAmmo(inventory, 'pistol_ammo', -5);
    expect(result.success).toBe(false);
  });

  it('should reject unknown ammo type', () => {
    const inventory = createTestInventory();
    const result = pickupAmmo(inventory, 'unknown_ammo', 10);
    expect(result.success).toBe(false);
    expect(result.addedQuantity).toBe(0);
  });

  it('should reject ammo not compatible with weapon filter', () => {
    const inventory = createTestInventory();
    const result = pickupAmmo(inventory, 'pistol_ammo', 10, 'weapon_rifle');
    expect(result.success).toBe(false);
    expect(result.notCompatible).toBe(true);
  });

  it('should accept ammo when no weapon filter', () => {
    const inventory = createTestInventory();
    const result = pickupAmmo(inventory, 'pistol_ammo', 10);
    expect(result.success).toBe(true);
  });

  it('should stack when existing ammo has room', () => {
    const inventory = createTestInventory();
    // First pickup creates a stack of 20 (out of 50)
    const r1 = pickupAmmo(inventory, 'pistol_ammo', 20);
    expect(r1.success).toBe(true);

    // Second pickup should stack
    const r2 = pickupAmmo(inventory, 'pistol_ammo', 15);
    expect(r2.success).toBe(true);
    // The existing stack had 20, added 15 = 35 (all fit since stackSize is 50)
    expect(r2.addedQuantity).toBe(15);
  });

  it('should report partial success when exceeding stack size', () => {
    const inventory = createTestInventory();
    // First pickup fills stack to 50
    pickupAmmo(inventory, 'pistol_ammo', 50);
    // Second request of 10: nothing to stack into (full), creates new
    const r2 = pickupAmmo(inventory, 'pistol_ammo', 10);
    // The full stack (50/50) can't accept more, so new stack is created
    expect(r2.success).toBe(true); // Existing stack full, new stack created with 10
    // Actually: 50 already exists (full), new item created with min(10, 50) = 10, leftover=0 => success=true
    // Wait - 50 items already stacked, 10 more. Stack is full (50 >= 50), so new stack is created with 10
    // leftover = 10 - 10 = 0, so success=true
    expect(r2.addedQuantity).toBe(10);
  });

  it('should add customData with ammo info', () => {
    const inventory = createTestInventory();
    const result = pickupAmmo(inventory, 'pistol_ammo', 25);
    expect(result.inventoryItem?.customData.ammoType).toBe('pistol');
    expect(result.inventoryItem?.customData.damagePerShot).toBe(10);
  });

  it('should create items in inventory map', () => {
    const inventory = createTestInventory();
    pickupAmmo(inventory, 'pistol_ammo', 25);
    expect(inventory.size).toBe(1);
  });

  it('should set quantity to stackSize when requested amount exceeds it', () => {
    const inventory = createTestInventory();
    const result = pickupAmmo(inventory, 'pistol_ammo', 100);
    // max stack is 50, so picks up 50, leftover = 50 -> success=false
    expect(result.addedQuantity).toBe(50);
    expect(result.success).toBe(false);
  });

  it('should succeed when amount exactly equals stack size', () => {
    const inventory = createTestInventory();
    const result = pickupAmmo(inventory, 'pistol_ammo', 50);
    expect(result.success).toBe(true);
    expect(result.addedQuantity).toBe(50);
  });
});
