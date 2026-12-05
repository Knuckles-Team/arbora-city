// spec: CITY-RUNTIME-R005.1
/**
 * @file session.ts
 * @description The game session is one explicit machine. `GameSessionMachine`
 * holds the states `Menu`, `Loading`, `Playing`, `Paused` and `Ended` and one
 * transition table. A pause freezes the clock through `CityClockMachine`, so
 * no tick runs. A reset clears simulation state and play time. Play time
 * counts only in `Playing`. Every other state and event pair raises
 * `SESSION_ILLEGAL_EDGE` and leaves the state unchanged. Caller chain:
 * `CityHandle.dispatch` -> `actions.ts` -> `GameSessionMachine.send` (the
 * wiring is CITY-RUNTIME-R005.6).
 */
import { CityClockMachine, type ClockState } from './clock'
import { TICK_MS } from './constants'

export type SessionState = 'Menu' | 'Loading' | 'Playing' | 'Paused' | 'Ended'
export type SessionEvent =
  | { type: 'start' }
  | { type: 'ready' }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'end' }
  | { type: 'reset' }
  | { type: 'fail' }

/** The code of the one refusal the machine raises. */
export const SESSION_ILLEGAL_EDGE = 'SESSION_ILLEGAL_EDGE'

/** Raised for a state and event pair outside the listed edges. */
export class IllegalSessionTransition extends Error {
  readonly code = SESSION_ILLEGAL_EDGE
  readonly state: SessionState
  readonly event: SessionEvent['type']
  constructor(state: SessionState, event: SessionEvent['type']) {
    super(`${SESSION_ILLEGAL_EDGE}: ${event} in ${state}`)
    this.name = 'IllegalSessionTransition'
    this.state = state
    this.event = event
  }
}

/** The one transition table: Menu/Loading/Playing/Paused/Ended x the 7 events. */
const EDGES: Readonly<Record<string, SessionState>> = Object.freeze({
  'Menu:start': 'Loading',
  'Loading:ready': 'Playing',
  'Playing:pause': 'Paused',
  'Paused:resume': 'Playing',
  'Playing:end': 'Ended',
  'Paused:end': 'Ended',
  'Ended:reset': 'Menu',
  'Loading:fail': 'Menu',
})

/**
 * The session machine. `send` walks the table; `tick` advances one
 * simulation tick of `TICK_MS` and counts play time only while the session
 * is `Playing` and the clock runs.
 */
export class GameSessionMachine {
  private state: SessionState = 'Menu'
  private readonly clock: CityClockMachine
  private playTimeMs = 0
  private ticks = 0
  /** The simulation state the runtime attached; a reset clears it. */
  private simulation: object | null = null

  constructor(mode: 'demo' | 'live' = 'demo') {
    this.clock = new CityClockMachine(mode)
  }

  /** The current session state. */
  get sessionState(): SessionState {
    return this.state
  }

  /** The clock state the session froze or released. */
  get clockState(): ClockState {
    return this.clock.state
  }

  /** The play time in milliseconds; it counts only in `Playing`. */
  get playTime(): number {
    return this.playTimeMs
  }

  /** The ticks counted since the last reset. */
  get tickCount(): number {
    return this.ticks
  }

  /** The attached simulation state, or none. */
  get simulationState(): object | null {
    return this.simulation
  }

  /** The runtime attaches the simulation state here. */
  setSimulation(simulation: object | null): void {
    this.simulation = simulation
  }

  /**
   * Walk one event through the table. Every other pair raises
   * `SESSION_ILLEGAL_EDGE` and leaves the state unchanged.
   */
  send(event: SessionEvent): SessionState {
    const next = EDGES[`${this.state}:${event.type}`]
    if (next === undefined) throw new IllegalSessionTransition(this.state, event.type)
    if (event.type === 'pause') this.clock.transition({ type: 'Pause' })
    if (event.type === 'resume') this.clock.transition({ type: 'Resume' })
    if (event.type === 'reset') {
      // A reset clears simulation state and play time.
      this.playTimeMs = 0
      this.ticks = 0
      this.simulation = null
    }
    this.state = next
    return next
  }

  /**
   * One simulation tick of `TICK_MS`. It counts play time and one tick only
   * while the session is `Playing` and the clock runs; a pause freezes both.
   */
  tick(): void {
    if (this.state !== 'Playing' || this.clock.state !== 'Running') return
    this.playTimeMs += TICK_MS
    this.ticks += 1
  }
}
