/**
 * @file wiring.test.ts
 * @description CITY-RUNTIME-R002.5: the worker logs every command and digests every 100 ticks.
 */
// spec: CITY-RUNTIME-R002.5
import { beforeAll, describe, expect, it, vi } from 'vitest'
import type { SourceEvent } from '../../../src/engine/core/effects'
import { world as workerWorld } from '../../../src/engine/core/sim'
import type { SimMessage } from '../../../src/engine/runtime/messages'
import { createSimHost } from '../../../src/engine/runtime/sim.worker'
import { startJolt } from '../../support/jolt'
import { startRecast } from '../../support/recast'

beforeAll(async () => {
  await startRecast()
  await startJolt()
}, 60_000)

/** Every field of the city world the renderers and the interface read, as plain data. */
const view = (w: typeof workerWorld): Record<string, any> =>
  JSON.parse(
    JSON.stringify({
      day: w.day,
      clock: w.clock,
      absGameS: w.absGameS,
      activity: w.activity,
      stats: w.stats,
      characters: w.characters,
      buildings: w.buildings,
      plots: w.plots,
      tasks: w.tasks,
      actions: w.actions,
      connectors: w.connectors,
      overflow: w.overflow,
      homes: w.homes,
      regionalMassing: w.regionalMassing,
      regionalPlants: w.regionalPlants,
      roadGraph: w.roadGraph,
      districtStyles: w.districtStyles,
      layoutDoc: w.layoutDoc,
      avatars: w.avatars,
      waterFleet: w.waterFleet,
      traffic: w.traffic && { elapsed: w.traffic.elapsed, routes: w.traffic.routes },
      firstVisit: w.firstVisit,
      initialized: w.initialized,
    }),
  )

const event = (seq: number): SourceEvent => ({ seq, at: seq * 50, tick: 0, stream: 'events', kind: 'run', state: null, subject: null, attrs: {}, provenance: 'demo' })

describe('the worker wiring', () => {
  // spec: CITY-RUNTIME-R002.5
  it('worker_logs_every_command_and_posts_digests', async () => {
    const posted: SimMessage[] = []
    // The engines are already started by the support file; the worker host builds its physics world over them.
    const host = createSimHost((m) => posted.push(m), { loadEngines: async () => [] })
    await host.handle({ type: 'init', seed: 42, mode: 'demo', startTimeS: 8 * 3600, speed: 1 })
    expect(posted[0]).toEqual({ type: 'ready', refusals: [] })

    // Commands forwarded at known ticks: each is applied at the next tick after receipt.
    const forwarded = new Map<number, Array<() => Promise<void>>>([
      [10, [() => host.handle({ type: 'input', input: { type: 'dispatch' } })]],
      [50, [() => host.handle({ type: 'input', input: { type: 'onboard', connectorId: 'c1' } })]],
      [120, [() => host.handle({ type: 'events', events: [event(1), event(2)] })]],
      [200, [() => host.handle({ type: 'clock', event: { type: 'SetSpeed', speed: 2 } })]],
    ])
    host.wake(0)
    // A tick is 50 ms of simulation time: the run lasts 300 ticks, and the speed change at tick 200 shortens it in worker ticks.
    let wakes = 0
    while (host.cityTick < 300) {
      for (const send of forwarded.get(wakes) ?? []) await send()
      wakes++
      host.wake(wakes * 50)
    }

    expect(host.cityTick).toBe(300)
    expect(posted.filter((m) => m.type === 'digest').map((m) => (m as { tick: number }).tick)).toEqual([100, 200, 300])
    // One `world` message per worker tick, after the first whole one the worker posts at `ready`.
    const worlds = posted.filter((m): m is Extract<SimMessage, { type: 'world' }> => m.type === 'world')
    expect(worlds).toHaveLength(host.ticksRun + 1)
    expect(worlds[0].full).toBe(true)
    expect(worlds.slice(1).every((w) => !w.full)).toBe(true)
    const entries = host.log.entries()
    expect(entries.map((e) => [e.kind, e.tick])).toEqual([
      ['input', 11],
      ['input', 51],
      ['events', 121],
      ['clock', 201],
    ])
    // Every digest is a 16-digit hash.
    for (const m of posted) if (m.type === 'digest') expect(m.digest).toMatch(/^[0-9a-f]{16}$/)

    // A mirror in its own module graph (its own `world`) that applies the `world` messages holds the worker's world field for field.
    const held = view(workerWorld)
    vi.resetModules()
    const { createWorldMirror } = await import('../../../src/engine/runtime/worldSync')
    const { world: mirrored } = await import('../../../src/engine/core/sim')
    expect(mirrored).not.toBe(workerWorld)
    const mirror = createWorldMirror()
    for (const w of worlds) mirror.apply(w, 0)
    const copy = view(mirrored)
    expect(Object.keys(copy.buildings).length).toBeGreaterThan(0)
    expect(copy.characters.length).toBeGreaterThan(0)
    expect(copy).toEqual(held)
    expect(mirror.tick).toBe(host.cityTick)
    // The weather machine's view crosses with the world and the mirror holds the last one posted.
    expect(worlds[0].weather).toEqual({ state: 'Clear', from: 'Clear', alpha: 1 })
    expect(mirror.weather).toEqual(worlds.filter((w) => w.weather).at(-1)?.weather)
  })
})
