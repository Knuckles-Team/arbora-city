/**
 * Window emissive rendering — window lighting based on building occupancy.
 *
 * Night-time only: windows are dark during day.
 * Flicker based on building economic health.
 * Three.js is a peer dependency; imported lazily.
 */
export interface WindowEmissiveState {
    /** Building ID → occupancy level (0-1) */
    occupancy: Map<string, number>;
    /** Building ID → emissive material override */
    emissiveMats: Map<string, THREE.Material | undefined>;
    /** Building ID → flicker seed (for per-building variation) */
    flickerSeeds: Map<string, number>;
    /** Whether the system is active */
    active: boolean;
    /** Building dimensions for window placement */
    dimensions: Map<string, {
        w: number;
        d: number;
    }>;
}
/**
 * Initialize the window emissive system.
 * Call once at startup.
 */
export declare function init(): WindowEmissiveState;
/**
 * Set the occupancy level for a building.
 * 0 = empty, 1 = full.
 */
export declare function setOccupancy(buildingId: string, level: number): void;
/**
 * Set the emissive material override for a building.
 * Called by the renderer when it creates building materials.
 */
export declare function setEmissiveMaterial(buildingId: string, material: THREE.Material): void;
/**
 * Set building dimensions for window pattern calculation.
 */
export declare function setDimensions(buildingId: string, w: number, d: number): void;
/**
 * Generate a window emissive pattern for a building.
 * Returns a canvas with lit windows where occupancy > 0.
 */
export declare function generateWindowPattern(buildingId: string, w: number, d: number, occupancy: number): HTMLCanvasElement;
/**
 * Update window emissive intensities each frame.
 *
 * @param nightFactor — 0 = full day, 1 = full night
 * @param time — current clock time in seconds
 */
export declare function render(nightFactor: number, time?: number): void;
/**
 * Dispose of the window emissive system.
 */
export declare function dispose(): void;
/**
 * Get the current occupancy for a building.
 */
export declare function getOccupancy(buildingId: string): number;
//# sourceMappingURL=windowEmissive.d.ts.map