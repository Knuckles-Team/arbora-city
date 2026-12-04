/**
 * @file deletionMachine.ts
 * @description The explicit status machine of one account-deletion request
 * (CITY-ONLINE-R001.4): `Pending -> Processing -> Completed`, with Cancel.
 * No transition is implicit: every status change goes through the transition
 * table or raises IllegalAccountDeletionTransition. Completed is terminal.
 *
 * The events and the edges:
 * - Begin: Pending -> Processing.
 * - Finalize: Pending | Processing -> Completed.
 * - Cancel: Pending -> Completed. Cancel in Processing is illegal — a
 *   request that has started cannot be cancelled.
 */
// spec: CITY-ONLINE-R001.4

export const ACCOUNT_DELETION_STATES = ['Pending', 'Processing', 'Completed'] as const
export type AccountDeletionState = (typeof ACCOUNT_DELETION_STATES)[number]

export const ACCOUNT_DELETION_EVENTS = ['Begin', 'Finalize', 'Cancel'] as const
export type AccountDeletionEvent = (typeof ACCOUNT_DELETION_EVENTS)[number]

/** A state and event pair the table does not hold. */
export class IllegalAccountDeletionTransition extends Error {
  readonly state: AccountDeletionState
  readonly event: AccountDeletionEvent

  constructor(state: AccountDeletionState, event: AccountDeletionEvent) {
    super(`IllegalAccountDeletionTransition: ${event} in ${state}`)
    this.name = 'IllegalAccountDeletionTransition'
    this.state = state
    this.event = event
  }
}

const EDGES: Readonly<Partial<Record<AccountDeletionState, Partial<Record<AccountDeletionEvent, AccountDeletionState>>>>> = {
  Pending: { Begin: 'Processing', Finalize: 'Completed', Cancel: 'Completed' },
  Processing: { Finalize: 'Completed' },
  Completed: {},
}

/** The one function that applies the transition table. */
export function transitionAccountDeletion(state: AccountDeletionState, event: AccountDeletionEvent): AccountDeletionState {
  const next = EDGES[state]?.[event]
  if (!next) throw new IllegalAccountDeletionTransition(state, event)
  return next
}

export const AccountDeletionMachine = {
  states: ACCOUNT_DELETION_STATES,
  events: ACCOUNT_DELETION_EVENTS,
  transition: transitionAccountDeletion,
} as const
