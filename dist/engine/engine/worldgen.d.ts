/**
 * World generation — 8 km seeded island with nature-first placement.
 *
 * Terrain is generated from a hash-based noise function.
 * Three density tiers: rural, suburban, city-center.
 * Zone-based building placement (core, commercial, residential, industrial).
 * Road and waterway generation.
 * Targets: 60 FPS render floor, 120 FPS average on GPU runner.
 */
/** Island diameter in metres (8 km) */
export declare const ISLAND_DIAMETER = 8000;
/** Island radius */
export declare const ISLAND_RADIUS: number;
/** Centre of the island */
export declare const ISLAND_CENTRE = 0;
/** Height of water level */
export declare const SEA_LEVEL = 0;
/** Terrain tile resolution (metres between samples) */
export declare const TILE_SIZE = 1;
export type ZoneType = 'core' | 'commercial' | 'residential' | 'industrial' | 'park' | 'water';
export interface TerrainTile {
    x: number;
    z: number;
    height: number;
    zone: ZoneType;
    isLand: boolean;
    vegetation: number;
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
    x1: number;
    z1: number;
    /** End point */
    x2: number;
    z2: number;
    /** Width at center (metres) */
    width: number;
    /** Depth below sea level */
    depth: number;
    /** Flow direction (0 = eastward, π/2 = southward) */
    flowAngle: number;
}
export interface RoadSegment {
    axis: 'x' | 'z';
    coord: number;
    start: number;
    end: number;
    width: number;
    class: string;
}
export interface VegetationPlacement {
    x: number;
    z: number;
    type: 'tree' | 'bush' | 'grass';
    scale: number;
}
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
export declare function generate(seed: number): WorldData;
/**
 * Get terrain height at a specific (x, z) position.
 * Uses cached tiles when available, falls back to computation.
 */
export declare function getTerrain(x: number, z: number, world: WorldData): number;
/**
 * Get zone type at a specific (x, z) position.
 */
export declare function getZone(x: number, z: number, world?: WorldData): ZoneType;
/**
 * Check if a position is on land (not underwater).
 */
export declare function isLand(x: number, z: number, world: WorldData): boolean;
/**
 * Get all buildable plots (dry ground not occupied by buildings or roads).
 */
export declare function getBuildablePlots(world: WorldData, gridSize?: number): Array<{
    x: number;
    z: number;
}>;
//# sourceMappingURL=worldgen.d.ts.map