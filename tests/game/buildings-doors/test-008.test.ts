// Test for GAME-BUILDINGS-DOORS-R008: Door sound effects
// GAME-BUILDINGS-DOORS-R008

import { playDoorOpenSound, playDoorCloseSound, playDoorLockSound, shouldPlaySound } from '../../../src/game/buildings/doors/sound';

describe('GAME-BUILDINGS-DOORS-R008: Door sound effects', () => {
  const createDoor = (overrides = {}) => ({
    id: 'door-1',
    buildingId: 'b1',
    position: { x: 0, y: 0, z: 0 },
    rotation: 0,
    isOpen: false,
    isLocked: false,
    locked: false,
    jammed: false,
    jammedAt: 0,
    health: 100,
    destroyed: false,
    canOpen: true,
    canClose: true,
    canLock: true,
    canUnlock: true,
    canJam: true,
    canUnjam: true,
    canDestroy: true,
    playerCanInteract: true,
    soundPlayed: undefined,
    soundTimestamp: 0,
    playingOpenSound: false,
    playingCloseSound: false,
    ...overrides,
  } as any);

  it('plays open sound', () => {
    const door = createDoor();
    const result = playDoorOpenSound(door);
    expect(result.playingOpenSound).toBe(true);
  });

  it('plays close sound', () => {
    const door = createDoor();
    const result = playDoorCloseSound(door);
    expect(result.playingCloseSound).toBe(true);
  });

  it('plays lock sound', () => {
    const door = createDoor();
    const result = playDoorLockSound(door);
    expect(result.soundPlayed).toBe('lock');
  });

  it('checks if sound should play', () => {
    const door = createDoor({ soundPlayed: undefined });
    expect(shouldPlaySound(door, 'open')).toBe(true);
  });
});
