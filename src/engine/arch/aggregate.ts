// spec: CITY-ARCH-R006
/**
 * @file aggregate.ts
 * @description Simulation runs at fixed rates and demotes remote areas to
 * summaries (CITY-ARCH-R006). The city update runs at 10 Hz — every second
 * tick of the 20 Hz simulation — orbital queries are analytic, and ledger and
 * shipment events become due by simulation time; catch-up work per frame is
 * limited to 5 ticks, the same bound as the worker's wake. A demoted
 * settlement persists a capsule — identity, stable inventory, current
 * activity and the balanced accounts, enough state to rebuild arrival or
 * position — and its inflow, outflow, reservations and consumption stay
 * balanced: the demoted colony updates from the capsule with zero
 * per-building calls. Caller chain: `step` -> `scheduleDue` and `demote`.
 */
import { MAX_CATCHUP_TICKS } from '../runtime/constants'

/** The city update rate: 10 Hz, one update every second tick of the 20 Hz simulation. */
export const CITY_UPDATE_HZ = 10

/** One ledger or shipment event scheduled to become due at a tick of simulation time. */
export interface ScheduledEvent {
  id: string
  /** The tick at which the event becomes due: simulation time is `tick * TICK_MS`. */
  dueTick: number
  kind: 'ledger' | 'cargo'
  /** The whole credits the event books. */
  amount: number
  /** The cargo destination; `null` for ledger events. */
  destination: string | null
}

/** The events due by simulation time, in due order, and the cursor that reached them. */
export interface DueResult {
  due: ScheduledEvent[]
  /** The tick the cursor reached; anything past the horizon waits for the next frame. */
  cursorTick: number
}

/**
 * The events due by simulation time, in due order (`dueTick`, then `id`).
 * Catch-up work per frame is limited to 5 ticks: a backlog past the horizon
 * waits for the next frame.
 */
export function scheduleDue(events: readonly ScheduledEvent[], nowTick: number, cursorTick: number): DueResult {
  const horizon = Math.min(nowTick, cursorTick + MAX_CATCHUP_TICKS)
  const due = events.filter((e) => e.dueTick > cursorTick && e.dueTick <= horizon)
  due.sort((a, b) => a.dueTick - b.dueTick || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  return { due, cursorTick: horizon }
}

/** One settlement's accounts in whole credits: inflow equals the sum of the other three. */
export interface ColonyAccounts {
  inflow: number
  outflow: number
  reservations: number
  consumption: number
}

/** One building of a colony. */
export interface ColonyBuilding {
  id: string
  /** The building's share of the colony's current activity, in whole credits per update. */
  activity: number
  /** The building's stable inventory, in whole units. */
  inventory: number
}

/**
 * The capsule of a demoted settlement: identity, stable inventory, current
 * activity and the balanced accounts — enough state to rebuild arrival or
 * position.
 */
export interface ColonyCapsule {
  id: string
  inventory: number
  activity: number
  accounts: ColonyAccounts
}

/** One colony: active buildings, or a demoted settlement updating from its capsule. */
export interface Colony {
  id: string
  buildings: ColonyBuilding[]
  accounts: ColonyAccounts
  demoted: boolean
  capsule: ColonyCapsule | null
}

/** Counts the per-building calls a city update makes; a demoted colony reads 0. */
export interface CallCounter {
  perBuilding: number
}

/** A colony whose whole-credit accounts start at zero. */
export function createColony(id: string, buildings: readonly ColonyBuilding[]): Colony {
  return {
    id,
    buildings: [...buildings],
    accounts: { inflow: 0, outflow: 0, reservations: 0, consumption: 0 },
    demoted: false,
    capsule: null,
  }
}

/** The accounts must balance: inflow equals the sum of outflow, reservations and consumption. */
export function assertBalanced(accounts: ColonyAccounts): void {
  const spent = accounts.outflow + accounts.reservations + accounts.consumption
  if (accounts.inflow !== spent) {
    throw new Error(`aggregate: unbalanced accounts: inflow ${accounts.inflow} != ${spent}`)
  }
}

/**
 * Demote a settlement to its capsule: identity, stable inventory (the sum of
 * the building inventories), current activity (the sum of the building
 * activities) and the balanced accounts. The demoted colony updates from the
 * capsule with zero per-building calls; demoting again returns the colony.
 */
export function demote(colony: Colony): Colony {
  if (colony.demoted) return colony
  assertBalanced(colony.accounts)
  let inventory = 0
  let activity = 0
  for (const building of colony.buildings) {
    inventory += building.inventory
    activity += building.activity
  }
  return {
    ...colony,
    demoted: true,
    capsule: { id: colony.id, inventory, activity, accounts: { ...colony.accounts } },
  }
}

/**
 * One 10 Hz city update: an active colony walks its buildings — one call per
 * building — and sums their activity; a demoted colony reads the activity
 * from its capsule with zero per-building calls. The summed activity is then
 * booked once: inflow grows, and the whole credits split into reservations
 * and consumption by the same rule in both modes, so the ledger totals match
 * what the active colony booked. Due ledger events book inflow and
 * consumption; due shipment events book inflow and outflow. The accounts
 * stay balanced after every update, and the update mutates in place: nothing
 * allocates.
 */
export function cityUpdate(colony: Colony, due: readonly ScheduledEvent[], calls: CallCounter): void {
  const accounts = colony.accounts
  let activity = 0
  if (colony.demoted) {
    const capsule = colony.capsule
    if (!capsule) throw new Error('aggregate: a demoted colony always holds its capsule')
    activity = capsule.activity
  } else {
    for (const building of colony.buildings) {
      calls.perBuilding++
      activity += building.activity
    }
  }
  accounts.inflow += activity
  accounts.reservations += Math.floor(activity / 2)
  accounts.consumption += activity - Math.floor(activity / 2)
  for (const event of due) {
    accounts.inflow += event.amount
    if (event.kind === 'ledger') accounts.consumption += event.amount
    else accounts.outflow += event.amount
  }
  assertBalanced(accounts)
}