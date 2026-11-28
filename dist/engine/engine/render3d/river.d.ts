/**
 * River / waterway rendering — shoreline at WATER_Z, water surface with
 * waves and shoreline foam.
 *
 * Three.js is a peer dependency; imported lazily.
 * All geometry generation is delegated here; actual Three.js objects
 * are created when Three.js is available.
 */
import type { WaterwaySegment } from '../worldgen.js';
export interface WaterRenderState {
    /** Main water surface mesh (plane) */
    surfaceMesh: unknown;
    /** Water material (for wave updates) */
    material: unknown;
    /** Vertex position attribute for wave animation */
    positionAttr: unknown;
    /** Vertex count */
    vertexCount: number;
    /** Foam strip geometry around shoreline */
    foamMesh: unknown;
    /** Foam material */
    foamMaterial: unknown;
    /** Shoreline segments: x-range at each Z coordinate */
    shoreline: {
        coord: number;
        xStart: number;
        xEnd: number;
    }[];
    /** Whether the system is active */
    active: boolean;
}
/**
 * Create the water rendering state.
 *
 * @param segments — waterway segments from worldgen (shaped coastlines)
 */
export declare function createWater(segments?: WaterwaySegment[]): WaterRenderState;
/**
 * Update water vertex positions with wave animation.
 * Shoreline foam is boosted near the water edge.
 *
 * @param time — current clock time in seconds (used for wave phase)
 */
export declare function updateWaves(time: number): void;
/**
 * Render the water surface.
 * Called each frame by the main render loop.
 * The surface mesh and foam are already in the Three.js scene;
 * this function just ensures visibility and material state.
 */
export declare function render(): void;
/**
 * Dispose of all water rendering resources.
 */
export declare function dispose(): void;
/**
 * Check if a world position is near the shoreline (within foam width).
 */
export declare function isNearShoreline(x: number, z: number): boolean;
//# sourceMappingURL=river.d.ts.map