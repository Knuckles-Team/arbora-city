/**
 * @file lifecycle.ts
 * @description The explicit lifecycle machine of one lobby (CITY-ONLINE-R004.2):
 * `Open -> Closed`, `Full -> Closed`, `Full -> Locked`, `Open -> Locked`. No
 * transition is implicit: every change of a lobby's state goes through the
 * transition table or raises IllegalLobbyTransition. Closed is terminal.
 *
 * 'full' and 'locked' are declared states the lobby may sit in, but no flow
 * yet drives a lobby into them — the table holds them anyway, so the machine
 * is the single source of truth for every future transition a flow makes.
 */
// spec: CITY-ONLINE-R004.2

export const LOBBY_STATES = ['open', 'full', 'locked', 'closed'] as const
export type LobbyLifecycleState = (typeof LOBBY_STATES)[number]

export const LOBBY_EVENTS = ['Close', 'Lock'] as const
export type LobbyEvent = (typeof LOBBY_EVENTS)[number]

/** A state and event pair the table does not hold. */
export class IllegalLobbyTransition extends Error {
  readonly state: LobbyLifecycleState
  readonly event: LobbyEvent

  constructor(state: LobbyLifecycleState, event: LobbyEvent) {
    super(`IllegalLobbyTransition: ${event} in ${state}`)
    this.name = 'IllegalLobbyTransition'
    this.state = state
    this.event = event
  }
}

const EDGES: Readonly<Partial<Record<LobbyLifecycleState, Partial<Record<LobbyEvent, LobbyLifecycleState>>>>> = {
  open: { Close: 'closed', Lock: 'locked' },
  full: { Close: 'closed', Lock: 'locked' },
  locked: { Close: 'closed' },
  closed: {},
}

/** The one function that applies the transition table. */
export function transitionLobby(state: LobbyLifecycleState, event: LobbyEvent): LobbyLifecycleState {
  const next = EDGES[state]?.[event]
  if (!next) throw new IllegalLobbyTransition(state, event)
  return next
}

export const LobbyMachine = {
  states: LOBBY_STATES,
  events: LOBBY_EVENTS,
  transition: transitionLobby,
} as const
