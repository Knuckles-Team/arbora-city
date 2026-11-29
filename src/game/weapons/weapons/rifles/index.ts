// GAME-WEAPONS-RIFLES-R001
// GAME-WEAPONS-RIFLES-R002
// GAME-WEAPONS-RIFLES-R003
// GAME-WEAPONS-RIFLES-R004
// GAME-WEAPONS-RIFLES-R005
// GAME-WEAPONS-RIFLES-R006
// GAME-WEAPONS-RIFLES-R007
// GAME-WEAPONS-RIFLES-R008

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
