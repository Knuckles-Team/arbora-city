// GAME-WEAPONS-SNIPERS-R001
// GAME-WEAPONS-SNIPERS-R002
// GAME-WEAPONS-SNIPERS-R003
// GAME-WEAPONS-SNIPERS-R004
// GAME-WEAPONS-SNIPERS-R005
// GAME-WEAPONS-SNIPERS-R006
// GAME-WEAPONS-SNIPERS-R007
// GAME-WEAPONS-SNIPERS-R008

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
} from './scope.ts';

export {
  isBoltAction,
  operateBolt,
  type BoltResult,
} from './bolt.ts';

export {
  calculateBulletDrop,
  type BulletDropResult,
} from './ballistics.ts';

export {
  SNIPER_ATTACHMENTS,
  attachScope,
  attachCompensator,
  attachBipod,
  attachExtendedMagazine,
} from './attachments.ts';
