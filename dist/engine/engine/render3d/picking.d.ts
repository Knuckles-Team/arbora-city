/**
 * Ray picking — character and building selection, camera focus, and
 * inspector data population.
 *
 * The picking system casts a ray from the camera through the mouse position
 * and tests against all interactive meshes.  The closest hit is reported
 * back to the UI layer.
 *
 * Three.js is a peer dependency; type-only imports at module level.
 */
import type { CityWorld, Building, Character } from "../types.js";
export interface PickResult {
    /** The kind of object picked */
    kind: "character" | "building" | "road" | "water" | null;
    /** The ID of the picked object */
    id: string | null;
    /** World position of the hit point */
    point: {
        x: number;
        y: number;
        z: number;
    };
    /** Normal at the hit point (for surface orientation) */
    normal?: {
        x: number;
        y: number;
        z: number;
    };
    /** Distance from camera */
    distance: number;
    /** Any extra data */
    data?: Record<string, unknown>;
}
export interface PickTarget {
    /** Renderable ID for raycasting */
    uuid: string;
    /** Associated world ID */
    worldId: string;
    /** Kind of object */
    kind: "character" | "building" | "road" | "water";
    /** Bounding box (axis-aligned) */
    bounds?: {
        minX: number;
        maxX: number;
        minY: number;
        maxY: number;
        minZ: number;
        maxZ: number;
    };
    /** Priority — lower number = tested first */
    priority: number;
}
export interface PickData {
    /** World entity (resolved from pick target) */
    entity: Building | Character | null;
    /** Pick result */
    result: PickResult;
}
/**
 * Register an interactive object for picking.
 * Called by the renderer for each building, character, road segment, etc.
 */
export declare function registerPickTarget(uuid: string, worldId: string, kind: PickTarget["kind"], bounds?: PickTarget["bounds"], priority?: number): void;
/**
 * Clear all pick targets (called on scene rebuild).
 */
export declare function clearPickTargets(): void;
/**
 * Cast a picking ray from the camera through the given normalized
 * device coordinates (NDC: -1..+1).
 *
 * Returns the closest intersecting pick target.  The actual raycasting
 * delegates to THREE.Raycaster when available.
 *
 * This is a type-safe interface — the Three.js implementation is
 * performed inside the scene module where THREE is available.
 */
export declare function pickAt(ndcX: number, ndcY: number, _camera: unknown, // Three.js PerspectiveCamera (type-only)
targets: PickTarget[]): PickResult;
/**
 * Cast a picking ray using the current mouse position on the canvas.
 * Converts screen coordinates to NDC.
 */
export declare function pickAtCanvas(canvasX: number, canvasY: number, canvasWidth: number, canvasHeight: number, camera: unknown, targets: PickTarget[]): PickResult;
/**
 * Process a pick result: select the object and prepare inspector data.
 */
export declare function selectFromPick(result: PickResult, world: CityWorld, onSelected: (hit: {
    kind: string;
    id: string;
} | null) => void): PickData;
/**
 * Focus the camera on a world position.
 * Returns a camera transform that smoothly moves toward the target.
 */
export declare function computeFocusTransform(targetX: number, targetZ: number, currentPos: {
    x: number;
    y: number;
    z: number;
}, targetDistance?: number, targetHeight?: number): {
    x: number;
    y: number;
    z: number;
    lookX: number;
    lookY: number;
    lookZ: number;
};
/**
 * Get inspector data for the currently selected hit.
 */
export declare function getInspectorData(world: CityWorld): {
    type: string;
    id: string;
    title: string;
    body: string;
    color: string;
} | null;
/**
 * Get currently selected hit info for the UI.
 */
export declare function getSelectedHit(): PickResult | null;
/**
 * Update hover state (called on mouse move, does not commit selection).
 */
export declare function updateHover(result: PickResult): void;
/**
 * Clear selection (e.g. on right-click or Escape).
 */
export declare function clearSelection(): void;
/**
 * Test whether a 2D point falls within an axis-aligned bounding box.
 * Used by the 2D canvas fallback renderer.
 */
export declare function pointInBounds(px: number, py: number, bounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
}): boolean;
/**
 * Convert world coordinates to 2D canvas coordinates given a scale and offset.
 */
export declare function worldToCanvas(wx: number, wz: number, scale: number, offsetX: number, offsetY: number): {
    x: number;
    y: number;
};
/**
 * Compute the hit-box for a character (circle) in canvas coords.
 */
export declare function characterHitBox(cx: number, cz: number, radius: number, scale: number, offsetX: number, offsetY: number): {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
};
/**
 * Compute the hit-box for a building (rectangle) in canvas coords.
 */
export declare function buildingHitBox(bx: number, bz: number, bw: number, bd: number, scale: number, offsetX: number, offsetY: number): {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
};
//# sourceMappingURL=picking.d.ts.map