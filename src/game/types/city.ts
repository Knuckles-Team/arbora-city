// spec: GAME-CITY-TRAFFIC-R001
// spec: GAME-CITY-TRAFFIC-R002
// spec: GAME-CITY-POWER-R001
// spec: GAME-CITY-WATER-SYSTEM-R001
// spec: GAME-CITY-PARKS-R001
// spec: GAME-CITY-STREETLIGHTS-R001
// spec: GAME-CITY-DRAINAGE-R001
// spec: GAME-CITY-CONSTRUCTION-R001
// spec: GAME-BUILDINGS-INTERIORS-R001
// spec: GAME-BUILDINGS-STAIRS-R001
// spec: GAME-BUILDINGS-DOORS-R001
// spec: GAME-SIMULATION-R001

import { type TileMap } from './tile';

/** City simulation state. */
export interface CityState {
  /** The tile map. */
  tileMap: TileMap;
  /** Current simulation tick. */
  tick: number;
  /** Whether the simulation is running. */
  running: boolean;
  /** Last tick timestamp in ms. */
  lastTickTime: number;
}

/** Simulation tick result with updated state. */
export interface TickResult {
  /** Updated tick number. */
  tick: number;
  /** Number of citizens moved this tick. */
  citizensMoved: number;
  /** Whether the simulation state changed. */
  stateChanged: boolean;
}

/** City engine configuration. */
export interface CityConfig {
  /** Map size (default 512). */
  mapSize: number;
  /** Initial citizen count (default 1000). */
  initialCitizens: number;
  /** Simulation tick rate in ms (default 100). */
  tickRateMs: number;
  /** Whether to enable auto-play. */
  autoPlay: boolean;
}
