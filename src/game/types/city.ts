// spec: CITY-TRAFFIC-R009
// spec: CITY-TRAFFIC-R006
// spec: CITY-WORLD-R119.1
// spec: CITY-WORLD-R119.8
// spec: CITY-WORLD-R119.16
// spec: CITY-WORLD-R119.6
// spec: CITY-WORLD-R119.12
// spec: CITY-WORLD-R119.20
// spec: CITY-INTERIORS-R004.1
// spec: CITY-INTERIORS-R005.2
// spec: CITY-INTERIORS-R008.1
// spec: CITY-WORLD-R059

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
