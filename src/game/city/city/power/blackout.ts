// GAME-CITY-POWER-R003

import { type PowerGrid } from './generate.js';

/** Blackout event data. */
export interface BlackoutEvent {
  /** Unique event ID. */
  eventId: number;
  /** Cause of the blackout. */
  cause: BlackoutCause;
  /** Severity 0..1. */
  severity: number;
  /** Estimated restore time in ticks. */
  estimatedRestoreTicks: number;
  /** Area affected (true = city-wide, false = localized). */
  cityWide: boolean;
}

/** Cause of a blackout. */
export const BlackoutCause = {
  Overload: 0,
  EquipmentFailure: 1,
  StormDamage: 2,
  Sabotage: 3,
  GridCollapse: 4,
} as const;
export type BlackoutCause = (typeof BlackoutCause)[keyof typeof BlackoutCause];

/**
 * Trigger a power blackout event.
 * @param grid - The power grid.
 * @param severity - Blackout severity (0..1).
 * @param cause - Cause of the blackout.
 * @returns The BlackoutEvent.
 */
export function triggerBlackout(
  grid: PowerGrid,
  severity: number = 1.0,
  cause: BlackoutCause = BlackoutCause.Overload,
): BlackoutEvent {
  grid.blackoutActive = true;
  grid.blackoutSeverity = severity;
  grid.stable = false;

  // Reduce output during blackout
  for (const source of grid.sources) {
    if (source.online) {
      source.efficiency *= (1 - severity);
      source.currentOutput = source.maxOutput * source.efficiency;
    }
  }

  grid.totalOutput = 0; // Recalculated by distributePower
  grid.frequency = 55 - severity * 10; // Frequency drops

  return {
    eventId: Math.random() * 10000,
    cause,
    severity,
    estimatedRestoreTicks: getEstimateRestoreTicks(severity, cause),
    cityWide: cause === BlackoutCause.GridCollapse || cause === BlackoutCause.Overload,
  };
}

/**
 * Check if a blackout should be triggered based on grid state.
 * Returns true if a blackout condition is met.
 */
export function shouldTriggerBlackout(grid: PowerGrid): boolean {
  // Trigger if output drops below 30% of demand
  if (grid.totalDemand > 0 && grid.totalOutput < grid.totalDemand * 0.3) {
    return true;
  }
  // Or if frequency is outside safe range
  if (Math.abs(60 - grid.frequency) > 5) {
    return true;
  }
  return false;
}

/**
 * Get estimated restore time based on severity and cause.
 */
function getEstimateRestoreTicks(severity: number, cause: BlackoutCause): number {
  const baseTime: Record<BlackoutCause, number> = {
    [BlackoutCause.Overload]: 100,
    [BlackoutCause.EquipmentFailure]: 200,
    [BlackoutCause.StormDamage]: 300,
    [BlackoutCause.Sabotage]: 500,
    [BlackoutCause.GridCollapse]: 600,
  };

  return baseTime[cause] + Math.floor(severity * 400);
}
