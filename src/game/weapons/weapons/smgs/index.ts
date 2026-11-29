// GAME-WEAPONS-SMGS-R001
// GAME-WEAPONS-SMGS-R002
// GAME-WEAPONS-SMGS-R003
// GAME-WEAPONS-SMGS-R004
// GAME-WEAPONS-SMGS-R005
// GAME-WEAPONS-SMGS-R006
// GAME-WEAPONS-SMGS-R007
// GAME-WEAPONS-SMGS-R008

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
