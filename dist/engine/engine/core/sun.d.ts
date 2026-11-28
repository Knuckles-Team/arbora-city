/**
 * @file sun.ts
 * @description The sun follows the user's real local time
 * (CITY-RENDER-R001/R045). A pure function of the local hour: the caller
 * injects the time, so tests and replay stay deterministic.
 */
export type SunPhase = 'night' | 'dawn' | 'day' | 'dusk';
/** Local hours (0-24) where each phase starts. */
export declare const PHASE_START: {
    readonly dawn: 5;
    readonly day: 7.5;
    readonly dusk: 17.5;
    readonly night: 20;
};
/** The fractional local hour for a date, in the date's own timezone. */
export declare function localHour(d: Date): number;
export declare function sunPhase(hour: number): SunPhase;
/** Sun elevation in [-1, 1]: -1 at local midnight, +1 at local noon. */
export declare function sunElevation(hour: number): number;
//# sourceMappingURL=sun.d.ts.map