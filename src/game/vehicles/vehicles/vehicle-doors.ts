// spec: GAME-VEHICLE-DOORS-R001
// spec: GAME-VEHICLE-DOORS-R002
// spec: GAME-VEHICLE-DOORS-R003
// spec: GAME-VEHICLE-DOORS-R004
// Vehicle doors system — open, close, state, collision.

import type { DoorState as DoorStateInterface, InteractionResult } from './interfaces.js';

/**
 * Vehicle doors system implementation.
 * R001 — Open vehicle door.
 * R002 — Close vehicle door.
 * R003 — Track door state.
 * R004 — Check door collision.
 */
export class VehicleDoorsSystemImpl {
  private states: Map<string, VehicleDoorState> = new Map();

  /** R001: Open vehicle door. The game opens a vehicle door. */
  open(vehicleId: string, doorIndex: number): InteractionResult {
    const state = this.ensureState(vehicleId);
    const door = state.doors[doorIndex];
    if (door.isLocked) {
      return { success: false, message: 'Door is locked' };
    }
    door.isOpen = true;
    door.openProgress = 1;
    door.collisionActive = true;
    return { success: true, message: 'Door opened' };
  }

  /** R002: Close vehicle door. The game closes a vehicle door. */
  close(vehicleId: string, doorIndex: number): InteractionResult {
    const state = this.ensureState(vehicleId);
    const door = state.doors[doorIndex];
    door.isOpen = false;
    door.openProgress = 0;
    door.collisionActive = false;
    return { success: true, message: 'Door closed' };
  }

  /** R003: Track door state. The game tracks whether each door is open or closed. */
  getState(vehicleId: string): DoorStateInterface[] {
    const state = this.ensureState(vehicleId);
    return state.doors.map((d) => ({
      index: d.index,
      isOpen: d.isOpen,
      isLocked: d.isLocked,
      openProgress: d.openProgress,
      collisionActive: d.collisionActive,
    }));
  }

  /** R004: Check door collision. The game checks if a door collides with the world. */
  hasCollision(vehicleId: string, doorIndex: number): boolean {
    const state = this.ensureState(vehicleId);
    return state.doors[doorIndex]?.collisionActive ?? false;
  }

  /** Lock/unlock a specific door. */
  setDoorLock(vehicleId: string, doorIndex: number, locked: boolean): void {
    const state = this.ensureState(vehicleId);
    state.doors[doorIndex].isLocked = locked;
  }

  /** Lock/unlock all doors. */
  setAllDoorsLocked(vehicleId: string, locked: boolean): void {
    const state = this.ensureState(vehicleId);
    for (const door of state.doors) {
      door.isLocked = locked;
    }
  }

  private ensureState(vehicleId: string): VehicleDoorState {
    if (!this.states.has(vehicleId)) {
      this.states.set(vehicleId, {
        doors: [
          { index: 0, isOpen: false, isLocked: true, openProgress: 0, collisionActive: false },
          { index: 1, isOpen: false, isLocked: true, openProgress: 0, collisionActive: false },
          { index: 2, isOpen: false, isLocked: true, openProgress: 0, collisionActive: false },
          { index: 3, isOpen: false, isLocked: true, openProgress: 0, collisionActive: false },
        ],
      });
    }
    return this.states.get(vehicleId)!;
  }
}

interface VehicleDoorState {
  doors: VehicleDoorImpl[];
}

interface VehicleDoorImpl {
  index: number;
  isOpen: boolean;
  isLocked: boolean;
  openProgress: number;
  collisionActive: boolean;
}
