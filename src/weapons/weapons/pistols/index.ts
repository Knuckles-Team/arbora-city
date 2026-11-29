// GAME-WEAPONS-PISTOLS-R001
// GAME-WEAPONS-PISTOLS-R002
// GAME-WEAPONS-PISTOLS-R003
// GAME-WEAPONS-PISTOLS-R004
// GAME-WEAPONS-PISTOLS-R005
// GAME-WEAPONS-PISTOLS-R006
// GAME-WEAPONS-PISTOLS-R007
// GAME-WEAPONS-PISTOLS-R008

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
