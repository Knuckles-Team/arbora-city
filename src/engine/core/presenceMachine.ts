/**
 * @file presenceMachine.ts
 * @description The explicit lifecycle machine of the avatar presence manager
 * (CITY-SOURCE-R007): `Booting -> Connected -> Disposed`. No transition is
 * implicit: every change goes through the transition table or raises
 * IllegalPresenceTransition. Booting is the birth state; Connected after the
 * manager's init completes; Disposed is terminal.
 *
 * The events:
 * - Start: Booting -> Connected.
 * - Dispose: Booting | Connected -> Disposed.
 */
// spec: CITY-SOURCE-R007

export const PRESENCE_STATES = ['Booting', 'Connected', 'Disposed'] as const
export type PresenceState = (typeof PRESENCE_STATES)[number]

export const PRESENCE_EVENTS = ['Start', 'Dispose'] as const
export type PresenceEvent = (typeof PRESENCE_EVENTS)[number]

/** A state and event pair the table does not hold. */
export class IllegalPresenceTransition extends Error {
  readonly state: PresenceState
  readonly event: PresenceEvent

  constructor(state: PresenceState, event: PresenceEvent) {
    super(`IllegalPresenceTransition: ${event} in ${state}`)
    this.name = 'IllegalPresenceTransition'
    this.state = state
    this.event = event
  }
}

const EDGES: Readonly<Partial<Record<PresenceState, Partial<Record<PresenceEvent, PresenceState>>>>> = {
  Booting: { Start: 'Connected', Dispose: 'Disposed' },
  Connected: { Dispose: 'Disposed' },
  Disposed: {},
}

/** The one function that applies the transition table. */
export function transitionPresence(state: PresenceState, event: PresenceEvent): PresenceState {
  const next = EDGES[state]?.[event]
  if (!next) throw new IllegalPresenceTransition(state, event)
  return next
}

export const PresenceMachine = {
  states: PRESENCE_STATES,
  events: PRESENCE_EVENTS,
  transition: transitionPresence,
} as const

export interface PresenceMachineHandle {
  /** The current state. */
  state(): PresenceState
  /** The Start event: Booting -> Connected. */
  start(): PresenceState
  /** The Dispose event: any live state -> Disposed. */
  dispose(): PresenceState
}

/** Create the explicit lifecycle machine of one presence manager. */
export function createPresenceMachine(): PresenceMachineHandle {
  let state: PresenceState = 'Booting'
  return {
    state: () => state,
    start: () => {
      state = transitionPresence(state, 'Start')
      return state
    },
    dispose: () => {
      state = transitionPresence(state, 'Dispose')
      return state
    },
  }
}
