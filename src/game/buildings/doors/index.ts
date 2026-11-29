// Buildings doors subsystem public API
// GAME-BUILDINGS-DOORS

export {
  openDoor,
  canOpenDoor,
  getOpenProgress,
  OpenOptions,
} from './open';
export {
  closeDoor,
  scheduleAutoClose,
  checkAutoClose,
  getAutoCloseRemaining,
  CloseOptions,
} from './close';
export {
  lockDoor,
  isDoorLocked,
  hasValidKey,
  hasValidCode,
  LockOptions,
} from './lock';
export {
  unlockDoor,
  forceUnlock,
  UnlockOptions,
} from './unlock';
export {
  jamDoor,
  unjamDoor,
  isDoorJammed,
  getJamStatus,
} from './jam';
export {
  destroyDoor,
  canInteractWithDoor,
  getDamageLevel,
  DestroyOptions,
} from './destroy';
export {
  enableAutoClose,
  disableAutoClose,
  tickAutoClose,
  AutoCloseOptions,
} from './autoclose';
export {
  playDoorOpenSound,
  playDoorCloseSound,
  playDoorLockSound,
  shouldPlaySound,
  SoundOptions,
} from './sound';
export { DoorState } from '../types';
