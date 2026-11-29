// GAME-CITY-POWER-R005

import { type PowerGrid } from './generate.js';

/** Light level applied to areas during power events. */
export interface LightLevel {
  /** Ambient light multiplier (0 = dark, 1 = full). */
  ambientMultiplier: number;
  /** Point light intensity multiplier. */
  pointMultiplier: number;
  /** Fog darkness factor. */
  fogDarkness: number;
  /** Whether street lights are affected. */
  affectsStreetLights: boolean;
}

/**
 * Get the light level configuration for a power state.
 * @param grid - The current power grid state.
 * @returns Light level settings for rendering.
 */
export function getLightLevel(grid: PowerGrid): LightLevel {
  if (grid.blackoutActive) {
    const severity = grid.blackoutSeverity;
    return {
      ambientMultiplier: 1 - severity * 0.8,
      pointMultiplier: 1 - severity,
      fogDarkness: severity * 0.5,
      affectsStreetLights: true,
    };
  }

  // Normal operation: partial darkening during low output
  const ratio = grid.totalDemand > 0 ? grid.totalOutput / grid.totalDemand : 1;
  const dimAmount = Math.max(0, 1 - ratio);

  return {
    ambientMultiplier: 1 - dimAmount * 0.3,
    pointMultiplier: 1 - dimAmount * 0.5,
    fogDarkness: dimAmount * 0.1,
    affectsStreetLights: dimAmount > 0.2,
  };
}

/**
 * Apply light darkening to an area based on power state.
 * @param baseLight - Original light value for the area.
 * @param grid - The power grid state.
 * @returns Adjusted light value.
 */
export function darkenArea(baseLight: number, grid: PowerGrid): number {
  if (grid.blackoutActive) {
    return baseLight * (1 - grid.blackoutSeverity * 0.9);
  }

  const ratio = grid.totalDemand > 0 ? grid.totalOutput / grid.totalDemand : 1;
  if (ratio >= 1) return baseLight;

  return baseLight * (0.5 + 0.5 * ratio);
}

/**
 * Check if an area should be considered dark due to power state.
 */
export function isAreaDark(grid: PowerGrid): boolean {
  return grid.blackoutActive || (grid.totalDemand > 0 && grid.totalOutput < grid.totalDemand * 0.2);
}

/**
 * Get the current night time light multiplier considering power.
 */
export function getNightMultiplier(grid: PowerGrid, isNight: boolean): number {
  if (!isNight) return 1;

  if (grid.blackoutActive) {
    return 0.2;
  }

  const ratio = grid.totalDemand > 0 ? grid.totalOutput / grid.totalDemand : 1;
  return Math.max(0.3, ratio);
}
