/**
 * @file inputOwnerMachine.ts
 * @description The explicit owner machine of continuous input (CITY-CONTROL-R004.3).
 * One owner holds continuous input: `none -> agent -> human -> none`, via
 * the events Acquire, Takeover, Release, Resume, Abandon and Disconnect.
 * No transition is implicit: every owner change goes through the transition
 * table or raises IllegalInputOwnerTransition.
 *
 * The events and the edges:
 * - Acquire: none -> agent; agent -> agent (a second acquire is a no-op).
 *   The human owns the input in `human`, so Acquire in human is illegal.
 * - Takeover: none -> human; agent -> human. The person takes control.
 * - Release: agent -> none. The agent hands the input back.
 * - Resume: human -> agent. The person hands the input back on toggle.
 * - Abandon: human -> none. The person lets the input go (agent not wanted).
 * - Disconnect: any state -> none. The driver is torn down.
 */
// spec: CITY-CONTROL-R004.3

export const INPUT_OWNER_STATES = ['none', 'agent', 'human'] as const
export type InputOwnerState = (typeof INPUT_OWNER_STATES)[number]

export const INPUT_OWNER_EVENTS = ['Acquire', 'Takeover', 'Release', 'Resume', 'Abandon', 'Disconnect'] as const
export type InputOwnerEvent = (typeof INPUT_OWNER_EVENTS)[number]

/** A state and event pair the table does not hold. */
export class IllegalInputOwnerTransition extends Error {
  readonly state: InputOwnerState
  readonly event: InputOwnerEvent

  constructor(state: InputOwnerState, event: InputOwnerEvent) {
    super(`IllegalInputOwnerTransition: ${event} in ${state}`)
    this.name = 'IllegalInputOwnerTransition'
    this.state = state
    this.event = event
  }
}

const EDGES: Readonly<Partial<Record<InputOwnerState, Partial<Record<InputOwnerEvent, InputOwnerState>>>>> = {
  none: { Acquire: 'agent', Takeover: 'human', Disconnect: 'none' },
  agent: { Acquire: 'agent', Takeover: 'human', Release: 'none', Disconnect: 'none' },
  human: { Resume: 'agent', Abandon: 'none', Disconnect: 'none' },
}

/** The one function that applies the transition table. */
export function transitionInputOwner(state: InputOwnerState, event: InputOwnerEvent): InputOwnerState {
  const next = EDGES[state]?.[event]
  if (!next) throw new IllegalInputOwnerTransition(state, event)
  return next
}

export const InputOwnerMachine = {
  states: INPUT_OWNER_STATES,
  events: INPUT_OWNER_EVENTS,
  transition: transitionInputOwner,
} as const
