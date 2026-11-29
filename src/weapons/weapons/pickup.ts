// GAME-WEAPONS-PICKUP-R001

import type { WeaponDefinition } from './types.js';
import { getPistolDefinition } from './pistols/define.js';
import { getRifleDefinition } from './rifles/define.js';
import { getShotgunDefinition } from './shotguns/define.js';
import { getSmgDefinition } from './smgs/define.js';
import { getSniperDefinition } from './snipers/define.js';
import { getBowDefinition } from './bows/define.js';
import { getExplosiveDefinition } from './explosives/define.js';
import { getTurretDefinition } from './turrets/deploy.js';
import { getMeleeDefinition } from './melee/define.js';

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
    ...require('./pistols/define.js').PISTOL_DEFINITIONS,
    ...require('./rifles/define.js').RIFLE_DEFINITIONS,
    ...require('./shotguns/define.js').SHOTGUN_DEFINITIONS,
    ...require('./smgs/define.js').SMG_DEFINITIONS,
    ...require('./snipers/define.js').SNIPER_DEFINITIONS,
    ...require('./bows/define.js').BOW_DEFINITIONS,
    ...require('./explosives/define.js').EXPLOSIVE_DEFINITIONS,
    ...require('./turrets/deploy.js').TURRET_DEFINITIONS,
    ...require('./melee/define.js').MELEE_DEFINITIONS,
  ];
}
