// CITY-COMBAT-R001.2
// CITY-COMBAT-R011.4
// CITY-COMBAT-R011.1
// CITY-COMBAT-R014.1
// CITY-COMBAT-R015.1
// CITY-COMBAT-R016.2
// CITY-COMBAT-R015.1
// CITY-COMBAT-R015.1

export {
  SMG_DEFINITIONS,
  createSmgInstance,
  getSmgDefinitions,
  getSmgDefinition,
} from './define.js';

export {
  switchToSmg,
  type SwitchResult,
} from './switch.js';

export {
  fireSmg,
  type FireResult,
} from './fire.js';

export {
  getReloadState,
  startSmgReload,
  completeSmgReload,
  type ReloadResult,
} from './reload.js';

export {
  SMG_ATTACHMENTS,
  equipExtendedBarrel,
  equipSight,
  equipStock,
  equipExtendedMagazine,
} from './attachments.js';
