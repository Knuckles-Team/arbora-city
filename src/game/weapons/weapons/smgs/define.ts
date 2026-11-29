// GAME-WEAPONS-SMGS-R001

import type { WeaponDefinition, WeaponInstance, WeaponState } from '../types.js';

/** Default SMG definitions */
export const SMG_DEFINITIONS: WeaponDefinition[] = [
  {
    id: 'smg_standard',
    name: 'Standard SMG',
    category: 'smg',
    stats: {
      damage: 14,
      fireRate: 850,
      magazineCapacity: 30,
      reloadTime: 1800,
      recoilPattern: 1.0,
      spread: 3.5,
      range: 40,
      moveSpeedPenalty: 0.05,
      weight: 2.5,
      soundLevel: 75,
    },
    fireModes: ['single', 'full-auto'],
    defaultFireMode: 'full-auto',
    ammoType: 'round',
    baseRecoilPattern: [0.0, 0.6, 0.4, -0.2, 0.3, -0.1, 0.2],
    defaultAttachments: {},
  },
  {
    id: 'smg_tactical',
    name: 'Tactical SMG',
    category: 'smg',
    stats: {
      damage: 18,
      fireRate: 650,
      magazineCapacity: 25,
      reloadTime: 1500,
      recoilPattern: 1.2,
      spread: 2.5,
      range: 45,
      moveSpeedPenalty: 0.06,
      weight: 2.8,
      soundLevel: 72,
    },
    fireModes: ['single', 'burst'],
    defaultFireMode: 'single',
    ammoType: 'round',
    baseRecoilPattern: [0.0, 0.7, 0.5, -0.2, 0.4],
    defaultAttachments: {},
  },
  {
    id: 'smg_micro',
    name: 'Micro SMG',
    category: 'smg',
    stats: {
      damage: 11,
      fireRate: 1100,
      magazineCapacity: 20,
      reloadTime: 1400,
      recoilPattern: 0.8,
      spread: 4.0,
      range: 30,
      moveSpeedPenalty: 0.02,
      weight: 1.5,
      soundLevel: 68,
    },
    fireModes: ['single', 'full-auto'],
    defaultFireMode: 'full-auto',
    ammoType: 'round',
    baseRecoilPattern: [0.0, 0.4, 0.3, -0.1, 0.2],
    defaultAttachments: {},
  },
];

/** Create an SMG instance from definition */
export function createSmgInstance(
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

/** Get all SMG definitions */
export function getSmgDefinitions(): WeaponDefinition[] {
  return [...SMG_DEFINITIONS];
}

/** Get an SMG definition by ID */
export function getSmgDefinition(id: string): WeaponDefinition | undefined {
  return SMG_DEFINITIONS.find((d) => d.id === id);
}
