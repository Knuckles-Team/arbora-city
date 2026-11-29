// GAME-WEAPONS-MAGAZINE-R004

import { getMagazine, type MagazineEntry, initMagazine } from './define.js';
import type { WeaponDef } from '../types.js';

/**
 * Swaps magazines between weapons.
 * Transfers magazine capacity and ammo state.
 * @param fromWeaponId - Source weapon ID
 * @param toWeaponId - Target weapon ID
 * @returns true if successful
 */
export function swapMagazines(fromWeaponId: string, toWeaponId: string): boolean {
  const fromMag = getMagazine(fromWeaponId);
  const toMag = getMagazine(toWeaponId);
  if (!fromMag || !toMag) return false;

  const savedFromCapacity = fromMag.capacity;
  const savedFromAmmo = fromMag.currentAmmo;
  const savedFromReserve = fromMag.reserveAmmo;
  const savedFromAmmoType = fromMag.ammoTypeId;

  fromMag.capacity = toMag.capacity;
  fromMag.currentAmmo = toMag.currentAmmo;
  fromMag.reserveAmmo = toMag.reserveAmmo;
  fromMag.ammoTypeId = toMag.ammoTypeId;

  toMag.capacity = savedFromCapacity;
  toMag.currentAmmo = savedFromAmmo;
  toMag.reserveAmmo = savedFromReserve;
  toMag.ammoTypeId = savedFromAmmoType;

  return true;
}

/**
 * Replaces a weapon's magazine with a new definition.
 * @param weaponId - The weapon ID
 * @param weaponDef - The new weapon definition
 * @returns The initialized magazine
 */
export function replaceMagazine(weaponId: string, weaponDef: WeaponDef): MagazineEntry {
  return initMagazine(weaponId, weaponDef);
}
