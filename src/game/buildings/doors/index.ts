// Buildings doors subsystem public API
// GAME-BUILDINGS-DOORS

export {
  openDoor,
  canOpenDoor,
  getOpenProgress,
  type OpenOptions,
} from './open';
export {
  closeDoor,
  scheduleAutoClose,
  checkAutoClose,
  getAutoCloseRemaining,
  type CloseOptions,
} from './close';
export {
  lockDoor,
  isDoorLocked,
  hasValidKey,
  hasValidCode,
  type LockOptions,
} from './lock';
export {
  unlockDoor,
  forceUnlock,
  type UnlockOptions,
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
  type DestroyOptions,
} from './destroy';
export {
  enableAutoClose,
  disableAutoClose,
  tickAutoClose,
  type AutoCloseOptions,
} from './autoclose';
export {
  playDoorOpenSound,
  playDoorCloseSound,
  playDoorLockSound,
  shouldPlaySound,
  type SoundOptions,
} from './sound';
export { type DoorState } from '../types';
