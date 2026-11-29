// spec: GAME-VEHICLE-TRUNK-R001
// spec: GAME-VEHICLE-TRUNK-R002
// spec: GAME-VEHICLE-TRUNK-R003
// spec: GAME-VEHICLE-TRUNK-R004
// Vehicle trunk system — open, close, store, access.

import type { TrunkState as TrunkStateInterface, InteractionResult } from './interfaces.js';

/**
 * Vehicle trunk system implementation.
 * R001 — Open vehicle trunk.
 * R002 — Close vehicle trunk.
 * R003 — Store items in trunk.
 * R004 — Access trunk items.
 */
export class VehicleTrunkSystemImpl {
  private states: Map<string, VehicleTrunkState> = new Map();

  /** R001: Open vehicle trunk. The game opens the vehicle trunk. */
  open(vehicleId: string): InteractionResult {
    const state = this.ensureState(vehicleId);
    state.isOpen = true;
    return { success: true, message: 'Trunk opened' };
  }

  /** R002: Close vehicle trunk. The game closes the vehicle trunk. */
  close(vehicleId: string): InteractionResult {
    const state = this.ensureState(vehicleId);
    state.isOpen = false;
    return { success: true, message: 'Trunk closed' };
  }

  /** R003: Store items in trunk. The game stores items in the vehicle trunk. */
  storeItem(
    vehicleId: string,
    itemId: string,
    name: string,
    quantity: number,
  ): InteractionResult {
    const state = this.ensureState(vehicleId);
    if (!state.isOpen) {
      return { success: false, message: 'Trunk is closed' };
    }
    if (state.items.length >= state.capacity) {
      return { success: false, message: 'Trunk is full' };
    }

    state.items.push({ id: itemId, name, quantity });
    return { success: true, message: `Stored ${name}` };
  }

  /** R004: Access trunk items. The game allows accessing items in the trunk. */
  accessItem(vehicleId: string, index: number): InteractionResult {
    const state = this.ensureState(vehicleId);
    if (!state.isOpen) {
      return { success: false, message: 'Trunk is closed' };
    }
    const item = state.items[index];
    if (!item) {
      return { success: false, message: 'Invalid item index' };
    }
    return {
      success: true,
      message: `Accessed ${item.name}`,
      effect: { item },
    };
  }

  /** Get trunk state. */
  getTrunk(vehicleId: string): TrunkStateInterface {
    const state = this.ensureState(vehicleId);
    return {
      isOpen: state.isOpen,
      items: state.items.map((i) => ({ ...i })),
      capacity: state.capacity,
    };
  }

  /** Set trunk capacity. */
  setCapacity(vehicleId: string, capacity: number): void {
    this.ensureState(vehicleId).capacity = capacity;
  }

  private ensureState(vehicleId: string): VehicleTrunkState {
    if (!this.states.has(vehicleId)) {
      this.states.set(vehicleId, {
        isOpen: false,
        items: [],
        capacity: 20,
      });
    }
    return this.states.get(vehicleId)!;
  }
}

interface VehicleTrunkState {
  isOpen: boolean;
  items: TrunkItem[];
  capacity: number;
}

interface TrunkItem {
  id: string;
  name: string;
  quantity: number;
}
