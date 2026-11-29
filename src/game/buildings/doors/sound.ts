// Play sound effects when doors open or close
// GAME-BUILDINGS-DOORS-R008

import { type DoorState } from '../types';

export interface SoundOptions {
  volume?: number;
  loop?: boolean;
}

/**
 * Play sound effect when a door opens.
 */
export function playDoorOpenSound(
  door: DoorState,
  _options?: SoundOptions,
): DoorState {
  if (door.destroyed) return door;

  return {
    ...door,
    playingOpenSound: true,
    soundPlayed: 'open',
    soundTimestamp: Date.now(),
  };
}

/**
 * Play sound effect when a door closes.
 */
export function playDoorCloseSound(
  door: DoorState,
  _options?: SoundOptions,
): DoorState {
  if (door.destroyed) return door;

  return {
    ...door,
    playingCloseSound: true,
    soundPlayed: 'close',
    soundTimestamp: Date.now(),
  };
}

/**
 * Play sound effect when a door locks.
 */
export function playDoorLockSound(
  door: DoorState,
  _options?: SoundOptions,
): DoorState {
  return {
    ...door,
    soundPlayed: 'lock',
    soundTimestamp: Date.now(),
  };
}

/**
 * Check if a door sound should play.
 */
export function shouldPlaySound(
  door: DoorState,
  action: 'open' | 'close' | 'lock' | 'unlock',
): boolean {
  if (door.destroyed) return false;

  switch (action) {
    case 'open':
      return !door.playingOpenSound;
    case 'close':
      return !door.playingCloseSound;
    case 'lock':
      return !door.soundPlayed || door.soundPlayed !== 'lock';
    case 'unlock':
      return !door.soundPlayed || door.soundPlayed !== 'unlock';
  }

  return false;
}
