/**
 * @file timeEvents.test.ts
 * @description CITY-RUNTIME-R005.4: time events fire at game-minute
 * boundaries. A 24-game-hour run fires 1440 `minute`, 24 `hour` and one
 * each of the four day marks; a 10-minute tick span fires each crossed
 * event once; two seeded runs fire identical sequences; subscribers
 * register by name.
 */
// spec: CITY-RUNTIME-R005.4
import { beforeEach, describe, expect, it } from 'vitest'
import {
  advanceTimeEvents,
  onTimeEvent,
  resetTimeEvents,
  TIME_EVENT_NAMES,
  type TimeEvent,
} from '../../../src/engine/runtime/timeEvents'

const DAY_S = 86400
const MINUTE_S = 60

/** One full game day in 1-minute steps, the way `step` wraps the clock. */
const fullDayRun = (): TimeEvent[] => {
  const fired: TimeEvent[] = []
  let clockS = 0
  for (let i = 0; i < 1440; i++) {
    const next = (clockS + MINUTE_S) % DAY_S
    fired.push(...advanceTimeEvents(clockS, next))
    clockS = next
  }
  return fired
}

const countOf = (fired: readonly TimeEvent[], name: TimeEvent['name']): number =>
  fired.filter((event) => event.name === name).length

describe('time events', () => {
  beforeEach(() => {
    resetTimeEvents()
  })

  // spec: CITY-RUNTIME-R005.4
  it('boundaries_once_per_tick_and_replay_equality', () => {
    expect(TIME_EVENT_NAMES).toEqual(['minute', 'hour', 'dawn', 'noon', 'dusk', 'midnight'])

    // A 24-game-hour run fires 1440 `minute`, 24 `hour` and one each of the
    // four day marks.
    const run = fullDayRun()
    expect(countOf(run, 'minute')).toBe(1440)
    expect(countOf(run, 'hour')).toBe(24)
    expect(countOf(run, 'dawn')).toBe(1)
    expect(countOf(run, 'noon')).toBe(1)
    expect(countOf(run, 'dusk')).toBe(1)
    expect(countOf(run, 'midnight')).toBe(1)
    // The day marks land on their game minutes: midnight 00:00, dawn 06:00,
    // noon 12:00 and dusk 18:00 — the light cycle of R002.2.
    const atMinute = (name: TimeEvent['name'], minute: number): void => {
      const hits = run.filter((event) => event.name === name && event.minute === minute)
      expect(hits).toHaveLength(1)
    }
    atMinute('midnight', 0)
    atMinute('dawn', 360)
    atMinute('noon', 720)
    atMinute('dusk', 1080)
    // Every hour event lands on the hour.
    for (const event of run) {
      if (event.name === 'hour') expect(event.minute % 60).toBe(0)
    }

    // A 10-minute tick span fires each crossed event once: the span from
    // 01:55 to 02:05 crosses ten minute boundaries and the 02:00 hour.
    const span = advanceTimeEvents(115 * MINUTE_S, 125 * MINUTE_S)
    const minutes = span.filter((event) => event.name === 'minute').map((event) => event.minute)
    expect(minutes).toHaveLength(10)
    expect(new Set(minutes).size).toBe(10)
    expect(minutes).toEqual([116, 117, 118, 119, 120, 121, 122, 123, 124, 125])
    const hours = span.filter((event) => event.name === 'hour')
    expect(hours).toHaveLength(1)
    expect(hours[0].minute).toBe(120)
    expect(span.filter((event) => (['dawn', 'noon', 'dusk', 'midnight'] as readonly string[]).includes(event.name))).toHaveLength(0)
    // A paused tick crosses nothing.
    expect(advanceTimeEvents(300, 300)).toHaveLength(0)

    // Two seeded runs fire identical sequences: the events are part of the
    // replayed state, not wall-clock events.
    expect(JSON.stringify(fullDayRun())).toBe(JSON.stringify(run))

    // Subscribers register by name.
    const seen: TimeEvent[] = []
    const off = onTimeEvent('hour', (event) => seen.push(event))
    advanceTimeEvents(59 * MINUTE_S, 61 * MINUTE_S)
    expect(seen).toHaveLength(1)
    expect(seen[0].minute).toBe(60)
    off()
    advanceTimeEvents(119 * MINUTE_S, 121 * MINUTE_S)
    expect(seen).toHaveLength(1)
  })
})