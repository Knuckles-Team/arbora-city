/**
 * @file step.ts
 * @description The one step the sim worker runs (CITY-RUNTIME-R001.1, wired
 * through the game-system registry of CITY-ARCH-R014): apply the queued
 * inputs, then run every system in the frozen SYSTEMS registry in order.
 * `step` is pure in the sense the spec means it — it holds no state of its
 * own, reads no clock, makes no I/O and returns the next state. The running
 * city itself lives in the module-global sim of `src/engine/core/sim.ts`;
 * the world system advances it once per tick and no other code advances
 * game state. The worker (sim.worker.ts) is the only caller.
 */
// spec: CITY-RUNTIME-R001.1, CITY-ARCH-R014
import { applyEvent } from '../core/effects'
import { applySimInput } from './replay'
import { restoreSimRandom, simRandomState } from '../core/sim'
import { SYSTEMS, runSystems } from './systems'
import type { SimInput } from './inputLog'
import type { SourceEvent } from '../core/effects'

/** The state the worker carries between ticks. */
export interface SimState {
  /** Ticks completed since init. */
  tick: number
  /** Simulation time in ms (ticks * the tick length). */
  timeMs: number
  /** The run's speed (1 = 1×), read by the world system; default 1. */
  speed?: number
  /** The raw generator state of the seeded PRNG the sim draws from (CITY-RUNTIME-R002.1). */
  rng: number
}

/** One queued thing to apply before a tick advances. */
export type StepInput =
  | { kind: 'input'; payload: { substep: number; action: SimInput } }
  | { kind: 'events'; payload: { substep: number; events: readonly SourceEvent[] } }

/** Apply one queued input through the same call sites the frame loop uses. */
function applyOne(input: StepInput): void {
  if (input.kind === 'input') {
    applySimInput(input.payload.action)
    return
  }
  for (const event of input.payload.events) applyEvent(event)
}

/**
 * Advance the city by one fixed tick. `inputs` is the queue the worker built
 * since the previous step; it is applied before the tick advances, so a
 * replay over the same seed and log reproduces the same state. The world
 * advance goes through the SYSTEMS registry — the world system wraps
 * `tickSim`, so no other code advances game state.
 *
 * @param state - The worker's state at the start of the tick.
 * @param inputs - The inputs queued since the previous step (applied once).
 * @param tickMs - The tick length in ms (the spec fixes it at 50).
 * @param speed - The speed the run is at (1 = 1×); the in-game clock advances
 *   by tickMs * timeScale * speed, the real clock by tickMs.
 */
export function step(state: SimState, inputs: readonly StepInput[], tickMs: number, speed = 1): SimState {
  // The generator is restored to the carried state, so every draw inside the
  // step is a function of the state and nothing else.
  restoreSimRandom(state.rng)
  for (const input of inputs) applyOne(input)
  runSystems(SYSTEMS, state, inputs, tickMs)
  return {
    tick: state.tick + 1,
    timeMs: state.timeMs + tickMs,
    speed,
    rng: simRandomState(),
  }
}
