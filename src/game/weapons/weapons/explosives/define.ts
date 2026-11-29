// GAME-WEAPONS-EXPLOSIVES-R001
// GAME-WEAPONS-EXPLOSIVES-R002
// GAME-WEAPONS-EXPLOSIVES-R003
// GAME-WEAPONS-EXPLOSIVES-R004
// GAME-WEAPONS-EXPLOSIVES-R005
// GAME-WEAPONS-EXPLOSIVES-R006
// GAME-WEAPONS-EXPLOSIVES-R007
// GAME-WEAPONS-EXPLOSIVES-R008

import type { WeaponDefinition, WeaponInstance, WeaponState } from '../types.js';
import type { ExplosionState } from '../types.js';

/** Default explosive definitions */
export const EXPLOSIVE_DEFINITIONS: WeaponDefinition[] = [
  {
    id: 'exp_frag',
    name: 'Frag Grenade',
    category: 'explosive',
    stats: {
      damage: 100,
      fireRate: 30,
      magazineCapacity: 1,
      reloadTime: 800,
      recoilPattern: 1.0,
      spread: 3.0,
      range: 5,
      moveSpeedPenalty: 0.05,
      weight: 0.5,
      soundLevel: 100,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'grenade',
    baseRecoilPattern: [0.0, 0.5],
    defaultAttachments: {},
  },
  {
    id: 'exp_smoke',
    name: 'Smoke Grenade',
    category: 'explosive',
    stats: {
      damage: 0,
      fireRate: 30,
      magazineCapacity: 1,
      reloadTime: 600,
      recoilPattern: 0.5,
      spread: 2.0,
      range: 5,
      moveSpeedPenalty: 0.03,
      weight: 0.3,
      soundLevel: 20,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'grenade',
    baseRecoilPattern: [0.0, 0.2],
    defaultAttachments: {},
  },
  {
    id: 'exp_molotov',
    name: 'Molotov Cocktail',
    category: 'explosive',
    stats: {
      damage: 15,
      fireRate: 10,
      magazineCapacity: 1,
      reloadTime: 900,
      recoilPattern: 0.8,
      spread: 4.0,
      range: 8,
      moveSpeedPenalty: 0.08,
      weight: 0.8,
      soundLevel: 60,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'grenade',
    baseRecoilPattern: [0.0, 0.4],
    defaultAttachments: {},
  },
  {
    id: 'exp_rocket',
    name: 'Rocket Launcher',
    category: 'explosive',
    stats: {
      damage: 200,
      fireRate: 10,
      magazineCapacity: 1,
      reloadTime: 3000,
      recoilPattern: 5.0,
      spread: 0.5,
      range: 100,
      moveSpeedPenalty: 0.25,
      weight: 10.0,
      soundLevel: 120,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'rocket',
    baseRecoilPattern: [0.0, 5.0, 0.0],
    defaultAttachments: {},
  },
  {
    id: 'exp_hand',
    name: 'Hand Grenade',
    category: 'explosive',
    stats: {
      damage: 80,
      fireRate: 30,
      magazineCapacity: 1,
      reloadTime: 500,
      recoilPattern: 0.8,
      spread: 3.5,
      range: 4,
      moveSpeedPenalty: 0.04,
      weight: 0.4,
      soundLevel: 95,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'grenade',
    baseRecoilPattern: [0.0, 0.4],
    defaultAttachments: {},
  },
];

/** Explosion properties per explosive type */
export interface ExplosionProps {
  blastRadius: number;
  fuseTime: number;
  delayBeforeExplode: number;
  damageFalloffRate: number;
  effectType: 'normal' | 'smoke' | 'fire';
  maxDamage: number;
}

export const EXPLOSION_PROPS: Record<string, ExplosionProps> = {
  exp_frag: {
    blastRadius: 5,
    fuseTime: 3000,
    delayBeforeExplode: 3000,
    damageFalloffRate: 0.8,
    effectType: 'normal',
    maxDamage: 100,
  },
  exp_smoke: {
    blastRadius: 10,
    fuseTime: 1500,
    delayBeforeExplode: 1500,
    damageFalloffRate: 0.0,
    effectType: 'smoke',
    maxDamage: 0,
  },
  exp_molotov: {
    blastRadius: 4,
    fuseTime: 2000,
    delayBeforeExplode: 500,
    damageFalloffRate: 0.03,
    effectType: 'fire',
    maxDamage: 15,
  },
  exp_rocket: {
    blastRadius: 8,
    fuseTime: 0,
    delayBeforeExplode: 0,
    damageFalloffRate: 1.0,
    effectType: 'normal',
    maxDamage: 200,
  },
  exp_hand: {
    blastRadius: 4,
    fuseTime: 2000,
    delayBeforeExplode: 2000,
    damageFalloffRate: 0.7,
    effectType: 'normal',
    maxDamage: 80,
  },
};

/** Create an explosive instance from definition */
export function createExplosiveInstance(
  definition: WeaponDefinition,
  reserveAmmo: number,
): WeaponInstance {
  return {
    definition,
    currentMagazine: definition.stats.magazineCapacity,
    reserveAmmo,
    attachments: {},
    durability: 100,
    maxDurability: 100,
    state: 'idle' as WeaponState,
    overheated: false,
    heat: 0,
    jammed: false,
    currentFireMode: definition.defaultFireMode,
    killCount: 0,
    xpEarned: 0,
    xpAccumulated: 0,
    lastFireTime: 0,
    lastReloadTime: 0,
    lastJamCheck: 0,
    overheatTimer: 0,
  };
}

/** Get all explosive definitions */
export function getExplosiveDefinitions(): WeaponDefinition[] {
  return [...EXPLOSIVE_DEFINITIONS];
}

/** Get an explosive definition by ID */
export function getExplosiveDefinition(id: string): WeaponDefinition | undefined {
  return EXPLOSIVE_DEFINITIONS.find((d) => d.id === id);
}

/** Get explosion properties for an explosive type */
export function getExplosionProps(weaponId: string): ExplosionProps | undefined {
  return EXPLOSION_PROPS[weaponId];
}
