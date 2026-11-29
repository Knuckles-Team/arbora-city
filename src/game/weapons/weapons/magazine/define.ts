// GAME-WEAPONS-MAGAZINE-R001
// GAME-WEAPONS-MAGAZINE-R002
// GAME-WEAPONS-MAGAZINE-R003
// GAME-WEAPONS-MAGAZINE-R004

import type { WeaponDef } from '../types.js';

/**
 * Magazine capacity definition for a weapon.
 * @param weaponDef - The weapon definition
 * @returns Magazine capacity
 */
export function getMagazineCapacity(weaponDef: WeaponDef): number {
  return weaponDef.magazineCapacity;
}

/**
 * Defines the magazine capacity for a weapon type.
 * Creates a default magazine config for a weapon.
 * @param weaponId - The weapon ID
 * @param capacity - Magazine capacity
 * @param ammoTypeId - Ammo type ID
 * @returns Magazine config
 */
export function defineMagazine(
  weaponId: string,
  capacity: number,
  ammoTypeId: string,
): { weaponId: string; capacity: number; ammoTypeId: string } {
  return { weaponId, capacity, ammoTypeId };
}

/** Magazine state per weapon */
export interface MagazineEntry {
  weaponId: string;
  capacity: number;
  currentAmmo: number;
  reserveAmmo: number;
  ammoTypeId: string;
}

const magazineState: Map<string, MagazineEntry> = new Map();

/**
 * Initializes magazine state for a weapon.
 */
export function initMagazine(weaponId: string, weaponDef: WeaponDef): MagazineEntry {
  const entry: MagazineEntry = {
    weaponId,
    capacity: weaponDef.magazineCapacity,
    currentAmmo: weaponDef.magazineCapacity,
    reserveAmmo: 0,
    ammoTypeId: `ammo-${weaponDef.type}`,
  };
  magazineState.set(weaponId, entry);
  return entry;
}

/**
 * Gets the current magazine entry for a weapon.
 */
export function getMagazine(weaponId: string): MagazineEntry | undefined {
  return magazineState.get(weaponId);
}

/**
 * Registers a magazine for a weapon.
 */
export function registerMagazine(weaponId: string, capacity: number, ammoTypeId: string): void {
  magazineState.set(weaponId, {
    weaponId,
    capacity,
    currentAmmo: capacity,
    reserveAmmo: 0,
    ammoTypeId,
  });
}
