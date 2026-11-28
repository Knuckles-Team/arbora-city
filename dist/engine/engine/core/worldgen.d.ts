import { type RoadGraph } from '../scene3d/roads';
export interface WorldRect {
    x: number;
    z: number;
    w: number;
    d: number;
}
/** A road span. A span with a curve is the quadratic centreline between its endpoints, not the chord. */
export interface RoadSpan {
    x1: number;
    z1: number;
    x2: number;
    z2: number;
    width: number;
    curve?: number;
    id?: string;
}
export interface GeneratedRoad {
    id: string;
    x1: number;
    z1: number;
    x2: number;
    z2: number;
    width: number;
}
export interface LayoutIssue {
    kind: 'building-overlap' | 'road-overlap' | 'road-clearance' | 'terrain-slope' | 'water-exclusion';
    ids: [string, string];
}
export type RegionalZone = 'waterfront' | 'civic-core' | 'suburban' | 'rural';
export type RegionalBiome = 'grassland' | 'jungle' | 'sand' | 'canyon' | 'alpine' | 'snow';
/** A streamed 9×9 world tile.  This is data, not render state, so every
 * viewer gets the same coast, terrain and zoning from the saved recipe. */
export interface RegionalTile {
    id: string;
    x: number;
    z: number;
    zone: RegionalZone;
    height: number;
    hasWater: boolean;
    foliage: 'palm' | 'broadleaf' | 'scrub';
    facade: 'coral' | 'mango' | 'aqua' | 'lime';
}
/** A low-detail, non-interactive volume used beyond the active city chunk. */
export interface RegionalMassing {
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    yaw?: number;
    access?: {
        roadId: string;
        roadX: number;
        roadZ: number;
        doorX: number;
        doorZ: number;
    };
    facade: RegionalTile['facade'];
    zone: Exclude<RegionalZone, 'waterfront'>;
}
/** The world seed is part of the city recipe, never a call to Math.random. */
export declare function cityWorldSeed(search: string, sandbox: boolean): number;
export declare const CITY_WORLD_SEED: number;
export declare const SEA_LEVEL_M = -0.18;
/** Returns a point on the deterministic coastline, inset (+) or offshore (-). */
export declare function islandCoastPoint(theta: number, inset?: number, seed?: number): {
    x: number;
    z: number;
};
/** Approximate metres from a point to the coast; negative values are sea. */
export declare function islandShoreDistance(x: number, z: number, seed?: number): number;
/** Smooth, deterministic terrain height in metres for a ground coordinate. */
export declare function terrainHeight(x: number, z: number, seed?: number): number;
/** Smoothly preserves a flat, serviceable civic basin while the regional map rises around it. */
export declare function regionalTerrainHeight(x: number, z: number, seed?: number): number;
/** A deterministic climate/landform label for terrain tinting and placement. */
export declare function regionalBiome(x: number, z: number): RegionalBiome;
/**
 * The playable region is a single deterministic island, not a square ground
 * plane with an arbitrary ocean edge. A restrained coastline perturbation
 * keeps the silhouette natural while preserving a broad, buildable basin.
 */
export declare function isIslandLand(x: number, z: number, seed?: number): boolean;
/** The same centreline and half-width drive water exclusion and rendering. */
export declare function riverCentreAt(z: number): number;
export declare const RIVER_HALF_WIDTH = 8;
/** The coast and river corridor reserved by the regional recipe. */
export declare function isRegionalWater(x: number, z: number, seed?: number, setback?: number): boolean;
/** Height of the same triangulated ground mesh used by the renderer. */
export declare function islandSurfaceHeight(x: number, z: number, seed?: number): number;
export interface RegionalPlant {
    x: number;
    z: number;
    scale: number;
    biome: RegionalBiome;
}
/** Seeded vegetation is shared world data, with clearance from water, paths, roads and parcels. */
export declare function generateRegionalPlants(graph: RoadGraph, seed: number, obstacles: readonly WorldRect[], paths?: readonly {
    roadX: number;
    roadZ: number;
    entranceX: number;
    entranceZ: number;
}[]): RegionalPlant[];
/** Survey the rotated foundation in bounded cells, with clearance at each sample. */
export declare function isDryFootprint(rect: WorldRect, yaw?: number, seed?: number): boolean;
/** Approximate grade using the same terrain recipe the renderer displaces. */
export declare function terrainSlope(x: number, z: number, seed?: number): number;
/**
 * The inexpensive regional recipe used by the streaming layer.  It gives the
 * city a legible urban-to-rural transition and reserves a continuous coastal
 * water corridor before any parcel or road assets are emitted.  Keeping this
 * deterministic is what makes collision validation useful across clients.
 */
export declare function generateRegionalTiles(seed?: number, tileSize?: number): RegionalTile[];
/**
 * Generate distant regional silhouettes from the same recipe as the terrain.
 * These are intentionally outside the editable connector basin: they make a
 * large map read as a city and countryside without inventing connector state
 * or spending hundreds of draw calls on off-screen simulation buildings.
 */
export declare function generateRegionalMassing(seed?: number, tileSize?: number, roads?: readonly {
    x1: number;
    z1: number;
    x2: number;
    z2: number;
    width: number;
}[]): RegionalMassing[];
/** True when two axis-aligned footprints overlap, including a safety buffer. */
export declare function rectsOverlap(a: WorldRect, b: WorldRect, clearance?: number): boolean;
/** A prop/building may not enter a road carriageway plus its declared verge. */
export declare function clearsRoad(x: number, z: number, roads: readonly RoadSpan[], margin?: number): boolean;
/** The minimum metres between two 2-D segments; 0 when they intersect. */
export declare function segSegClearanceM(x1: number, z1: number, x2: number, z2: number, x3: number, z3: number, x4: number, z4: number): number;
/** True when a point sits inside a rotated (plan) rectangle. */
export declare function inRotatedRect(px: number, pz: number, x: number, z: number, w: number, d: number, yaw?: number): boolean;
/**
 * The minimum metres between a rotated footprint (in plan) and a road
 * segment: the footprint is never reported clear while the carriageway
 * crosses it, whatever the yaw.
 */
export declare function rectSegClearanceM(x: number, z: number, w: number, d: number, yaw: number, x1: number, z1: number, x2: number, z2: number): number;
/** The whole rotated footprint, not just its centre, clears every road carriageway. */
export declare function footprintClearsRoads(rect: WorldRect, yaw: number, roads: readonly RoadSpan[], margin?: number): boolean;
export interface RoadsideProp {
    roadId: string;
    kind: 'shelter' | 'hydrant' | 'lamp';
    x: number;
    z: number;
    rotation: number;
}
export interface FrontageRequest {
    id: string;
    w: number;
    d: number;
}
export interface FrontageSite extends FrontageRequest {
    x: number;
    z: number;
    roadId: string;
    roadX: number;
    roadZ: number;
    entranceX: number;
    entranceZ: number;
}
/** Allocate bounded, dry parcels next to the actual generated road network. */
export declare function generateFrontageSites(graph: RoadGraph, seed: number, requests: readonly FrontageRequest[]): FrontageSite[];
/** Seeded roadside furniture with dry foundations and conservative clearance. */
export declare function generateRoadsideProps(graph: RoadGraph, seed: number, obstacles: readonly WorldRect[]): RoadsideProp[];
/** Grow a deterministic connected network while keeping corridors on dry, unoccupied ground. */
export declare function generateIslandRoads(seed: number, obstacles: readonly WorldRect[]): RoadGraph;
/** Place regional buildings beside existing roads, retaining a dry pedestrian approach. */
export declare function generateRoadsideMassing(graph: RoadGraph, seed: number, obstacles: readonly WorldRect[]): RegionalMassing[];
/** Deterministic rejection sampler used for vegetation and small props. */
export declare function clearPropPositions(seed: number, centre: {
    x: number;
    z: number;
}, count: number, radius: number, roads: readonly {
    x1: number;
    z1: number;
    x2: number;
    z2: number;
    width: number;
}[]): {
    x: number;
    z: number;
}[];
/**
 * Validate a generated district before it reaches the renderer.  A road may
 * meet another only at a declared shared endpoint; parcels must not overlap
 * each other or a road verge.  This is deliberately O(n²): a streamed tile
 * contains tens, not millions, of parcels, and this cheap gate avoids GPU
 * artifacts entirely.
 */
export declare function validateGeneratedLayout(parcels: readonly (WorldRect & {
    id: string;
})[], roads: readonly GeneratedRoad[], clearance?: number, options?: {
    maxSlope?: number;
    excludeWater?: boolean;
    seed?: number;
}): LayoutIssue[];
/** One placed element, stamped with the generator rule that produced it. */
export interface WorldPlacement {
    id: string;
    kind: 'road' | 'building' | 'vegetation' | 'prop';
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    yaw?: number;
    /** Road endpoints, for the junction rule of the placement audit (R062). */
    x1?: number;
    z1?: number;
    x2?: number;
    z2?: number;
    /** The generator rule that produced this element — the only provenance a placement may have (R059). */
    rule: string;
}
/** The complete world derived from the seed: environment, map and placements. */
export interface WorldManifest {
    seed: number;
    environment: {
        seaLevel: number;
        islandCentre: {
            x: number;
            z: number;
        };
        coastline: {
            theta: number;
            x: number;
            z: number;
        }[];
        biomes: {
            x: number;
            z: number;
            biome: RegionalBiome;
        }[];
        waterTiles: string[];
    };
    map: {
        tiles: RegionalTile[];
        zoneCounts: Record<RegionalZone, number>;
    };
    placements: WorldPlacement[];
}
/** The three density tiers of the generated map. */
export type DensityTier = 'rural' | 'suburban' | 'city-center';
/** A catalog building family as referenced by a tier program (dimensions from the catalog). */
export interface CatalogFamilyRef {
    id: string;
    w: number;
    d: number;
    h: number;
}
export interface ZoneSpawnRecipe {
    tier: DensityTier;
    /** Max spawns per district tile. */
    perTile: number;
    /** Probability the tile spawns at all (deterministic under the seed). */
    fill: number;
    minH: number;
    maxH: number;
    /** The catalog program: the families this zone may spawn. */
    program: readonly CatalogFamilyRef[];
}
export declare const CITY_CENTRE_PROGRAM: readonly CatalogFamilyRef[];
export declare const SUBURBAN_PROGRAM: readonly CatalogFamilyRef[];
export declare const RURAL_PROGRAM: readonly CatalogFamilyRef[];
export declare const WATERFRONT_PROGRAM: readonly CatalogFamilyRef[];
/** The tier and program recipe for a zone: density, height and program rules (R061). */
export declare function tierRecipeFor(zone: RegionalZone): ZoneSpawnRecipe;
/** A zone-based building spawn from the catalog recipes. */
export interface ZoneBuildingSpawn {
    id: string;
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    yaw: number;
    tier: DensityTier;
    zone: RegionalZone;
    familyId: string;
    /** The generator rule that produced this spawn. */
    rule: string;
}
/**
 * Zone-based building spawn (R061): each dry district tile spawns building
 * families from the catalog program of its tier at the tier's density,
 * height and program rules. Deterministic under the seed; a different seed
 * yields different counts, heights and programs. Tier boundaries emerge
 * from the generation (the distance field), not from hand-drawn lines.
 */
export declare function spawnZoneBuildings(seed?: number, roads?: readonly {
    x1: number;
    z1: number;
    x2: number;
    z2: number;
    width: number;
}[], existing?: readonly WorldRect[]): ZoneBuildingSpawn[];
/**
 * The world as the sole source of placement (R059): the environment
 * (terrain, biomes, the seeded coastline and hydrology), the map (district
 * tiles and the zone field) and every placement, all derived from the seed
 * through generator rules. The hand-authored catalog supplies the
 * vocabulary; nothing here is hand-placed. The same seed reproduces the
 * manifest bit-for-bit; a different seed yields a different but equally
 * complete world.
 */
export declare function generateWorld(seed?: number): WorldManifest;
/** The axis-aligned bounds of a rotated footprint (the placement envelope in plan). */
export declare function rotatedAabb(x: number, z: number, w: number, d: number, yaw?: number): WorldRect;
export interface ManifestAuditIssue {
    kind: 'footprint-overlap' | 'road-junction' | 'wet-footprint';
    ids: [string, string];
}
/**
 * The full-manifest placement audit (R062): no two placed elements may
 * overlap in footprint or envelope (the envelope is the footprint times
 * height, so plan non-overlap implies envelope non-overlap); roads may
 * meet only at a declared shared endpoint; and no dry infrastructure
 * covers mapped water — every placement stands on a dry footprint.
 */
export declare function auditManifest(seed: number, manifest: WorldManifest): ManifestAuditIssue[];
//# sourceMappingURL=worldgen.d.ts.map