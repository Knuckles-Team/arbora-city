/**
 * @file mission.test.ts
 * @description CITY-CONTROL-R003.1: a mission follows a run or a work item as
 * an explicit machine.
 */
// spec: CITY-CONTROL-R003.1
import { describe, expect, it } from 'vitest'
import {
  GLYPH_CURRENT,
  GLYPH_DONE,
  GLYPH_NEXT,
  IllegalMissionTransition,
  MissionFollowError,
  MissionMachine,
  PLANNING_OFFICE,
  SILENCE_LIMIT_S,
  type MissionEvent,
  type MissionState,
  type MissionRouteInputs,
} from '../../../src/engine/control/mission'

const STATES: MissionState[] = ['Idle', 'Tracking', 'RidingAlong', 'Finished', 'Lost']
const EVENT_TYPES: MissionEvent['type'][] = ['Follow', 'Board', 'Alight', 'RunFinished', 'RunLost', 'Stop']

/** The pairs the row lists: state -> the events that have an edge there. */
const LEGAL: Record<MissionState, MissionEvent['type'][]> = {
  Idle: ['Follow'],
  Tracking: ['Board', 'RunFinished', 'RunLost', 'Stop'],
  RidingAlong: ['Alight', 'RunFinished', 'RunLost', 'Stop'],
  Finished: ['Stop'],
  Lost: ['Stop'],
}

/** A 4-node execution graph: two connectors with buildings, two without. */
const GRAPH = [
  { node: 'n1', connector: 'depot' },
  { node: 'n2', connector: 'workshop' },
  { node: 'n3', connector: null },
  { node: 'n4', connector: null },
]

const BUILDINGS: Record<string, string> = { depot: 'depot-hall', workshop: 'workshop-hall' }

function inputs(): MissionRouteInputs {
  return {
    runGraph: (runId) => (runId === 'run-1' ? GRAPH : []),
    workItem: (id) => (id === 'item-1' ? { runRef: 'run-1', plot: null } : { runRef: null, plot: 'plot-7' }),
    buildingOf: (connector) => BUILDINGS[connector] ?? null,
  }
}

/** The machine parked in `state`, walking the edges that lead there. */
function inState(state: MissionState): MissionMachine {
  const m = new MissionMachine(inputs())
  if (state === 'Idle') return m
  m.transition({ type: 'Follow', runId: 'run-1' })
  if (state === 'Tracking') return m
  if (state === 'RidingAlong') m.transition({ type: 'Board' })
  if (state === 'Finished') m.transition({ type: 'RunFinished' })
  if (state === 'Lost') m.transition({ type: 'RunLost' })
  return m
}

describe('the mission machine', () => {
  // spec: CITY-CONTROL-R003.1
  it('every_edge_route_from_graph_and_lost_after_silence', () => {
    // The 11 edges hold.
    const m = new MissionMachine(inputs())
    expect(m.missionState).toBe('Idle')
    expect(m.transition({ type: 'Follow', runId: 'run-1' })).toBe('Tracking')
    expect(m.transition({ type: 'Board' })).toBe('RidingAlong')
    expect(m.transition({ type: 'Alight' })).toBe('Tracking')
    expect(m.transition({ type: 'RunFinished' })).toBe('Finished')
    expect(m.transition({ type: 'Stop' })).toBe('Idle')
    // RidingAlong also finishes and loses.
    m.transition({ type: 'Follow', runId: 'run-1' })
    m.transition({ type: 'Board' })
    expect(m.transition({ type: 'RunFinished' })).toBe('Finished')
    m.transition({ type: 'Stop' })
    m.transition({ type: 'Follow', runId: 'run-1' })
    m.transition({ type: 'Board' })
    expect(m.transition({ type: 'RunLost' })).toBe('Lost')
    expect(m.transition({ type: 'Stop' })).toBe('Idle')
    // Tracking loses too.
    m.transition({ type: 'Follow', runId: 'run-1' })
    expect(m.transition({ type: 'RunLost' })).toBe('Lost')
    m.transition({ type: 'Stop' })
    // Tracking and RidingAlong also stop back to Idle.
    m.transition({ type: 'Follow', runId: 'run-1' })
    expect(m.transition({ type: 'Stop' })).toBe('Idle')
    m.transition({ type: 'Follow', runId: 'run-1' })
    m.transition({ type: 'Board' })
    expect(m.transition({ type: 'Stop' })).toBe('Idle')

    // The 19 other pairs raise IllegalMissionTransition and leave the state unchanged.
    for (const state of STATES) {
      for (const type of EVENT_TYPES) {
        if (LEGAL[state].includes(type)) continue
        const machine = inState(state)
        let raised: unknown
        try {
          machine.transition({ type } as MissionEvent)
        } catch (err) {
          raised = err
        }
        expect(raised, `${type} in ${state}`).toBeInstanceOf(IllegalMissionTransition)
        const refusal = raised as IllegalMissionTransition
        expect(refusal.state).toBe(state)
        expect(refusal.event).toBe(type)
        expect(machine.missionState).toBe(state)
      }
    }

    // A 4-node graph gives 4 stops at the stated buildings; a step with no
    // connector sits at the planning office.
    const r = new MissionMachine(inputs())
    r.transition({ type: 'Follow', runId: 'run-1' })
    expect(r.missionStops).toHaveLength(4)
    expect(r.missionStops.map((s) => s.building)).toEqual(['depot-hall', 'workshop-hall', PLANNING_OFFICE, PLANNING_OFFICE])
    expect(r.missionStops.map((s) => s.ref)).toEqual(['n1', 'n2', 'n3', 'n4'])
    expect(PLANNING_OFFICE).toBe('planning-office')

    // A stop turns done only when its runs.events step event arrives.
    expect(r.missionStops.every((s) => !s.done)).toBe(true)
    r.stepEvent('n1', 10)
    expect(r.missionStops[0].done).toBe(true)
    expect(r.missionStops[1].done).toBe(false)
    // The HUD lists done, current and next.
    const hud = r.hudList()
    expect(hud.map((h) => h.word)).toEqual(['done', 'current', 'next', 'next'])
    expect(hud[0].glyph).toBe(GLYPH_DONE)
    expect(hud[1].glyph).toBe(GLYPH_CURRENT)
    expect(hud[2].glyph).toBe(GLYPH_NEXT)

    // 120 s of silence sends RunLost.
    expect(SILENCE_LIMIT_S).toBe(120)
    const s = new MissionMachine(inputs())
    s.transition({ type: 'Follow', runId: 'run-1' })
    expect(s.checkSilence(119)).toBe(null)
    expect(s.missionState).toBe('Tracking')
    expect(s.checkSilence(120)).toBe('Lost')
    expect(s.missionState).toBe('Lost')

    // A step event resets the silence clock.
    const t = new MissionMachine(inputs())
    t.transition({ type: 'Follow', runId: 'run-1' })
    t.stepEvent('n1', 100)
    expect(t.checkSilence(219)).toBe(null)
    expect(t.checkSilence(220)).toBe('Lost')

    // Follow { workItemId } follows the item's run when it has one.
    const w = new MissionMachine(inputs())
    w.transition({ type: 'Follow', workItemId: 'item-1' })
    expect(w.missionStops.map((s) => s.ref)).toEqual(['n1', 'n2', 'n3', 'n4'])
    // Otherwise the route is one stop at the item's construction plot.
    const v = new MissionMachine(inputs())
    v.transition({ type: 'Follow', workItemId: 'item-2' })
    expect(v.missionStops).toHaveLength(1)
    expect(v.missionStops[0].building).toBe('plot-7')

    // Follow names neither a run nor a work item: it refuses.
    const n = new MissionMachine(inputs())
    expect(() => n.transition({ type: 'Follow' })).toThrow(MissionFollowError)
    expect(n.missionState).toBe('Idle')

    // Stop clears the route.
    const c = new MissionMachine(inputs())
    c.transition({ type: 'Follow', runId: 'run-1' })
    expect(c.missionStops).toHaveLength(4)
    c.transition({ type: 'Stop' })
    expect(c.missionStops).toHaveLength(0)
  })
})
