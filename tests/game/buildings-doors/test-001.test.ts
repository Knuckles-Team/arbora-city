// Test for GAME-BUILDINGS-DOORS-R001: Open a door
// GAME-BUILDINGS-DOORS-R001

import { openDoor, canOpenDoor, getOpenProgress } from '../../../src/game/buildings/doors';

describe('GAME-BUILDINGS-DOORS-R001: Open a door', () => {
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
    ...overrides,
  } as any);

  it('opens a door', () => {
    const door = createDoor();
    const opened = openDoor(door);
    expect(opened.isOpen).toBe(true);
  });

  it('cannot open destroyed door', () => {
    const door = createDoor({ destroyed: true });
    expect(canOpenDoor(door)).toBe(false);
  });

  it('cannot open jammed door', () => {
    const door = createDoor({ jammed: true });
    expect(canOpenDoor(door)).toBe(false);
  });

  it('cannot open locked door', () => {
    const door = createDoor({ locked: true });
    expect(canOpenDoor(door)).toBe(false);
  });

  it('gets open progress', () => {
    const door = createDoor({ isOpen: true });
    expect(getOpenProgress(door)).toBe(1);
  });
});
