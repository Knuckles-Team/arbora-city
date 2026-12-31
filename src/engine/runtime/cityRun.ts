/**
 * @file cityRun.ts
 * @description The city world's fixed-substep run (CITY-RUNTIME-R001.1,
 * CITY-RUNTIME-R002.2). The simulation worker and `replay` both drive this one
 * module, so a seed, the boot inputs and the input log reproduce every digest.
 * The city world is stepped in fixed substeps of `SIM_SUBSTEP_GAME_S`; a city
 * tick is 50 ms of simulation time at speed 1 (`TICK_MS`), so 20 ticks pass
 * per simulation second. Nothing here reads a clock: a tick is a count of
 * substeps, and the speed only changes how many substeps one worker tick runs.
 * The main thread never imports this module.
 */
// spec: CITY-RUNTIME-R001.1, CITY-RUNTIME-R002.2
import { FLEET_SNAPSHOT, fleetToConnectors, type FleetServer } from '../core/ecosystem'
import { advanceEffects, resetEffects, sceneEffects } from '../core/effects'
import type { LayoutOverride } from '../core/layoutEdit'
import {
  applyLayoutEdit,
  dispatchTask,
  initSim,
  onboardConnector,
  resetSim,
  setActivity,
  setSimRandom,
  SIM_SUBSTEP_GAME_S,
  tickSim,
  world,
} from '../core/sim'
import { TICK_MS } from './constants'
import type { ControlInput, SimInput } from './inputLog'
import type { StepInput } from './step'

/** A digest is taken every 100 ticks. */
export const DIGEST_EVERY_TICKS = 100

/** What a run boots from, besides the seed and the layout. */
export interface CityBoot {
  /** The in-game time of day the run started at, in seconds since midnight. */
  timeOfDayS: number
  /** The fleet the run booted from; the bundled demo fleet by default. */
  fleet?: FleetServer[]
}

/** The city step the worker runs: one explicit slice of game time over the whole world. Tests drive it headless. */
export const stepCity = tickSim

/** Reset the world and boot it the way a run boots: seed, fleet, start time, layout. */
export function bootCity(seed: number, layout: LayoutOverride | null, boot: CityBoot): void {
  resetSim()
  resetEffects()
  // spec: CITY-RUNTIME-R002.1 — the carried state rides the step; the generator is seeded here.
  setSimRandom(seed)
  initSim(fleetToConnectors(boot.fleet ?? FLEET_SNAPSHOT), seed)
  world.clock = boot.timeOfDayS
  if (layout) applyLayoutEdit(layout, seed)
}

/** Apply one logged input to the city world. A control input steers a physics actor; the city takes none. */
export function applyCityInput(action: SimInput | ControlInput, seed: number): void {
  if (action.type === 'control') return
  if (action.type === 'dispatch') dispatchTask()
  else if (action.type === 'onboard') onboardConnector(action.connectorId)
  else if (action.type === 'layout') applyLayoutEdit(action.doc, seed)
  else setActivity(action.mode)
}

/** The weather input of a worker tick: the city's game second and what the alert level asks of the weather (CITY-MAPPING-R002.31). */
export const weatherInput = (): StepInput => ({ type: 'weather', gameS: world.absGameS, target: sceneEffects.forms.weather.target })

/** The substeps one 50 ms worker tick owes at speed 1: 3.6 at the standard time scale. */
export const substepsPerTick = (): number => (TICK_MS / 1000) * (world.timeScale / SIM_SUBSTEP_GAME_S)

export interface CityRun {
  /** City ticks completed since the run started. */
  readonly tick: number
  /** Fixed substeps completed since the run started. */
  readonly substeps: number
  /** Run one fixed substep at `speed`; calls the tick hook for each city tick it completes. */
  substep(speed: number): void
  /** Run what one 50 ms worker tick owes at `speed`, carrying the fraction of a substep to the next tick. */
  feed(speed: number): number
}

/** The tick clock over the fixed substeps of the running world. */
export function createCityRun(onTick: (tick: number) => void): CityRun {
  const start = world.absGameS
  const state = { tick: 0, substeps: 0, owed: 0 }
  const substep = (speed: number): void => {
    const scale = world.timeScale
    tickSim(SIM_SUBSTEP_GAME_S, SIM_SUBSTEP_GAME_S / scale, SIM_SUBSTEP_GAME_S / (scale * Math.max(speed, 1e-6)))
    state.substeps++
    const reached = Math.floor(((world.absGameS - start) * 1000) / (TICK_MS * scale) + 1e-9)
    while (state.tick < reached) {
      state.tick++
      advanceEffects(state.tick)
      onTick(state.tick)
    }
  }
  return {
    get tick() {
      return state.tick
    },
    get substeps() {
      return state.substeps
    },
    substep,
    feed(speed) {
      state.owed += speed * substepsPerTick()
      const n = Math.floor(state.owed + 1e-9)
      state.owed -= n
      for (let i = 0; i < n; i++) substep(speed)
      return n
    },
  }
}
