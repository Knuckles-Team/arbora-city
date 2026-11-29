// GAME-WEAPONS-SHOTGUNS-R001

import type { WeaponDefinition, WeaponInstance, WeaponState } from '../types.js';

/** Default shotgun definitions available in the game */
export const SHOTGUN_DEFINITIONS: WeaponDefinition[] = [
  {
    id: 'shotgun_pump',
    name: 'Pump Shotgun',
    category: 'shotgun',
    stats: {
      damage: 45,
      fireRate: 60,
      magazineCapacity: 6,
      reloadTime: 3500,
      recoilPattern: 2.5,
      spread: 25.0,
      range: 15,
      moveSpeedPenalty: 0.15,
      weight: 4.5,
      soundLevel: 95,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'shell',
    baseRecoilPattern: [0.0, 1.5, 0.8, -0.2, 0.5],
    defaultAttachments: {},
  },
  {
    id: 'shotgun_semiauto',
    name: 'Semi-Auto Shotgun',
    category: 'shotgun',
    stats: {
      damage: 30,
      fireRate: 200,
      magazineCapacity: 8,
      reloadTime: 3000,
      recoilPattern: 1.8,
      spread: 22.0,
      range: 12,
      moveSpeedPenalty: 0.12,
      weight: 4.0,
      soundLevel: 85,
    },
    fireModes: ['semi-auto'],
    defaultFireMode: 'semi-auto',
    ammoType: 'shell',
    baseRecoilPattern: [0.0, 1.0, 0.6, -0.1, 0.3],
    defaultAttachments: {},
  },
  {
    id: 'shotgun_burst',
    name: 'Burst Shotgun',
    category: 'shotgun',
    stats: {
      damage: 55,
      fireRate: 100,
      magazineCapacity: 4,
      reloadTime: 4000,
      recoilPattern: 3.0,
      spread: 30.0,
      range: 10,
      moveSpeedPenalty: 0.18,
      weight: 5.0,
      soundLevel: 100,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'shell',
    baseRecoilPattern: [0.0, 2.0, 1.0, -0.3, 0.6],
    defaultAttachments: {},
  },
];

/** Pellet count for each shotgun type */
export const PELLET_COUNT: Record<string, number> = {
  shotgun_pump: 8,
  shotgun_semiauto: 6,
  shotgun_burst: 10,
};

/** Shell spread modifier per shotgun */
export const SHELL_SPREAD: Record<string, number> = {
  shotgun_pump: 0.15,
  shotgun_semiauto: 0.10,
  shotgun_burst: 0.20,
};

/** Create a default shotgun instance from a definition */
export function createShotgunInstance(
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

/** Get all shotgun definitions */
export function getShotgunDefinitions(): WeaponDefinition[] {
  return [...SHOTGUN_DEFINITIONS];
}

/** Get a shotgun definition by ID */
export function getShotgunDefinition(id: string): WeaponDefinition | undefined {
  return SHOTGUN_DEFINITIONS.find((d) => d.id === id);
}

/** Get the pellet count for a shotgun */
export function getPelletCount(shotgun: WeaponInstance): number {
  return PELLET_COUNT[shotgun.definition.id] ?? 6;
}
