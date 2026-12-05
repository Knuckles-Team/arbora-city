/**
 * @file aggregate.test.ts
 * @description CITY-ARCH-R006: simulation runs at fixed rates and demotes
 * remote areas to summaries. One simulated day with a colony active and with
 * it demoted gives equal ledger totals and cargo destinations, and the same
 * due order; catch-up never runs over 5 ticks per frame; the 10 Hz city
 * update with 500 active buildings has p95 at or under 5 ms; a demoted
 * colony's call counter reads 0 per-building calls.
 */
// spec: CITY-ARCH-R006
import { describe, expect, it } from 'vitest'
import {
  assertBalanced,
  cityUpdate,
  createColony,
  demote,
  scheduleDue,
  CITY_UPDATE_HZ,
  type CallCounter,
  type Colony,
  type ColonyAccounts,
  type ScheduledEvent,
} from '../../../src/engine/arch/aggregate'
import { MAX_CATCHUP_TICKS, SIM_TICK_HZ } from '../../../src/engine/runtime/constants'

/** One simulated day: 60 s of simulation at the 20 Hz tick. */
const DAY_TICKS = 1200

/** The city update runs every second tick: 20 Hz over 10 Hz. */
const UPDATE_EVERY = SIM_TICK_HZ / CITY_UPDATE_HZ

/** The day's events: ledger and cargo, whole credits, spread over the day. */
const eventsOf = (): ScheduledEvent[] => {
  const events: ScheduledEvent[] = []
  for (let t = 1; t <= DAY_TICKS; t++) {
    if (t % 7 === 0) events.push({ id: `ledger-${t}`, dueTick: t, kind: 'ledger', amount: 10 + (t % 13), destination: null })
    if (t % 11 === 0) events.push({ id: `cargo-${t}`, dueTick: t, kind: 'cargo', amount: 4 + (t % 5), destination: `port-${t % 3}` })
  }
  return events
}

/** The colony's 12 buildings with constant activity across the day. */
const buildingsOf = () => Array.from({ length: 12 }, (_, i) => ({ id: `b${i}`, activity: 3 + (i % 4), inventory: 100 + i }))

interface DayResult {
  accounts: ColonyAccounts
  dueOrder: string[]
  destinations: string[]
  perBuildingCalls: number
  updates: number
}

/** One simulated day: one frame per tick, the city update every second tick. */
const runDay = (startDemoted: boolean): DayResult => {
  const events = eventsOf()
  let colony: Colony = createColony('colony', buildingsOf())
  if (startDemoted) colony = demote(colony)
  const calls: CallCounter = { perBuilding: 0 }
  const dueOrder: string[] = []
  const destinations: string[] = []
  let cursorTick = 0
  let updates = 0
  for (let tick = 1; tick <= DAY_TICKS; tick++) {
    const result = scheduleDue(events, tick, cursorTick)
    cursorTick = result.cursorTick
    for (const event of result.due) {
      dueOrder.push(event.id)
      if (event.kind === 'cargo' && event.destination !== null) destinations.push(event.destination)
    }
    if (tick % UPDATE_EVERY === 0) {
      cityUpdate(colony, result.due, calls)
      updates++
    }
  }
  return { accounts: colony.accounts, dueOrder, destinations, perBuildingCalls: calls.perBuilding, updates }
}

describe('fixed rates and demotion', () => {
  // spec: CITY-ARCH-R006
  it('due_by_sim_time_and_demoted_totals_match', () => {
    expect(CITY_UPDATE_HZ).toBe(10)
    expect(UPDATE_EVERY).toBe(2)
    expect(MAX_CATCHUP_TICKS).toBe(5)

    // The accounts balance or the update refuses: inflow equals the three buckets' sum.
    expect(() => assertBalanced({ inflow: 1, outflow: 0, reservations: 0, consumption: 0 })).toThrow()

    // One simulated day with the colony active and with it demoted.
    const active = runDay(false)
    const demoted = runDay(true)
    expect(active.updates).toBe(DAY_TICKS / UPDATE_EVERY)
    // Equal ledger totals and cargo destinations, and the same due order.
    expect(demoted.accounts).toEqual(active.accounts)
    expect(demoted.destinations).toEqual(active.destinations)
    expect(demoted.dueOrder).toEqual(active.dueOrder)
    assertBalanced(demoted.accounts)
    // A demoted colony's call counter reads 0 per-building calls; the active one walks
    // every building on every update.
    expect(demoted.perBuildingCalls).toBe(0)
    expect(active.perBuildingCalls).toBe(12 * active.updates)

    // The capsule carries identity, stable inventory and current activity.
    const colony = createColony('colony', buildingsOf())
    const capsuleOf = demote(colony)
    expect(capsuleOf.capsule?.id).toBe('colony')
    expect(capsuleOf.capsule?.inventory).toBe(buildingsOf().reduce((sum, b) => sum + b.inventory, 0))
    expect(capsuleOf.capsule?.activity).toBe(buildingsOf().reduce((sum, b) => sum + b.activity, 0))
    expect(demote(capsuleOf)).toBe(capsuleOf)

    // Catch-up never runs over 5 ticks per frame: frames that find a long backlog
    // advance their cursor at most 5 ticks, and later frames drain the rest.
    const events = eventsOf()
    let cursor = 0
    let processed = 0
    for (let now = 10; now <= DAY_TICKS + 10; now += 10) {
      const result = scheduleDue(events, now, cursor)
      expect(result.cursorTick - cursor).toBeLessThanOrEqual(MAX_CATCHUP_TICKS)
      expect(result.cursorTick).toBeLessThanOrEqual(now)
      cursor = result.cursorTick
      processed += result.due.length
    }
    while (cursor < DAY_TICKS) {
      const result = scheduleDue(events, cursor + 10, cursor)
      expect(result.cursorTick - cursor).toBeLessThanOrEqual(MAX_CATCHUP_TICKS)
      cursor = result.cursorTick
      processed += result.due.length
    }
    expect(cursor).toBe(DAY_TICKS)
    expect(processed).toBe(events.length)

    // The 10 Hz city update with 500 active buildings has p95 at or under 5 ms. The
    // phone profile's 4x CPU throttle is the browser-side environment that
    // CITY-ARCH-R010's soak proves; here the stated bound runs on the raw update.
    const big = createColony(
      'big',
      Array.from({ length: 500 }, (_, i) => ({ id: `b${i}`, activity: 2 + (i % 3), inventory: i })),
    )
    const bigCalls: CallCounter = { perBuilding: 0 }
    const times: number[] = []
    for (let i = 0; i < 300; i++) {
      const started = performance.now()
      cityUpdate(big, [], bigCalls)
      times.push(performance.now() - started)
    }
    times.sort((a, b) => a - b)
    expect(times[Math.floor(times.length * 0.95)]).toBeLessThanOrEqual(5)
    expect(bigCalls.perBuilding).toBe(500 * 300)
  })
})