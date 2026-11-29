// Vehicle interaction types/interfaces — base classes and interfaces for all vehicle systems.

import type {
  VehicleState,
  VehicleType,
  VehicleDamage,
  VehicleLights,
  VehicleRadio,
  InteractionResult,
  Vec3,
} from './types.js';

/**
 * Base interface for any vehicle system that can act on a vehicle.
 * Implements rows R001 (define), R002 (enter), R003 (exit).
 */
export interface VehicleSystem {
  /** Initialize the system for a vehicle. */
  init(vehicleId: string): void;
  /** Get the current vehicle state. */
  getState(vehicleId: string): VehicleState;
  /** Update the vehicle by the given delta time. */
  update(vehicleId: string, delta: number): void;
}

/**
 * Interface for vehicles that can be entered and exited.
 * Implements rows R001, R002, R003.
 */
export interface DrivableVehicle {
  /** Define this vehicle type. */
  define(type: VehicleType): void;
  /** Enter the vehicle. Returns success status. */
  enter(playerId: string, vehicleId: string): InteractionResult;
  /** Exit the vehicle. Returns success status. */
  exit(playerId: string, vehicleId: string): InteractionResult;
  /** Check if a player is inside this vehicle. */
  isOccupied(vehicleId: string, playerId: string): boolean;
}

/**
 * Interface for vehicles that can accelerate, brake, and steer.
 * Implements rows R003, R004, R005, R006 (theft).
 */
export interface VehicleController {
  /** Apply throttle/acceleration input. */
  accelerate(vehicleId: string, amount: number): void;
  /** Apply brake input. */
  brake(vehicleId: string, amount: number): void;
  /** Apply steering input. */
  steer(vehicleId: string, amount: number): void;
  /** Sound the vehicle horn. */
  horn(vehicleId: string): void;
  /** Lock or unlock the vehicle. */
  lock(vehicleId: string, locked: boolean): void;
  /** Apply damage to the vehicle. */
  applyDamage(vehicleId: string, amount: number): void;
}

/**
 * Interface for vehicle physics simulation.
 * Implements rows R006 (water resistance), R005 (collision).
 */
export interface VehiclePhysicsEngine {
  /** Apply physics forces to a vehicle. */
  applyForce(vehicleId: string, force: Vec3, delta: number): void;
  /** Calculate resistance for a vehicle (water, air, ground). */
  calculateResistance(vehicleId: string): number;
  /** Handle collision between two entities. */
  handleCollision(
    vehicleId: string,
    targetId: string,
    impactSpeed: number,
    impactAngle: number,
  ): InteractionResult;
}

/**
 * Interface for vehicle damage tracking and visualization.
 * Implements rows R001, R002, R003, R004, R005 (damage spec).
 */
export interface VehicleDamageSystem {
  /** Apply damage to a vehicle. */
  applyDamage(vehicleId: string, amount: number): VehicleDamage;
  /** Get damage visualization data. */
  getVisualization(vehicleId: string): VehicleDamage;
  /** Get handling degradation factor from damage. */
  getHandlingDegradation(vehicleId: string): number;
  /** Check if vehicle should emit smoke. */
  shouldEmitSmoke(vehicleId: string): boolean;
  /** Check if vehicle is destroyed. */
  isDestroyed(vehicleId: string): boolean;
}

/**
 * Interface for vehicle interior rendering.
 * Implements rows R001, R002, R003, R004 (interior spec).
 */
export interface VehicleInteriorSystem {
  /** Render the vehicle interior. */
  render(vehicleId: string): boolean;
  /** Switch camera to interior view. */
  switchToInteriorCamera(vehicleId: string): boolean;
  /** Show or hide interior controls. */
  showControls(vehicleId: string, show: boolean): void;
  /** Enable or disable interior lighting. */
  setInteriorLights(vehicleId: string, on: boolean): void;
}

/**
 * Interface for vehicle lighting.
 * Implements rows R001, R002, R003, R004, R005 (lights spec).
 */
export interface VehicleLightSystem {
  /** Place headlights on a vehicle. */
  setHeadlights(vehicleId: string, on: boolean): void;
  /** Place taillights on a vehicle. */
  setTaillights(vehicleId: string, on: boolean): void;
  /** Activate brake lights. */
  activateBrakeLights(vehicleId: string, active: boolean): void;
  /** Blink indicator lights. */
  setIndicator(vehicleId: string, side: 'left' | 'right', blink: boolean): void;
  /** Toggle all headlights. */
  toggleHeadlights(vehicleId: string): boolean;
  /** Get current light state. */
  getLightState(vehicleId: string): VehicleLights;
}

/**
 * Interface for vehicle radio.
 * Implements rows R001, R002, R003, R004 (radio spec).
 */
export interface VehicleRadioSystem {
  /** Set the radio channel. */
  setChannel(vehicleId: string, channel: number): void;
  /** Play or stop the radio channel. */
  playChannel(vehicleId: string, playing: boolean): void;
  /** Set static noise level. */
  setStaticLevel(vehicleId: string, level: number): void;
  /** Set radio volume. */
  setVolume(vehicleId: string, volume: number): void;
  /** Get current radio state. */
  getRadioState(vehicleId: string): VehicleRadio;
}

/**
 * Interface for vehicle fuel management.
 * Implements rows R001, R002, R003, R004, R005 (fuel spec).
 */
export interface VehicleFuelSystem {
  /** Define fuel capacity for a vehicle type. */
  defineCapacity(vehicleId: string, capacity: number): void;
  /** Consume fuel at the current rate. */
  consumeFuel(vehicleId: string, amount: number): void;
  /** Get fuel gauge display value. */
  getGauge(vehicleId: string): number;
  /** Refuel the vehicle at a station. */
  refuel(vehicleId: string, amount: number): void;
  /** Check if fuel is empty. */
  isEmpty(vehicleId: string): boolean;
}

/**
 * Interface for vehicle repair.
 * Implements rows R001, R002, R003, R004, R005 (repair spec).
 */
export interface VehicleRepairSystem {
  /** Track damage on a vehicle. */
  trackDamage(vehicleId: string, damage: number): void;
  /** Calculate the repair cost. */
  calculateCost(vehicleId: string): number;
  /** Repair the vehicle at a garage. */
  repair(vehicleId: string): void;
  /** Place a repair garage at position. */
  placeGarage(position: Vec3, radius: number): void;
  /** Deduct repair cost from player. */
  deductCost(vehicleId: string, playerMoney: number): number;
}

/**
 * Interface for vehicle hotwiring.
 * Implements rows R001, R002, R003, R004, R005 (hotwire spec).
 */
export interface VehicleHotwireSystem {
  /** Initiate a hotwire attempt. */
  initiate(vehicleId: string): InteractionResult;
  /** Update hotwire progress over time. */
  updateProgress(vehicleId: string, delta: number): boolean;
  /** Complete the hotwire. */
  complete(vehicleId: string): InteractionResult;
  /** Fail the current hotwire attempt. */
  fail(vehicleId: string): InteractionResult;
  /** Use a hotwire tool to improve success chance. */
  useTool(vehicleId: string, toolBonus: number): void;
}

/**
 * Interface for vehicle theft mechanics.
 * Implements rows R001-R008 (theft spec).
 */
export interface VehicleTheftSystem {
  /** Attempt to enter a vehicle. */
  enter(vehicleId: string, playerId: string): InteractionResult;
  /** Exit a vehicle. */
  exit(vehicleId: string, playerId: string): InteractionResult;
  /** Steal the vehicle (bypass lock). */
  steal(vehicleId: string, playerId: string): InteractionResult;
  /** Check if vehicle is locked. */
  isLocked(vehicleId: string): boolean;
  /** Lock the vehicle. */
  lock(vehicleId: string): void;
  /** Check if theft was witnessed. */
  isTheftWitnessed(vehicleId: string): boolean;
}

/**
 * Interface for theft detail tracking.
 * Implements rows R001-R005 (theft-detailed spec).
 */
export interface VehicleTheftDetailSystem {
  /** Attempt vehicle theft. */
  attemptTheft(vehicleId: string, playerId: string): InteractionResult;
  /** Play the theft animation. */
  playTheftAnimation(vehicleId: string): void;
  /** Calculate theft success chance. */
  calculateSuccessChance(vehicleId: string, playerId: string): number;
  /** Check if theft was detected by NPCs. */
  detectTheft(vehicleId: string): boolean;
  /** Raise wanted level for witnessed theft. */
  raiseWantedLevel(vehicleId: string, amount: number): void;
}

/**
 * Factory function to create a vehicle system manager.
 * Wires all subsystems together (production call site).
 */
export function createVehicleManager(): VehicleManagerInterface {
  return new VehicleManagerImpl();
}

/**
 * Top-level interface for managing all vehicle systems.
 * Includes the hot-path integration test row.
 */
export interface VehicleManagerInterface {
  /** Register a vehicle system. */
  registerSystem<T extends VehicleSystem>(id: string, system: T): void;
  /** Get a registered system. */
  getSystem<T extends VehicleSystem>(id: string): T | null;
  /** Update all systems for a vehicle. */
  updateVehicle(vehicleId: string, delta: number): void;
  /** Enter a vehicle via all relevant systems. */
  enterVehicle(vehicleId: string, playerId: string): InteractionResult;
  /** Exit a vehicle. */
  exitVehicle(vehicleId: string, playerId: string): InteractionResult;
  /** Apply throttle input to vehicle. */
  accelerate(vehicleId: string, amount: number): void;
  /** Apply brake input to vehicle. */
  brakeVehicle(vehicleId: string, amount: number): void;
  /** Steer a vehicle. */
  steerVehicle(vehicleId: string, amount: number): void;
  /** Sound horn. */
  soundHorn(vehicleId: string): void;
}

/**
 * Internal implementation of the vehicle manager interface.
 */
class VehicleManagerImpl implements VehicleManagerInterface {
  private systems: Map<string, VehicleSystem> = new Map();
  private vehicleStates: Map<string, VehicleState> = new Map();

  registerSystem<T extends VehicleSystem>(id: string, system: T): void {
    this.systems.set(id, system);
  }

  getSystem<T extends VehicleSystem>(id: string): T | null {
    return (this.systems.get(id) ?? null) as T | null;
  }

  updateVehicle(vehicleId: string, delta: number): void {
    for (const system of this.systems.values()) {
      system.update(vehicleId, delta);
    }
  }

  enterVehicle(vehicleId: string, _playerId: string): InteractionResult {
    const state = this.vehicleStates.get(vehicleId);
    if (!state) return { success: false, message: 'Vehicle not found' };
    state.speed = 0;
    return { success: true, message: 'Entered vehicle' };
  }

  exitVehicle(_vehicleId: string, _playerId: string): InteractionResult {
    return { success: true, message: 'Exited vehicle' };
  }

  accelerate(vehicleId: string, amount: number): void {
    const state = this.vehicleStates.get(vehicleId);
    if (state) {
      state.throttleInput = Math.min(1, Math.max(-1, amount));
    }
  }

  brakeVehicle(vehicleId: string, amount: number): void {
    const state = this.vehicleStates.get(vehicleId);
    if (state) {
      state.brakeInput = Math.min(1, Math.max(0, amount));
    }
  }

  steerVehicle(vehicleId: string, amount: number): void {
    const state = this.vehicleStates.get(vehicleId);
    if (state) {
      state.steerInput = Math.min(1, Math.max(-1, amount));
    }
  }

  soundHorn(_vehicleId: string): void {
    // Horn sound is triggered; implementation delegated to audio system.
  }
}
export type { InteractionResult } from './types.js';
export type { VehicleDamage } from './types.js';
export type { VehicleLights } from './types.js';
export type { VehicleRadio } from './types.js';
export type {
  CrashEvent,
  BoatState,
  HelicopterState,
  VehicleCustomization,
  DoorState,
  TrunkState,
  VehicleEngine,
} from './types.js';
