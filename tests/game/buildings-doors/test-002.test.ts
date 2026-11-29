// Test for GAME-BUILDINGS-DOORS-R002: Close a door
// GAME-BUILDINGS-DOORS-R002

import { closeDoor, scheduleAutoClose, checkAutoClose, getAutoCloseRemaining } from '../../../src/game/buildings/doors/close';
import { close as autocloseMod } from '../../../src/game/buildings/doors/autoclose';

describe('GAME-BUILDINGS-DOORS-R002: Close a door', () => {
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

  it('closes a door', () => {
    const door = createDoor({ isOpen: true });
    const closed = closeDoor(door, { trigger: 'player' });
    expect(closed.isOpen).toBe(false);
    expect(closed.closing).toBe(true);
  });

  it('schedules auto-close', () => {
    const door = createDoor();
    const scheduled = scheduleAutoClose(door, 5000);
    expect(scheduled.autoCloseActive).toBe(true);
  });
});
