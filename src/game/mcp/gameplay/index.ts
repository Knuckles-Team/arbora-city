// spec: GAME-MCP-GAMEPLAY
// MCP gameplay public API — FPS controls: movement, shooting, camera, actions.

export type {
  MovementParams,
  CameraParams,
  ShootingParams,
  ActionType,
  PlayerPosition,
  PlayerState,
  ShotResult,
  GameplayTool,
} from './types.js';

export {
  createPlayerState,
  processMovement,
  rotateCamera,
  calculateMovementDelta,
} from './movement.js';

export {
  fireShot,
  reloadWeapon,
  selectWeapon,
  fireBurst,
  getAmmoCount,
  getRemainingShots,
} from './shooting.js';

export {
  setCameraAngle,
  setViewMode,
  setCameraDistance,
  resetCamera,
  panCamera,
  getCameraFOV,
} from './camera.js';

export {
  toggleCrouch,
  performJump,
  landPlayer,
  toggleSprint,
  executeActionSequence,
  getEffectiveSpeed,
} from './actions.js';
