/**
 * @file replay.ts
 * @description The simulation tick and the offline replay
 * (CITY-RUNTIME-R002.2). The simulation runs fixed sim substeps of
 * `SIM_SUBSTEP_GAME_S`; a tick is 50 ms of simulation time at speed 1
 * (`TICK_MS`), so 20 ticks pass per simulation second. The live runtime and
 * `replay` drive the same `createSimTicker`, so a seed, the boot inputs and the
 * input log reproduce every digest with no render and no frame loop.
 */
// spec: CITY-RUNTIME-R002.2
import { applyEvent, resetEffects } from '../core/effects'
import { FLEET_SNAPSHOT, fleetToConnectors, type FleetServer } from '../core/ecosystem'
import type { LayoutOverride } from '../core/layoutEdit'
import { mulberry32 } from '../core/prng'
import {
  applyLayoutEdit,
  dispatchTask,
  initSim,
  onboardConnector,
  resetSim,
  setActivity,
  setSimRandom,
  setTrafficSeed,
  SIM_SUBSTEP_GAME_S,
  tickSim,
  world,
} from '../core/sim'
import { stateDigest } from './digest'
import type { ControlInput, InputLogEntry, SimInput } from './inputLog'

/** One tick is 50 ms of simulation time. */
export const TICK_MS = 50
/** A digest is taken every 100 ticks. */
export const DIGEST_EVERY_TICKS = 100

/** One posted digest. */
export interface DigestRecord {
  tick: number
  digest: string
}

/** What the run booted from, besides the seed and the layout. */
export interface ReplayBoot {
  /** The in-game time of day the run started at, in seconds since midnight. */
  timeOfDayS: number
  /** The speed the run started at. */
  speed: number
  /** The fleet the run booted from; the bundled demo fleet by default. */
  fleet?: FleetServer[]
}

export interface SimTicker {
  /** Simulation ticks completed since the run started. */
  readonly tick: number
  /** Fixed substeps completed since the run started. */
  readonly substeps: number
  /** Run one fixed substep at `speed`; calls `onTick` for each tick it completes. */
  substep(speed: number): void
}

/** The tick clock over the fixed substeps of the running world. */
export function createSimTicker(onTick: (tick: number) => void): SimTicker {
  const start = world.absGameS
  const state = { tick: 0, substeps: 0 }
  return {
    get tick() {
      return state.tick
    },
    get substeps() {
      return state.substeps
    },
    substep(speed) {
      const scale = world.timeScale
      tickSim(SIM_SUBSTEP_GAME_S, SIM_SUBSTEP_GAME_S / scale, SIM_SUBSTEP_GAME_S / (scale * Math.max(speed, 1e-6)))
      state.substeps++
      const reached = Math.floor(((world.absGameS - start) * 1000) / (TICK_MS * scale) + 1e-9)
      while (state.tick < reached) {
        state.tick++
        onTick(state.tick)
      }
    },
  }
}

/** Apply one logged simulation input. */
export function applySimInput(action: SimInput | ControlInput): void {
  // A control input steers a physics actor in the worker; the city world takes none.
  if (action.type === 'control') return
  if (action.type === 'dispatch') dispatchTask()
  else if (action.type === 'onboard') onboardConnector(action.connectorId)
  else setActivity(action.mode)
}

/** Reset the world and boot it the way a run boots: seed, fleet, start time, layout. */
export function bootWorld(seed: number, layout: LayoutOverride | null, boot: Pick<ReplayBoot, 'timeOfDayS' | 'fleet'>): void {
  resetSim()
  resetEffects()
  setSimRandom(mulberry32(seed))
  setTrafficSeed(seed)
  initSim(fleetToConnectors(boot.fleet ?? FLEET_SNAPSHOT))
  world.clock = boot.timeOfDayS
  if (layout) applyLayoutEdit(layout)
}

/** An incremental replay: `advance` runs to a tick and returns the digests it reached. */
export interface ReplayRun {
  readonly tick: number
  advance(untilTick: number): DigestRecord[]
}

/** Boot the world and prepare to replay `log` tick by tick. */
export function createReplay(
  seed: number,
  layout: LayoutOverride | null,
  log: readonly InputLogEntry[],
  boot: ReplayBoot = { timeOfDayS: 8 * 3600, speed: 1 },
): ReplayRun {
  bootWorld(seed, layout, boot)
  let speed = boot.speed
  let next = 0
  let reached: DigestRecord[] = []
  const apply = (entry: InputLogEntry): void => {
    if (entry.kind === 'input') applySimInput(entry.payload.action)
    else if (entry.kind === 'events') for (const event of entry.payload.events) applyEvent(event)
    else speed = entry.payload.speed
  }
  const ticker = createSimTicker((tick) => {
    // The batches the tick fired were logged right after the substep that reached it.
    while (next < log.length && log[next].kind === 'events' && log[next].payload.substep <= ticker.substeps) apply(log[next++])
    if (tick % DIGEST_EVERY_TICKS === 0) reached.push({ tick, digest: stateDigest() })
  })
  return {
    get tick() {
      return ticker.tick
    },
    advance(untilTick) {
      reached = []
      while (ticker.tick < untilTick) {
        while (next < log.length && log[next].payload.substep <= ticker.substeps) apply(log[next++])
        ticker.substep(speed > 0 ? speed : 1)
      }
      return reached
    },
  }
}

/**
 * Replay `log` from the boot state up to `untilTick` and return the digest
 * list, one every 100 ticks. Runs `tickSim` with no render and no frame loop.
 */
export function replay(
  seed: number,
  layout: LayoutOverride | null,
  log: readonly InputLogEntry[],
  untilTick: number,
  boot?: ReplayBoot,
): DigestRecord[] {
  return createReplay(seed, layout, log, boot).advance(untilTick)
}
