// spec: CITY-PACKAGE-R011
import { describe, expect, it } from 'vitest'
import type { CityEvent } from '../../src/engine/core/events'
import { readContext, type ContextCharacterSource } from '../../src/engine/core/readContext'
import type { Building } from '../../src/engine/core/sim'

function building(i: number): Building {
  return {
    id: `b${i}`,
    name: `Building ${i}`,
    category: i % 2 ? 'connector' : 'core',
    online: i % 3 !== 0,
    packStatus: 'served',
    toolCount: i,
  } as Building
}

describe('the handle read context (CITY-PACKAGE-R011)', () => {
  it('snapshot_lists_are_bounded_and_mirror_the_world', () => {
    const characters: ContextCharacterSource[] = Array.from({ length: 80 }, (_, i) => ({
      id: `c${i}`,
      kind: i % 2 ? 'ai' : 'npc',
      role: 'ops',
      state: 'idle',
      context: i * 1.7,
    }))
    const buildings = Object.fromEntries(Array.from({ length: 250 }, (_, i) => [`b${i}`, building(i)]))
    const events: CityEvent[] = Array.from({ length: 40 }, (_, i) => ({
      type: `t${i}`,
      detail: i === 39 ? 'x'.repeat(900) : `d${i}`,
      provenance: i % 2 ? 'live' : 'simulated',
    }))

    const ctx = readContext(characters, buildings, events)
    expect(ctx.characters).toHaveLength(50)
    expect(ctx.buildings).toHaveLength(200)
    expect(ctx.recentEvents).toHaveLength(20)

    expect(ctx.characters[7]).toEqual({ id: 'c7', kind: 'ai', role: 'ops', state: 'idle', context: 12 })
    expect(ctx.characters[49].context).toBe(83)
    expect(ctx.buildings[5]).toEqual({ id: 'b5', name: 'Building 5', category: 'connector', online: true, packStatus: 'served', toolCount: 5 })
    expect(ctx.recentEvents[0]).toEqual({ type: 't20', detail: 'd20', provenance: 'simulated' })
    expect(ctx.recentEvents[19].detail).toHaveLength(500)
    expect(readContext([{ id: 'x', kind: 'npc', role: 'r', state: 's', context: 140 }], {}, []).characters[0].context).toBe(100)
  })
})
