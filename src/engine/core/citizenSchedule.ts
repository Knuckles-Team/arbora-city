/**
 * @file citizenSchedule.ts
 * @description Citizen schedules are an explicit machine driven by events (CITY-TRAFFIC-R008.4).
 * States: `Home`, `Commuting`, `Working`, `Leisure`, `Returning`. Events: `Depart`, `Arrive`,
 * `Finish`, `GoOut`, `ComeHome`. Any other pair raises `IllegalScheduleTransition`.
 */
import type { Prng } from './prng'

export type ScheduleState = 'Home' | 'Commuting' | 'Working' | 'Leisure' | 'Returning'
export type ScheduleEvent = 'Depart' | 'Arrive' | 'Finish' | 'GoOut' | 'ComeHome'

export const SCHEDULE_STATES: readonly ScheduleState[] = Object.freeze(['Home', 'Commuting', 'Working', 'Leisure', 'Returning'] as const)
export const SCHEDULE_EVENTS: readonly ScheduleEvent[] = Object.freeze(['Depart', 'Arrive', 'Finish', 'GoOut', 'ComeHome'] as const)

/** The six edges of the machine. */
export const SCHEDULE_EDGES: Readonly<Record<string, ScheduleState>> = Object.freeze({
  'Home:Depart': 'Commuting',
  'Commuting:Arrive': 'Working',
  'Working:Finish': 'Returning',
  'Working:GoOut': 'Leisure',
  'Leisure:ComeHome': 'Returning',
  'Returning:Arrive': 'Home',
})

/** Raised by every pair that is not an edge. */
export class IllegalScheduleTransition extends Error {
  readonly code = 'IllegalScheduleTransition'
  readonly state: ScheduleState
  readonly event: ScheduleEvent
  constructor(state: ScheduleState, event: ScheduleEvent) {
    super(`IllegalScheduleTransition: ${state} on ${event}`)
    this.name = 'IllegalScheduleTransition'
    this.state = state
    this.event = event
  }
}

/** Game minutes with no run before an agent's citizen is sent home from `Leisure`. */
export const IDLE_COME_HOME_MIN = 30

/** The chance a scenery citizen goes out instead of home at `Finish`. */
export const SCENERY_LEISURE_CHANCE = 0.2

/** One citizen's schedule. A citizen bound to an agent never enters `Leisure`. */
export class CitizenScheduleMachine {
  private current: ScheduleState = 'Home'
  readonly bound: boolean
  constructor(options: { bound?: boolean } = {}) {
    this.bound = options.bound ?? false
  }
  get state(): ScheduleState {
    return this.current
  }
  /** Apply one event, or raise `IllegalScheduleTransition`. */
  send(event: ScheduleEvent): ScheduleState {
    const next = SCHEDULE_EDGES[`${this.current}:${event}`]
    if (!next || (this.bound && next === 'Leisure')) throw new IllegalScheduleTransition(this.current, event)
    this.current = next
    return next
  }
  /** Whether `send(event)` would hold. */
  accepts(event: ScheduleEvent): boolean {
    const next = SCHEDULE_EDGES[`${this.current}:${event}`]
    return !!next && !(this.bound && next === 'Leisure')
  }
}

/** The event a citizen sends when work ends: bound citizens go home; scenery goes out with a seeded 20% chance. */
export const workEndEvent = (machine: CitizenScheduleMachine, rng: Prng): ScheduleEvent =>
  machine.bound || rng() >= SCENERY_LEISURE_CHANCE ? 'Finish' : 'GoOut'

/** Live events of a registered agent that move its bound citizen. */
export type AgentLiveEvent = { kind: 'run_start'; firstBuilding: readonly [number, number, number] } | { kind: 'run_last_step' } | { kind: 'idle'; minutes: number }

/**
 * The schedule event an agent's live event sends, and where the citizen goes for `Depart`.
 * Returns null when the event does not apply in the citizen's state.
 */
export function liveEvent(machine: CitizenScheduleMachine, event: AgentLiveEvent): { send: ScheduleEvent; target?: readonly [number, number, number] } | null {
  switch (event.kind) {
    case 'run_start':
      return machine.accepts('Depart') ? { send: 'Depart', target: event.firstBuilding } : null
    case 'run_last_step':
      return machine.accepts('Finish') ? { send: 'Finish' } : null
    case 'idle':
      return event.minutes >= IDLE_COME_HOME_MIN && machine.accepts('ComeHome') ? { send: 'ComeHome' } : null
  }
}
