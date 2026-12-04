/**
 * The kit build lifecycle as an explicit state machine (CITY-KIT-R008 states,
 * used by CITY-KIT-R022.5 and CITY-KIT-R023.4 to fail the build).
 */
// spec: CITY-KIT-R022.5

/** Named states and events; one transition table, one transition function. */
export const TRANSITIONS = {
  Pending: { Start: 'Building' },
  Building: { Validate: 'Validating', Fail: 'Failed' },
  Validating: { Pass: 'Passed', Fail: 'Failed' },
  Passed: {},
  Failed: {},
}

export class KitBuildMachine {
  constructor() {
    this.state = 'Pending'
    this.failure = null
  }

  /** Apply one event; an event with no edge from the current state throws. */
  send(event, detail) {
    const next = TRANSITIONS[this.state][event]
    if (next === undefined) throw new Error(`KIT_BAD_TRANSITION: ${event} from ${this.state}`)
    this.state = next
    if (next === 'Failed') this.failure = detail ?? null
    return this.state
  }
}
