/**
 * @file generators/roads.ts
 * @description The road generator (OVERSTORY-DESIGN-R012.10): seeded,
 * parametric code that emits clean road-tile geometry — the ribbon of a
 * curved segment with kerbs, lane markings baked into the UVs and
 * crosswalk bands at its ends — onto the shared atlas. The same seed always
 * produces the same tile; the geometry stays within its triangle budget.
 */
import * as THREE from 'three';
export interface RoadTileParams {
    seed: number;
    /** The run length in metres. */
    length: number;
    /** The run width in metres (lane pair). */
    width: number;
    /** The lateral bow in metres (0 = straight). */
    curve: number;
    /** Crosswalk bands at both ends (the intersections' bands). */
    crosswalks: boolean;
}
export interface RoadTileAsset {
    geometry: THREE.BufferGeometry;
    triangles: number;
    hash: number;
}
/**
 * Generate one road tile (R012.10): a ribbon swept along a gentle arc,
 * with kerb shoulders and a dashed centre line carried in the UVs (the
 * trim sheet's road row). Crosswalk bands are quads across the ends.
 * The seed drives the lane-marking phase, so two tiles of the same shape
 * never start their dash pattern at the same offset — while remaining
 * deterministic for their seed.
 */
export declare function roadTileAsset(params: RoadTileParams): RoadTileAsset;
//# sourceMappingURL=roads.d.ts.map