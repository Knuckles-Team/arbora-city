/**
 * Starts the real Jolt engine for a test file through `loadUpstream`, serving
 * the pinned SIMD build installed as jolt-physics and a lock built from its digest.
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { configureWasm, loadUpstream, resetWasmForTests } from '../../src/engine/arch/wasm'
import { bindJolt } from '../../src/engine/physics/jolt/world'
import { UPSTREAM_MODULES } from '../../src/engine/arch/upstream'
import { REPO_ROOT } from './kit'

export const startJolt = async (): Promise<void> => {
  const file = 'jolt-physics.wasm.wasm'
  const bytes = readFileSync(join(REPO_ROOT, 'node_modules/jolt-physics/dist', file))
  const lock = [{ id: 'jolt', version: UPSTREAM_MODULES.jolt.version, file, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, brotliBytes: 0 }]
  resetWasmForTests()
  configureWasm({
    kitBaseUrl: 'http://kit.test/kit',
    wasmMemoryMiB: 512,
    fetchImpl: (async (input: RequestInfo | URL) => {
      const path = new URL(String(input)).pathname
      if (path.endsWith('upstream.lock.json')) return new Response(JSON.stringify(lock))
      if (path.endsWith(file)) return new Response(bytes)
      return new Response(null, { status: 404 })
    }) as typeof fetch,
  })
  bindJolt(await loadUpstream('jolt'))
}
