// GAME-CITY-POWER-R006

import { PowerGrid, BlackoutCause, triggerBlackout } from './generate.js';
import { triggerBlackout as triggerBlackoutEvent } from './blackout.js';

/**
 * Cause a blackout due to a specific event.
 * Wraps blackout triggering with event context.
 * @param grid - The power grid.
 * @param cause - The cause of the blackout.
 * @param severity - Severity of the event (0..1).
 * @param affectedSources - Sources affected by the event.
 * @returns The created BlackoutEvent.
 */
export function causeBlackout(
  grid: PowerGrid,
  cause: BlackoutCause,
  severity: number = 1.0,
  affectedSources: number[] = [],
): ReturnType<typeof triggerBlackoutEvent> {
  // First, damage affected sources
  for (const source of grid.sources) {
    if (affectedSources.includes(source.id)) {
      source.efficiency = Math.max(0, source.efficiency - severity * 0.5);
      source.currentOutput = source.maxOutput * source.efficiency;
    }
  }

  // Recalculate total output
  grid.totalOutput = grid.sources
    .filter(s => s.online)
    .reduce((sum, s) => sum + s.currentOutput, 0);

  // Trigger the blackout event
  return triggerBlackoutEvent(grid, severity, cause);
}

/**
 * Cause a localized blackout in a specific area.
 * Only affects sources near the given tile index.
 * @param grid - The power grid.
 * @param mapWidth - Tile map width.
 * @param centerX - Center X of the affected area.
 * @param centerY - Center Y of the affected area.
 * @param radius - Radius of the affected area.
 * @param severity - Severity (0..1).
 * @returns The blackout event.
 */
export function causeLocalizedBlackout(
  grid: PowerGrid,
  mapWidth: number,
  centerX: number,
  centerY: number,
  radius: number,
  severity: number = 0.5,
): ReturnType<typeof triggerBlackoutEvent> {
  const affectedIds: number[] = [];

  for (const source of grid.sources) {
    const sx = source.tileIndex % mapWidth;
    const sy = Math.floor(source.tileIndex / mapWidth);
    const dist = Math.abs(sx - centerX) + Math.abs(sy - centerY);

    if (dist <= radius) {
      affectedIds.push(source.id);
    }
  }

  return causeBlackout(grid, BlackoutCause.StormDamage, severity, affectedIds);
}

/**
 * Simulate a grid overload event.
 * Reduces output proportionally across all sources.
 * @param grid - The power grid.
 * @param overloadFactor - Factor to reduce output (0..1, higher = more overload).
 * @returns The blackout event.
 */
export function causeOverload(
  grid: PowerGrid,
  overloadFactor: number = 0.5,
): ReturnType<typeof triggerBlackoutEvent> {
  for (const source of grid.sources) {
    if (source.online) {
      source.efficiency = Math.max(0.1, source.efficiency * (1 - overloadFactor));
      source.currentOutput = source.maxOutput * source.efficiency;
    }
  }

  grid.totalOutput = calculateTotalOutput(grid.sources);
  grid.frequency = 60 - overloadFactor * 10;

  return triggerBlackoutEvent(grid, overloadFactor, BlackoutCause.Overload);
}

/**
 * Calculate total output for a source list.
 */
function calculateTotalOutput(sources: { currentOutput: number; online: boolean }[]): number {
  return sources
    .filter(s => s.online)
    .reduce((sum, s) => sum + s.currentOutput, 0);
}
