// spec: CITY-SOURCE-R007
/**
 * @file presenceMachine.test.ts
 * @description The explicit lifecycle machine of the avatar presence manager:
 * `Booting -> Connected -> Disposed`. The machine walks the legal edges and
 * refuses every other pair.
 */
import { describe, expect, it } from 'vitest'
import {
  PRESENCE_STATES,
  PRESENCE_EVENTS,
  IllegalPresenceTransition,
  transitionPresence,
  createPresenceMachine,
} from '../../../src/engine/core/presenceMachine'

describe('the presence lifecycle machine', () => {
  it('exposes its states and events', () => {
    expect(PRESENCE_STATES).toEqual(['Booting', 'Connected', 'Disposed'])
    expect(PRESENCE_EVENTS).toEqual(['Start', 'Dispose'])
  })

  it('walks the legal edges', () => {
    expect(transitionPresence('Booting', 'Start')).toBe('Connected')
    expect(transitionPresence('Booting', 'Dispose')).toBe('Disposed')
    expect(transitionPresence('Connected', 'Dispose')).toBe('Disposed')
  })

  it('every other pair raises IllegalPresenceTransition', () => {
    const illegal = [
      ['Connected', 'Start'],
      ['Disposed', 'Start'],
      ['Disposed', 'Dispose'],
    ] as const
    for (const [state, event] of illegal) {
      expect(() => transitionPresence(state, event)).toThrow(IllegalPresenceTransition)
    }
  })

  it('a fresh machine starts Booting and ends Disposed', () => {
    const machine = createPresenceMachine()
    expect(machine.state()).toBe('Booting')
    machine.start()
    expect(machine.state()).toBe('Connected')
    machine.dispose()
    expect(machine.state()).toBe('Disposed')
    expect(() => machine.start()).toThrow(IllegalPresenceTransition)
  })
})
