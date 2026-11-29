// GAME-WEAPONS-MELEE-R001
// GAME-WEAPONS-MELEE-R002
// GAME-WEAPONS-MELEE-R003
// GAME-WEAPONS-MELEE-R004
// GAME-WEAPONS-MELEE-R005
// GAME-WEAPONS-MELEE-R006
// GAME-WEAPONS-MELEE-R007
// GAME-WEAPONS-MELEE-R008

import type { WeaponDefinition, WeaponInstance, WeaponState } from '../types.js';

/** Default melee weapon definitions */
export const MELEE_DEFINITIONS: WeaponDefinition[] = [
  {
    id: 'melee_knife',
    name: 'Combat Knife',
    category: 'melee',
    stats: {
      damage: 30,
      fireRate: 300,
      magazineCapacity: 1,
      reloadTime: 0,
      recoilPattern: 0.5,
      spread: 0,
      range: 2,
      moveSpeedPenalty: 0.02,
      weight: 0.5,
      soundLevel: 15,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'none',
    baseRecoilPattern: [0.0, 0.2],
    defaultAttachments: {},
  },
  {
    id: 'melee_baseball_bat',
    name: 'Baseball Bat',
    category: 'melee',
    stats: {
      damage: 45,
      fireRate: 200,
      magazineCapacity: 1,
      reloadTime: 0,
      recoilPattern: 1.0,
      spread: 0,
      range: 2.5,
      moveSpeedPenalty: 0.05,
      weight: 1.0,
      soundLevel: 25,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'none',
    baseRecoilPattern: [0.0, 0.5],
    defaultAttachments: {},
  },
  {
    id: 'melee_machete',
    name: 'Machete',
    category: 'melee',
    stats: {
      damage: 50,
      fireRate: 250,
      magazineCapacity: 1,
      reloadTime: 0,
      recoilPattern: 0.8,
      spread: 0,
      range: 2.2,
      moveSpeedPenalty: 0.03,
      weight: 0.8,
      soundLevel: 20,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'none',
    baseRecoilPattern: [0.0, 0.4],
    defaultAttachments: {},
  },
  {
    id: 'melee_sledgehammer',
    name: 'Sledgehammer',
    category: 'melee',
    stats: {
      damage: 70,
      fireRate: 120,
      magazineCapacity: 1,
      reloadTime: 0,
      recoilPattern: 2.0,
      spread: 0,
      range: 3,
      moveSpeedPenalty: 0.1,
      weight: 4.0,
      soundLevel: 40,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'none',
    baseRecoilPattern: [0.0, 1.0, 0.0],
    defaultAttachments: {},
  },
];

/** Melee hit result */
export interface MeleeHitResult {
  hit: boolean;
  damage: number;
  stagger: number;
  comboCount: number;
  isPowerAttack: boolean;
}

/** Create a melee instance from definition */
export function createMeleeInstance(
  definition: WeaponDefinition,
): WeaponInstance {
  return {
    definition,
    currentMagazine: 1,
    reserveAmmo: 0,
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

/** Get all melee definitions */
export function getMeleeDefinitions(): WeaponDefinition[] {
  return [...MELEE_DEFINITIONS];
}

/** Get a melee definition by ID */
export function getMeleeDefinition(id: string): WeaponDefinition | undefined {
  return MELEE_DEFINITIONS.find((d) => d.id === id);
}
