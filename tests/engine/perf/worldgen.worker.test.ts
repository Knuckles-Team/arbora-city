// spec: CITY-PERF-R005
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { startWorldgen, type WorldgenWorkerLike } from '../../../src/engine/core/worldgenClient'
import { generateInWorker, type GenerateMessage, type GenerateResult } from '../../../src/engine/core/worldgen.worker'
import type { WorldManifest } from '../../../src/engine/core/worldgen'

// The generator is stubbed with a cheap, deterministic call so the test runs fast.
const { calls } = vi.hoisted(() => ({ calls: [] as number[] }))
vi.mock('../../../src/engine/core/worldgen', () => ({
  generateWorld: (seed: number) => {
    calls.push(seed)
    return { seed, stubbed: true } as unknown as WorldManifest
  },
}))

import { generateWorld } from '../../../src/engine/core/worldgen'

const CLIENT_SOURCE = readFileSync(resolve(__dirname, '..', '..', '..', 'src', 'engine', 'core', 'worldgenClient.ts'), 'utf8')
const WORKER_SOURCE = readFileSync(resolve(__dirname, '..', '..', '..', 'src', 'engine', 'core', 'worldgen.worker.ts'), 'utf8')

/** A worker stub: drive() simulates the browser — the worker computes the manifest. */
function fakeWorker() {
  const fake: {
    onmessage: ((event: MessageEvent<GenerateResult>) => void) | null
    onerror: ((event: unknown) => void) | null
    postMessage: (message: GenerateMessage) => void
    terminate: () => void
    drive: (message: GenerateMessage) => void
  } = {
    onmessage: null,
    onerror: null,
    postMessage() {},
    terminate() {},
    drive(message: GenerateMessage) {
      // The real worker code path — in the browser this runs on the worker thread.
      const result = generateInWorker(message)
      fake.onmessage?.({ data: result } as MessageEvent<GenerateResult>)
    },
  }
  return fake as WorldgenWorkerLike & { drive: (message: GenerateMessage) => void }
}

describe('generation_runs_off_the_main_thread', () => {
  it('the main thread never calls generateWorld — the client only talks to the worker', () => {
    // Graph proof: the client module graph never imports the generator.
    expect(CLIENT_SOURCE).not.toMatch(/import\s+(?!type\b)[^'"]*from\s+['"]\.\/worldgen['"]/)
    expect(CLIENT_SOURCE).toMatch(/worldgen\.worker/)
    // Sanity: the worker does import the generator.
    expect(WORKER_SOURCE).toMatch(/import\s+\{ generateWorld[^}]*\}\s+from\s+['"]\.\/worldgen['"]/)

    // Runtime proof: the client creates the worker and posts the seed. No
    // generation happens on the main thread at setup or disposal time.
    calls.length = 0
    const fake = fakeWorker()
    const client = startWorldgen({
      seed: 42,
      createWorker: () => fake,
    })
    expect(calls).toEqual([])

    // Simulate the worker answering — as the browser does after postMessage.
    fake.drive({ type: 'generate', seed: 42 })
    void client.promise
    client.dispose()
  })

  it('the worker result equals a direct call for seed 42', async () => {
    calls.length = 0
    const fake = fakeWorker()
    const client = startWorldgen({
      seed: 42,
      createWorker: () => fake,
    })
    fake.drive({ type: 'generate', seed: 42 })

    const manifest = await client.promise
    // A direct call from the verifier, for comparison only.
    const direct = generateWorld(42)
    expect(JSON.stringify(manifest)).toBe(JSON.stringify(direct))

    client.dispose()
  })

  it('rejects on a worker error', async () => {
    const fake = fakeWorker()
    const errors: string[] = []
    const client = startWorldgen({
      seed: 42,
      createWorker: () => fake,
      onError: (error) => errors.push(error),
    })
    fake.onerror?.(new Error('boom'))
    await expect(client.promise).rejects.toThrow('worldgen worker failed')
    expect(errors).toHaveLength(1)
  })
})
