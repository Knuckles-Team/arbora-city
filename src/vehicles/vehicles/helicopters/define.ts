// GAME-VEHICLES-HELI-R001
// Define helicopter types with max altitude, speed, and weapon types.

import type { HelicopterState, Vec3 } from '../../types.js';

/** Helicopter type definitions available in the game world. */
export class HeliDefinition {
  private heliTypes: Map<string, HeliType> = new Map();

  /** Register default helicopter types. */
  constructor() {
    this.registerDefaultTypes();
  }

  /** Define a helicopter type (R001). The game defines a helicopter with max altitude, speed, and weapon types. */
  define(
    id: string,
    name: string,
    maxAltitude: number,
    maxSpeed: number,
    weapons: string[],
  ): HeliType {
    const heliType: HeliType = {
      id,
      name,
      maxAltitude,
      maxSpeed,
      weapons,
      acceleration: maxSpeed * 0.05,
      climbRate: maxAltitude * 0.02,
      capacity: 4,
      health: 200,
    };
    this.heliTypes.set(id, heliType);
    return heliType;
  }

  /** Get a helicopter type by id. */
  get(id: string): HeliType | undefined {
    return this.heliTypes.get(id);
  }

  /** List all defined helicopter types. */
  list(): HeliType[] {
    return Array.from(this.heliTypes.values());
  }

  /** Create a helicopter state instance. */
  createState(heliType: HeliType, position: Vec3): HelicopterState {
    return {
      id: heliType.id,
      position: { ...position },
      rotation: { pitch: 0, yaw: 0, roll: 0 },
      speed: 0,
      throttleInput: 0,
      steerInput: 0,
      brakeInput: 0,
      health: heliType.health,
      onWater: false,
      onLand: false,
      airborne: true,
      flipped: false,
      altitude: 0,
      maxAltitude: heliType.maxAltitude,
      takingOff: false,
      landed: false,
      rotationRate: 0,
      firingWeapons: false,
      activeWeapon: '',
    };
  }

  /** Register all default helicopter types. */
  private registerDefaultTypes(): void {
    this.define('civil_heli', 'Civilian Helicopter', 500, 60, []);
    this.define('transport_heli', 'Transport Helicopter', 400, 50, []);
    this.define('attack_heli', 'Attack Helicopter', 600, 80, ['minigun', 'rockets']);
    this.define('medevac_heli', 'Medevac Helicopter', 450, 55, []);
    this.define('news_chopper', 'News Chopper', 350, 70, []);
  }
}

/** Configuration for a single helicopter type. */
export interface HeliType {
  /** Unique helicopter type identifier. */
  id: string;
  /** Display name. */
  name: string;
  /** Maximum altitude in game units. */
  maxAltitude: number;
  /** Maximum forward speed in units/s. */
  maxSpeed: number;
  /** Available weapon types. */
  weapons: string[];
  /** Acceleration rate. */
  acceleration: number;
  /** Climb rate in units/s. */
  climbRate: number;
  /** Maximum passenger capacity. */
  capacity: number;
  /** Health points. */
  health: number;
}
