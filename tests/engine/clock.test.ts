/**
 * @file clock.test.ts
 * @description The city's one clock: the epoch seam stays injectable, and the
 * campaign's game day has one writer (CITY-WORLD-R122's plan: a manual step
 * consumes the day, automatic ticks run every 1600 ms).
 */
// spec: CITY-WORLD-R122
import { expect, it } from 'vitest'
import { advanceDay, dayOf, epochMs, GOVERNOR_DAY_REAL_S, setEpochClock } from '../../src/engine/core/clock.js'

it('the_epoch_seam_is_injectable', () => {
  const restore = setEpochClock(() => 1000)
  expect(epochMs()).toBe(1000)
  restore()
})

it('the_campaign_day_has_one_owner', () => {
  const city = { economy: { day: 0 } }
  expect(dayOf(city)).toBe(0)
  const next = advanceDay(city)
  expect(next.economy.day).toBe(1)
  expect(city.economy.day).toBe(0)
  expect(advanceDay(next).economy.day).toBe(2)
})

it('the_governor_pace_is_the_plan_day', () => {
  expect(GOVERNOR_DAY_REAL_S * 1000).toBe(1600)
})