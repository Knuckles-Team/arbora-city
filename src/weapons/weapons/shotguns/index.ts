// GAME-WEAPONS-SHOTGUNS-R001
// GAME-WEAPONS-SHOTGUNS-R002
// GAME-WEAPONS-SHOTGUNS-R003
// GAME-WEAPONS-SHOTGUNS-R004
// GAME-WEAPONS-SHOTGUNS-R005
// GAME-WEAPONS-SHOTGUNS-R006
// GAME-WEAPONS-SHOTGUNS-R007
// GAME-WEAPONS-SHOTGUNS-R008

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
