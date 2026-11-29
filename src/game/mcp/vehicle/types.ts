// spec: GAME-MCP-VEHICLE
// MCP vehicle type definitions — vehicle state, control, physics, and interaction.

import type { JsonValue } from '../core/types.js';

/** Vehicle types */
export type VehicleType = 'car' | 'motorcycle' | 'boat' | 'helicopter' | 'truck' | 'tank';

/** Vehicle subtypes by category */
export type VehicleCategory = 'sedan' | 'sport' | 'suv' | 'muscle' | 'supercar';

/** Vehicle control state */
export interface VehicleControls {
  throttle: number;
  brake: number;
  steering: number;
  handbrake: boolean;
  gear: number;
  headlights: boolean;
  horn: boolean;
  wipers: boolean;
}

/** Vehicle physical state */
export interface VehiclePhysics {
  speed: number;
  velocity: { x: number; y: number; z: number };
  acceleration: { x: number; y: number; z: number };
  angularVelocity: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  position: { x: number; y: number; z: number };
  onGround: boolean;
  onWater: boolean;
  onHelipad: boolean;
}

/** Vehicle condition state */
export interface VehicleCondition {
  engineHealth: number;
  bodyHealth: number;
  fuelLevel: number;
  maxFuel: number;
  tireCondition: number;
  overheated: boolean;
  locked: boolean;
  hotwired: boolean;
  stolen: boolean;
}

/** Vehicle interior state */
export interface VehicleInterior {
  passengerCount: number;
  trunkOpen: boolean;
  doors: { frontLeft: boolean; frontRight: boolean; rearLeft: boolean; rearRight: boolean };
  windows: { frontLeft: boolean; frontRight: boolean; rearLeft: boolean; rearRight: boolean; windshield: boolean; rearWindow: boolean };
}

/** Vehicle as exposed via MCP */
export interface Vehicle {
  id: string;
  type: VehicleType;
  category?: VehicleCategory;
  name: string;
  controls: VehicleControls;
  physics: VehiclePhysics;
  condition: VehicleCondition;
  interior: VehicleInterior;
  driverId?: string;
  passengers: string[];
  color: string;
  customParts: string[];
  radioStation?: string;
  sirenOn: boolean;
  lights: { sirens: boolean; flashers: boolean; spotlight: boolean };
}

/** Vehicle entry/exit result */
export interface VehicleEntryResult {
  success: boolean;
  vehicleId: string;
  driverId: string;
  seat: 'driver' | 'passenger' | 'rear';
  locked: boolean;
  hotwired?: boolean;
}

export type VehicleHandler = (params: JsonValue) => Promise<JsonValue>;
