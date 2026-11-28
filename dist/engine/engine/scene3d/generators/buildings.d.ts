/**
 * @file generators/buildings.ts
 * @description The building generator (OVERSTORY-DESIGN-R012.10): parametric,
 * seeded, reviewed code that emits clean building geometry from a footprint,
 * floor count and district archetype, with unified UVs onto the shared
 * texture atlas (the building band: v 0.25–0.75, one column per building).
 * The same seed always produces the same asset, the output stays within its
 * triangle budget, and the manifest entry's hash regenerates from the recipe
 * (R012.10's bound test).
 */
import * as THREE from 'three';
/** The district archetypes the building kit recognises (R012.3). */
export type DistrictArchetype = 'gateway' | 'datahall' | 'workshop' | 'storehouse' | 'studio' | 'docks';
export interface BuildingParams {
    /** The deterministic seed: the same seed always produces the same asset. */
    seed: number;
    /** The architectural archetype the kit builds from. */
    archetype: DistrictArchetype;
    /** The footprint in metres (w × d). */
    footprint: [number, number];
    /** The storey count (1..16). */
    floors: number;
}
/** The shared atlas region a building's UVs occupy (R012.2 trim sheet). */
export interface AtlasRegion {
    u0: number;
    v0: number;
    u1: number;
    v1: number;
}
export interface BuildingAsset {
    /** The clean building geometry (floors, window bands, roof). */
    geometry: THREE.BufferGeometry;
    /** The trim-sheet region its UVs are mapped onto. */
    atlas: AtlasRegion;
    /** The triangle count, measured from the geometry. */
    triangles: number;
}
/** The FNV-1a hash a manifest entry pins against (R012.10: regenerates to its locked hash). */
export declare function fnv1a(bytes: Uint8Array): number;
/** The per-archetype vocabulary (the art direction's architectural kit). */
export declare const ARCHITECTURE: Record<DistrictArchetype, {
    floorH: number;
    parapet: boolean;
    windowBand: number;
}>;
/**
 * Generate one building (R012.10): a clean, low-poly mass per the
 * archetype — storeys stacked from the footprint, a seed-driven bay
 * rhythm on the facades, recessed windows, cornice bands, sparse balconies
 * and a varied roof deck. Every UV maps onto the
 * building's trim-sheet region: the lower half is the wall material, the
 * band above it the windows, the top row the roof — so the material is a
 * single authored PBR set (R012.2), never flat-colour boxes.
 */
export declare function buildingAsset(params: BuildingParams): BuildingAsset;
/**
 * The content hash a manifest entry pins (R012.10): position + UV + index
 * bytes through FNV-1a, so a regenerated asset is byte-verifiable against
 * its locked hash.
 */
export declare function geometryHash(geometry: THREE.BufferGeometry): number;
//# sourceMappingURL=buildings.d.ts.map