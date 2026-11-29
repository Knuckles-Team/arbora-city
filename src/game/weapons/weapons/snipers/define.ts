// GAME-WEAPONS-SNIPERS-R001

import type { WeaponDefinition, WeaponInstance, WeaponState } from '../types.js';

/** Default sniper definitions */
export const SNIPER_DEFINITIONS: WeaponDefinition[] = [
  {
    id: 'sniper_bolt_action',
    name: 'Bolt-Action Sniper',
    category: 'sniper',
    stats: {
      damage: 80,
      fireRate: 60,
      magazineCapacity: 5,
      reloadTime: 3500,
      recoilPattern: 3.0,
      spread: 0.1,
      range: 500,
      moveSpeedPenalty: 0.2,
      weight: 6.0,
      soundLevel: 110,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'round',
    baseRecoilPattern: [0.0, 2.0, 0.0, 1.5, 0.0],
    defaultAttachments: {},
  },
  {
    id: 'sniper_semiauto',
    name: 'Semi-Auto Sniper',
    category: 'sniper',
    stats: {
      damage: 55,
      fireRate: 200,
      magazineCapacity: 10,
      reloadTime: 2500,
      recoilPattern: 1.5,
      spread: 0.2,
      range: 400,
      moveSpeedPenalty: 0.15,
      weight: 5.0,
      soundLevel: 95,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'round',
    baseRecoilPattern: [0.0, 0.8, 0.5, -0.2, 0.4],
    defaultAttachments: {},
  },
  {
    id: 'sniper_light',
    name: 'Light Sniper',
    category: 'sniper',
    stats: {
      damage: 45,
      fireRate: 300,
      magazineCapacity: 8,
      reloadTime: 2000,
      recoilPattern: 1.2,
      spread: 0.3,
      range: 300,
      moveSpeedPenalty: 0.1,
      weight: 4.0,
      soundLevel: 85,
    },
    fireModes: ['single', 'semi-auto'],
    defaultFireMode: 'semi-auto',
    ammoType: 'round',
    baseRecoilPattern: [0.0, 0.6, 0.4, -0.1, 0.3],
    defaultAttachments: {},
  },
];

/** Create a sniper instance from definition */
export function createSniperInstance(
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

/** Get all sniper definitions */
export function getSniperDefinitions(): WeaponDefinition[] {
  return [...SNIPER_DEFINITIONS];
}

/** Get a sniper definition by ID */
export function getSniperDefinition(id: string): WeaponDefinition | undefined {
  return SNIPER_DEFINITIONS.find((d) => d.id === id);
}
