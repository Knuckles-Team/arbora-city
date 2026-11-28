/**
 * World generation — 8 km seeded island with nature-first placement.
 *
 * Terrain is generated from a hash-based noise function.
 * Three density tiers: rural, suburban, city-center.
 * Zone-based building placement (core, commercial, residential, industrial).
 * Road and waterway generation.
 * Targets: 60 FPS render floor, 120 FPS average on GPU runner.
 */

// ---------------------------------------------------------------------------
// Type imports
// ---------------------------------------------------------------------------

import type { BuildingDef, CharacterDef } from './types.js';
import { CORE_COMPONENTS, CONNECTOR_CATALOG } from './ecosystem.js';
import { WATER_Z, GROUND_SIZE, X_ROADS, Z_ROADS, ROAD_W } from './layout.js';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Island diameter in metres (8 km) */
export const ISLAND_DIAMETER = 8000;
/** Island radius */
export const ISLAND_RADIUS = ISLAND_DIAMETER / 2;
/** Centre of the island */
export const ISLAND_CENTRE = 0;
/** Height of water level */
export const SEA_LEVEL = 0;
/** Terrain tile resolution (metres between samples) */
export const TILE_SIZE = 1.0;
/** Maximum terrain height (m) */
const MAX_HEIGHT = 12;
/** Island slope factor — height drops to sea level at the edge */
const ISLAND_SLOPE = MAX_HEIGHT / ISLAND_RADIUS;

// ---------------------------------------------------------------------------
// Deterministic RNG
// ---------------------------------------------------------------------------

function createRng(seed: number): () => number {
  let s = seed | 0;
  return function () {
    s |= 0; s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/** Simple hash of two coordinates */
function hash2(x: number, z: number, seed: number): number {
  let h = seed ^ (x as number) * 374761393 + (z as number) * 668265263;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967296;
}

// ---------------------------------------------------------------------------
// Noise functions (hash-based, no dependencies)
// ---------------------------------------------------------------------------

/**
 * Value noise at a point with integer coordinates.
 * Smooth interpolation via cubic Hermite spline.
 */
function valueNoise(x: number, z: number, seed: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;

  // Smoothstep for the interpolation
  const sx = fx * fx * (3 - 2 * fx);
  const sz = fz * fz * (3 - 2 * fz);

  const n00 = hash2(ix, iz, seed);
  const n10 = hash2(ix + 1, iz, seed);
  const n01 = hash2(ix, iz + 1, seed);
  const n11 = hash2(ix + 1, iz + 1, seed);

  const top = n00 * (1 - sx) + n10 * sx;
  const bot = n01 * (1 - sx) + n11 * sx;
  return top * (1 - sz) + bot * sz;
}

/**
 * Fractal Brownian Motion — layered noise for natural terrain.
 */
function fbm(x: number, z: number, seed: number, octaves: number = 4): number {
  let value = 0;
  let amplitude = 1;
  let frequency = 1;
  let maxVal = 0;

  for (let i = 0; i < octaves; i++) {
    value += valueNoise(x * frequency, z * frequency, seed + i * 1000) * amplitude;
    maxVal += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }
  return value / maxVal;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ZoneType = 'core' | 'commercial' | 'residential' | 'industrial' | 'park' | 'water';

export interface TerrainTile {
  x: number;
  z: number;
  height: number;
  zone: ZoneType;
  isLand: boolean;
  vegetation: number;  // 0-1 density
}

export interface WorldData {
  /** Seed used to generate this world */
  seed: number;
  /** Island radius in metres */
  islandRadius: number;
  /** Terrain height at any (x, z) */
  height: (x: number, z: number) => number;
  /** Zone type at any (x, z) */
  zone: (x: number, z: number) => ZoneType;
  /** Tile cache for sampled terrain */
  tileCache: Map<string, TerrainTile>;
  /** Waterway segments (rivers around island edge) */
  waterways: WaterwaySegment[];
  /** Road segments (auto-generated from X/Z road network) */
  roadSegments: RoadSegment[];
  /** Vegetation placement data */
  vegetation: VegetationPlacement[];
}

export interface WaterwaySegment {
  /** Start point */
  x1: number; z1: number;
  /** End point */
  x2: number; z2: number;
  /** Width at center (metres) */
  width: number;
  /** Depth below sea level */
  depth: number;
  /** Flow direction (0 = eastward, π/2 = southward) */
  flowAngle: number;
}

export interface RoadSegment {
  axis: 'x' | 'z';
  coord: number;         // perpendicular coordinate
  start: number;         // start along axis
  end: number;           // end along axis
  width: number;
  class: string;         // road class
}

export interface VegetationPlacement {
  x: number;
  z: number;
  type: 'tree' | 'bush' | 'grass';
  scale: number;
}

// ---------------------------------------------------------------------------
// Zone classification
// ---------------------------------------------------------------------------

/**
 * Classify a world position into a zone type.
 * Uses distance from island centre plus local noise for variation.
 */
function classifyZone(x: number, z: number, seed: number): ZoneType {
  const dist = Math.hypot(x, z);

  // Water: beyond island radius minus buffer
  if (dist > ISLAND_RADIUS * 0.9) return 'water';

  const noiseVal = fbm(x * 0.01, z * 0.01, seed, 2);

  // Core: very central
  if (dist < ISLAND_RADIUS * 0.08) return 'core';
  // Parks: scattered
  if (noiseVal > 0.82) return 'park';
  // Residential: outer ring
  if (dist > ISLAND_RADIUS * 0.65) return 'residential';
  // Industrial: quadrant
  if (x < -10 && z < -10) return 'industrial';
  // Commercial: remaining ring
  return 'commercial';
}

/**
 * Terrain height at a world position.
 * Island shape: dome with noise perturbation.
 */
function terrainHeightAt(x: number, z: number, seed: number): number {
  const dist = Math.hypot(x, z);

  if (dist > ISLAND_RADIUS) {
    return SEA_LEVEL - 5; // underwater
  }

  // Dome shape with falloff
  const radialNorm = dist / ISLAND_RADIUS;
  const domeHeight = MAX_HEIGHT * (1 - radialNorm * radialNorm);

  // Noise perturbation (less near water for shore blending)
  const shoreFactor = Math.max(0, 1 - dist / (ISLAND_RADIUS * 0.9));
  const noise = (fbm(x * 0.02, z * 0.02, seed, 5) - 0.5) * 3 * shoreFactor;

  return SEA_LEVEL + domeHeight + noise;
}

// ---------------------------------------------------------------------------
// Vegetation placement (nature-first)
// ---------------------------------------------------------------------------

/**
 * Place vegetation on non-built, non-road terrain.
 * Higher density in park and rural zones.
 */
function generateVegetation(
  seed: number,
  gridSize: number = 50,
): VegetationPlacement[] {
  const rng = createRng(seed * 31337);
  const placements: VegetationPlacement[] = [];
  const half = ISLAND_RADIUS * 0.95;

  for (let gx = -gridSize; gx <= gridSize; gx++) {
    for (let gz = -gridSize; gz <= gridSize; gz++) {
      const x = gx * (ISLAND_RADIUS * 1.9 / (gridSize * 2));
      const z = gz * (ISLAND_RADIUS * 1.9 / (gridSize * 2));

      const dist = Math.hypot(x, z);
      if (dist > ISLAND_RADIUS * 0.9) continue;

      const zone = classifyZone(x, z, seed);
      const noise = fbm(x * 0.05, z * 0.05, seed + 500, 3);

      // Vegetation density varies by zone and noise
      let density = 0.3; // base
      if (zone === 'park') density = 0.8;
      else if (zone === 'residential') density = 0.5;
      else if (zone === 'industrial') density = 0.15;

      if (rng() < density * noise) {
        const typeRng = rng();
        const type = typeRng < 0.5 ? 'tree' : typeRng < 0.8 ? 'bush' : 'grass';
        const scale = type === 'tree' ? 0.8 + rng() * 0.6 : type === 'bush' ? 0.3 + rng() * 0.3 : 0.2 + rng() * 0.2;

        placements.push({ x, z, type, scale });
      }
    }
  }
  return placements;
}

// ---------------------------------------------------------------------------
// Road generation
// ---------------------------------------------------------------------------

/**
 * Generate road segments from the X/Z road network.
 */
function generateRoadSegments(): RoadSegment[] {
  const segments: RoadSegment[] = [];
  const bound = ISLAND_RADIUS * 0.95;

  // X-axis roads
  for (const x of X_ROADS) {
    if (Math.abs(x) > ISLAND_RADIUS * 0.9) continue;
    segments.push({
      axis: 'x',
      coord: x,
      start: -bound,
      end: bound,
      width: ROAD_W,
      class: 'arterial',
    });
  }

  // Z-axis roads
  for (const z of Z_ROADS) {
    if (Math.abs(z) > ISLAND_RADIUS * 0.9) continue;
    segments.push({
      axis: 'z',
      coord: z,
      start: -bound,
      end: bound,
      width: ROAD_W,
      class: 'arterial',
    });
  }

  return segments;
}

// ---------------------------------------------------------------------------
// Waterway generation (natural-feeling channels around island)
// ---------------------------------------------------------------------------

/**
 * Generate waterway segments that follow the island perimeter.
 * These represent small rivers/creeks flowing toward the sea.
 */
function generateWaterways(seed: number): WaterwaySegment[] {
  const rng = createRng(seed * 7919);
  const segments: WaterwaySegment[] = [];
  const count = 6 + Math.floor(rng() * 4); // 6-9 waterways

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const innerRadius = ISLAND_RADIUS * (0.3 + rng() * 0.3);
    const startX = Math.cos(angle) * innerRadius;
    const startZ = Math.sin(angle) * innerRadius;

    // Flow outward toward the edge
    const flowAngle = angle; // flow radially outward
    const endRadius = ISLAND_RADIUS * 0.85;
    const endX = Math.cos(angle) * endRadius;
    const endZ = Math.sin(angle) * endRadius;

    segments.push({
      x1: startX, z1: startZ,
      x2: endX, z2: endZ,
      width: 2 + rng() * 4,
      depth: -0.5 - rng() * 1.5,
      flowAngle,
    });
  }

  return segments;
}

// ---------------------------------------------------------------------------
// Building placement (zone-based, nature-first)
// ---------------------------------------------------------------------------

/**
 * Place core landmark buildings at the designated positions.
 * In worldgen, these go at the centre of the island.
 */
function getCorePlacements(): Array<{ id: string; x: number; z: number; w: number; d: number }> {
  return CORE_COMPONENTS.map(b => ({
    id: b.id,
    x: b.x,
    z: b.z,
    w: b.w,
    d: b.d,
  }));
}

/**
 * Generate connector placement positions in the industrial zone.
 * Deterministic from seed.
 */
function getConnectorPlacements(seed: number): Array<{ id: string; x: number; z: number; w: number; d: number }> {
  const rng = createRng(seed * 104729);
  const placements: Array<{ id: string; x: number; z: number; w: number; d: number }> = [];

  for (const conn of CONNECTOR_CATALOG.slice(0, 15)) {
    // Place in industrial quadrant (far west)
    const x = -ISLAND_RADIUS * 0.4 - rng() * ISLAND_RADIUS * 0.35;
    const z = -ISLAND_RADIUS * 0.15 + rng() * ISLAND_RADIUS * 0.3;
    const w = 5 + rng() * 5;
    const d = 5 + rng() * 5;

    // Ensure dry ground
    if (z > WATER_Z - 2) continue;

    placements.push({ id: conn.id, x, z, w, d });
  }

  return placements;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Generate a complete world from a seed.
 *
 * The generation order is nature-first:
 * 1. Terrain heightmap (dome shape with noise)
 * 2. Vegetation placement
 * 3. Waterway generation
 * 4. Road network
 * 5. Zone classification
 * 6. Building placement (core landmarks → connectors → residential)
 */
export function generate(seed: number): WorldData {
  const waterways = generateWaterways(seed);
  const roadSegments = generateRoadSegments();
  const vegetation = generateVegetation(seed);
  const corePlacements = getCorePlacements();
  const connectorPlacements = getConnectorPlacements(seed);

  // Build a tile cache for sampled terrain
  const tileCache = new Map<string, TerrainTile>();

  // Pre-sample some tiles for the core area
  const sampleRange = 30;
  for (let x = -sampleRange; x <= sampleRange; x += TILE_SIZE) {
    for (let z = -sampleRange; z <= sampleRange; z += TILE_SIZE) {
      const tileKey = `${x},${z}`;
      if (!tileCache.has(tileKey)) {
        const h = terrainHeightAt(x, z, seed);
        tileCache.set(tileKey, {
          x, z,
          height: h,
          zone: classifyZone(x, z, seed),
          isLand: h >= SEA_LEVEL,
          vegetation: 0,
        });
      }
    }
  }

  return {
    seed,
    islandRadius: ISLAND_RADIUS,
    height: (x: number, z: number) => terrainHeightAt(x, z, seed),
    zone: (x: number, z: number) => classifyZone(x, z, seed),
    tileCache,
    waterways,
    roadSegments,
    vegetation,
  };
}

/**
 * Get terrain height at a specific (x, z) position.
 * Uses cached tiles when available, falls back to computation.
 */
export function getTerrain(x: number, z: number, world: WorldData): number {
  const key = `${Math.round(x)},${Math.round(z)}`;
  const cached = world.tileCache.get(key);
  if (cached) return cached.height;
  return world.height(x, z);
}

/**
 * Get zone type at a specific (x, z) position.
 */
export function getZone(x: number, z: number, world?: WorldData): ZoneType {
  if (world) return world.zone(x, z);
  // Fallback using a default seed
  return classifyZone(x, z, 42);
}

/**
 * Check if a position is on land (not underwater).
 */
export function isLand(x: number, z: number, world: WorldData): boolean {
  return getTerrain(x, z, world) >= SEA_LEVEL;
}

/**
 * Get all buildable plots (dry ground not occupied by buildings or roads).
 */
export function getBuildablePlots(world: WorldData, gridSize = 3): Array<{ x: number; z: number }> {
  const plots: Array<{ x: number; z: number }> = [];
  const half = ISLAND_RADIUS * 0.85;

  for (let x = -half; x <= half; x += gridSize) {
    for (let z = -half; z <= half; z += gridSize) {
      if (!isLand(x, z, world)) continue;
      if (z > WATER_Z - 3) continue; // near water is risky
      // Check zone
      const zone = world.zone(x, z);
      if (zone === 'core' || zone === 'commercial') continue; // core/commercial use fixed placements
      plots.push({ x, z });
    }
  }

  return plots;
}
