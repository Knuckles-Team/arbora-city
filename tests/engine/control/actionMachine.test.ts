/**
 * @file actionMachine.test.ts
 * @description CITY-CONTROL-R001.1: one control action machine. 8 states,
 * 9 events and the 13 table edges; every other pair raises
 * IllegalControlTransition; a second request refuses CONTROL_BUSY.
 */
// spec: CITY-CONTROL-R001.1
import { describe, expect, it } from 'vitest'
import {
  ControlActionMachine,
  ControlBusy,
  CONTROL_EVENTS,
  CONTROL_REQUEST_KINDS,
  CONTROL_STATES,
  IllegalControlTransition,
  type ControlEvent,
  type ControlRequest,
  type ControlState,
} from '../../../src/engine/control/actionMachine'

/** The 13 table edges: state -> the events that have an edge there. */
const LEGAL: Record<ControlState, Partial<Record<ControlEvent['type'], ControlState>>> = {
  Idle: { Request: 'Previewing' },
  Previewing: { PreviewReady: 'AwaitingConfirm', PreviewRefused: 'Refused' },
  AwaitingConfirm: { Confirm: 'Executing', Cancel: 'Cancelled', PlanExpired: 'Expired' },
  Executing: { ExecOk: 'Done', ExecRefused: 'Refused', PlanExpired: 'Expired' },
  Done: { Reset: 'Idle' },
  Refused: { Reset: 'Idle' },
  Expired: { Reset: 'Idle' },
  Cancelled: { Reset: 'Idle' },
}

const REQ: ControlRequest = { id: 'req-1', kind: 'tool', target: { server: 'fleet', tool: 'lookup' } }

/** The event of one state and event pair: Request carries the request; the preview refusals and the preview-ready carry their payloads. */
function eventFor(type: ControlEvent['type']): ControlEvent {
  switch (type) {
    case 'Request':
      return { type: 'Request', request: { ...REQ, target: { ...REQ.target } } }
    case 'PreviewReady':
      return { type: 'PreviewReady', planRef: 'plan-1', summary: 'Run the tool', expiresAt: 1234 }
    case 'PreviewRefused':
      return { type: 'PreviewRefused', refusal: 'SCOPE_REQUIRED' }
    case 'ExecRefused':
      return { type: 'ExecRefused', refusal: 'SCOPE_REQUIRED' }
    default:
      return { type }
  }
}

/** A fresh machine parked in `state` through the legal path. */
function inState(state: ControlState): ControlActionMachine {
  const machine = new ControlActionMachine()
  if (state === 'Idle') return machine
  machine.request({ ...REQ, target: { ...REQ.target } })
  if (state === 'Previewing') return machine
  machine.transition({ type: 'PreviewReady', planRef: 'plan-1', summary: 'Run the tool', expiresAt: 1234 })
  if (state === 'AwaitingConfirm') return machine
  if (state === 'Executing') {
    machine.transition({ type: 'Confirm' })
    return machine
  }
  if (state === 'Done') {
    machine.transition({ type: 'Confirm' })
    machine.transition({ type: 'ExecOk' })
    return machine
  }
  if (state === 'Refused') {
    // A fresh machine refused at the preview step.
    const m = new ControlActionMachine()
    m.request({ ...REQ, target: { ...REQ.target } })
    m.transition({ type: 'PreviewRefused', refusal: 'SCOPE_REQUIRED' })
    return m
  }
  if (state === 'Expired') {
    machine.transition({ type: 'PlanExpired' })
    return machine
  }
  // Cancelled.
  machine.transition({ type: 'Cancel' })
  return machine
}

describe('the control action machine', () => {
  // spec: CITY-CONTROL-R001.1
  it('every_edge_and_every_illegal_pair', () => {
    expect(CONTROL_STATES).toHaveLength(8)
    expect(CONTROL_EVENTS).toHaveLength(9)
    expect(CONTROL_REQUEST_KINDS).toEqual(['tool', 'approval', 'proposal', 'dispatch', 'edits'])

    // Every one of the 72 state and event pairs: the 13 table edges reach
    // their targets; the other 59 raise IllegalControlTransition.
    let edges = 0
    let illegal = 0
    for (const state of CONTROL_STATES) {
      for (const type of CONTROL_EVENTS) {
        const machine = inState(state)
        const target = LEGAL[state][type]
        if (target !== undefined) {
          const reached = machine.transition(eventFor(type))
          expect(reached).toBe(target)
          expect(machine.state).toBe(target)
          edges++
        } else {
          let raised: unknown = null
          try {
            machine.transition(eventFor(type))
          } catch (err) {
            raised = err
          }
          expect(raised).toBeInstanceOf(IllegalControlTransition)
          const fault = raised as IllegalControlTransition
          expect(fault.state).toBe(state)
          expect(fault.event).toBe(type)
          expect(machine.state).toBe(state) // an illegal pair changes nothing
          illegal++
        }
      }
    }
    expect(edges).toBe(13)
    expect(illegal).toBe(59)

    // A second request refuses CONTROL_BUSY in every state outside Idle, and
    // the open request survives the refusal.
    for (const state of CONTROL_STATES.filter((s): s is ControlState => s !== 'Idle')) {
      const machine = inState(state)
      const open = machine.current
      let raised: unknown = null
      try {
        machine.request({ id: 'req-2', kind: 'edits', target: {} })
      } catch (err) {
        raised = err
      }
      expect(raised, `a second request in ${state}`).toBeInstanceOf(ControlBusy)
      expect((raised as ControlBusy).code).toBe('CONTROL_BUSY')
      expect((raised as ControlBusy).state).toBe(state)
      expect(machine.state).toBe(state)
      expect(machine.current).toEqual(open)
    }

    // The request holds its record: the id, kind and target arrive with the
    // request; the preview fills the plan; Reset returns to Idle and clears it.
    const machine = new ControlActionMachine()
    machine.request({ ...REQ, target: { ...REQ.target } })
    expect(machine.state).toBe('Previewing')
    expect(machine.current).toEqual(REQ)
    machine.transition({ type: 'PreviewReady', planRef: 'plan-1', summary: 'Run the tool', expiresAt: 1234 })
    expect(machine.current).toMatchObject({ id: 'req-1', kind: 'tool', planRef: 'plan-1', summary: 'Run the tool', expiresAt: 1234 })
    machine.transition({ type: 'Confirm' })
    machine.transition({ type: 'ExecRefused', refusal: 'SCOPE_REQUIRED' })
    expect(machine.current).toMatchObject({ refusal: 'SCOPE_REQUIRED' })
    machine.transition({ type: 'Reset' })
    expect(machine.state).toBe('Idle')
    expect(machine.current).toBeNull()

    // Every kind is requestable.
    for (const kind of CONTROL_REQUEST_KINDS) {
      const m = new ControlActionMachine()
      m.request({ id: `r-${kind}`, kind, target: {} })
      expect(m.state).toBe('Previewing')
      expect(m.current?.kind).toBe(kind)
    }

    // A preview refusal records its code and lands in Refused.
    const refused = new ControlActionMachine()
    refused.request({ ...REQ, target: { ...REQ.target } })
    refused.transition({ type: 'PreviewRefused', refusal: 'UNAVAILABLE' })
    expect(refused.state).toBe('Refused')
    expect(refused.current).toMatchObject({ refusal: 'UNAVAILABLE' })
  })
})
