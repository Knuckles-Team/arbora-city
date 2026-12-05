/**
 * @file session.test.ts
 * @description CITY-RUNTIME-R005.1: the game session is one explicit machine.
 */
// spec: CITY-RUNTIME-R005.1
import { describe, expect, it } from 'vitest'
import {
  GameSessionMachine,
  IllegalSessionTransition,
  SESSION_ILLEGAL_EDGE,
  type SessionEvent,
  type SessionState,
} from '../../../src/engine/runtime/session'
import { TICK_MS } from '../../../src/engine/runtime/constants'

const STATES: SessionState[] = ['Menu', 'Loading', 'Playing', 'Paused', 'Ended']
const EVENT_TYPES: SessionEvent['type'][] = ['start', 'ready', 'pause', 'resume', 'end', 'reset', 'fail']

/** The machine parked in `state`, walking the edges that lead there. */
function inState(state: SessionState): GameSessionMachine {
  const m = new GameSessionMachine('demo')
  if (state === 'Menu') return m
  m.send({ type: 'start' })
  if (state === 'Loading') return m
  m.send({ type: 'ready' })
  if (state === 'Playing') return m
  if (state === 'Paused') m.send({ type: 'pause' })
  if (state === 'Ended') {
    const e = new GameSessionMachine('demo')
    e.send({ type: 'start' })
    e.send({ type: 'ready' })
    e.send({ type: 'end' })
    return e
  }
  return m
}

/** The pairs the row lists: state -> the events that have an edge there. */
const LEGAL: Readonly<Record<SessionState, SessionEvent['type'][]>> = {
  Menu: ['start'],
  Loading: ['ready', 'fail'],
  Playing: ['pause', 'end'],
  Paused: ['resume', 'end'],
  Ended: ['reset'],
}

describe('the game session machine', () => {
  // spec: CITY-RUNTIME-R005.1
  it('every_edge_play_time_and_pause_freeze', () => {
    // The 7 listed edges hold (end has two source states: 8 transitions).
    const m = new GameSessionMachine('demo')
    expect(m.sessionState).toBe('Menu')
    expect(m.send({ type: 'start' })).toBe('Loading')
    expect(m.send({ type: 'ready' })).toBe('Playing')
    expect(m.send({ type: 'pause' })).toBe('Paused')
    expect(m.send({ type: 'resume' })).toBe('Playing')
    expect(m.send({ type: 'end' })).toBe('Ended')
    expect(m.send({ type: 'reset' })).toBe('Menu')
    // Loading fails back to Menu.
    m.send({ type: 'start' })
    expect(m.send({ type: 'fail' })).toBe('Menu')
    // Paused also ends.
    const p = new GameSessionMachine('demo')
    p.send({ type: 'start' })
    p.send({ type: 'ready' })
    p.send({ type: 'pause' })
    expect(p.send({ type: 'end' })).toBe('Ended')

    // Every other pair of the 5 states and 7 events raises SESSION_ILLEGAL_EDGE
    // and leaves the state unchanged.
    for (const state of STATES) {
      for (const type of EVENT_TYPES) {
        if (LEGAL[state].includes(type)) continue
        const machine = inState(state)
        expect(machine.sessionState).toBe(state)
        let raised: unknown
        try {
          machine.send({ type } as SessionEvent)
        } catch (err) {
          raised = err
        }
        expect(raised, `${type} in ${state}`).toBeInstanceOf(IllegalSessionTransition)
        const refusal = raised as IllegalSessionTransition
        expect(refusal.code).toBe(SESSION_ILLEGAL_EDGE)
        expect(refusal.state).toBe(state)
        expect(refusal.event).toBe(type)
        // The state is unchanged.
        expect(machine.sessionState).toBe(state)
      }
    }

    // Play time counts only in Playing; a 10 s pause adds 0 to play time and
    // 0 ticks.
    const s = new GameSessionMachine('demo')
    const sentinel = { cleared: true }
    s.setSimulation(sentinel)
    s.send({ type: 'start' })
    s.send({ type: 'ready' })
    expect(s.clockState).toBe('Running')
    for (let i = 0; i < 20; i++) s.tick()
    expect(s.playTime).toBe(20 * TICK_MS)
    expect(s.tickCount).toBe(20)
    // A pause freezes the clock through CityClockMachine.
    s.send({ type: 'pause' })
    expect(s.sessionState).toBe('Paused')
    expect(s.clockState).toBe('Paused')
    // 10 s of paused time: 200 ticks at 20 Hz add nothing.
    for (let i = 0; i < 200; i++) s.tick()
    expect(s.playTime).toBe(20 * TICK_MS)
    expect(s.tickCount).toBe(20)
    // A resume lets the clock and the play time run again.
    s.send({ type: 'resume' })
    expect(s.clockState).toBe('Running')
    for (let i = 0; i < 4; i++) s.tick()
    expect(s.playTime).toBe(24 * TICK_MS)
    expect(s.tickCount).toBe(24)
    // Outside Playing no tick counts, either.
    s.send({ type: 'end' })
    for (let i = 0; i < 10; i++) s.tick()
    expect(s.playTime).toBe(24 * TICK_MS)
    expect(s.tickCount).toBe(24)

    // A reset clears simulation state and play time.
    s.send({ type: 'reset' })
    expect(s.sessionState).toBe('Menu')
    expect(s.playTime).toBe(0)
    expect(s.tickCount).toBe(0)
    expect(s.simulationState).toBe(null)
  })
})
