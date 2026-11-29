// GAME-CITY-CONSTRUCTION-R002

import { type ConstructionZone } from './place.js';

/** Type of construction vehicle. */
export const ConstructionVehicleType = {
  Excavator: 0,
  Bulldozer: 1,
  Crane: 2,
  DumpTruck: 3,
  Paver: 4,
} as const;
export type ConstructionVehicleType = (typeof ConstructionVehicleType)[keyof typeof ConstructionVehicleType];

/** A construction vehicle within a zone. */
export interface ConstructionVehicle {
  /** Unique vehicle ID. */
  id: number;
  /** Vehicle type. */
  type: ConstructionVehicleType;
  /** Owning zone ID. */
  zoneId: number;
  /** Whether the vehicle is currently active. */
  active: boolean;
  /** Work rate (progress per tick). */
  workRate: number;
}

const VEHICLE_TYPES: ConstructionVehicleType[] = [
  ConstructionVehicleType.Excavator,
  ConstructionVehicleType.Bulldozer,
  ConstructionVehicleType.Crane,
  ConstructionVehicleType.DumpTruck,
  ConstructionVehicleType.Paver,
];

const DEFAULT_WORK_RATES: Record<ConstructionVehicleType, number> = {
  [ConstructionVehicleType.Excavator]: 3,
  [ConstructionVehicleType.Bulldozer]: 2,
  [ConstructionVehicleType.Crane]: 4,
  [ConstructionVehicleType.DumpTruck]: 1,
  [ConstructionVehicleType.Paver]: 2,
};

/**
 * Place construction vehicles inside a zone.
 * Places a configurable number per zone.
 * @param zone - The construction zone to place vehicles in.
 * @param count - Number of vehicles (default 3).
 * @param idStart - Base ID for generated vehicles.
 * @returns Array of created construction vehicles.
 */
export function placeConstructionVehicles(
  zone: ConstructionZone,
  count: number = 3,
  idStart: number = 0,
): ConstructionVehicle[] {
  const vehicles: ConstructionVehicle[] = [];
  for (let i = 0; i < count; i++) {
    const type = VEHICLE_TYPES[i % VEHICLE_TYPES.length];
    vehicles.push({
      id: idStart + i,
      type,
      zoneId: zone.id,
      active: true,
      workRate: DEFAULT_WORK_RATES[type],
    });
  }
  return vehicles;
}

/**
 * Get the total work rate of all active vehicles in a zone.
 */
export function getZoneWorkRate(zone: ConstructionZone, vehicles: ConstructionVehicle[]): number {
  return vehicles
    .filter(v => v.zoneId === zone.id && v.active)
    .reduce((sum, v) => sum + v.workRate, 0);
}

/**
 * Get vehicles for a specific zone.
 */
export function getVehiclesForZone(zoneId: number, vehicles: ConstructionVehicle[]): ConstructionVehicle[] {
  return vehicles.filter(v => v.zoneId === zoneId);
}

/**
 * Deactivate a vehicle by ID.
 */
export function deactivateVehicle(id: number, vehicles: ConstructionVehicle[]): boolean {
  const vehicle = vehicles.find(v => v.id === id);
  if (vehicle) {
    vehicle.active = false;
    return true;
  }
  return false;
}
