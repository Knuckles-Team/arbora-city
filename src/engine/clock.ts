// @ts-nocheck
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
  timeScale: number;  // in-game seconds per real second at 1x (144)
  day: number;
  clock: number;      // in-game seconds since midnight (0..86400)
}

export const DEFAULT_SPEEDS: Speed[] = [0, 1, 2, 4];
const _MAX_SPEED: Speed = 4;

// ---- Night constants (must match sim.ts) ------------------------------------

export const NIGHT_START = 21 * 3600;
export const NIGHT_END = 6 * 3600;

/** Check if the given clock value falls within nighttime. */
export function isNight(clock: number): boolean {
  return clock >= NIGHT_START || clock < NIGHT_END;
}

// ---- Creation ---------------------------------------------------------------

/**
 * Create a clock with the given initial values.
 * @param isDemo  When true, 4× speed is permitted.
 */
export function createClock(
  day = 1,
  clock = 9 * 3600,   // start at 09:00
  speed: Speed = 1,
  playing = true,
  isDemo = false
): InternalClock {
  return {
    state: playing ? 'playing' : 'paused',
    speed,
    isDemo,
    timeScale: 144,
    day,
    clock,
  };
}

// ---- Tick -------------------------------------------------------------------

/**
 * Advance the clock by a real-time delta (seconds).
 * @returns { clockDelta, realDelta } for use by the simulation loop.
 *          clockDelta is the in-game seconds elapsed (0 when paused).
 *          realDelta is the effective real-world time multiplied by speed.
 */
export function tickClock(clock: InternalClock, dtReal: number): { clockDelta: number; realDelta: number } {
  if (clock.state === 'paused' || clock.speed === 0) {
    return { clockDelta: 0, realDelta: dtReal };
  }

  const gameDt = clock.timeScale * clock.speed * dtReal;
  clock.clock += gameDt;

  // Day rollover (can happen many times at high speeds)
  while (clock.clock >= 86400) {
    clock.clock -= 86400;
    clock.day++;
  }

  return { clockDelta: gameDt, realDelta: dtReal * clock.speed };
}

// ---- Controls ---------------------------------------------------------------

/**
 * Set the simulation speed. Only valid speeds are 0, 1, 2, 4.
 * 4× is only permitted in demo mode; clamps to 2 otherwise.
 */
export function setSpeed(clock: InternalClock, speed: number): void {
  if (!DEFAULT_SPEEDS.includes(speed as Speed)) return;
  if (speed === 4 && !clock.isDemo) {
    clock.speed = 2;  // clamp to 2× outside demo
    return;
  }
  clock.speed = speed as Speed;
}

/**
 * Toggle between playing and paused.
 */
export function togglePause(clock: InternalClock): void {
  clock.state = clock.state === 'playing' ? 'paused' : 'playing';
}

// ---- Query helpers ----------------------------------------------------------

/**
 * Derive human-readable hour, minute, and night flag from the clock value.
 */
export function getTimeOfDay(clock: number): TimeOfDay {
  const totalSeconds = Math.floor(clock % 86400);
  const hour = Math.floor(totalSeconds / 3600);
  const minute = Math.floor((totalSeconds % 3600) / 60);
  return { hour, minute, isNight: isNight(clock) };
}

/**
 * Derive TimeOfDay from the full InternalClock.
 */
export function queryTimeOfDay(clock: InternalClock): TimeOfDay {
  return getTimeOfDay(clock.clock);
}

/**
 * Night factor for lighting — 0 at noon, 1 at midnight.
 */
export function nightFactor(clock: number): number {
  const elev = Math.sin(((clock / 86400) - 0.25) * Math.PI * 2);
  return Math.max(0, Math.min(1, (-elev + 0.06) * 3));
}

/**
 * Format the clock as "HH:MM".
 */
export function formatClock(clock: number): string {
  const s = Math.floor(clock % 86400);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Format the full clock state for display.
 */
export function formatClockDisplay(clock: InternalClock): string {
  const time = formatClock(clock.clock);
  const night = isNight(clock.clock) ? '☾' : '☀';
  return `Day ${clock.day} · ${time} ${night}`;
}
