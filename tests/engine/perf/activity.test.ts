/**
 * @file activity.test.ts
 * @description CITY-PERF-R013.3: player activity is captured, categorised
 * and aggregated. 200 events over 3 minutes give 3 buckets with
 * per-category counts; an unknown category lands in `system` and is
 * counted; the duration equals the `Playing` time of the session machine;
 * no event holds text typed by the player; the aggregate keeps 24 hours.
 */
// spec: CITY-PERF-R013.3
import { beforeEach, describe, expect, it } from 'vitest'
import {
  ACTIVITY_CATEGORIES,
  activityEvents,
  aggregateActivity,
  captureActivity,
  capturePlayerAction,
  categoryForAction,
  resetActivity,
} from '../../../src/engine/perf/activity'
import { GameSessionMachine } from '../../../src/engine/runtime/session'
import { TICK_MS } from '../../../src/engine/runtime/constants'

const MINUTE_MS = 60_000
const DAY_MS = 24 * 60 * MINUTE_MS

describe('player activity', () => {
  beforeEach(() => {
    resetActivity()
  })

  // spec: CITY-PERF-R013.3
  it('categories_buckets_unknown_and_duration', () => {
    // 200 events over 3 minutes, one every 900 ms, cycling the categories.
    for (let i = 0; i < 200; i++) {
      captureActivity({ time: i * 900, category: ACTIVITY_CATEGORIES[i % 8], name: `verb-${i}` })
    }
    const now = 199 * 900
    const agg = aggregateActivity(now, 0)

    // 3 minute buckets: 67, 67 and 66 events.
    expect(agg.buckets).toHaveLength(3)
    expect(agg.buckets.map((b) => b.minute)).toEqual([0, MINUTE_MS, 2 * MINUTE_MS])
    expect(agg.buckets.map((b) => b.total)).toEqual([67, 67, 66])
    // per-category counts: 200 events over 8 categories, 25 each.
    for (const category of ACTIVITY_CATEGORIES) {
      expect(agg.perCategory[category]).toBe(25)
      expect(agg.buckets[2].counts[category]).toBeGreaterThanOrEqual(0)
    }
    expect(agg.unknownCount).toBe(0)

    // An unknown category lands in `system` and is counted.
    resetActivity()
    captureActivity({ time: 0, category: 'dance' as (typeof ACTIVITY_CATEGORIES)[number], name: 'twirl' })
    const odd = aggregateActivity(0, 0)
    expect(odd.unknownCount).toBe(1)
    expect(odd.perCategory.system).toBe(1)
    expect(odd.perCategory.travel).toBe(0)
    expect(odd.buckets).toHaveLength(1)
    expect(odd.buckets[0].counts.system).toBe(1)

    // The duration is the sum of `Playing` time of CITY-RUNTIME-R005.1:
    // ten ticks count, a pause freezes the clock.
    const session = new GameSessionMachine('demo')
    session.send({ type: 'start' })
    session.send({ type: 'ready' })
    for (let i = 0; i < 10; i++) session.tick()
    session.send({ type: 'pause' })
    for (let i = 0; i < 5; i++) session.tick()
    expect(session.playTime).toBe(10 * TICK_MS)
    expect(aggregateActivity(10 * TICK_MS, session.playTime).durationMs).toBe(10 * TICK_MS)

    // No event holds text typed by the player: the capture reads the action's
    // type only, never its payload fields.
    resetActivity()
    const action = { type: 'sendDialogue', npcId: 'npc-7', message: 'TOP-SECRET CHAT TEXT' }
    capturePlayerAction(action, 1000)
    const stored = activityEvents()
    expect(stored).toHaveLength(1)
    expect(stored[0].name).toBe('sendDialogue')
    expect(stored[0].category).toBe('social')
    expect(categoryForAction('sendDialogue')).toBe('social')
    expect(categoryForAction('onboard')).toBe('travel')
    expect(categoryForAction('layoutEdit')).toBe('build')
    expect(categoryForAction('confirm')).toBe('govern')
    expect(categoryForAction('frobnicate')).toBe('system')
    const dumped = JSON.stringify({ events: stored, aggregate: aggregateActivity(1000, 0) })
    expect(dumped).not.toContain('TOP-SECRET CHAT TEXT')
    expect(dumped).not.toContain('npc-7')

    // The aggregate keeps 24 hours: an event older than a day is dropped.
    resetActivity()
    const late = 3 * DAY_MS
    captureActivity({ time: late - DAY_MS - 1000, category: 'build', name: 'old-edit' })
    captureActivity({ time: late - 1000, category: 'build', name: 'fresh-edit' })
    const trimmed = aggregateActivity(late, 0)
    expect(trimmed.buckets).toHaveLength(1)
    expect(trimmed.buckets[0].total).toBe(1)
    expect(trimmed.perCategory.build).toBe(1)
    expect(activityEvents()).toHaveLength(1)
    expect(activityEvents()[0].name).toBe('fresh-edit')
  })
})