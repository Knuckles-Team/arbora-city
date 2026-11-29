// Test for GAME-BUILDINGS-DOORS-R006: Destroy a door
// GAME-BUILDINGS-DOORS-R006

import { destroyDoor, canInteractWithDoor, getDamageLevel } from '../../../src/game/buildings/doors/destroy';

describe('GAME-BUILDINGS-DOORS-R006: Destroy a door', () => {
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

  it('destroys a door with enough damage', () => {
    const door = createDoor({ health: 10 });
    const destroyed = destroyDoor(door, { damageAmount: 100 });
    expect(destroyed.destroyed).toBe(true);
    expect(destroyed.health).toBe(0);
  });

  it('damages a door without destroying', () => {
    const door = createDoor({ health: 50 });
    const damaged = destroyDoor(door, { damageAmount: 20 });
    expect(damaged.destroyed).toBe(false);
    expect(damaged.health).toBe(30);
  });

  it('cannot interact with destroyed door', () => {
    const door = createDoor({ destroyed: true });
    expect(canInteractWithDoor(door)).toBe(false);
  });

  it('gets damage level', () => {
    expect(getDamageLevel({ health: 90 } as any)).toBe('intact');
    expect(getDamageLevel({ health: 60 } as any)).toBe('damaged');
    expect(getDamageLevel({ health: 20 } as any)).toBe('heavily damaged');
    expect(getDamageLevel({ health: 10 } as any)).toBe('critical');
  });
});
