// GAME-WEAPONS-PISTOLS-R001

import type { WeaponDefinition, WeaponInstance, WeaponState } from '../types.js';

/** Default pistol definitions available in the game */
export const PISTOL_DEFINITIONS: WeaponDefinition[] = [
  {
    id: 'pistol_standard',
    name: 'Standard Pistol',
    category: 'pistol',
    stats: {
      damage: 15,
      fireRate: 400,
      magazineCapacity: 12,
      reloadTime: 1500,
      recoilPattern: 1.2,
      spread: 2.0,
      range: 30,
      moveSpeedPenalty: 0.05,
      weight: 1.5,
      soundLevel: 70,
    },
    fireModes: ['single', 'semi-auto'],
    defaultFireMode: 'single',
    ammoType: 'round',
    baseRecoilPattern: [0.0, 0.5, 0.3, -0.2, 0.1],
    defaultAttachments: {},
  },
  {
    id: 'pistol_deagle',
    name: 'Deagle',
    category: 'pistol',
    stats: {
      damage: 35,
      fireRate: 250,
      magazineCapacity: 7,
      reloadTime: 2000,
      recoilPattern: 2.0,
      spread: 1.5,
      range: 50,
      moveSpeedPenalty: 0.08,
      weight: 2.5,
      soundLevel: 80,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'round',
    baseRecoilPattern: [0.0, 1.0, 0.5, -0.3, 0.2],
    defaultAttachments: {},
  },
  {
    id: 'pistol_glock',
    name: 'Glock',
    category: 'pistol',
    stats: {
      damage: 12,
      fireRate: 500,
      magazineCapacity: 15,
      reloadTime: 1200,
      recoilPattern: 1.0,
      spread: 2.5,
      range: 25,
      moveSpeedPenalty: 0.03,
      weight: 0.9,
      soundLevel: 65,
    },
    fireModes: ['single', 'semi-auto'],
    defaultFireMode: 'single',
    ammoType: 'round',
    baseRecoilPattern: [0.0, 0.4, 0.2, -0.1, 0.05],
    defaultAttachments: {},
  },
];

/** Create a default pistol instance from a definition */
export function createPistolInstance(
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

/** Get all pistol definitions */
export function getPistolDefinitions(): WeaponDefinition[] {
  return [...PISTOL_DEFINITIONS];
}

/** Get a pistol definition by ID */
export function getPistolDefinition(id: string): WeaponDefinition | undefined {
  return PISTOL_DEFINITIONS.find((d) => d.id === id);
}
