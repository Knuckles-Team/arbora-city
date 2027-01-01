/**
 * @file upstreamWiring.test.ts
 * @description CITY-ARCH-R020.6: a pool worker loads `recast` once and the server boot starts both engines.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest'

const probe = vi.hoisted(() => ({ calls: [] as string[], passthrough: true }))
vi.mock('../../../src/engine/arch/wasm', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../../src/engine/arch/wasm')>()
  return {
    ...original,
    loadUpstream: async (id: 'jolt' | 'recast') => {
      if (probe.passthrough) return original.loadUpstream(id)
      probe.calls.push(id)
      return id === 'recast' ? { id, handle: {}, memoryBytes: 0 } : original.loadUpstream(id)
    },
  }
})

import { createGenHost, type GenMessage } from '../../../src/engine/arch/gen.worker'
import { bootServerEngines } from '../../../src/server/main'
import { startJolt } from '../../support/jolt'
import { startRecast } from '../../support/recast'

beforeAll(async () => {
  await startRecast()
  await startJolt()
  probe.passthrough = false
}, 60_000)

describe('engine start wiring', () => {
  it('a_pool_worker_loads_recast_and_the_server_loads_both', async () => {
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
