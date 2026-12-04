// CITY-PACKAGE-R007.2 — Mod load status machine
/**
 * @file statusMachine.ts
 * @description The explicit status machine of one mod in the loading tracker:
 * `Discovered -> Loading -> Loaded | Failed | Disabled | Uninstalled`. No mod
 * carries an implicit status — every change goes through the transition table
 * or raises `IllegalModLoadTransition`. Loaded, Failed, Disabled and
 * Uninstalled are terminal.
 *
 * The 'Discovered' state is the record's birth state: `startLoading` creates
 * the record in Discovered, then applies Start. The events and transitions:
 * - Start: Discovered -> Loading; Loading -> Loading (a re-start of an
 *   already-loading mod is a no-op that stays Loading). Every other state is illegal.
 * - Loaded: Loading -> Loaded. Every other state is illegal.
 * - Fail: Loading -> Failed. Every other state is illegal.
 * - Disable: Discovered -> Disabled; Loading -> Disabled.
 * - Uninstall: Discovered -> Uninstalled; Loading -> Uninstalled.
 */

export const MOD_LOAD_STATES = ['Discovered', 'Loading', 'Loaded', 'Failed', 'Disabled', 'Uninstalled'] as const
export type ModLoadState = (typeof MOD_LOAD_STATES)[number]

export const MOD_LOAD_EVENTS = ['Start', 'Loaded', 'Fail', 'Disable', 'Uninstall'] as const
export type ModLoadEvent = (typeof MOD_LOAD_EVENTS)[number]

/** A state and event pair the table does not hold. */
export class IllegalModLoadTransition extends Error {
  readonly state: ModLoadState
  readonly event: ModLoadEvent

  constructor(state: ModLoadState, event: ModLoadEvent) {
    super(`IllegalModLoadTransition: ${event} in ${state}`)
    this.name = 'IllegalModLoadTransition'
    this.state = state
    this.event = event
  }
}

const EDGES: Readonly<Partial<Record<ModLoadState, Partial<Record<ModLoadEvent, ModLoadState>>>>> = {
  Discovered: { Start: 'Loading', Disable: 'Disabled', Uninstall: 'Uninstalled' },
  Loading: { Start: 'Loading', Loaded: 'Loaded', Fail: 'Failed', Disable: 'Disabled', Uninstall: 'Uninstalled' },
  Loaded: {},
  Failed: {},
  Disabled: {},
  Uninstalled: {},
}

/** The one function that applies the transition table. */
export function transitionModLoadStatus(state: ModLoadState, event: ModLoadEvent): ModLoadState {
  const next = EDGES[state]?.[event]
  if (!next) throw new IllegalModLoadTransition(state, event)
  return next
}

export const ModLoadMachine = {
  states: MOD_LOAD_STATES,
  events: MOD_LOAD_EVENTS,
  transition: transitionModLoadStatus,
} as const
