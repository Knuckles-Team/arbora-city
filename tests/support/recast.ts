/**
 * Starts the real Recast engine for a test file through `loadUpstream`, serving
 * the installed single-thread file and a lock built from its digest.
 */
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { configureWasm, loadUpstream, resetWasmForTests } from '../../src/engine/arch/wasm'
import { UPSTREAM_MODULES } from '../../src/engine/arch/upstream'
import { REPO_ROOT } from './kit'

export const startRecast = async (): Promise<void> => {
  const dir = join(REPO_ROOT, 'node_modules/@recast-navigation/wasm/dist')
  const file = readdirSync(dir).filter((f) => f.endsWith('.wasm') && !f.includes('multithread') && !f.includes('compat'))[0]
  const bytes = readFileSync(join(dir, file))
  const lock = [{ id: 'recast', version: UPSTREAM_MODULES.recast.version, file, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, brotliBytes: 0 }]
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
  await loadUpstream('recast')
}
