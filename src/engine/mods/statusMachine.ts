/**
 * @file statusMachine.ts
 * @description The explicit status machine of one discovered mod (CITY-PACKAGE-R007.2).
 * `Found -> Validated -> Loaded` or `Found/Validated -> Failed`. No mod carries
 * an implicit status: every change goes through the transition table or raises
 * IllegalModStatusTransition. Failed and Loaded are terminal, so a mod's
 * status can never regress.
 *
 * Semantics, documented honestly:
 * - Found is set at discovery and nothing else; a mod that fails validation
 *   moves Found -> Failed through Reject, and a mod that validates moves
 *   Found -> Validated through Validate.
 * - Load moves Validated -> Loaded; a mod the dependency graph refused moves
 *   Validated -> Failed through Fail (carrying the refusal code).
 * - Failed and Loaded are terminal: any further transition is illegal.
 */
// spec: CITY-PACKAGE-R007.2

export const MOD_STATUS_STATES = ['Found', 'Validated', 'Loaded', 'Failed'] as const
export type ModStatusState = (typeof MOD_STATUS_STATES)[number]

export const MOD_STATUS_EVENTS = ['Validate', 'Reject', 'Load', 'Fail'] as const
export type ModStatusEvent = (typeof MOD_STATUS_EVENTS)[number]

/** A state and event pair the table does not hold. */
export class IllegalModStatusTransition extends Error {
  readonly state: ModStatusState
  readonly event: ModStatusEvent

  constructor(state: ModStatusState, event: ModStatusEvent) {
    super(`IllegalModStatusTransition: ${event} in ${state}`)
    this.name = 'IllegalModStatusTransition'
    this.state = state
    this.event = event
  }
}

const EDGES: Readonly<Partial<Record<ModStatusState, Partial<Record<ModStatusEvent, ModStatusState>>>>> = {
  Found: { Validate: 'Validated', Reject: 'Failed' },
  Validated: { Load: 'Loaded', Fail: 'Failed' },
  Loaded: {},
  Failed: {},
}

/** The one function that applies the transition table. */
export function transitionModStatus(state: ModStatusState, event: ModStatusEvent): ModStatusState {
  const next = EDGES[state]?.[event]
  if (!next) throw new IllegalModStatusTransition(state, event)
  return next
}

export const ModStatusMachine = {
  states: MOD_STATUS_STATES,
  events: MOD_STATUS_EVENTS,
  transition: transitionModStatus,
} as const
