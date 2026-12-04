/**
 * @file upstreamThreads.test.ts
 * @description CITY-ARCH-R020.4: the multithreaded Jolt build reaches the same state digest as the single-thread
 * build at every thread count. The adapters never load it; this proof starts it directly, in Node, where
 * worker threads and shared memory need no page isolation.
 */
// spec: CITY-ARCH-R020.4
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { bindJolt, unbindJolt } from '../../../src/engine/physics/jolt/world'
import { PHYSICS_SETTINGS } from '../../../src/engine/physics/types'
import { REPO_ROOT } from '../../support/kit'
import { buildScene, initialState, runScene, simStateDigest } from '../../support/upstreamScene'

const FIXTURE = join(REPO_ROOT, 'tests', 'fixtures', 'upstream-digest.json')

beforeAll(async () => {
  const start = (await import('../../../node_modules/jolt-physics/dist/jolt-physics.multithread.wasm.js')).default as () => Promise<unknown>
  bindJolt({ id: 'jolt', handle: await start(), memoryBytes: 0 })
}, 60_000)

afterAll(() => unbindJolt())

describe('the threaded Jolt build', () => {
  // spec: CITY-ARCH-R020.4
  it('reaches_the_single_thread_digest_at_every_thread_count', () => {
    const fixture = JSON.parse(readFileSync(FIXTURE, 'utf8')) as { jolt: string }
    const settings = PHYSICS_SETTINGS.default as { workerThreads?: number }
    try {
      for (const workers of [0, 2, 4]) {
        settings.workerThreads = workers
        const { host, world } = buildScene(40 + workers, initialState().actors)
        const state = runScene(host, initialState(), 1200)
        world.dispose()
        expect(simStateDigest(state), `${workers} job threads`).toBe(fixture.jolt)
      }
    } finally {
      delete settings.workerThreads
    }
  }, 120_000)
})
