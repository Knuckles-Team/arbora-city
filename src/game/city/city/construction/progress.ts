// GAME-CITY-CONSTRUCTION-R004

import { type ConstructionZone } from './place.js';
import { type ConstructionVehicle, getZoneWorkRate } from './vehicles.js';

/**
 * Progress a construction zone by a given number of ticks.
 * Adds work rate from active vehicles to zone progress.
 * @param zone - The zone to progress.
 * @param vehicles - All construction vehicles.
 * @param ticks - Number of ticks to simulate.
 * @returns true if the zone reached completion.
 */
export function progressConstruction(
  zone: ConstructionZone,
  vehicles: ConstructionVehicle[],
  ticks: number = 1,
): boolean {
  if (zone.complete) {
    return true;
  }

  const workRate = getZoneWorkRate(zone, vehicles);
  const increment = workRate * ticks;
  zone.progress = Math.min(100, zone.progress + increment);

  if (zone.progress >= 100) {
    zone.complete = true;
    return true;
  }

  return false;
}

/**
 * Progress multiple zones simultaneously.
 * @param zones - All construction zones.
 * @param vehicles - All construction vehicles.
 * @param ticks - Number of ticks.
 * @returns Number of zones completed.
 */
export function progressAllZones(
  zones: ConstructionZone[],
  vehicles: ConstructionVehicle[],
  ticks: number = 1,
): number {
  let completed = 0;
  for (const zone of zones) {
    if (zone.complete) {
      continue;
    }
    const workRate = getZoneWorkRate(zone, vehicles);
    zone.progress = Math.min(100, zone.progress + workRate * ticks);
    if (zone.progress >= 100) {
      zone.complete = true;
      completed++;
    }
  }
  return completed;
}

/**
 * Get the estimated time (ticks) until zone completion.
 * @param zone - The zone to evaluate.
 * @param vehicles - All construction vehicles.
 * @returns Estimated ticks remaining, or 0 if complete.
 */
export function estimateRemainingTicks(zone: ConstructionZone, vehicles: ConstructionVehicle[]): number {
  if (zone.complete) return 0;

  const workRate = getZoneWorkRate(zone, vehicles);
  if (workRate === 0) return Infinity;

  return Math.ceil((100 - zone.progress) / workRate);
}

/**
 * Get the progress percentage of a zone as a decimal (0..1).
 */
export function getProgressFraction(zone: ConstructionZone): number {
  return zone.progress / 100;
}
