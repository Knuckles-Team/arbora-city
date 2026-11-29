// Test for GAME-BUILDINGS-DOORS-R003: Lock a door
// GAME-BUILDINGS-DOORS-R003

import { lockDoor, isDoorLocked, hasValidKey, hasValidCode } from '../../../src/game/buildings/doors/lock';

describe('GAME-BUILDINGS-DOORS-R003: Lock a door', () => {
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
    keyRequired: false,
    codeRequired: false,
    ...overrides,
  } as any);

  it('locks a door', () => {
    const door = createDoor();
    const locked = lockDoor(door);
    expect(locked.locked).toBe(true);
  });

  it('checks if door is locked', () => {
    const door = createDoor({ locked: true });
    expect(isDoorLocked(door)).toBe(true);
  });

  it('checks valid key', () => {
    const door = createDoor({ keyRequired: true, requiredKey: 'key-1' });
    expect(hasValidKey(door, 'key-1')).toBe(true);
    expect(hasValidKey(door, 'key-2')).toBe(false);
  });

  it('checks valid code', () => {
    const door = createDoor({ codeRequired: true, requiredCode: '1234' });
    expect(hasValidCode(door, '1234')).toBe(true);
    expect(hasValidCode(door, '5678')).toBe(false);
  });
});
