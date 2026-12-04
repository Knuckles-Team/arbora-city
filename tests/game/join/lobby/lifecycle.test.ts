// spec: CITY-ONLINE-R004.2
/**
 * @file lifecycle.test.ts
 * @description The explicit lifecycle machine of one lobby:
 * Open/Full/Locked -> Closed (Close), Open -> Locked, Full -> Locked. The
 * machine walks the legal edges and refuses every other pair.
 */
import { describe, expect, it } from 'vitest'
import {
  LOBBY_STATES,
  LOBBY_EVENTS,
  IllegalLobbyTransition,
  transitionLobby,
} from '../../../../src/game/join/lobby/lifecycle'

describe('the lobby lifecycle machine', () => {
  it('exposes its states and events', () => {
    expect(LOBBY_STATES).toEqual(['open', 'full', 'locked', 'closed'])
    expect(LOBBY_EVENTS).toEqual(['Close', 'Lock'])
  })

  it('walks the legal edges', () => {
    expect(transitionLobby('open', 'Close')).toBe('closed')
    expect(transitionLobby('full', 'Close')).toBe('closed')
    expect(transitionLobby('locked', 'Close')).toBe('closed')
    expect(transitionLobby('open', 'Lock')).toBe('locked')
    expect(transitionLobby('full', 'Lock')).toBe('locked')
  })

  it('every other pair raises IllegalLobbyTransition', () => {
    const illegal = [
      ['closed', 'Close'],
      ['closed', 'Lock'],
      ['locked', 'Lock'],
    ] as const
    for (const [state, event] of illegal) {
      expect(() => transitionLobby(state, event)).toThrow(IllegalLobbyTransition)
    }
  })
})
