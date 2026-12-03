// GAME-GAMEMODE-SPECTATE-JOIN — Spectator join public API
// CITY-ONLINE-R008.1 through CITY-ONLINE-R008.1

export {
  joinAsSpectator,
  leaveSpectator,
  isSpectating,
  getSpectators,
  resetSpectate,
  type SpectatorPlayer,
  type SpectateState,
} from './join';

export {
  getSpectatorList,
  getSpectatorCount,
  getSpectator,
  isSpectator,
  type SpectatorListItem,
} from './list';

export {
  switchTarget,
  getTarget,
  getAvailableTargets,
} from './switch';

export {
  enableFreeCamera,
  disableFreeCamera,
  moveFreeCamera,
  rotateFreeCamera,
  getFreeCameraState,
  isFreeCameraActive,
  resetFreeCamera,
  type FreeCameraState,
} from './free';
