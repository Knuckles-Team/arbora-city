// GAME-WEAPONS-BOWS-R001
// GAME-WEAPONS-BOWS-R002
// GAME-WEAPONS-BOWS-R003
// GAME-WEAPONS-BOWS-R004
// GAME-WEAPONS-BOWS-R005
// GAME-WEAPONS-BOWS-R006
// GAME-WEAPONS-BOWS-R007
// GAME-WEAPONS-BOWS-R008
export {
  BOW_DEFINITIONS,
  createBowInstance,
  getBowDefinitions,
  getBowDefinition,
} from './define.js';

export {
  switchToBow,
  type SwitchResult,
} from './switch.js';

export {
  drawBow,
  fireBow,
  type FireResult,
} from './fire.js';

export {
  getReloadState,
  startBowReload,
  completeBowReload,
  type ReloadResult,
} from './reload.js';

export {
  BOW_ATTACHMENTS,
  attachBowSight,
  attachBowGrip,
  attachBowString,
  attachBowStabilizer,
} from './attachments.js';
