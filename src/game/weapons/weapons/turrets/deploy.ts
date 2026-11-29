// GAME-WEAPONS-TURRETS-R001
// GAME-WEAPONS-TURRETS-R002
// GAME-WEAPONS-TURRETS-R003
// GAME-WEAPONS-TURRETS-R004
// GAME-WEAPONS-TURRETS-R005

import type { WeaponDefinition, WeaponInstance, WeaponState } from '../types.js';
import type { TurretDeployState } from '../types.js';

/** Default turret definitions */
export const TURRET_DEFINITIONS: WeaponDefinition[] = [
  {
    id: 'turret_light',
    name: 'Light Turret',
    category: 'turret',
    stats: {
      damage: 25,
      fireRate: 600,
      magazineCapacity: 100,
      reloadTime: 4000,
      recoilPattern: 1.0,
      spread: 0.5,
      range: 80,
      moveSpeedPenalty: 0.0,
      weight: 5.0,
      soundLevel: 80,
    },
    fireModes: ['single', 'full-auto'],
    defaultFireMode: 'full-auto',
    ammoType: 'round',
    baseRecoilPattern: [0.0, 0.3, 0.2, -0.1],
    defaultAttachments: {},
  },
  {
    id: 'turret_heavy',
    name: 'Heavy Turret',
    category: 'turret',
    stats: {
      damage: 50,
      fireRate: 300,
      magazineCapacity: 50,
      reloadTime: 5000,
      recoilPattern: 2.0,
      spread: 0.3,
      range: 120,
      moveSpeedPenalty: 0.0,
      weight: 10.0,
      soundLevel: 95,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'round',
    baseRecoilPattern: [0.0, 1.0, 0.5, -0.3],
    defaultAttachments: {},
  },
  {
    id: 'turret_railgun',
    name: 'Railgun Turret',
    category: 'turret',
    stats: {
      damage: 150,
      fireRate: 20,
      magazineCapacity: 10,
      reloadTime: 6000,
      recoilPattern: 5.0,
      spread: 0.05,
      range: 200,
      moveSpeedPenalty: 0.0,
      weight: 15.0,
      soundLevel: 100,
    },
    fireModes: ['single'],
    defaultFireMode: 'single',
    ammoType: 'energy',
    baseRecoilPattern: [0.0, 5.0, 0.0],
    defaultAttachments: {},
  },
];

/** Deployed turret registry */
const deployedTurrets: Map<string, TurretDeployState> = new Map();

/** Create a turret instance from definition */
export function createTurretInstance(
  definition: WeaponDefinition,
  _owner: string,
  _position: { x: number; y: number },
): WeaponInstance {
  return {
    definition,
    currentMagazine: definition.stats.magazineCapacity,
    reserveAmmo: definition.stats.magazineCapacity * 3,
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

/** Get all turret definitions */
export function getTurretDefinitions(): WeaponDefinition[] {
  return [...TURRET_DEFINITIONS];
}

/** Get a turret definition by ID */
export function getTurretDefinition(id: string): WeaponDefinition | undefined {
  return TURRET_DEFINITIONS.find((d) => d.id === id);
}

/** Deploy a turret at a position */
export function deployTurret(
  turretDef: WeaponDefinition,
  owner: string,
  position: { x: number; y: number },
): TurretDeployState {
  const turret: TurretDeployState = {
    deployed: true,
    position: { ...position },
    target: undefined,
    health: 100,
    maxHealth: 100,
    lastFiredAt: 0,
    ammoInMagazine: turretDef.stats.magazineCapacity,
    fireRate: turretDef.stats.fireRate,
    owner,
  };
  deployedTurrets.set(turretDef.id, turret);
  return turret;
}

/** Aim a turret at a target */
export function aimTurret(
  turretId: string,
  targetPosition: { x: number; y: number },
): boolean {
  const turret = deployedTurrets.get(turretId);
  if (!turret || !turret.deployed) return false;

  turret.target = `${targetPosition.x},${targetPosition.y}`;
  return true;
}

/** Fire a deployed turret */
export function fireTurret(turretId: string): boolean {
  const turret = deployedTurrets.get(turretId);
  if (!turret || !turret.deployed) return false;
  if (turret.ammoInMagazine <= 0) return false;

  const fireInterval = 60000 / turret.fireRate;
  const now = Date.now();

  if (now - turret.lastFiredAt < fireInterval) return false;

  turret.ammoInMagazine--;
  turret.lastFiredAt = now;
  return true;
}

/** Pick up a deployed turret */
export function pickupTurret(turretId: string): TurretDeployState | null {
  const turret = deployedTurrets.get(turretId);
  if (!turret) return null;

  turret.deployed = false;
  return turret;
}

/** Remove a turret permanently */
export function removeTurret(turretId: string): boolean {
  return deployedTurrets.delete(turretId);
}

/** Get a deployed turret */
export function getDeployedTurret(turretId: string): TurretDeployState | undefined {
  return deployedTurrets.get(turretId);
}

/** Get all deployed turrets */
export function getAllDeployedTurrets(): TurretDeployState[] {
  return Array.from(deployedTurrets.values()).filter((t) => t.deployed);
}
export type { TurretDeployState } from '../types.js';
