// CITY-COMBAT-R001.1
// CITY-COMBAT-R011.4
// CITY-COMBAT-R011.1
// CITY-COMBAT-R014.1
// CITY-COMBAT-R015.1
// CITY-COMBAT-R015.1
// CITY-COMBAT-R015.1
// CITY-COMBAT-R015.1

export {
  PISTOL_DEFINITIONS,
  createPistolInstance,
  getPistolDefinitions,
  getPistolDefinition,
} from './define.js';

export {
  switchToPistol,
  type SwitchResult,
} from './switch.js';

export {
  firePistol,
  type FireResult,
} from './fire.js';

export {
  getReloadState,
  startPistolReload,
  completePistolReload,
  type ReloadResult,
} from './reload.js';

export {
  PISTOL_ATTACHMENTS,
  equipGrip,
  equipLaser,
  equipSuppressor,
  equipExtendedMagazine,
  getEffectivePistolStats,
} from './attachments.js';
