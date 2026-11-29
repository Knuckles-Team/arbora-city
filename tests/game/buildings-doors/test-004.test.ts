// Test for GAME-BUILDINGS-DOORS-R004: Unlock a door
// GAME-BUILDINGS-DOORS-R004

import { unlockDoor, forceUnlock } from '../../../src/game/buildings/doors/unlock';

describe('GAME-BUILDINGS-DOORS-R004: Unlock a door', () => {
  const createDoor = (overrides = {}) => ({
    id: 'door-1',
    buildingId: 'b1',
    position: { x: 0, y: 0, z: 0 },
    rotation: 0,
    isOpen: false,
    isLocked: false,
    locked: true,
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
    requiredKey: null,
    requiredCode: null,
    ...overrides,
  } as any);

  it('unlocks a door with correct key', () => {
    const door = createDoor({ keyRequired: true, requiredKey: 'key-1' });
    const unlocked = unlockDoor(door, { keyId: 'key-1' });
    expect(unlocked.locked).toBe(false);
  });

  it('rejects wrong key', () => {
    const door = createDoor({ keyRequired: true, requiredKey: 'key-1' });
    const unlocked = unlockDoor(door, { keyId: 'key-2' });
    expect(unlocked.locked).toBe(true);
  });

  it('forces unlock', () => {
    const door = createDoor({ locked: true });
    const forced = forceUnlock(door);
    expect(forced.locked).toBe(false);
  });
});
