/**
 * @file messages.ts
 * @description The messages the sim worker receives (CITY-RUNTIME-R001.1),
 * typed in one module so the client (simClient.ts) and the worker
 * (sim.worker.ts) speak one language. The worker never sends a message back
 * in this row; the port talks in one direction.
 *
 * Messages: `init` boots the world, `input` hands one logged input to the
 * next step, `events` hands one event batch to the step that applies it,
 * `clock` changes the speed the accumulator runs at, `returnBuffer` hands a
 * snapshot buffer back to the worker after a transfer, and `dispose` shuts
 * the worker down.
 */
// spec: CITY-RUNTIME-R001.1
import type { SourceEvent } from '../core/effects'
import type { FleetServer } from '../core/ecosystem'
import type { LayoutOverride } from '../core/layoutEdit'
import type { SimInput } from './inputLog'

/** Boot the simulation: seed, the start time of day and the speed. */
export interface SimInitCommand {
  type: 'init'
  /** The seed the world boots from. */
  seed: number
  /** The in-game time of day the run starts at, in seconds since midnight. */
  timeOfDayS?: number
  /** The speed the run starts at (1 = 1×). */
  speed?: number
  /** The layout document applied over the derived placement. */
  layout?: LayoutOverride | null
  /** The fleet the run boots from; the bundled demo fleet when absent. */
  fleet?: FleetServer[]
}

/** One logged input, applied at the next step that sees it. */
export interface SimInputCommand {
  type: 'input'
  /** The action stamped with the substep it applies before. */
  payload: { substep: number; action: SimInput }
}

/** One batch of source events, applied at the next step that sees it. */
export interface SimEventsCommand {
  type: 'events'
  batch: {
    events: readonly SourceEvent[]
    activity?: string | null
  }
}

/** Change the speed the accumulator runs at (speed 0 pauses the sim). */
export interface SimClockCommand {
  type: 'clock'
  action: 'pause' | 'resume' | 'speed'
  speed?: number
}

/** Hand a snapshot buffer back to the worker after the renderer read it. */
export interface SimReturnBufferCommand {
  type: 'returnBuffer'
  buffer: ArrayBuffer
}

/** Shut the worker down: the accumulator stops and the port settles. */
export interface SimDisposeCommand {
  type: 'dispose'
}

/** The commands the sim worker understands. */
export type SimCommand =
  | SimInitCommand
  | SimInputCommand
  | SimEventsCommand
  | SimClockCommand
  | SimReturnBufferCommand
  | SimDisposeCommand
