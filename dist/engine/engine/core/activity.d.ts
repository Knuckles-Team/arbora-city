/**
 * @file activity.ts
 * @description The activity schedule (CITY-WORLD-R050, consumed by the
 * dynamic night windows of CITY-WORLD-R066): occupancy per building
 * function over the in-game day, resolved at frame rate from the seeded
 * clock (R009). Homes at night, offices in working hours, commerce at
 * shopping hours, parks and the waterfront at leisure, and the computing
 * districts around the clock. Every resolution is deterministic under the
 * building seed and the clock, so schedules replay identically (R029).
 */
/** The building functions the schedule resolves occupancy for. */
export type BuildingFunction = 'residential' | 'commercial' | 'industrial' | 'computing' | 'public' | 'park';
export declare const BUILDING_FUNCTIONS: readonly BuildingFunction[];
/** One in-game day, in seconds (R009's clock unit). */
export declare const DAY_S = 86400;
/** The night window the schedule treats as "off-hours" (R009's cycle). */
export declare const NIGHT_START_S: number;
export declare const NIGHT_END_S: number;
export declare const isScheduledNight: (clockS: number) => boolean;
/**
 * Schedule slots: the per-window pattern re-seeds on slot boundaries, so
 * facades visibly change as the clock moves while a single slot stays
 * stable (no per-window shimmer inside one slot).
 */
export declare const SCHEDULE_SLOT_S = 1800;
export declare const scheduleSlot: (clockS: number) => number;
/**
 * The declared occupancy of one function at one in-game clock (R050).
 * Deterministic: the same clock always reads the same value.
 */
export declare function occupancyAt(fn: BuildingFunction, clockS: number): number;
/**
 * Resolve one building's window grid (R066): `floors × cols` cells,
 * floor-major, 1 where the window is lit. A cell is lit when the seeded
 * per-window draw falls under the schedule's occupancy for the building's
 * function at the clock — so the pattern follows the schedule at frame
 * rate, re-seeds on each schedule slot, and differs per building. Live
 * in-flight work lights its own deterministic cells on top, so a building
 * with active work is never dark (the R025 window channel stays visible).
 */
export declare function resolveWindows(seed: number, fn: BuildingFunction, floors: number, cols: number, clockS: number, inFlightCalls?: number): Uint8Array;
/** The per-floor lit fraction (0..1) of one resolved grid (floor-major). */
export declare function floorOccupancy(grid: Uint8Array, floors: number, cols: number): number[];
/** The share of lit cells of one resolved grid (0..1). */
export declare function litFraction(grid: Uint8Array): number;
/** A stable 32-bit fingerprint of one resolved grid (the e2e seam compares it). */
export declare function gridHash(grid: Uint8Array): number;
//# sourceMappingURL=activity.d.ts.map