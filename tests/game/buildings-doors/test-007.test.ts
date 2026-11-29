// Test for GAME-BUILDINGS-DOORS-R007: Auto-close doors
// GAME-BUILDINGS-DOORS-R007

import { enableAutoClose, disableAutoClose } from '../../../src/game/buildings/doors/autoclose';

describe('GAME-BUILDINGS-DOORS-R007: Auto-close doors', () => {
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
    autoCloseEnabled: false,
    autoCloseActive: false,
    ...overrides,
  } as any);

  it('enables auto-close', () => {
    const door = createDoor();
    const enabled = enableAutoClose(door, { defaultTimeout: 5000, enabled: true });
    expect(enabled.autoCloseEnabled).toBe(true);
    expect(enabled.autoCloseTimeout).toBe(5000);
  });

  it('disables auto-close', () => {
    const door = createDoor({ autoCloseEnabled: true, autoCloseActive: true });
    const disabled = disableAutoClose(door);
    expect(disabled.autoCloseEnabled).toBe(false);
    expect(disabled.autoCloseActive).toBe(false);
  });
});
