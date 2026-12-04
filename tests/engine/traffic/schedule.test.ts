/**
 * @file schedule.test.ts
 * @description CITY-TRAFFIC-R008.4: citizen schedules are an explicit machine driven by events.
 */
import { describe, expect, it } from 'vitest'
import {
  CitizenScheduleMachine,
  IllegalScheduleTransition,
  SCHEDULE_EDGES,
  SCHEDULE_EVENTS,
  SCHEDULE_STATES,
  liveEvent,
  workEndEvent,
  type ScheduleEvent,
  type ScheduleState,
} from '../../../src/engine/core/citizenSchedule'
import { mulberry32 } from '../../../src/engine/core/prng'

/** A machine forced into `state` through legal events (scenery citizens may reach every state). */
const machineIn = (state: ScheduleState): CitizenScheduleMachine => {
  const path: Record<ScheduleState, ScheduleEvent[]> = {
    Home: [],
    Commuting: ['Depart'],
    Working: ['Depart', 'Arrive'],
    Leisure: ['Depart', 'Arrive', 'GoOut'],
    Returning: ['Depart', 'Arrive', 'Finish'],
  }
  const m = new CitizenScheduleMachine()
  for (const e of path[state]) m.send(e)
  return m
}

describe('the citizen schedule machine', () => {
  // spec: CITY-TRAFFIC-R008.4
  it('every_edge_and_live_events_drive_agents', () => {
    // 6 edges hold and 19 pairs raise.
    let holds = 0
    let raises = 0
    for (const state of SCHEDULE_STATES) {
      for (const event of SCHEDULE_EVENTS) {
        const m = machineIn(state)
        const expected = SCHEDULE_EDGES[`${state}:${event}`]
        if (expected) {
          expect(m.send(event)).toBe(expected)
          holds++
        } else {
          expect(() => m.send(event)).toThrow(IllegalScheduleTransition)
          expect(m.state).toBe(state)
          raises++
        }
      }
    }
    expect([holds, raises]).toEqual([6, 19])

    // A run start sends its agent's citizen to the first building.
    const bound = new CitizenScheduleMachine({ bound: true })
    const start = liveEvent(bound, { kind: 'run_start', firstBuilding: [10, 0, 20] })
    expect(start).toEqual({ send: 'Depart', target: [10, 0, 20] })
    expect(bound.send(start!.send)).toBe('Commuting')
    bound.send('Arrive')
    // A run's last step sends Finish.
    expect(liveEvent(bound, { kind: 'run_last_step' })).toEqual({ send: 'Finish' })

    // A bound citizen never enters Leisure, whatever the seed says.
    expect(() => bound.send('GoOut')).toThrow(IllegalScheduleTransition)
    for (let seed = 0; seed < 50; seed++) expect(workEndEvent(bound, mulberry32(seed))).toBe('Finish')
    // Scenery goes out on a seeded 20% chance, the same for one seed.
    const out = Array.from({ length: 1000 }, (_, i) => workEndEvent(new CitizenScheduleMachine(), mulberry32(i)))
    const rate = out.filter((e) => e === 'GoOut').length / out.length
    expect(rate).toBeGreaterThan(0.15)
    expect(rate).toBeLessThan(0.25)
    expect(out).toEqual(Array.from({ length: 1000 }, (_, i) => workEndEvent(new CitizenScheduleMachine(), mulberry32(i))))
    // 30 idle minutes send ComeHome from Leisure only.
    const leisure = machineIn('Leisure')
    expect(liveEvent(leisure, { kind: 'idle', minutes: 29 })).toBeNull()
    expect(liveEvent(leisure, { kind: 'idle', minutes: 30 })).toEqual({ send: 'ComeHome' })
    expect(liveEvent(machineIn('Home'), { kind: 'idle', minutes: 60 })).toBeNull()
  })
})
