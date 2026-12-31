// spec: CITY-WORLD-R122
import { expect, it } from 'vitest'
import { generateStarterSystem } from '../../../src/engine/planet/starter-world.js'
import { createSettlement, getSettlementLayout, parseSettlement, recommendSettlement } from '../../../src/engine/planet/settlement.js'
import { order, transition, Refusal } from '../../../src/engine/planet/first-settlement.js'

it('first_settlement_charter', () => {
  const cases = {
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
  for (const key of Object.keys(cases) as (keyof typeof cases)[]) {
    const states: Record<string, Record<string, string>> = cases[key]
    const events = new Set(Object.values(states).flatMap(edges => Object.keys(edges)))
    for (const [state, edges] of Object.entries(states)) for (const event of events) {
      const fire = () => transition(key, state, event)
      if (edges[event]) expect(fire()).toBe(edges[event])
      else {
        expect(fire).toThrow(Refusal)
        expect(fire).toThrow(/ILLEGAL_TRANSITION/)
      }
    }
  }
  const world = generateStarterSystem(42)
  const start = createSettlement(world, recommendSettlement(world, 'inland')!, 'Ada')
  const running = order(start, 'run')
  expect(() => order(running, 'farm')).toThrow(Refusal)
  expect(order(running, 'tick').economy.day).toBe(1)
  expect(order(running, 'pause')).toEqual(start)
  expect(() => order({ ...start, economy: { ...start.economy, treasury: 204 } }, 'farm')).toThrow(/INSUFFICIENT_FUNDS/)
  const full = { ...start, economy: { ...start.economy, builds: Array(12).fill('housing') } }
  expect(() => order(full, 'farm')).toThrow(/NO_LOTS/)
  const works = order(order(start, 'road'), 'water')
  expect(works.economy.treasury).toBe(start.economy.treasury - 175)
  expect(() => order(works, 'water')).toThrow(/ALREADY_BUILT/)
  expect(() => order(works, 'road')).toThrow(Refusal)
  expect(() => order(works, 'qualify')).toThrow(Refusal)
  let city = order(works, 'enter')
  expect(() => order(city, 'qualify')).toThrow(/UNFINISHED_OBJECTIVES/)
  for (let i = 0; i < 50; i++) city = order(city, 'step')
  city = order(city, 'qualify')
  expect(city.charter).toBe('earned')
  expect(parseSettlement(world, JSON.stringify(city))).toEqual(city)
  expect(city.mayor).toBe('Ada')
  // The founding parcel table is retired: a version one save is re-laid out by the current
  // build order, so it lays out exactly like the version two save of the same record.
  const relic = { ...city, version: 1 as const }
  expect(parseSettlement(world, JSON.stringify(relic))).toBeDefined()
  expect(getSettlementLayout(relic)).toEqual(getSettlementLayout({ ...city, version: 2 }))
  const sizes = new Set<number>()
  for (let i = 0; i < 64; i++) {
    const layout = getSettlementLayout({ ...city, planetId: String(i), economy: { ...city.economy, builds: Array(12).fill('farm') } })
    sizes.add(layout.parcels.length)
    for (const [index, a] of layout.parcels.entries()) {
      expect(Math.abs(a.anchor[0]) + a.width / 2).toBeLessThan(120)
      expect(Math.abs(a.anchor[1]) + a.depth / 2).toBeLessThan(107)
      for (const b of layout.parcels.slice(index + 1)) {
        expect(Math.abs(a.anchor[0] - b.anchor[0]) >= (a.width + b.width) / 2 + 2 ||
          Math.abs(a.anchor[1] - b.anchor[1]) >= (a.depth + b.depth) / 2 + 2).toBe(true)
      }
    }
  }
  expect(sizes.size).toBeGreaterThan(1)
})
