/**
 * @file lifecycle.ts
 * @description The explicit lifecycle machine every game system carries
 * (CITY-ARCH-R014). `Created -> Initialized -> Running -> Disposed`, with
 * the events Init, Tick and Dispose. No system carries an implicit state
 * machine: every state change goes through the transition table or raises
 * IllegalLifecycleTransition.
 *
 * Semantics, documented honestly:
 * - Init prepares the system. Re-issuing Init when the system is already
 *   Initialized or Running is a no-op that stays in the current state — a
 *   worker boots once per process, so a no-op init keeps a shared registry
 *   honest across boots. Init once Disposed is illegal.
 * - Tick requires an initialized system; it moves Initialized -> Running and
 *   stays in Running. Tick on a freshly-created system is illegal.
 * - Dispose moves any live state -> Disposed. Disposed is terminal: every
 *   event in Disposed is illegal.
 */
// spec: CITY-ARCH-R014

export const LIFECYCLE_STATES = ['Created', 'Initialized', 'Running', 'Disposed'] as const
export type LifecycleState = (typeof LIFECYCLE_STATES)[number]
export const LIFECYCLE_EVENTS = ['Init', 'Tick', 'Dispose'] as const
export type LifecycleEvent = (typeof LIFECYCLE_EVENTS)[number]

/** A state and event pair the table does not hold. */
export class IllegalLifecycleTransition extends Error {
  readonly state: LifecycleState
  readonly event: LifecycleEvent

  constructor(state: LifecycleState, event: LifecycleEvent) {
    super(`IllegalLifecycleTransition: ${event} in ${state}`)
    this.name = 'IllegalLifecycleTransition'
    this.state = state
    this.event = event
  }
}

const EDGES: Readonly<Partial<Record<LifecycleState, Partial<Record<LifecycleEvent, LifecycleState>>>>> = {
  Created: { Init: 'Initialized', Dispose: 'Disposed' },
  Initialized: { Init: 'Initialized', Tick: 'Running', Dispose: 'Disposed' },
  Running: { Init: 'Running', Tick: 'Running', Dispose: 'Disposed' },
  Disposed: {},
}

/** The one function that applies the transition table. */
export function transitionLifecycle(state: LifecycleState, event: LifecycleEvent): LifecycleState {
  const next = EDGES[state]?.[event]
  if (!next) throw new IllegalLifecycleTransition(state, event)
  return next
}

/** The machine: its states, events and the one transition function. */
export const LifecycleMachine = {
  states: LIFECYCLE_STATES,
  events: LIFECYCLE_EVENTS,
  transition: transitionLifecycle,
} as const

/** What a system exposes to the registry: the current state, read live. */
export interface LifecycleView {
  /** The system's current lifecycle state. */
  state(): LifecycleState
}

/**
 * Create the explicit lifecycle machine of one game system. The machine is
 * stateful; driving it moves the system's lifecycle along the table.
 * One machine per system, one system per domain.
 */
export interface LifecycleMachineHandle {
  readonly systemId: string
  /** The current state. */
  state(): LifecycleState
  /** A live view of the machine for the registry. */
  view(): LifecycleView
  /** The Init event: Created -> Initialized, no-op while initialized or running. */
  init(): LifecycleState
  /** The Tick event: Initialized -> Running, no-op while running. */
  tick(): LifecycleState
  /** The Dispose event: any live state -> Disposed. Terminal. */
  dispose(): LifecycleState
}

export function createLifecycleMachine(systemId: string): LifecycleMachineHandle {
  let state: LifecycleState = 'Created'
  return {
    systemId,
    state: () => state,
    view: () => ({ state: () => state }),
    init: () => {
      state = transitionLifecycle(state, 'Init')
      return state
    },
    tick: () => {
      state = transitionLifecycle(state, 'Tick')
      return state
    },
    dispose: () => {
      state = transitionLifecycle(state, 'Dispose')
      return state
    },
  }
}
