/**
 * @file weather.ts
 * @description The weather state machine (CITY-RENDER-R002.3): the four states, the legal edges, the seeded schedule
 * that `step` runs inside `SimState`, the path the alert override of CITY-MAPPING-R002.31 requests through the edges,
 * and `renderWeather`, which draws rain through the one particle system. Scenery weather is seeded; only the override
 * follows data.
 */
// spec: CITY-RENDER-R002.3
// spec: CITY-ACCESS-R001.1
import { FULL_MOTION, type MotionPolicy } from '../access/motion'

export const WEATHER_STATES = ['Clear', 'Overcast', 'Rain', 'Fog'] as const
export type WeatherState = (typeof WEATHER_STATES)[number]

/** The legal `Change { to }` edges. */
export const WEATHER_EDGES: Readonly<Record<WeatherState, readonly WeatherState[]>> = {
  Clear: ['Overcast', 'Fog'],
  Overcast: ['Clear', 'Rain', 'Fog'],
  Rain: ['Overcast'],
  Fog: ['Clear', 'Overcast'],
}

export class IllegalWeatherTransition extends Error {
  constructor(from: WeatherState, to: WeatherState) {
    super(`IllegalWeatherTransition: ${from} -> ${to}`)
    this.name = 'IllegalWeatherTransition'
  }
}

/** Apply `Change { to }`; any pair outside the edges raises. */
export function transitionWeather(from: WeatherState, to: WeatherState): WeatherState {
  if (!WEATHER_EDGES[from].includes(to)) throw new IllegalWeatherTransition(from, to)
  return to
}

/** The shortest chain of legal states from `from` to `to`, excluding `from`; empty when they are equal. */
export function weatherPath(from: WeatherState, to: WeatherState): WeatherState[] {
  if (from === to) return []
  const queue: WeatherState[][] = [[from]]
  const seen = new Set<WeatherState>([from])
  while (queue.length > 0) {
    const path = queue.shift() as WeatherState[]
    for (const next of WEATHER_EDGES[path[path.length - 1]]) {
      if (seen.has(next)) continue
      if (next === to) return [...path.slice(1), next]
      seen.add(next)
      queue.push([...path, next])
    }
  }
  return []
}

// --- the seeded schedule and the machine's state (CITY-RENDER-R002.3) --------------------------------------------

/** A change is drawn every 20 to 40 game minutes; each change blends over 30 game seconds. */
export const CHANGE_MIN_S = 20 * 60
export const CHANGE_MAX_S = 40 * 60
export const BLEND_S = 30

/** The weather state `SimState` carries, so a replay reproduces it. All times are game seconds. */
export interface WeatherSim {
  state: WeatherState
  /** The state the current blend leaves. */
  from: WeatherState
  /** Game second the current blend started; a blend lasts `BLEND_S`. */
  blendStartS: number
  /** The generator of the schedule (mulberry32), separate from the simulation's own so the weather never perturbs it. */
  rng: number
  /** Game second of the next scheduled change; -1 until the first step sets it. */
  nextChangeS: number
  /** The override of the last step held the weather, so the schedule restarts when it lets go. */
  held: boolean
  /** Changes made so far, scheduled or requested. */
  changes: number
}

/** A new machine at `Clear` for `seed`. */
export const createWeather = (seed: number): WeatherSim => ({ state: 'Clear', from: 'Clear', blendStartS: -BLEND_S, rng: (seed ^ 0x57656174) >>> 0, nextChangeS: -1, held: false, changes: 0 })

const drawWeather = (w: { rng: number }): number => {
  w.rng = (w.rng + 0x6d2b79f5) | 0
  let t = Math.imul(w.rng ^ (w.rng >>> 15), 1 | w.rng)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const scheduleFrom = (w: WeatherSim, gameS: number): number => gameS + CHANGE_MIN_S + drawWeather(w) * (CHANGE_MAX_S - CHANGE_MIN_S)

/**
 * One step of the machine at game second `gameS`. With a `target` the alert override (CITY-MAPPING-R002.31) steps one
 * legal edge toward it once the last blend is done; without one the seeded schedule draws the next change. The input
 * is not changed.
 */
export function stepWeather(prev: WeatherSim, gameS: number, target: WeatherState | null): WeatherSim {
  const w: WeatherSim = { ...prev }
  const change = (to: WeatherState): void => {
    w.from = w.state
    w.state = transitionWeather(w.state, to)
    w.blendStartS = gameS
    w.changes++
  }
  const blending = gameS < w.blendStartS + BLEND_S
  if (w.nextChangeS < 0) w.nextChangeS = scheduleFrom(w, gameS)
  if (target !== null) {
    w.held = true
    if (w.state !== target && !blending) change(weatherPath(w.state, target)[0])
    return w
  }
  if (w.held) {
    // The override let go: the seeded schedule resumes from now.
    w.held = false
    w.nextChangeS = scheduleFrom(w, gameS)
    return w
  }
  if (gameS >= w.nextChangeS && !blending) {
    const edges = WEATHER_EDGES[w.state]
    change(edges[Math.min(edges.length - 1, Math.floor(drawWeather(w) * edges.length))])
    w.nextChangeS = scheduleFrom(w, gameS)
  }
  return w
}

/** What a renderer needs of the machine: the state, the one it leaves and how far the blend has gone. */
export interface WeatherView {
  state: WeatherState
  from: WeatherState
  /** 0 at the start of a blend, 1 once it is done. */
  alpha: number
}

/** The view of `w` at game second `gameS`; alpha is rounded to 1/64 so a view changes at most 64 times per blend. */
export const weatherView = (w: WeatherSim, gameS: number): WeatherView => ({
  state: w.state,
  from: w.from,
  alpha: Math.round(Math.min(1, Math.max(0, (gameS - w.blendStartS) / BLEND_S)) * 64) / 64,
})

// --- rain, through the shared particle system (CITY-RENDER-R002.3, CITY-RENDER-R009.5) ----------------------------

/** Live rain streaks at full rain per particle tier: none on `low`. */
export const RAIN_STREAKS = { low: 0, medium: 6000, high: 12000 } as const
export type WeatherTier = keyof typeof RAIN_STREAKS
/** Road roughness and the wet darkening factor while it rains. */
export const WET_ROUGHNESS = 0.25
export const WET_DARKENING = 0.8
/** Seconds a rain particle lives (the `rain` type of the precipitation system) and the frames per second the spawn is sized for. */
const RAIN_LIFETIME_S = 3
const SPAWN_FPS = 60

/** How wet the city is: 1 in full rain, 0 in any other state, blending with the machine. */
export function wetness(view: WeatherView): number {
  const of = (s: WeatherState): number => (s === 'Rain' ? 1 : 0)
  return of(view.from) + (of(view.state) - of(view.from)) * view.alpha
}

/** The live rain streaks the view asks for on a tier; the motion policy scales them under reduced motion (CITY-ACCESS-R001.1). */
export const rainStreaks = (view: WeatherView, tier: WeatherTier, policy: MotionPolicy = FULL_MOTION): number =>
  Math.round(RAIN_STREAKS[tier] * wetness(view) * policy.rainFraction)

/** What the frame loop gives `renderWeather`: the one particle system's precipitation and the road material. */
export interface WeatherSinks {
  /** Start or stop rain; it spawns through `spawnParticles` of the one particle system. */
  setRaining(raining: boolean): void
  /** Rain particles spawned per frame. */
  setRainRate(perFrame: number): void
  /** Road roughness and the colour factor of the wet surface. */
  setRoadWet(roughness: number, darkening: number): void
}

/** Apply a weather view to the scene: rain through the shared particle system, wet roads. Called once per frame; the motion policy calms the rain under reduced motion (CITY-ACCESS-R001.1). */
export function renderWeather(view: WeatherView, tier: WeatherTier, sinks: WeatherSinks, policy: MotionPolicy = FULL_MOTION): void {
  const streaks = rainStreaks(view, tier, policy)
  sinks.setRaining(streaks > 0)
  sinks.setRainRate(Math.max(1, Math.round(streaks / (RAIN_LIFETIME_S * SPAWN_FPS))))
  const wet = wetness(view)
  sinks.setRoadWet(0.95 + (WET_ROUGHNESS - 0.95) * wet, 1 + (WET_DARKENING - 1) * wet)
}
