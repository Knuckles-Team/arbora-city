/**
 * @file inputLog.ts
 * @description The tick-stamped input log (CITY-RUNTIME-R002.2): every input,
 * source event batch and clock change the simulation applies, with the tick it
 * applies at. A seed and this log reproduce every state digest. Each payload
 * also carries the fixed sim substep it applied before, so a replay places it
 * exactly between the same two substeps.
 */
// spec: CITY-RUNTIME-R002.2
// spec: CITY-PERF-R014.3
import type { CityAction } from '../core/actions'
import type { SourceEvent } from '../core/effects'
import type { LayoutOverride } from '../core/layoutEdit'

/** The actions that change the simulation, and so enter the log; a saved layout document is one of them. */
export type SimInput = Extract<CityAction, { type: 'dispatch' | 'onboard' | 'setActivity' }> | { type: 'layout'; doc: LayoutOverride }

/** A control input for one simulated actor (CITY-AVATAR-R009.7); it enters the log like any input. */
export interface ControlInput {
  type: 'control'
  id: number
  control:
    | { kind: 'walker'; velocity: readonly [number, number, number] }
    | { kind: 'wheeled'; input: { throttle: number; steer: number; brake: number; handbrake: boolean } }
    | { kind: 'boat'; input: { throttle: number; steer: number } }
    | { kind: 'plane'; input: { elevator: number; aileron: number; rudder: number; throttle: number } }
    | { kind: 'heli'; input: { collective: number; cyclicPitch: number; cyclicRoll: number; pedal: number } }
}

export type InputLogEntry =
  | { tick: number; kind: 'input'; payload: { substep: number; action: SimInput | ControlInput } }
  | { tick: number; kind: 'events'; payload: { substep: number; events: SourceEvent[] } }
  | { tick: number; kind: 'clock'; payload: { substep: number; speed: number } }

/** The ring bounds of CITY-RUNTIME-R002.4: the last 6000 ticks and at most 50000 entries. */
export const INPUT_LOG_TICKS = 6000
export const INPUT_LOG_ENTRIES = 50000
/** The entry bound `record=1` lifts the ring to (CITY-RUNTIME-R002.7); the tick bound is lifted too. */
export const INPUT_LOG_RECORD_ENTRIES = 200000

/**
 * What the session fixed at its start (CITY-PERF-R014.3). Replay and the session server read the crowd cap from
 * here, never from the device, so every replaying machine simulates the same number of agents.
 */
export interface InputLogHeader {
  readonly profile: string
  readonly crowdAgents: number
}

export interface InputLogOptions {
  maxEntries?: number
  /** The tick window kept; `Infinity` keeps the whole run. */
  maxTicks?: number
  header?: InputLogHeader
}

/** An append-only ring of log entries. */
export class InputLog {
  private readonly items: InputLogEntry[] = []
  private dropped = 0
  readonly maxEntries: number
  readonly maxTicks: number
  /** The session's fixed numbers; absent for a log made before the header existed. */
  readonly header: InputLogHeader | undefined

  constructor(options: InputLogOptions = {}) {
    this.maxEntries = options.maxEntries ?? INPUT_LOG_ENTRIES
    this.maxTicks = options.maxTicks ?? INPUT_LOG_TICKS
    this.header = options.header ? Object.freeze({ ...options.header }) : undefined
  }

  append(entry: InputLogEntry): void {
    this.items.push(entry)
    while (this.items.length > this.maxEntries || (this.items.length > 0 && this.items[0].tick <= entry.tick - this.maxTicks)) {
      this.items.shift()
      this.dropped++
    }
  }

  /** The kept entries, oldest first. */
  entries(): readonly InputLogEntry[] {
    return this.items
  }

  /** How many entries the ring has dropped; a log that dropped any no longer reaches the boot state. */
  droppedCount(): number {
    return this.dropped
  }
}
