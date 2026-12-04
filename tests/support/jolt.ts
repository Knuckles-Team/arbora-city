/**
 * Starts the real Jolt engine for a test file through `loadUpstream`, serving
 * the pinned SIMD build installed as jolt-physics and a lock built from its digest.
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { configureWasm, loadUpstream, resetWasmForTests, type UpstreamInstance } from '../../src/engine/arch/wasm'
import { bindJolt } from '../../src/engine/physics/jolt/world'
import { UPSTREAM_MODULES } from '../../src/engine/arch/upstream'
import { REPO_ROOT } from './kit'

const FILES = { single: 'jolt-physics.wasm.wasm', threaded: 'jolt-physics.multithread.wasm.wasm' } as const

/**
 * Start Jolt through the loader over a lock that lists both modules. `jobThreads` and `isolated` are what the
 * profile and the page give the variant choice of CITY-ARCH-R020.9; the default asks for none, so the single-thread module runs.
 * Returns the started instance and the paths the loader fetched.
 */
export const startJolt = async (env: { jobThreads?: number; isolated?: boolean } = {}): Promise<{ instance: UpstreamInstance; fetched: string[] }> => {
  const read = (file: string): Buffer => readFileSync(join(REPO_ROOT, 'node_modules/jolt-physics/dist', file))
  const lock = (['single', 'threaded'] as const).map((variant) => {
    const bytes = read(FILES[variant])
    return { id: 'jolt', version: UPSTREAM_MODULES.jolt.version, file: FILES[variant], variant, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, brotliBytes: 0 }
  })
  const fetched: string[] = []
  resetWasmForTests()
  configureWasm({
    kitBaseUrl: 'http://kit.test/kit',
    wasmMemoryMiB: 512,
    jobThreads: env.jobThreads ?? 0,
    isolated: env.isolated ?? false,
    fetchImpl: (async (input: RequestInfo | URL) => {
      const path = new URL(String(input)).pathname
      fetched.push(path)
      if (path.endsWith('upstream.lock.json')) return new Response(JSON.stringify(lock))
      const file = Object.values(FILES).find((f) => path.endsWith(f))
      if (file) return new Response(new Uint8Array(read(file)))
      return new Response(null, { status: 404 })
    }) as typeof fetch,
  })
  const instance = await loadUpstream('jolt')
  bindJolt(instance)
  return { instance, fetched }
}
