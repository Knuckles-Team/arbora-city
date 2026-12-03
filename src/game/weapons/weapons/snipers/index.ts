// CITY-COMBAT-R001.5
// CITY-COMBAT-R011.4
// CITY-COMBAT-R011.1
// CITY-COMBAT-R014.1
// CITY-COMBAT-R016.2
// CITY-COMBAT-R001.5
// CITY-COMBAT-R017.2
// CITY-COMBAT-R015.1

export {
  SNIPER_DEFINITIONS,
  createSniperInstance,
  getSniperDefinitions,
  getSniperDefinition,
} from './define.js';

export {
  switchToSniper,
  type SwitchResult,
} from './switch.js';

export {
  fireSniper,
  type FireResult,
} from './fire.js';

export {
  getReloadState,
  startSniperReload,
  completeSniperReload,
  type ReloadResult,
} from './reload.js';

export {
  hasScope,
  getZoomLevel,
  zoomSniperScope,
  unzoomSniperScope,
  type ScopeResult,
} from './scope.js';

export {
  isBoltAction,
  operateBolt,
  type BoltResult,
} from './bolt.js';

export {
  calculateBulletDrop,
  type BulletDropResult,
} from './ballistics.js';

export {
  SNIPER_ATTACHMENTS,
  attachScope,
  attachCompensator,
  attachBipod,
  attachExtendedMagazine,
} from './attachments.js';
