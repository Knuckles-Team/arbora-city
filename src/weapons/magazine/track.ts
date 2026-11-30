// GAME-WEAPONS-MAGAZINE-R002

import { getMagazine } from './define.js';
import type { MagazineEntry } from './define.js';

/**
 * Tracks ammo in the current magazine.
 * Decreases magazine ammo and optionally adds to reserve.
 * @param weaponId - The weapon ID
 * @param count - Amount to decrement
 * @returns Amount actually consumed
 */
export function trackMagazineAmmo(weaponId: string, count: number): number {
  const mag = getMagazine(weaponId);
  if (!mag) return 0;

  const available = Math.min(mag.currentAmmo, count);
  mag.currentAmmo -= available;
  return available;
}

/**
 * Gets current magazine ammo.
 */
export function getMagazineAmmo(weaponId: string): number {
  const mag = getMagazine(weaponId);
  return mag ? mag.currentAmmo : 0;
}

/**
 * Gets reserve ammo.
 */
export function getReserveAmmo(weaponId: string): number {
  const mag = getMagazine(weaponId);
  return mag ? mag.reserveAmmo : 0;
}

/**
 * Gets magazine fill percentage.
 */
export function getMagazinePercent(weaponId: string): number {
  const mag = getMagazine(weaponId);
  if (!mag || mag.capacity === 0) return 0;
  return mag.currentAmmo / mag.capacity;
}

/**
 * Refills magazine from reserve.
 * @param weaponId - The weapon ID
 * @param amount - Amount to add (0 = all reserve)
 * @returns Amount actually added
 */
export function refillFromReserve(weaponId: string, amount: number = 0): number {
  const mag = getMagazine(weaponId);
  if (!mag) return 0;

  const space = mag.capacity - mag.currentAmmo;
  if (amount === 0) amount = mag.reserveAmmo;
  const add = Math.min(amount, space, mag.reserveAmmo);
  mag.currentAmmo += add;
  mag.reserveAmmo -= add;
  return add;
}

/**
 * Adds ammo to reserve.
 */
export function addReserveAmmo(weaponId: string, amount: number): number {
  const mag = getMagazine(weaponId);
  if (!mag) return 0;
  mag.reserveAmmo += amount;
  return amount;
}
