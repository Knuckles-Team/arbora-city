// Test for GAME-BUILDINGS-DOORS-R005: Jam a door
// GAME-BUILDINGS-DOORS-R005

import { jamDoor, unjamDoor, isDoorJammed, getJamStatus } from '../../../src/game/buildings/doors/jam';

describe('GAME-BUILDINGS-DOORS-R005: Jam a door', () => {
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

  it('jams a door', () => {
    const door = createDoor();
    const jammed = jamDoor(door);
    expect(jammed.jammed).toBe(true);
  });

  it('unjams a door', () => {
    const door = createDoor({ jammed: true });
    const unjammed = unjamDoor(door);
    expect(unjammed.jammed).toBe(false);
  });

  it('checks jam status', () => {
    const door = createDoor({ jammed: true });
    expect(isDoorJammed(door)).toBe(true);
  });

  it('gets jam status description', () => {
    const jammedDoor = createDoor({ jammed: true });
    expect(getJamStatus(jammedDoor)).toBe('jammed');

    const destroyedDoor = createDoor({ destroyed: true });
    expect(getJamStatus(destroyedDoor)).toBe('destroyed');

    const functionalDoor = createDoor();
    expect(getJamStatus(functionalDoor)).toBe('functional');
  });
});
