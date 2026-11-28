/**
 * @file roads.ts
 * @description The 3D road layer of the Arbora City renderer (part of the
 * render3d/ split, T025): the whole road network of one live `RoadGraph`
 * (OVERSTORY-DESIGN-R012.6) as a single merged BufferGeometry over the one
 * shared trim-sheet road material — one draw call for the full grid — plus
 * one instanced crosswalk mesh (a zebra band per arm at selected, major
 * junctions).  A crosswalk at every ten-metre intersection makes a city read
 * as a test grid rather than a place people drive through.
 * `rebuild` redraws the layer for a new graph (R032's saved layout edit
 * swaps the derived grid for the overrides' graph without touching the
 * rest of the scene).
 */
import * as THREE from 'three';
import { type RoadGraph } from '../../scene3d/roads';
/** The road layer's handles (facade seam). */
export interface RoadsApi {
    /** Redraw the layer for a new road graph (the layout edit's swap). */
    rebuild(graph: RoadGraph): void;
    /** Remove the layer from the scene and free its materials. */
    dispose(): void;
}
export { sampleRoadCurve } from '../../scene3d/roads';
export type { RoadPathSample } from '../../scene3d/roads';
/**
 * Create the road layer for a graph and hand back its handles (R032). The
 * materials are created once; `rebuild` re-merges the geometry and re-lays
 * the crosswalk instances for the new graph, and `dispose` removes both
 * meshes and frees the materials.
 */
export declare function createRoads(scene: THREE.Scene, graph: RoadGraph): RoadsApi;
//# sourceMappingURL=roads.d.ts.map