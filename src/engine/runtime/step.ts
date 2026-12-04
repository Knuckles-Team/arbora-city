/**
 * @file step.ts
 * @description The one step the sim worker runs (CITY-RUNTIME-R001.1):
 * apply the queued inputs, advance the city by one fixed tick and return the
 * next state. `step` is pure in the sense the spec means it — it holds no
 * state of its own, reads no clock, makes no I/O and returns the next state.
 * The running city itself lives in the module-global sim of
 * `src/engine/core/sim.ts` (exactly as `replay` drives it today); the worker
 * (sim.worker.ts) is the only caller — the main thread never calls `step`.
 *
 * One tick is one 50 ms step of the existing simulation at speed 1: the
 * traffic fleet, the citizens, the physics and the form state all advance
 * inside the existing sim step, so `step` reuses it rather than re-implementing
 * it. The accumulator paces ticks in real time; the pacing multipliers
 * (world timeScale and the run's speed) are passed by the caller in the
 * same units the existing frame loop uses.
 */
// spec: CITY-RUNTIME-R001.1
import { tickSim, world } from '../core/sim'
import { applyEvent } from '../core/effects'
import { applySimInput } from './replay'
import type { SimInput } from './inputLog'
import type { SourceEvent } from '../core/effects'

/** The state the worker carries between ticks. */
export interface SimState {
  /** Ticks completed since init. */
  tick: number
  /** Simulation time in ms (ticks * the tick length). */
  timeMs: number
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
 * replay over the same seed and log reproduces the same state.
 *
 * @param state - The worker's state at the start of the tick.
 * @param inputs - The inputs queued since the previous step (applied once).
 * @param tickMs - The tick length in ms (the spec fixes it at 50).
 * @param speed - The speed the run is at (1 = 1×); the in-game clock advances
 *   by tickMs * timeScale * speed, the real clock by tickMs.
 */
export function step(state: SimState, inputs: readonly StepInput[], tickMs: number, speed = 1): SimState {
  for (const input of inputs) applyOne(input)
  const realS = tickMs / 1000
  tickSim(world.timeScale * realS * speed, realS, realS)
  return { tick: state.tick + 1, timeMs: state.timeMs + tickMs }
}
