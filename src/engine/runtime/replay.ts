/**
 * @file replay.ts
 * @description The offline replay (CITY-RUNTIME-R002.2). `replay` boots the city
 * the way the worker boots it and drives the same `createCityRun` and `step`
 * over the input log, with no worker and no render, so a seed, the boot inputs
 * and the log reproduce every digest.
 */
// spec: CITY-RUNTIME-R002.2
import { applyEvent } from '../core/effects'
import { bootOf, type BugReport } from './bugReport'
import type { LayoutOverride } from '../core/layoutEdit'
import { TICK_MS } from './constants'
import { applyCityInput, bootCity, createCityRun, DIGEST_EVERY_TICKS, weatherInput, type CityBoot } from './cityRun'
import { stateDigest } from './digest'
import type { InputLogEntry } from './inputLog'
import { createSimState, step as realStep, type SimState, type StepHost, type StepInput } from './step'

export { TICK_MS } from './constants'
export { DIGEST_EVERY_TICKS } from './cityRun'

/** One posted digest. */
export interface DigestRecord {
  tick: number
  digest: string
}

/** What the run booted from, besides the seed and the layout. */
export interface ReplayBoot extends CityBoot {
  /** The speed the run started at. */
  speed: number
}

/** An incremental replay: `advance` runs to a tick and returns the digests it reached. */
export interface ReplayRun {
  readonly tick: number
  advance(untilTick: number): DigestRecord[]
}

/** The host the replay steps the physics state with: none, so a run with no actors replays exactly. */
export interface ReplayDeps {
  step?: typeof realStep
  host?: StepHost
}

/** Boot the world and prepare to replay `log` tick by tick. */
export function createReplay(
  seed: number,
  layout: LayoutOverride | null,
  log: readonly InputLogEntry[],
  boot: ReplayBoot = { timeOfDayS: 8 * 3600, speed: 1 },
  deps: ReplayDeps = {},
): ReplayRun {
  const stepFn = deps.step ?? realStep
  bootCity(seed, layout, boot)
  let speed = boot.speed
  let physics: SimState = createSimState(seed, boot.timeOfDayS, boot.speed)
  const inputs: StepInput[] = []
  let next = 0
  let reached: DigestRecord[] = []
  const apply = (entry: InputLogEntry): void => {
    if (entry.kind === 'input') {
      applyCityInput(entry.payload.action, seed)
      if (entry.payload.action.type === 'control') inputs.push(entry.payload.action)
    } else if (entry.kind === 'events') for (const event of entry.payload.events) applyEvent(event)
    else {
      speed = entry.payload.speed
      if (speed > 0) inputs.push({ type: 'speed', value: speed })
    }
  }
  const run = createCityRun((tick) => {
    // The batches the tick fired were logged right after the substep that reached it.
    while (next < log.length && log[next].kind === 'events' && log[next].payload.substep <= run.substeps) apply(log[next++])
    if (tick % DIGEST_EVERY_TICKS === 0) reached.push({ tick, digest: stateDigest(physics) })
  })
  return {
    get tick() {
      return run.tick
    },
    advance(untilTick) {
      reached = []
      while (run.tick < untilTick) {
        // Commands apply at the start of a worker tick, before its substeps.
        while (next < log.length && log[next].payload.substep <= run.substeps) apply(log[next++])
        // A paused run steps nothing until the log resumes it.
        if (speed <= 0) break
        run.feed(speed)
        physics = stepFn(physics, [...inputs.splice(0), weatherInput()], TICK_MS, deps.host)
      }
      return reached
    },
  }
}

/**
 * Replay `log` from the boot state up to `untilTick` and return the digest
 * list, one every 100 ticks. Runs the worker's city run and `step` with no render and no frame loop.
 */
export function replay(
  seed: number,
  layout: LayoutOverride | null,
  log: readonly InputLogEntry[],
  untilTick: number,
  boot?: ReplayBoot,
  deps?: ReplayDeps,
): DigestRecord[] {
  return createReplay(seed, layout, log, boot, deps).advance(untilTick)
}

/** Replay a bundle and compare each digest: the first divergent tick, or null when every digest matches. */
export function replayBundle(bundle: BugReport): { divergedAt: number | null; compared: number } {
  const run = createReplay(bundle.seed, bundle.start.layout, bundle.inputLog, bootOf(bundle))
  let compared = 0
  for (const expected of bundle.digests) {
    const got = run.advance(expected.tick).find((d) => d.tick === expected.tick)
    compared++
    if (!got || got.digest !== expected.digest) return { divergedAt: expected.tick, compared }
  }
  return { divergedAt: null, compared }
}
