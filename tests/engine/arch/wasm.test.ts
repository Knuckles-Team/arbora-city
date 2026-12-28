/**
 * @file wasm.test.ts
 * @description CITY-ARCH-R018: kernels load once behind one loader and a bulk
 * call makes one boundary call; an absent kernel refuses `KERNEL_UNAVAILABLE`.
 * CITY-ARCH-R020.9: the loader chooses the Jolt module once at start, threaded only in an isolated page that asks for job threads.
 */
// spec: CITY-ARCH-R018, CITY-ARCH-R020.9
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest'
import { unbindJolt } from '../../../src/engine/physics/jolt/world'
import { startJolt } from '../../support/jolt'
import { callKernel, configureWasm, KernelUnavailableError, loadKernel, resetWasmForTests } from '../../../src/engine/arch/wasm'
import { PHYSICS_SETTINGS } from '../../../src/engine/physics/types'

/** `(module (memory (export "memory") 1) (func (export "run") (param i32 i32 i32)))`. */
const KERNEL = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, 0x01, 0x07, 0x01, 0x60, 0x03, 0x7f, 0x7f, 0x7f, 0x00, 0x03, 0x02, 0x01, 0x00, 0x05, 0x03, 0x01, 0x00, 0x01,
  0x07, 0x10, 0x02, 0x06, 0x6d, 0x65, 0x6d, 0x6f, 0x72, 0x79, 0x02, 0x00, 0x03, 0x72, 0x75, 0x6e, 0x00, 0x00, 0x0a, 0x04, 0x01, 0x02, 0x00, 0x0b,
])

const dist = mkdtempSync(join(tmpdir(), 'wasm-'))
mkdirSync(join(dist, 'planet-engine'), { recursive: true })
writeFileSync(join(dist, 'planet-engine', 'terrain-v1.wasm'), KERNEL)
afterAll(() => rmSync(dist, { recursive: true, force: true }))

beforeEach(() => {
  resetWasmForTests()
  // The engine tests run under jsdom, so the loader fetches; serve the temp directory.
  configureWasm({
    kitBaseUrl: 'http://kit.test',
    fetchImpl: (async (input: RequestInfo | URL) => {
      const url = new URL(String(input))
      try {
        const { readFileSync } = await import('node:fs')
        return new Response(readFileSync(join(dist, url.pathname)))
      } catch {
        return new Response(null, { status: 404 })
      }
    }) as typeof fetch,
  })
})

describe('the kernel loader', () => {
  // spec: CITY-ARCH-R018
  it('one_instance_bulk_calls_and_missing_kernel', async () => {
    const [a, b] = await Promise.all([loadKernel('terrain-v1'), loadKernel('terrain-v1')])
    expect(a).toBe(b)
    expect(await loadKernel('terrain-v1')).toBe(a)

    // Sampling 4096 heights crosses the boundary once.
    let calls = 0
    const counted = { ...a, exports: { memory: a.exports.memory, run: (...args: number[]) => { calls += 1; return (a.exports.run as (...x: number[]) => void)(...args) } } as WebAssembly.Exports }
    const out = callKernel(counted, 'run', new Float32Array(4096), 4096)
    expect(out).toHaveLength(4096)
    expect(calls).toBe(1)

    await expect(loadKernel('absent-v9')).rejects.toBeInstanceOf(KernelUnavailableError)
    await expect(loadKernel('absent-v9')).rejects.toMatchObject({ code: 'KERNEL_UNAVAILABLE', detail: { id: 'absent-v9', reason: 'fetch' } })
  })
})

afterEach(() => unbindJolt())

describe('the variant choice of loadUpstream', () => {
  // spec: CITY-ARCH-R020.9
  it('threaded_variant_falls_back_when_not_isolated', async () => {
    // Not isolated, threads asked: the single-thread module runs and its file is the only wasm fetched.
    const notIsolated = await startJolt({ jobThreads: 2, isolated: false })
    expect(notIsolated.instance.variant).toBe('single')
    expect(notIsolated.instance.threads).toBe(0)
    expect(notIsolated.fetched.filter((p) => p.endsWith('.wasm'))).toEqual(['/kit/upstream/jolt/jolt-physics.wasm.wasm'])
    unbindJolt()
    // Isolated, no threads asked (a profile such as `phone`): single-thread as well.
    const noThreads = await startJolt({ jobThreads: 0, isolated: true })
    expect(noThreads.instance.variant).toBe('single')
    unbindJolt()
    // Isolated and asked: the threaded module, with its own file fetched and checked.
    const isolated = await startJolt({ jobThreads: 2, isolated: true })
    expect(isolated.instance.variant).toBe('threaded')
    expect(isolated.instance.threads).toBe(4)
    expect(isolated.fetched.filter((p) => p.endsWith('.wasm'))).toEqual(['/kit/upstream/jolt/jolt-physics.multithread.wasm.wasm'])
  }, 60_000)
  // spec: CITY-ARCH-R020.9
  it('the_profile_thread_split', () => {
    // 2 on `laptop`, `desktop` and `phone-native`, 0 on `phone`: the worker asks the phone entry only for the
    // `phone` profile, so every other profile rides the default entry's 2 job threads.
    expect(PHYSICS_SETTINGS.default.workerThreads).toBe(2)
    expect(PHYSICS_SETTINGS.phone.workerThreads).toBe(0)
  })
})
