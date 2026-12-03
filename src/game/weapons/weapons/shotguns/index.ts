// CITY-COMBAT-R001.4
// CITY-COMBAT-R011.4
// CITY-COMBAT-R011.1
// CITY-COMBAT-R014.3
// CITY-COMBAT-R015.1
// CITY-COMBAT-R015.1
// CITY-COMBAT-R001.4
// CITY-COMBAT-R015.1

export {
  SHOTGUN_DEFINITIONS,
  createShotgunInstance,
  getShotgunDefinitions,
  getShotgunDefinition,
} from './define.js';

export {
  switchToShotgun,
  type SwitchResult,
} from './switch.js';

export {
  fireShotgun,
  type FireResult,
  type PelletHit,
} from './fire.js';

export {
  getReloadState,
  startShotgunReload,
  completeShotgunReload,
  type ReloadResult,
} from './reload.js';

export {
  SHOTGUN_ATTACHMENTS,
  equipChoke,
  equipExtendedBarrel,
  equipStock,
  equipExtendedMagazine,
} from './attachments.js';

export {
  isPumpAction,
  pumpShotgun,
  type PumpResult,
} from './pump.js';
