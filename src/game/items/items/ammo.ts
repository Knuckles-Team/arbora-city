// GAME-ITEMS-AMMO-R001 — Ammo type definition
// spec: GAME-ITEMS-AMMO-R001

import { type AmmoDefinition, type AmmoType } from './types.js';

const ammoRegistry: Map<string, AmmoDefinition> = new Map();

/** Define an ammo type compatible with specific weapons. */
export function defineAmmo(
  id: string,
  ammoType: AmmoType,
  compatibleWeapons: string[],
  damagePerShot: number,
  name = `${ammoType} ammunition`,
  stackSize = 50,
): AmmoDefinition {
  const definition: AmmoDefinition = {
    id,
    name,
    description: `${ammoType} ammo compatible with ${compatibleWeapons.join(', ')}`,
    category: 'ammo',
    stackable: true,
    stackSize,
    maxDurability: 0,
    icon: `icons/ammo/${ammoType}.png`,
    rarity: 'common',
    ammoType,
    compatibleWeapons,
    damagePerShot,
  };
  ammoRegistry.set(id, definition);
  return definition;
}

/** Look up an ammo type by ID. Returns undefined if not registered. */
export function getAmmoDefinition(id: string): AmmoDefinition | undefined {
  return ammoRegistry.get(id);
}

/** Check if an ammo type is compatible with a given weapon. */
export function isAmmoCompatible(ammoId: string, weaponId: string): boolean {
  const ammo = ammoRegistry.get(ammoId);
  if (!ammo) return false;
  return ammo.compatibleWeapons.includes(weaponId);
}

/** List all registered ammo types. */
export function listAmmoTypes(): AmmoDefinition[] {
  return Array.from(ammoRegistry.values());
}

/** Get unique ammo types (deduplicated by ammoType field). */
export function getAmmoTypes(): AmmoType[] {
  const types = new Set<AmmoType>();
  for (const ammo of ammoRegistry.values()) {
    types.add(ammo.ammoType);
  }
  return Array.from(types);
}

/** Remove an ammo definition from the registry. */
export function removeAmmoDefinition(id: string): boolean {
  return ammoRegistry.delete(id);
}
