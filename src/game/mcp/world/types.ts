// spec: GAME-MCP-WORLD
// MCP world type definitions — world state, environment, terrain, and spawn controls.

import type { JsonValue } from '../core/types.js';

/** Terrain tile types */
export type TileType = 'road' | 'grass' | 'water' | 'building' | 'sidewalk' | 'park' | 'sand' | 'snow' | 'industrial' | 'residential' | 'commercial' | 'empty';

/** World zone types */
export type ZoneType = 'residential' | 'commercial' | 'industrial' | 'downtown' | 'suburban' | 'rural' | 'waterfront' | 'highway' | 'park' | 'military';

/** Weather states */
export type WeatherState = 'clear' | 'cloudy' | 'rain' | 'storm' | 'snow' | 'fog' | 'wind' | 'thunder';

/** Environment conditions */
export interface Environment {
  weather: WeatherState;
  timeOfDay: number;
  temperature: number;
  windSpeed: number;
  windDirection: number;
  visibility: number;
  precipitation: number;
  thunderActive: boolean;
}

/** World tile data */
export interface WorldTile {
  x: number;
  y: number;
  z: number;
  type: TileType;
  zone?: ZoneType;
  elevation: number;
  hasRoad: boolean;
  hasBuilding: boolean;
  buildingType?: string;
  roadConnected: boolean;
}

/** World zone data */
export interface WorldZone {
  id: string;
  type: ZoneType;
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
  tileCount: number;
  trafficDensity: number;
  buildingDensity: number;
  policePresence: number;
}

/** Spawn point definition */
export interface SpawnPoint {
  id: string;
  type: 'player' | 'npc' | 'vehicle' | 'item';
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  active: boolean;
  zone?: string;
  tag?: string;
}

/** World state as exposed via MCP */
export interface WorldState {
  tiles: WorldTile[];
  zones: WorldZone[];
  environment: Environment;
  spawnPoints: SpawnPoint[];
  activeWeather: WeatherState;
  dayNightCycle: number;
  worldSeed: string;
  tileSize: number;
  mapSize: number;
  generationVersion: number;
}

export type WorldHandler = (params: JsonValue) => Promise<JsonValue>;
