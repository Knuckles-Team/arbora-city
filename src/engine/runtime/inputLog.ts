/**
 * @file inputLog.ts
 * @description The tick-stamped input log (CITY-RUNTIME-R002.2): every input,
 * source event batch and clock change the simulation applies, with the tick it
 * applies at. A seed and this log reproduce every state digest. Each payload
 * also carries the fixed sim substep it applied before, so a replay places it
 * exactly between the same two substeps.
 */
// spec: CITY-RUNTIME-R002.2
import type { CityAction } from '../core/actions'
import type { SourceEvent } from '../core/effects'

/** The actions that change the simulation, and so enter the log. */
export type SimInput = Extract<CityAction, { type: 'dispatch' | 'onboard' | 'setActivity' }>

export type InputLogEntry =
  | { tick: number; kind: 'input'; payload: { substep: number; action: SimInput } }
  | { tick: number; kind: 'events'; payload: { substep: number; events: SourceEvent[] } }
  | { tick: number; kind: 'clock'; payload: { substep: number; speed: number } }

/** The ring bounds of CITY-RUNTIME-R002.4: the last 6000 ticks and at most 50000 entries. */
export const INPUT_LOG_TICKS = 6000
export const INPUT_LOG_ENTRIES = 50000
/** The entry bound `record=1` lifts the ring to (CITY-RUNTIME-R002.7); the tick bound is lifted too. */
export const INPUT_LOG_RECORD_ENTRIES = 200000

export interface InputLogOptions {
  maxEntries?: number
  /** The tick window kept; `Infinity` keeps the whole run. */
  maxTicks?: number
}

/** An append-only ring of log entries. */
export class InputLog {
  private readonly items: InputLogEntry[] = []
  private dropped = 0
  readonly maxEntries: number
  readonly maxTicks: number

  constructor(options: InputLogOptions = {}) {
    this.maxEntries = options.maxEntries ?? INPUT_LOG_ENTRIES
    this.maxTicks = options.maxTicks ?? INPUT_LOG_TICKS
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
