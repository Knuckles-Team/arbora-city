// GAME-CITY-POWER-R001

import { type TileMap } from '../../../types/tile.js';

/** Power source type. */
export const PowerSourceType = {
  ThermalPlant: 0,
  SolarFarm: 1,
  WindFarm: 2,
  NuclearPlant: 3,
  Hydroelectric: 4,
} as const;
export type PowerSourceType = (typeof PowerSourceType)[keyof typeof PowerSourceType];

/** A power generation facility. */
export interface PowerSource {
  /** Unique source ID. */
  id: number;
  /** Source type. */
  type: PowerSourceType;
  /** Tile index of the facility. */
  tileIndex: number;
  /** Maximum output in power units. */
  maxOutput: number;
  /** Current output in power units. */
  currentOutput: number;
  /** Efficiency 0..1 (affected by weather, maintenance). */
  efficiency: number;
  /** Whether the source is online. */
  online: boolean;
  /** Cumulative uptime (ticks). */
  uptime: number;
}

/** Power grid state. */
export interface PowerGrid {
  /** All power sources. */
  sources: PowerSource[];
  /** Total current output. */
  totalOutput: number;
  /** Total demand across the city. */
  totalDemand: number;
  /** Whether the grid is stable. */
  stable: boolean;
  /** Grid frequency (nominal 60 Hz, ±2 Hz). */
  frequency: number;
  /** Whether a blackout is active. */
  blackoutActive: boolean;
  /** Blackout severity 0..1. */
  blackoutSeverity: number;
}

/** Default power plant outputs by type. */
const OUTPUT_RANGES: Record<PowerSourceType, { min: number; max: number }> = {
  [PowerSourceType.ThermalPlant]: { min: 500, max: 800 },
  [PowerSourceType.SolarFarm]: { min: 200, max: 600 },
  [PowerSourceType.WindFarm]: { min: 100, max: 400 },
  [PowerSourceType.NuclearPlant]: { min: 800, max: 1200 },
  [PowerSourceType.Hydroelectric]: { min: 300, max: 700 },
};

/**
 * Generate power sources for the city grid.
 * Places power plants at designated locations.
 * @param map - The city tile map.
 * @param count - Number of power sources to create.
 * @param idStart - Starting ID.
 * @returns Array of created PowerSource instances.
 */
export function generatePowerSources(
  _map: TileMap,
  count: number = 5,
  idStart: number = 0,
): PowerSource[] {
  const sources: PowerSource[] = [];
  const types = Object.values(PowerSourceType).filter(v => typeof v === 'number') as PowerSourceType[];

  for (let i = 0; i < count; i++) {
    const type = types[i % types.length];
    const range = OUTPUT_RANGES[type];
    const output = range.min + Math.floor(Math.random() * (range.max - range.min));

    sources.push({
      id: idStart + i,
      type,
      tileIndex: 0, // Will be set when placed
      maxOutput: output,
      currentOutput: output,
      efficiency: 1.0,
      online: true,
      uptime: 0,
    });
  }

  return sources;
}

/**
 * Place a power source at a given tile.
 * @param source - The power source to place.
 * @param tileIndex - Tile index for the source.
 */
export function placePowerSource(source: PowerSource, tileIndex: number): void {
  source.tileIndex = tileIndex;
}

/**
 * Calculate total grid output from all online sources.
 * @param sources - All power sources.
 * @returns Total current output.
 */
export function calculateTotalOutput(sources: PowerSource[]): number {
  return sources
    .filter(s => s.online)
    .reduce((sum, s) => sum + s.currentOutput, 0);
}

/**
 * Update uptime for all power sources.
 * @param sources - All power sources.
 * @param ticks - Ticks to advance.
 */
export function updateUptime(sources: PowerSource[], ticks: number = 1): void {
  for (const source of sources) {
    if (source.online) {
      source.uptime += ticks;
    }
  }
}

/**
 * Create a new grid state from sources and demand.
 * @param sources - All power sources.
 * @param totalDemand - Total city demand.
 * @returns Initial PowerGrid.
 */
export function createGrid(sources: PowerSource[], totalDemand: number): PowerGrid {
  const totalOutput = calculateTotalOutput(sources);

  return {
    sources,
    totalOutput,
    totalDemand,
    stable: totalOutput >= totalDemand,
    frequency: 60,
    blackoutActive: false,
    blackoutSeverity: 0,
  };
}
