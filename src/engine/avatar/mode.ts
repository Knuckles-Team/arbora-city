/**
 * @file mode.ts
 * @description The avatar mode is an explicit state machine
 * (CITY-AVATAR-R001): five modes, seven events, ten edges, and every other
 * state and event pair refused with `IllegalAvatarTransition`.
 */
// spec: CITY-AVATAR-R001

export type AvatarMode = 'Overview' | 'Street' | 'FirstPerson' | 'Interior' | 'Vehicle'
export type AvatarEvent =
  | 'ZoomIn'
  | 'ZoomOut'
  | 'ToggleFirstPerson'
  | 'EnterBuilding'
  | 'ExitBuilding'
  | 'EnterVehicle'
  | 'ExitVehicle'

/** The five modes, in declaration order. */
export const AVATAR_MODES: readonly AvatarMode[] = [
  'Overview',
  'Street',
  'FirstPerson',
  'Interior',
  'Vehicle',
]
/** The seven events, in declaration order. */
export const AVATAR_EVENTS: readonly AvatarEvent[] = [
  'ZoomIn',
  'ZoomOut',
  'ToggleFirstPerson',
  'EnterBuilding',
  'ExitBuilding',
  'EnterVehicle',
  'ExitVehicle',
]

/** Raised for any state and event pair outside the ten edges. */
export class IllegalAvatarTransition extends Error {
  readonly state: AvatarMode
  readonly event: AvatarEvent
  constructor(state: AvatarMode, event: AvatarEvent) {
    super(`IllegalAvatarTransition: ${event} in ${state}`)
    this.name = 'IllegalAvatarTransition'
    this.state = state
    this.event = event
  }
}

const EDGES: Readonly<Record<string, AvatarMode>> = Object.freeze({
  'Overview:ZoomIn': 'Street',
  'Street:ZoomOut': 'Overview',
  'Street:ToggleFirstPerson': 'FirstPerson',
  'FirstPerson:ToggleFirstPerson': 'Street',
  'Street:EnterBuilding': 'Interior',
  'FirstPerson:EnterBuilding': 'Interior',
  'Interior:ExitBuilding': 'FirstPerson',
  'Street:EnterVehicle': 'Vehicle',
  'FirstPerson:EnterVehicle': 'Vehicle',
  'Vehicle:ExitVehicle': 'Street',
})

/** Applies the edge table: the target of the pair, or a refusal. */
export function transition(from: AvatarMode, event: AvatarEvent): AvatarMode {
  const to = EDGES[`${from}:${event}`]
  if (!to) throw new IllegalAvatarTransition(from, event)
  return to
}

/** The machine: one mode at a time, one edge per event, refusals move nothing. */
export class AvatarModeMachine {
  private current: AvatarMode
  constructor(initial: AvatarMode = 'Overview') {
    this.current = initial
  }
  get mode(): AvatarMode {
    return this.current
  }
  send(event: AvatarEvent): AvatarMode {
    const next = transition(this.current, event)
    this.current = next
    return next
  }
}
