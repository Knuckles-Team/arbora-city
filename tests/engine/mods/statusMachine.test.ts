// spec: CITY-PACKAGE-R007.2
/**
 * @file statusMachine.test.ts
 * @description The explicit status machine of the mod load flow. The table
 * walks Found -> Validated -> Loaded | Failed; illegal pairs (Load without
 * Validated, Fail from Found, any transition once terminal) raise
 * IllegalModStatusTransition. Failed and Loaded are terminal.
 */
import { describe, expect, it } from 'vitest'
import {
  MOD_STATUS_STATES,
  MOD_STATUS_EVENTS,
  IllegalModStatusTransition,
  transitionModStatus,
  ModStatusMachine,
} from '../../../src/engine/mods/statusMachine'

describe('the mod status machine', () => {
  it('walks the four states and the four legal edges', () => {
    expect(transitionModStatus('Found', 'Validate')).toBe('Validated')
    expect(transitionModStatus('Found', 'Reject')).toBe('Failed')
    expect(transitionModStatus('Validated', 'Load')).toBe('Loaded')
    expect(transitionModStatus('Validated', 'Fail')).toBe('Failed')
  })

  it('every other pair raises IllegalModStatusTransition', () => {
    const edges = [
      ['Found', 'Load'],
      ['Found', 'Fail'],
      ['Validated', 'Validate'],
      ['Validated', 'Reject'],
      ['Loaded', 'Validate'],
      ['Loaded', 'Load'],
      ['Loaded', 'Fail'],
      ['Loaded', 'Reject'],
      ['Failed', 'Validate'],
      ['Failed', 'Load'],
      ['Failed', 'Fail'],
      ['Failed', 'Reject'],
    ] as const
    for (const [state, event] of edges) {
      expect(() => transitionModStatus(state, event)).toThrow(IllegalModStatusTransition)
    }
  })

  it('the machine exposes its states and events', () => {
    expect(MOD_STATUS_STATES).toEqual(['Found', 'Validated', 'Loaded', 'Failed'])
    expect(MOD_STATUS_EVENTS).toEqual(['Validate', 'Reject', 'Load', 'Fail'])
    expect(ModStatusMachine.transition).toBe(transitionModStatus)
  })
})
