/**
 * Junction surface rendering — stop signs, yield signs, overpasses
 * with 5.5 m clearance.
 *
 * Three.js is a peer dependency; imported lazily.
 * Geometry parameters and visual state only; actual Three.js rendering
 * is handled by the scene module which owns the renderer.
 */
import type { JunctionControl } from '../layout.js';
/** Overpass vertical clearance — 5.5 m (standard for vehicle passage) */
export declare const OVERPASS_CLEARANCE = 5.5;
export interface StopSignState {
    /** Position (x, z) */
    position: {
        x: number;
        z: number;
    };
    /** Facing direction (road axis) */
    axis: 'x' | 'z';
    /** Sign rotation (which direction the sign faces) */
    facing: number;
    /** Visible */
    visible: boolean;
    /** Three.js group reference */
    group?: unknown;
}
export interface YieldSignState extends StopSignState {
}
export interface OverpassState {
    /** Position along X axis */
    xCoord: number;
    /** Z range of the overpass */
    zStart: number;
    zEnd: number;
    /** Clearance height */
    clearance: number;
    /** Deck height (clearance + ground + padding) */
    deckHeight: number;
    /** Visible */
    visible: boolean;
    /** Three.js group reference */
    group?: unknown;
}
export interface JunctionSign {
    /** Junction grid coordinate (xi, zi) */
    xi: number;
    zi: number;
    /** Control type */
    control: JunctionControl;
    /** Stop sign (if applicable) */
    stopSign?: StopSignState;
    /** Yield sign (if applicable) */
    yieldSign?: YieldSignState;
    /** Overpass (if applicable) */
    overpass?: OverpassState;
}
/**
 * Generate all junction controls from the road network.
 *
 * Controls are placed at intersections based on road class:
 * - Dirt/country roads → stop signs
 * - Minor road joining major → yield signs
 * - Freeway/tollway → overpasses
 * - Urban arterials → uncontrolled (priority rules)
 */
export declare function create(): Map<string, JunctionSign>;
/**
 * Compute visual transforms for all junction controls.
 * Returns an array usable by the renderer to place Three.js objects.
 */
export declare function render(): void;
/**
 * Dispose of all junction control resources.
 */
export declare function dispose(): void;
/**
 * Get the junction control at a specific grid coordinate.
 */
export declare function getJunction(xi: number, zi: number): JunctionSign | undefined;
/**
 * Get all junction controls of a specific type.
 */
export declare function getJunctionsByType(type: JunctionControl): JunctionSign[];
//# sourceMappingURL=junctionControls.d.ts.map