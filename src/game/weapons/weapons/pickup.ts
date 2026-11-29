// GAME-WEAPONS-PICKUP-R001

import type { WeaponDefinition } from './types.js';
import { getPistolDefinition, PISTOL_DEFINITIONS } from './pistols/define.js';
import { getRifleDefinition, RIFLE_DEFINITIONS } from './rifles/define.js';
import { getShotgunDefinition, SHOTGUN_DEFINITIONS } from './shotguns/define.js';
import { getSmgDefinition, SMG_DEFINITIONS } from './smgs/define.js';
import { getSniperDefinition, SNIPER_DEFINITIONS } from './snipers/define.js';
import { getBowDefinition, BOW_DEFINITIONS } from './bows/define.js';
import { getExplosiveDefinition, EXPLOSIVE_DEFINITIONS } from './explosives/define.js';
import { getTurretDefinition, TURRET_DEFINITIONS } from './turrets/deploy.js';
import { getMeleeDefinition, MELEE_DEFINITIONS } from './melee/define.js';

/** Weapon definition lookup by ID */
export function lookupWeaponDefinition(id: string): WeaponDefinition | undefined {
  return (
    getPistolDefinition(id) ??
    getRifleDefinition(id) ??
    getShotgunDefinition(id) ??
    getSmgDefinition(id) ??
    getSniperDefinition(id) ??
    getBowDefinition(id) ??
    getExplosiveDefinition(id) ??
    getTurretDefinition(id) ??
    getMeleeDefinition(id)
  );
}

/** Get all weapon definitions across all types */
export function getAllWeaponDefinitions(): WeaponDefinition[] {
  return [
    ...PISTOL_DEFINITIONS,
    ...RIFLE_DEFINITIONS,
    ...SHOTGUN_DEFINITIONS,
    ...SMG_DEFINITIONS,
    ...SNIPER_DEFINITIONS,
    ...BOW_DEFINITIONS,
    ...EXPLOSIVE_DEFINITIONS,
    ...TURRET_DEFINITIONS,
    ...MELEE_DEFINITIONS,
  ];
}
