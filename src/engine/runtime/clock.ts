/**
 * @file clock.ts
 * @description One clock machine owns pause, speed and time of day
 * (CITY-RUNTIME-R002.3). `Running` and `Paused` with the events `Pause`,
 * `Resume` and `SetSpeed`. In `demo` the speeds are 1, 2 and 4 and a day
 * lasts 600 s at speed 1; in `live` the speed is fixed at 1, the time of day is
 * the viewer's wall time and a pause buffers incoming events.
 */
import type { SourceEvent } from '../core/effects'

export type ClockState = 'Running' | 'Paused'
export type ClockEvent = { type: 'Pause' } | { type: 'Resume' } | { type: 'SetSpeed'; speed: number }

/** Raised for a state and event pair outside the four edges. */
export class IllegalClockTransition extends Error {
  readonly state: ClockState
  readonly event: ClockEvent['type']
  constructor(state: ClockState, event: ClockEvent['type']) {
    super(`IllegalClockTransition: ${event} in ${state}`)
    this.name = 'IllegalClockTransition'
    this.state = state
    this.event = event
  }
}

/** A typed refusal of `SetSpeed`. */
export class ClockRefusal extends Error {
  readonly code: 'LIVE_SPEED_FIXED' | 'BAD_SPEED'
  constructor(code: ClockRefusal['code']) {
    super(code)
    this.name = 'ClockRefusal'
    this.code = code
  }
}

/** The speeds `demo` offers. */
export const DEMO_SPEEDS = [1, 2, 4] as const
/** One in-game day lasts this many seconds at speed 1. */
export const DAY_REAL_S = 600
/** The most events a `live` pause keeps. */
export const PAUSE_BUFFER_MAX = 10000
/** The most buffered events one tick applies after `Resume`. */
export const RESUME_PER_TICK = 400

const EDGES: Readonly<Record<string, ClockState>> = Object.freeze({
  'Running:Pause': 'Paused',
  'Paused:Resume': 'Running',
  'Running:SetSpeed': 'Running',
  'Paused:SetSpeed': 'Paused',
})

/** A feed entry the clock adds when a pause overflowed its buffer. */
export interface StreamGap {
  kind: 'stream.gap'
  dropped: number
}

// spec: CITY-RUNTIME-R002.3
export class CityClockMachine {
  readonly mode: 'demo' | 'live'
  private current: ClockState = 'Running'
  private currentSpeed = 1
  private buffer: SourceEvent[] = []
  private dropped = 0
  private gaps: StreamGap[] = []
  private newestAt = 0
  private arrivedMs = 0

  constructor(mode: 'demo' | 'live') {
    this.mode = mode
  }

  get state(): ClockState {
    return this.current
  }
  get speed(): number {
    return this.currentSpeed
  }

  /** Apply one event. Any pair outside the table raises `IllegalClockTransition`. */
  transition(event: ClockEvent): ClockState {
    const next = EDGES[`${this.current}:${event.type}`]
    if (!next) throw new IllegalClockTransition(this.current, event.type)
    if (event.type === 'SetSpeed') {
      if (this.mode === 'live') throw new ClockRefusal('LIVE_SPEED_FIXED')
      if (!(DEMO_SPEEDS as readonly number[]).includes(event.speed)) throw new ClockRefusal('BAD_SPEED')
      this.currentSpeed = event.speed
    }
    if (event.type === 'Pause') this.dropped = 0
    this.current = next
    return next
  }

  /** In-game seconds that pass per real second at the current state: 0 while paused. */
  get gameSecondsPerSecond(): number {
    return this.current === 'Paused' ? 0 : (86400 / DAY_REAL_S) * this.currentSpeed
  }

  /**
   * Offer an incoming `live` batch. While paused the batch is buffered, up to 10000 events: an overflow drops the
   * oldest and adds one `stream.gap` entry per pause. Returns the events to apply now (all of them while running).
   */
  offer(events: readonly SourceEvent[], nowMs: number): SourceEvent[] {
    for (const e of events) if (e.at > this.newestAt) this.newestAt = e.at
    if (events.length > 0) this.arrivedMs = nowMs
    if (this.current === 'Running') return [...events]
    this.buffer.push(...events)
    const over = this.buffer.length - PAUSE_BUFFER_MAX
    if (over > 0) {
      // The oldest are the lowest `seq`.
      this.buffer.sort((a, b) => a.seq - b.seq)
      this.buffer.splice(0, over)
      if (this.dropped === 0) this.gaps.push({ kind: 'stream.gap', dropped: 0 })
      this.dropped += over
      const gap = this.gaps[this.gaps.length - 1]
      if (gap) gap.dropped = this.dropped
    }
    return []
  }

  /** The events one tick applies after `Resume`: at most 400, in `seq` order. */
  drainTick(): SourceEvent[] {
    if (this.current !== 'Running' || this.buffer.length === 0) return []
    this.buffer.sort((a, b) => a.seq - b.seq)
    return this.buffer.splice(0, RESUME_PER_TICK)
  }

  /** Buffered events not yet applied. */
  get buffered(): number {
    return this.buffer.length
  }

  /** The feed entries added by overflows, oldest first. */
  feedEntries(): readonly StreamGap[] {
    return this.gaps
  }

  /** In `live` the simulation time follows the event clock: the newest event time plus the time since it arrived. */
  liveSimTimeMs(nowMs: number): number {
    return this.newestAt + (this.current === 'Paused' ? 0 : nowMs - this.arrivedMs)
  }
}
