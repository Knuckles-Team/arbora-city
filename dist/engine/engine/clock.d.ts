/**
 * Clock machine: controls the in-game time progression.
 *
 * State: playing / paused. Speed control: 0 (pause), 1, 2, 4 (demo only).
 * Time of day tracking with day counter.
 * 144 in-game seconds per real second at 1x (1 day = 10 min).
 *
 * Types: ClockState (playing|paused), TimeOfDay (hour, minute, isNight).
 * API: tick(dt), togglePause(), setSpeed(speed), getTimeOfDay().
 */
export type ClockState = 'playing' | 'paused';
export type Speed = 0 | 1 | 2 | 4;
export interface TimeOfDay {
    hour: number;
    minute: number;
    isNight: boolean;
}
export interface InternalClock {
    state: ClockState;
    speed: Speed;
    isDemo: boolean;
    timeScale: number;
    day: number;
    clock: number;
}
export declare const DEFAULT_SPEEDS: Speed[];
export declare const NIGHT_START: number;
export declare const NIGHT_END: number;
/** Check if the given clock value falls within nighttime. */
export declare function isNight(clock: number): boolean;
/**
 * Create a clock with the given initial values.
 * @param isDemo  When true, 4× speed is permitted.
 */
export declare function createClock(day?: number, clock?: number, // start at 09:00
speed?: Speed, playing?: boolean, isDemo?: boolean): InternalClock;
/**
 * Advance the clock by a real-time delta (seconds).
 * @returns { clockDelta, realDelta } for use by the simulation loop.
 *          clockDelta is the in-game seconds elapsed (0 when paused).
 *          realDelta is the effective real-world time multiplied by speed.
 */
export declare function tickClock(clock: InternalClock, dtReal: number): {
    clockDelta: number;
    realDelta: number;
};
/**
 * Set the simulation speed. Only valid speeds are 0, 1, 2, 4.
 * 4× is only permitted in demo mode; clamps to 2 otherwise.
 */
export declare function setSpeed(clock: InternalClock, speed: number): void;
/**
 * Toggle between playing and paused.
 */
export declare function togglePause(clock: InternalClock): void;
/**
 * Derive human-readable hour, minute, and night flag from the clock value.
 */
export declare function getTimeOfDay(clock: number): TimeOfDay;
/**
 * Derive TimeOfDay from the full InternalClock.
 */
export declare function queryTimeOfDay(clock: InternalClock): TimeOfDay;
/**
 * Night factor for lighting — 0 at noon, 1 at midnight.
 */
export declare function nightFactor(clock: number): number;
/**
 * Format the clock as "HH:MM".
 */
export declare function formatClock(clock: number): string;
/**
 * Format the full clock state for display.
 */
export declare function formatClockDisplay(clock: InternalClock): string;
//# sourceMappingURL=clock.d.ts.map