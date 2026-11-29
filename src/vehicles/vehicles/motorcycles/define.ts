// GAME-VEHICLES-MOTO-R001
// Define motorcycle types with speed, handling, and stability.

import type { MotorcycleState, Vec3 } from '../../types.js';

/** Motorcycle type definitions. */
export class MotoDefinition {
  private motoTypes: Map<string, MotoType> = new Map();

  /** Register default motorcycle types. */
  constructor() {
    this.registerDefaultTypes();
  }

  /** Define a motorcycle type (R001). The game defines a motorcycle with speed, handling, and stability. */
  define(
    id: string,
    name: string,
    maxSpeed: number,
    handling: number,
    stability: number,
  ): MotoType {
    const motoType: MotoType = {
      id,
      name,
      maxSpeed,
      handling,
      stability,
      capacity: 2,
      health: 80,
      leanAngle: 0,
      wheelieStability: 0.8,
    };
    this.motoTypes.set(id, motoType);
    return motoType;
  }

  /** Get a motorcycle type by id. */
  get(id: string): MotoType | undefined {
    return this.motoTypes.get(id);
  }

  /** List all defined motorcycle types. */
  list(): MotoType[] {
    return Array.from(this.motoTypes.values());
  }

  /** Create a motorcycle state instance. */
  createState(motoType: MotoType, position: Vec3): MotorcycleState {
    return {
      id: motoType.id,
      position: { ...position },
      rotation: { pitch: 0, yaw: 0, roll: 0 },
      speed: 0,
      throttleInput: 0,
      steerInput: 0,
      brakeInput: 0,
      health: motoType.health,
      onWater: false,
      onLand: true,
      airborne: false,
      flipped: false,
      leanAngle: 0,
      wheelieActive: false,
      wheelieProgress: 0,
      wheelieStability: motoType.wheelieStability,
    };
  }

  /** Register all default motorcycle types. */
  private registerDefaultTypes(): void {
    this.define('street_bike', 'Street Bike', 90, 0.8, 0.7);
    this.define('dirt_bike', 'Dirt Bike', 75, 0.9, 0.6);
    this.define('sport_bike', 'Sport Bike', 110, 0.75, 0.65);
    this.define('chopper', 'Chopper', 60, 0.6, 0.5);
    this.define('enduro', 'Enduro Motorcycle', 80, 0.85, 0.75);
    this.define('cruiser', 'Cruiser', 70, 0.65, 0.55);
    this.define('supermoto', 'Supermoto', 85, 0.82, 0.7);
    this.define('trike', 'Trike', 55, 0.5, 0.9);
  }
}

/** Configuration for a single motorcycle type. */
export interface MotoType {
  /** Unique motorcycle type identifier. */
  id: string;
  /** Display name. */
  name: string;
  /** Maximum speed in units/s. */
  maxSpeed: number;
  /** Handling quality [0, 1]. */
  handling: number;
  /** Stability against flipping [0, 1]. */
  stability: number;
  /** Maximum passenger capacity. */
  capacity: number;
  /** Health points. */
  health: number;
  /** Current lean angle in radians. */
  leanAngle: number;
  /** Wheelie stability threshold. */
  wheelieStability: number;
}
