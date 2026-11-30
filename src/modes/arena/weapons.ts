// GAME-MODES-ARENA-R003 — Spawn weapons at arena pickup locations

import { getWeaponPickups, WeaponPickup } from './load.ts';

interface RespawnState {
  id: string;
  weaponType: string;
  ammo: number;
  respawnTimer: number;
  available: boolean;
}

const respawnedPickups: Map<string, RespawnState> = new Map();

/**
 * Spawn weapons at arena pickup locations.
 * GAME-MODES-ARENA-R003
 */
export function spawnWeapons(): WeaponPickup[] {
  const pickups = getWeaponPickups();
  for (const pickup of pickups) {
    respawnedPickups.set(pickup.id, {
      id: pickup.id,
      weaponType: pickup.weaponType,
      ammo: pickup.ammo,
      respawnTimer: 0,
      available: true,
    });
  }
  return pickups;
}

/**
 * Get all currently available weapon pickups.
 */
export function getAvailableWeapons(): WeaponPickup[] {
  return Array.from(respawnedPickups.values())
    .filter(p => p.available)
    .map(p => ({ id: p.id, position: { x: 0, y: 0, z: 0 }, weaponType: p.weaponType, ammo: p.ammo }));
}

/**
 * Check if a specific weapon pickup is available.
 */
export function isWeaponAvailable(id: string): boolean {
  return respawnedPickups.get(id)?.available ?? false;
}

/**
 * Mark a weapon as picked up.
 */
export function pickUpWeapon(id: string): boolean {
  const pickup = respawnedPickups.get(id);
  if (!pickup || !pickup.available) return false;
  pickup.available = false;
  pickup.respawnTimer = 30000; // 30 second respawn
  return true;
}

/**
 * Update respawn timers and make weapons available again.
 */
export function updateRespawnTimers(deltaMs: number): number {
  let count = 0;
  for (const pickup of respawnedPickups.values()) {
    if (!pickup.available) {
      pickup.respawnTimer -= deltaMs;
      if (pickup.respawnTimer <= 0) {
        pickup.available = true;
        count++;
      }
    }
  }
  return count;
}

/**
 * Clear all respawned weapon pickups (for testing).
 */
export function clearWeaponPickups(): void {
  respawnedPickups.clear();
}
