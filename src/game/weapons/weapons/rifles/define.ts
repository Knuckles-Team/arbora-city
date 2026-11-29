// GAME-WEAPONS-RIFLES-R001

import type { WeaponDefinition, WeaponInstance, WeaponState } from '../types.js';

/** Default rifle definitions available in the game */
export const RIFLE_DEFINITIONS: WeaponDefinition[] = [
  {
    id: 'rifle_assault',
    name: 'Assault Rifle',
    category: 'rifle',
    stats: {
      damage: 22,
      fireRate: 750,
      magazineCapacity: 30,
      reloadTime: 2500,
      recoilPattern: 1.5,
      spread: 1.0,
      range: 100,
      moveSpeedPenalty: 0.1,
      weight: 3.5,
      soundLevel: 85,
    },
    fireModes: ['single', 'full-auto'],
    defaultFireMode: 'full-auto',
    ammoType: 'round',
    baseRecoilPattern: [0.0, 0.8, 0.6, -0.3, 0.2, 0.5, -0.1, 0.4],
    defaultAttachments: {},
  },
  {
    id: 'rifle_carbine',
    name: 'Carbine Rifle',
    category: 'rifle',
    stats: {
      damage: 30,
      fireRate: 500,
      magazineCapacity: 20,
      reloadTime: 2000,
      recoilPattern: 1.3,
      spread: 0.8,
      range: 120,
      moveSpeedPenalty: 0.08,
      weight: 3.0,
      soundLevel: 80,
    },
    fireModes: ['single', 'burst'],
    defaultFireMode: 'single',
    ammoType: 'round',
    baseRecoilPattern: [0.0, 0.7, 0.5, 0.0, 0.3],
    defaultAttachments: {},
  },
  {
    id: 'rifle_heavy',
    name: 'Heavy Rifle',
    category: 'rifle',
    stats: {
      damage: 40,
      fireRate: 350,
      magazineCapacity: 25,
      reloadTime: 3000,
      recoilPattern: 2.5,
      spread: 0.6,
      range: 150,
      moveSpeedPenalty: 0.15,
      weight: 5.0,
      soundLevel: 95,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'round',
    baseRecoilPattern: [0.0, 1.2, 0.8, -0.2, 0.4],
    defaultAttachments: {},
  },
];

/** Create a default rifle instance from a definition */
export function createRifleInstance(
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

/** Get all rifle definitions */
export function getRifleDefinitions(): WeaponDefinition[] {
  return [...RIFLE_DEFINITIONS];
}

/** Get a rifle definition by ID */
export function getRifleDefinition(id: string): WeaponDefinition | undefined {
  return RIFLE_DEFINITIONS.find((d) => d.id === id);
}
