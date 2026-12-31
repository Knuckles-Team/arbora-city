// spec: CITY-WORLD-R128
import { industry } from './goods.js'
// spec: CITY-WORLD-R126
// spec: CITY-WORLD-R127
import { reconcile } from './councils.js'
import { settleDay } from './freight.js'
// spec: CITY-WORLD-R122
import type { Settlement } from './settlement.js'
import { advanceDay } from '../core/clock.js'
import { cashReserve, costs, expansionLots, tickSettlementEconomy, type Construction } from './settlement-economy.js'

const machines = {
  focus: { planet: { inspect: 'star', found: 'approach', reset: 'planet', zoom: 'planet' },
    star: { inspect: 'star', reset: 'planet', zoom: 'star' }, approach: { arrive: 'planet', reset: 'planet', zoom: 'planet' } },
  lighting: { day: { toggle: 'night', reset: 'day' }, night: { toggle: 'day', reset: 'day' } },
  gesture: { idle: { press: 'tap' }, tap: { move: 'drag', multi: 'pinch', release: 'idle' },
    drag: { multi: 'pinch', release: 'idle' }, pinch: { release: 'idle' } },
  council: { survey: { found: 'manual' }, manual: { run: 'governor', build: 'manual', step: 'manual' },
    governor: { pause: 'manual', tick: 'governor' } },
  charter: { unvisited: { enter: 'visited' }, visited: { qualify: 'earned' }, earned: {} },
  walk: { atlas: { start: 'street' }, street: { enter: 'hall', leave: 'atlas' }, hall: { exit: 'street', leave: 'atlas' } },
} as const
type Machine = keyof typeof machines
type State<M extends Machine> = keyof typeof machines[M] & string

const reasons = {
  ILLEGAL_TRANSITION: 'Illegal transition',
  INSUFFICIENT_FUNDS: 'Keep 60 credits',
  ALREADY_BUILT: 'Already built',
  NO_LOTS: 'No lots',
  UNFINISHED_OBJECTIVES: 'Unfinished objectives',
} as const

export class Refusal extends Error {
  readonly code: keyof typeof reasons
  readonly machine: Machine
  readonly state: string
  readonly event: string
  constructor(machine: Machine, state: string, event: string, code: keyof typeof reasons = 'ILLEGAL_TRANSITION') {
    super(`${machine}: ${state} → ${event}: ${code} · ${reasons[code]}`)
    this.code = code
    this.machine = machine
    this.state = state
    this.event = event
  }
}

export function transition<M extends Machine>(machine: M, state: string, event: string): State<M> {
  const table: Record<string, Record<string, string>> = machines[machine]
  if (!Object.hasOwn(table, state) || !Object.hasOwn(table[state], event)) throw new Refusal(machine, state, event)
  return table[state][event] as State<M>
}

export type Works = 'road' | 'water'
export const prices = { ...costs, road: 80, water: 95 }
export type Order = Construction | Works | 'step' | 'run' | 'pause' | 'tick' | 'enter' | 'qualify'
export interface Campaign {
  council: State<'council'>
  charter: State<'charter'>
  works: Works[]
  mayor: string
}

export function founding(mayor = 'Rowan'): Campaign {
  return { council: transition('council', 'survey', 'found'), charter: 'unvisited',
    works: [], mayor: mayor.trim().slice(0, 32) || 'Rowan' }
}

export function objectives(city: Settlement) {
  const { economy, works } = city
  return [
    [city.charter !== 'unvisited', 'Visit city hall'],
    [works.includes('road'), 'Road'], [works.includes('water'), 'Water'],
    [economy.builds.includes('farm'), 'Farm'], [economy.builds.includes('workshop'), 'Workshop'],
    [economy.builds.includes('housing'), 'Housing'],
    [economy.population >= 24 && economy.food > 0, 'Feed 24 residents'],
  ] as const
}

export function order(city: Settlement, event: Order): Settlement {
  const { economy, works } = city
  if (event === 'enter' || event === 'qualify') {
    const charter = transition('charter', city.charter, event)
    if (event === 'qualify' && objectives(city).some(([done]) => !done)) {
      throw new Refusal('charter', city.charter, event, 'UNFINISHED_OBJECTIVES')
    }
    return { ...city, charter }
  }
  if (event === 'run' || event === 'pause') return { ...city, council: transition('council', city.council, event) }
  if (event === 'step' || event === 'tick') {
    const council = transition('council', city.council, event)
    const settled = industry(reconcile(settleDay(city),true))
    return advanceDay({ ...settled, council, economy: tickSettlementEconomy(settled.economy, 'neural', works) })
  }
  const council = transition('council', city.council, 'build')
  const treasury = economy.treasury - prices[event]
  if (!Number.isSafeInteger(treasury) || treasury < cashReserve) throw new Refusal('council', council, event, 'INSUFFICIENT_FUNDS')
  if (event === 'road' || event === 'water') {
    if (works.includes(event)) throw new Refusal('council', council, event, 'ALREADY_BUILT')
    return { ...city, council, works: [...works, event], economy: { ...economy, treasury } }
  }
  if (economy.builds.length >= expansionLots) throw new Refusal('council', council, event, 'NO_LOTS')
  return { ...city, council, economy: { ...economy, treasury, builds: [...economy.builds, event], lastDecision: event } }
}
