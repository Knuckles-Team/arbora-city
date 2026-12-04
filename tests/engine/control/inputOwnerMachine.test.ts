// spec: CITY-CONTROL-R004.3
/**
 * @file inputOwnerMachine.test.ts
 * @description The explicit owner machine of continuous input:
 * `none -> agent -> human -> none`. The machine walks the legal edges and
 * refuses every other pair. The driver's owner changes all go through the
 * table: acquire, takeover, release, resume, abandon and disconnect.
 */
import { describe, expect, it } from 'vitest'
import {
  INPUT_OWNER_STATES,
  INPUT_OWNER_EVENTS,
  IllegalInputOwnerTransition,
  transitionInputOwner,
} from '../../../src/engine/control/inputOwnerMachine'

describe('the input owner machine', () => {
  it('exposes its states and events', () => {
    expect(INPUT_OWNER_STATES).toEqual(['none', 'agent', 'human'])
    expect(INPUT_OWNER_EVENTS).toEqual(['Acquire', 'Takeover', 'Release', 'Resume', 'Abandon', 'Disconnect'])
  })

  it('walks the legal edges', () => {
    expect(transitionInputOwner('none', 'Acquire')).toBe('agent')
    expect(transitionInputOwner('none', 'Takeover')).toBe('human')
    expect(transitionInputOwner('none', 'Disconnect')).toBe('none')
    expect(transitionInputOwner('agent', 'Acquire')).toBe('agent')
    expect(transitionInputOwner('agent', 'Takeover')).toBe('human')
    expect(transitionInputOwner('agent', 'Release')).toBe('none')
    expect(transitionInputOwner('agent', 'Disconnect')).toBe('none')
    expect(transitionInputOwner('human', 'Resume')).toBe('agent')
    expect(transitionInputOwner('human', 'Abandon')).toBe('none')
    expect(transitionInputOwner('human', 'Disconnect')).toBe('none')
  })

  it('every other pair raises IllegalInputOwnerTransition', () => {
    const illegal = [
      ['none', 'Release'],
      ['none', 'Resume'],
      ['none', 'Abandon'],
      ['agent', 'Resume'],
      ['agent', 'Abandon'],
      ['human', 'Acquire'],
      ['human', 'Takeover'],
      ['human', 'Release'],
    ] as const
    for (const [state, event] of illegal) {
      expect(() => transitionInputOwner(state, event)).toThrow(IllegalInputOwnerTransition)
    }
  })
})
