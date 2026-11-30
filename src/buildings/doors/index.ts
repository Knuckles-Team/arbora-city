// Buildings doors subsystem public API
// GAME-BUILDINGS-DOORS

export {
  openDoor,
  canOpenDoor,
  getOpenProgress,
  OpenOptions,
} from './open.ts';
export {
  closeDoor,
  scheduleAutoClose,
  checkAutoClose,
  getAutoCloseRemaining,
  CloseOptions,
} from './close.ts';
export {
  lockDoor,
  isDoorLocked,
  hasValidKey,
  hasValidCode,
  LockOptions,
} from './lock.ts';
export {
  unlockDoor,
  forceUnlock,
  UnlockOptions,
} from './unlock.ts';
export {
  jamDoor,
  unjamDoor,
  isDoorJammed,
  getJamStatus,
} from './jam.ts';
export {
  destroyDoor,
  canInteractWithDoor,
  getDamageLevel,
  DestroyOptions,
} from './destroy.ts';
export {
  enableAutoClose,
  disableAutoClose,
  tickAutoClose,
  AutoCloseOptions,
} from './autoclose.ts';
export {
  playDoorOpenSound,
  playDoorCloseSound,
  playDoorLockSound,
  shouldPlaySound,
  SoundOptions,
} from './sound.ts';
export { DoorState } from '../types.ts';
