/**
 * @file bootStatusMachine.ts
 * @description The explicit boot status machine of the city runtime
 * (CITY-PACKAGE-R007.4 / CITY-RUNTIME-R001.6): `Booting -> Ready` or
 * `Booting -> Error`. No transition is implicit: every status change goes
 * through the transition table or raises IllegalBootTransition. Ready and
 * Error are terminal.
 *
 * The events:
 * - Ready: Booting -> Ready. Raised when the mount finished.
 * - Fail: Booting -> Error. Raised when source or mods fail.
 */
// spec: CITY-RUNTIME-R001.6

export const BOOT_STATES = ['Booting', 'Ready', 'Error'] as const
export type BootState = (typeof BOOT_STATES)[number]

export const BOOT_EVENTS = ['Ready', 'Fail'] as const
export type BootEvent = (typeof BOOT_EVENTS)[number]

/** A state and event pair the table does not hold. */
export class IllegalBootTransition extends Error {
  readonly state: BootState
  readonly event: BootEvent

  constructor(state: BootState, event: BootEvent) {
    super(`IllegalBootTransition: ${event} in ${state}`)
    this.name = 'IllegalBootTransition'
    this.state = state
    this.event = event
  }
}

const EDGES: Readonly<Partial<Record<BootState, Partial<Record<BootEvent, BootState>>>>> = {
  Booting: { Ready: 'Ready', Fail: 'Error' },
  Ready: {},
  Error: {},
}

/** The one function that applies the transition table. */
export function transitionBoot(state: BootState, event: BootEvent): BootState {
  const next = EDGES[state]?.[event]
  if (!next) throw new IllegalBootTransition(state, event)
  return next
}

export const BootMachine = {
  states: BOOT_STATES,
  events: BOOT_EVENTS,
  transition: transitionBoot,
} as const
