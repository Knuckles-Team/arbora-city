// GAME-GAMEMODE-SPECTATE-JOIN — Spectator join public API
// GAME-GAMEMODE-SPECTATE-JOIN-R001 through GAME-GAMEMODE-SPECTATE-JOIN-R004

export {
  joinAsSpectator,
  leaveSpectator,
  isSpectating,
  getSpectators,
  resetSpectate,
  type SpectatorPlayer,
  type SpectateState,
} from './join.ts';

export {
  getSpectatorList,
  getSpectatorCount,
  getSpectator,
  isSpectator,
  type SpectatorListItem,
} from './list.ts';

export {
  switchTarget,
  getTarget,
  getAvailableTargets,
} from './switch.ts';

export {
  enableFreeCamera,
  disableFreeCamera,
  moveFreeCamera,
  rotateFreeCamera,
  getFreeCameraState,
  isFreeCameraActive,
  resetFreeCamera,
  type FreeCameraState,
} from './free.ts';
