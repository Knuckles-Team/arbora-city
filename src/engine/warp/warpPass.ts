/**
 * @file warpPass.ts
 * @description Warp visual profile by factor: streak length, blue shift,
 * tunnel and time-dilation ripple, plus heading convergence and exit
 * deceleration. Pure data and maths; the full-screen pass reads it. The four
 * factor tiers (1, 10, 100, 1000) come from the earlier warp prototype; every
 * number is the rows'.
 */
// spec: CITY-WARP-R001.1, CITY-WARP-R001.2, CITY-WARP-R001.3, CITY-WARP-R001.4, CITY-WARP-R002.1, CITY-WARP-R002.2, CITY-WARP-R002.4

export type WarpFactor = 1 | 10 | 100 | 1000

export interface WarpProfile {
  readonly factor: WarpFactor
  /** Streak length in screen pixels. */
  readonly streakPx: number
  /** Blue shift of stars ahead, 0 to 1. */
  readonly blueShift: number
  /** Red shift of stars behind (negative or zero). */
  readonly redShift: number
  /** A tunnel opens ahead from warp 100. */
  readonly tunnel: boolean
  /** All streaks converge on one point (warp 1000). */
  readonly singlePoint: boolean
  /** Time-dilation ripple at the centre, in pixels and Hz. */
  readonly rippleAmplitudePx: number
  readonly rippleHz: number
}

const PROFILES: Readonly<Record<WarpFactor, WarpProfile>> = {
  1: { factor: 1, streakPx: 0, blueShift: 0, redShift: 0, tunnel: false, singlePoint: false, rippleAmplitudePx: 0, rippleHz: 0 },
  10: { factor: 10, streakPx: 5, blueShift: 0.15, redShift: 0, tunnel: false, singlePoint: false, rippleAmplitudePx: 0, rippleHz: 0 },
  100: { factor: 100, streakPx: 100, blueShift: 0.6, redShift: -0.3, tunnel: true, singlePoint: false, rippleAmplitudePx: 0, rippleHz: 0 },
  1000: { factor: 1000, streakPx: 500, blueShift: 1, redShift: -0.6, tunnel: true, singlePoint: true, rippleAmplitudePx: 2, rippleHz: 0.5 },
}

export function warpProfile(factor: WarpFactor): WarpProfile {
  return PROFILES[factor]
}

const CURVE: readonly (readonly [number, number])[] = [[1, 0], [10, 5], [100, 100], [1000, 500]]

/** Streak length on a log curve through (10x, 5 px), (100x, 100 px) and (1000x, 500 px), clamped to the table. */
export function streakLength(factor: number): number {
  if (!(factor > 1)) return 0
  const f = Math.min(factor, 1000)
  const x = Math.log10(f)
  for (let i = 1; i < CURVE.length; i++) {
    const [f1, s1] = CURVE[i]
    if (f <= f1) {
      const [f0, s0] = CURVE[i - 1]
      const t = (x - Math.log10(f0)) / (Math.log10(f1) - Math.log10(f0))
      return s0 + (s1 - s0) * t
    }
  }
  return 500
}

/** Blue shift grows with streak length and is clamped to the profile table. */
export function blueShiftFor(factor: number): number {
  return Math.min(PROFILES[1000].blueShift, (streakLength(factor) / PROFILES[100].streakPx) * PROFILES[100].blueShift)
}

/** Time constant of the convergence point, in seconds; 100 ms covers four of them. */
const CONVERGENCE_TAU_S = 0.025

export interface ConvergenceTracker {
  /** Move the convergence yaw (radians) toward the ship facing and return it. */
  convergencePoint(facing: number, dt: number): number
}

export function createConvergenceTracker(initialYaw = 0): ConvergenceTracker {
  let yaw = initialYaw
  return {
    convergencePoint(facing: number, dt: number): number {
      const delta = Math.atan2(Math.sin(facing - yaw), Math.cos(facing - yaw))
      yaw += delta * (1 - Math.exp(-Math.max(0, dt) / CONVERGENCE_TAU_S))
      return yaw
    },
  }
}

export interface DecelState {
  readonly startStreakPx: number
  readonly startBlue: number
  readonly elapsedS: number
  readonly streakPx: number
  readonly blueShift: number
}

/** Streaks shorten over this many seconds on exit. */
export const EXIT_SECONDS = 2

export function beginDeceleration(profile: WarpProfile): DecelState {
  return { startStreakPx: profile.streakPx, startBlue: profile.blueShift, elapsedS: 0, streakPx: profile.streakPx, blueShift: profile.blueShift }
}

/** Shorten the streaks and fade the blue shift linearly to static points; never below zero. */
export function decelerate(state: DecelState, dt: number): DecelState {
  const elapsedS = Math.min(EXIT_SECONDS, state.elapsedS + Math.max(0, dt))
  const left = 1 - elapsedS / EXIT_SECONDS
  return { ...state, elapsedS, streakPx: state.startStreakPx * left, blueShift: state.startBlue * left }
}
