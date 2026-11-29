// GAME-WEAPONS-BOWS-R001
import type { WeaponDefinition, WeaponInstance, WeaponState } from '../types.js';

/** Default bow definitions */
export const BOW_DEFINITIONS: WeaponDefinition[] = [
  {
    id: 'bow_standard',
    name: 'Standard Bow',
    category: 'bow',
    stats: {
      damage: 35,
      fireRate: 60,
      magazineCapacity: 1,
      reloadTime: 1500,
      recoilPattern: 1.5,
      spread: 1.5,
      range: 80,
      moveSpeedPenalty: 0.1,
      weight: 2.0,
      soundLevel: 40,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'bolt',
    baseRecoilPattern: [0.0, 1.0, 0.0, 0.8, 0.0],
    defaultAttachments: {},
  },
  {
    id: 'bow_recurve',
    name: 'Recurve Bow',
    category: 'bow',
    stats: {
      damage: 50,
      fireRate: 50,
      magazineCapacity: 1,
      reloadTime: 2000,
      recoilPattern: 2.0,
      spread: 1.2,
      range: 100,
      moveSpeedPenalty: 0.12,
      weight: 2.5,
      soundLevel: 38,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'bolt',
    baseRecoilPattern: [0.0, 1.5, 0.0, 1.2, 0.0],
    defaultAttachments: {},
  },
  {
    id: 'bow_compound',
    name: 'Compound Bow',
    category: 'bow',
    stats: {
      damage: 42,
      fireRate: 70,
      magazineCapacity: 1,
      reloadTime: 1800,
      recoilPattern: 1.2,
      spread: 1.0,
      range: 90,
      moveSpeedPenalty: 0.11,
      weight: 3.0,
      soundLevel: 35,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'bolt',
    baseRecoilPattern: [0.0, 0.8, 0.0, 0.6, 0.0],
    defaultAttachments: {},
  },
];

/** Arrow speed multipliers per bow type */
export const ARROW_SPEED: Record<string, number> = {
  bow_standard: 60,
  bow_recurve: 55,
  bow_compound: 65,
};

/** Arrow damage falloff per bow type (per meter past effective range) */
export const ARROW_FALLOFF: Record<string, number> = {
  bow_standard: 0.05,
  bow_recurve: 0.07,
  bow_compound: 0.06,
};

/** Create a bow instance from definition */
export function createBowInstance(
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

/** Get all bow definitions */
export function getBowDefinitions(): WeaponDefinition[] {
  return [...BOW_DEFINITIONS];
}

/** Get a bow definition by ID */
export function getBowDefinition(id: string): WeaponDefinition | undefined {
  return BOW_DEFINITIONS.find((d) => d.id === id);
}
