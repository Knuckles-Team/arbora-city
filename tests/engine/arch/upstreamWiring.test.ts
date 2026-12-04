/**
 * @file upstreamWiring.test.ts
 * @description CITY-ARCH-R020.6: the simulation worker, a pool worker and the server boot start both engines.
 */
// spec: CITY-ARCH-R020.6
import { beforeAll, describe, expect, it, vi } from 'vitest'

const probe = vi.hoisted(() => ({ calls: [] as string[], hold: undefined as Promise<void> | undefined, passthrough: true }))
vi.mock('../../../src/engine/arch/wasm', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../../src/engine/arch/wasm')>()
  return {
    ...original,
    loadUpstream: async (id: 'jolt' | 'recast') => {
      if (probe.passthrough) return original.loadUpstream(id)
      probe.calls.push(id)
      await probe.hold
      return id === 'recast' ? { id, handle: {}, memoryBytes: 0 } : original.loadUpstream(id)
    },
  }
})

import { createGenHost, type GenMessage } from '../../../src/engine/arch/gen.worker'
import type { SimMessage } from '../../../src/engine/runtime/messages'
import { createSimHost } from '../../../src/engine/runtime/sim.worker'
import { bootServerEngines } from '../../../src/server/main'
import { startJolt } from '../../support/jolt'
import { startRecast } from '../../support/recast'

beforeAll(async () => {
  await startRecast()
  await startJolt()
  probe.passthrough = false
}, 60_000)

describe('engine start wiring', () => {
  // spec: CITY-ARCH-R020.6
  it('sim_worker_loads_both_before_ready', async () => {
    // The simulation worker asks for both engines in parallel and posts `ready` only after both resolve.
    probe.calls.length = 0
    let release: () => void = () => {}
    probe.hold = new Promise<void>((resolve) => (release = resolve))
    const posted: SimMessage[] = []
    const host = createSimHost((m) => posted.push(m))
    const init = host.handle({ type: 'init', seed: 42, mode: 'demo', startTimeS: 0, speed: 1 })
    await Promise.resolve()
    await Promise.resolve()
    expect(probe.calls.sort()).toEqual(['jolt', 'recast'])
    expect(posted).toEqual([])
    release()
    await init
    // `ready` comes first, with no refusal, and the first whole world follows it.
    expect(posted.map((m) => m.type)).toEqual(['ready', 'world'])
    expect(posted[0]).toEqual({ type: 'ready', refusals: [] })
    probe.hold = undefined
    await host.handle({ type: 'dispose' })

    // A pool worker loads `recast` once across 10 tile tasks.
    probe.calls.length = 0
    const out: GenMessage[] = []
    const pool = createGenHost((m) => out.push(m), { buildTile: (_r, input) => new Float32Array(input.length) })
    await pool.init()
    for (let id = 1; id <= 10; id++) await pool.run({ type: 'tile', id, input: new Float32Array(8) })
    expect(probe.calls).toEqual(['recast'])
    expect(out.filter((m) => m.type === 'done').length).toBe(10)

    // The server boot calls the same loader and builds the site world.
    probe.calls.length = 0
    const server = await bootServerEngines()
    expect(probe.calls.sort()).toEqual(['jolt', 'recast'])
    expect(server.refusals).toEqual([])
    expect(server.physics).toBeDefined()
    server.physics?.dispose()
  })
})
