/**
 * @file windowEmissive.ts
 * @description The window-emissive resolver (CITY-WORLD-R066, in the
 * building layer): per-building window grids resolve lit or unlit from the
 * activity schedule (R050) at frame rate, and the kit facades carry
 * per-window emissive cells — one canvas texture per building, redrawn only
 * when the schedule slot, the occupancy or the live work changes. No new
 * objects or textures are ever created per frame, so the stable object and
 * texture count contract (R048.6.1) holds with every window live.
 *
 * R103: building occupancy state modulates window emissive intensity — vacant
 * buildings are dark, construction partially lit, mature buildings full, and
 * abandoned buildings dark again.
 */
import * as THREE from 'three';
import { type BuildingFunction } from '../activity';
/** One building's live window resolution (the R066 e2e seam samples it). */
export interface NightWindowSample {
    /** The building's id. */
    id: string;
    /** The kit archetype the tower was built from. */
    family: string;
    /** The schedule function the tower reads as. */
    fn: BuildingFunction;
    floors: number;
    cols: number;
    /** The per-floor lit fraction (0..1), ground floor first. */
    perFloor: number[];
    /** A stable fingerprint of the lit grid at this instant. */
    fingerprint: number;
    /** The building's occupancy state, influencing emissive intensity (R103). */
    occupancyState?: string;
}
/** The live night-window resolution over every kit building (R066). */
export interface NightWindowReport {
    /** The in-game clock the report was resolved from. */
    clockS: number;
    /** True while the clock is inside the schedule's night window. */
    night: boolean;
    samples: NightWindowSample[];
    /**
     * Set the building's occupancy state from the model so emissive tracks
     * occupancy transitions (R103).  Call each frame before `update`.
     */
    setOccupancyState(buildingId: string, state: OccupancyState | null): void;
}
/** The building functions the kit's district archetypes read as. */
export declare function buildingFunctionFor(archetype: string): BuildingFunction;
/**
 * Remap one kit building's window geometry onto its occupancy texture: the
 * texture's v axis is the floor index (one row per storey) and its u axis
 * the bay index (one column per facade bay). The kit's window panels all
 * live in the sheet's window row (unit v 0.5–0.9), so the storey is read
 * from the vertex height and the bay from the panel's u span.
 */
export declare function remapWindowUvForOccupancy(geometry: THREE.BufferGeometry, opts: {
    floors: number;
    floorH: number;
    baysX: number;
    baysZ: number;
    col: number;
}): void;
export interface WindowEmissiveHandle {
    /** The storey count the grid resolves over. */
    floors: number;
    /** The facade bay count (the grid's column count). */
    cols: number;
    /** The building's schedule function. */
    fn: BuildingFunction;
    /** The building's occupancy texture (the window material's emissiveMap). */
    texture: THREE.CanvasTexture;
    /**
     * Resolve the grid at frame rate for the clock and the live work. Returns
     * true when the texture was redrawn (schedule slot, occupancy or work
     * changed). The material's intensity must follow `anyLit`.
     */
    update(clockS: number | undefined, inFlightCalls: number): boolean;
    /**
     * Update the building's occupancy state from the model so the emissive
     * follows occupancy transitions (R103).  Must be called each frame.
     */
    setOccupancyState(state: OccupancyState | undefined | null): void;
    /** True while any window is lit. */
    get anyLit(): boolean;
    /** The current per-floor lit fraction (0..1), floor-major. */
    get perFloor(): number[];
    /** A stable fingerprint of the current grid. */
    get fingerprint(): number;
    /** The schedule occupancy the grid resolved from. */
    get occupancy(): number;
    /** The building's occupancy state (R103). */
    get occupancyState(): string;
    /** Free the texture. */
    dispose(): void;
}
/** Occupancy state values that modulate window emissive intensity (R103). */
export type OccupancyState = 'vacant' | 'construction' | 'new' | 'mature' | 'declining' | 'abandoned';
/** Look up the occupancy-state emissive multiplier (R103). */
export declare function occupancyMultiplier(state: string | undefined): number;
/**
 * One building's window-emissive state: a `cols × floors` occupancy canvas
 * in the encoding table's lit colour, resolved from the schedule (R050)
 * and the live in-flight work. Redraws are gated on change, so a building
 * at rest costs nothing per frame.
 */
export declare function createWindowEmissive(opts: {
    seed: number;
    fn: BuildingFunction;
    floors: number;
    cols: number;
    color: number;
    /** Occupancy state that modulates emissive intensity (R103). */
    occupancyState?: OccupancyState;
}): WindowEmissiveHandle;
//# sourceMappingURL=windowEmissive.d.ts.map