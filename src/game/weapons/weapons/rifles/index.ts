// CITY-COMBAT-R001.3
// CITY-COMBAT-R011.4
// CITY-COMBAT-R011.1
// CITY-COMBAT-R014.1
// CITY-COMBAT-R015.1
// CITY-COMBAT-R016.2
// CITY-COMBAT-R015.1
// CITY-COMBAT-R015.1

export {
  RIFLE_DEFINITIONS,
  createRifleInstance,
  getRifleDefinitions,
  getRifleDefinition,
} from './define.js';

export {
  switchToRifle,
  type SwitchResult,
} from './switch.js';

export {
  fireRifle,
  type FireResult,
} from './fire.js';

export {
  getReloadState,
  startRifleReload,
  completeRifleReload,
  type ReloadResult,
} from './reload.js';

export {
  RIFLE_ATTACHMENTS,
  equipExtendedBarrel,
  equipScope,
  equipBipod,
  equipExtendedMagazine,
  getEffectiveRifleStats,
} from './attachments.js';
