// GAME-SIMULATION — Main simulation loop entry point
// Drives the city simulation tick, coordinating all subsystems

import { createTileMap } from './city-map.js';
import { createCitizenPool, updateCitizens } from './citizens.js';
import { createTileMapData } from '../types/tile.js';

/** Simulation state holding all city data. */
export interface SimulationState {
  /** Tile map data (zones and elevation). */
  mapData: ReturnType<typeof createTileMapData>;
  /** Citizen pool with positions. */
  citizens: ReturnType<typeof updateCitizens>;
  /** Current simulation tick. */
  tick: number;
  /** Whether the map was successfully generated. */
  mapReady: boolean;
  /** Load time for map generation. */
  loadTimeMs: number;
}

/**
 * Create a new simulation state with an initialized city.
 * This is the entry point called by the Web Worker.
 */
export function createSimulation(): SimulationState {
  // Generate the city tile map
  const mapResult = createTileMap();

  // Create the citizen pool
  const citizens = createCitizenPool();

  return {
    mapData: mapResult.data,
    citizens,
    tick: 0,
    mapReady: mapResult.roadsPlaced,
    loadTimeMs: mapResult.loadTimeMs,
  };
}

/**
 * Advance the simulation by one tick.
 * Updates citizen positions.
 */
export function simulateTick(state: SimulationState): SimulationState {
  state.tick++;

  // Advance citizen movement
  state.citizens = updateCitizens(state.citizens);

  return state;
}
