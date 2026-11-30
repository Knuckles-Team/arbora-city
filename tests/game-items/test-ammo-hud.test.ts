// spec: GAME-ITEMS-AMMO-R005
import { describe, it, expect } from 'vitest';
import { buildAmmoHUD, hideAmmoHUD, formatAmmoText, AmmoHUDDisplay } from '../../src/items/ammo-hud';
import type { InventoryItem } from '../../src/items/types';

function createInventory(quantity: number): Map<string, InventoryItem> {
  return new Map([
    ['ammo_1', {
      instanceId: 'ammo_1',
      definitionId: 'pistol_ammo',
      quantity,
      durability: 0,
      customData: {},
      equipped: false,
      slotType: null,
    }],
  ]);
}

describe('GAME-ITEMS-AMMO-R005 — Show ammo on HUD', () => {
  it('should build HUD display with current mag and reserve', () => {
    const inventory = createInventory(30);
    const display = buildAmmoHUD(inventory, 'pistol_ammo', 12);
    expect(display.currentMag).toBe(12);
    expect(display.reserveAmmo).toBe(30);
    expect(display.totalAmmo).toBe(42);
    expect(display.isVisible).toBe(true);
  });

  it('should use default icon URL pattern', () => {
    const inventory = createInventory(10);
    const display = buildAmmoHUD(inventory, 'pistol_ammo', 5);
    expect(display.iconUrl).toBe('icons/ammo/pistol_ammo.png');
  });

  it('should show white color when ammo exists', () => {
    const inventory = createInventory(10);
    const display = buildAmmoHUD(inventory, 'pistol_ammo', 5);
    expect(display.colorHex).toBe('#FFFFFF');
  });

  it('should show red color when no reserve ammo', () => {
    const inventory = new Map<string, InventoryItem>();
    const display = buildAmmoHUD(inventory, 'pistol_ammo', 5);
    expect(display.colorHex).toBe('#FF3333');
    expect(display.reserveAmmo).toBe(0);
  });

  it('should hide the ammo display', () => {
    const inventory = createInventory(20);
    let display = buildAmmoHUD(inventory, 'pistol_ammo', 5);
    display = hideAmmoHUD(display);
    expect(display.isVisible).toBe(false);
    expect(display.currentMag).toBe(5);
    expect(display.reserveAmmo).toBe(20);
  });

  it('should format ammo text correctly', () => {
    expect(formatAmmoText(30, 120)).toBe('30 / 120');
    expect(formatAmmoText(0, 0)).toBe('0 / 0');
    expect(formatAmmoText(1, 0)).toBe('1 / 0');
  });

  it('should calculate total ammo correctly when reserve is zero', () => {
    const inventory = new Map<string, InventoryItem>();
    const display = buildAmmoHUD(inventory, 'pistol_ammo', 5);
    expect(display.totalAmmo).toBe(5); // currentMag only
  });

  it('should report correct ammo type', () => {
    const inventory = createInventory(25);
    const display = buildAmmoHUD(inventory, 'smg_ammo', 10);
    expect(display.ammoType).toBe('smg_ammo');
  });
});
