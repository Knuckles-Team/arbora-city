// GAME-VEHICLES-BOATS-R001
// Define boat types with speed, handling, and capacity.

import type { BoatState, VehicleState, Vec3 } from '../../types.js';

/** Boat type definitions available in the game world. */
export class BoatDefinition {
  private boatTypes: Map<string, BoatType> = new Map();

  /** Boat type configuration. */
  constructor() {
    this.registerDefaultTypes();
  }

  /** Define a boat type (R001). The game defines a boat with speed, handling, and capacity. */
  define(
    id: string,
    name: string,
    maxSpeed: number,
    handling: number,
    capacity: number,
  ): BoatType {
    const boatType: BoatType = {
      id,
      name,
      maxSpeed,
      handling,
      capacity,
      waterResistance: 0.95,
      turnRadius: 5 + (1 - handling) * 15,
      enginePower: maxSpeed * 0.1,
    };
    this.boatTypes.set(id, boatType);
    return boatType;
  }

  /** Get a boat type by id. */
  get(id: string): BoatType | undefined {
    return this.boatTypes.get(id);
  }

  /** List all defined boat types. */
  list(): BoatType[] {
    return Array.from(this.boatTypes.values());
  }

  /** Create a boat state instance from a boat type. */
  createState(boatType: BoatType, position: Vec3): BoatState {
    return {
      id: boatType.id,
      position: { ...position },
      rotation: { pitch: 0, yaw: 0, roll: 0 },
      speed: 0,
      throttleInput: 0,
      steerInput: 0,
      brakeInput: 0,
      health: 100,
      onWater: true,
      onLand: false,
      airborne: false,
      flipped: false,
      waterResistance: boatType.waterResistance,
      steeringAngle: 0,
      throttleLevel: 0,
      passengerCount: 0,
      collisionHandler: true,
    };
  }

  /** Register all default boat types. */
  private registerDefaultTypes(): void {
    this.define('speedboat', 'Speedboat', 80, 0.85, 4);
    this.define('fishing_boat', 'Fishing Boat', 30, 0.5, 6);
    this.define('yacht', 'Yacht', 45, 0.4, 10);
    this.define('jet_ski', 'Jet Ski', 70, 0.9, 2);
    this.define('patrol_boat', 'Patrol Boat', 65, 0.75, 4);
  }
}

/** Configuration for a single boat type. */
export interface BoatType {
  /** Unique boat type identifier. */
  id: string;
  /** Display name. */
  name: string;
  /** Maximum speed in units/s. */
  maxSpeed: number;
  /** Handling quality [0, 1]. */
  handling: number;
  /** Maximum passenger capacity. */
  capacity: number;
  /** Water resistance factor [0, 1]. */
  waterResistance: number;
  /** Turn radius in game units. */
  turnRadius: number;
  /** Engine power multiplier. */
  enginePower: number;
}
