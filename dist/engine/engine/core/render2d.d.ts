import { world as simWorld } from './sim';
import type { CityRenderer, SelectionHit } from './types';
/** Overlays that can be rendered on top of the 2D schematic. */
export type OverlayType = 'none' | 'rci_demand' | 'service_coverage' | 'congestion' | 'land_value' | 'decay' | 'demand_markers' | 'building_health' | 'service_coverage_viz' | 'pedestrian_density' | 'zone_policy';
/** Overlay toggle interface — the 2D renderer exposes these to the UI layer. */
export interface OverlayApi {
    /** Render the active overlay on top of the 2D canvas. */
    renderOverlay(ctx: CanvasRenderingContext2D, px: (x: number) => number, pz: (z: number) => number): void;
    /** Get the current overlay type. */
    getOverlay(): OverlayType;
    /** Set the overlay type (called by the UI layer). */
    setOverlay(type: OverlayType): void;
}
/**
 * WebGL probe (CITY-WORLD-R015): the page mounts the 3D scene only when
 * the client can create a GL context; anything else gets the 2D schematic
 * of the same city graph.
 */
export declare function supportsWebGL(): boolean;
export declare function init2D(container: HTMLElement, world: typeof simWorld, opts: {
    onSelect: (hit: SelectionHit | null) => void;
}): CityRenderer;
//# sourceMappingURL=render2d.d.ts.map