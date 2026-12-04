#!/usr/bin/env node
/**
 * `node scripts/fetch-effekseer.mjs [--out dist/upstream/effekseer]`: download the Effekseer web runtime
 * archive of `kit/effekseer.lock.json`, check its SHA-256 and the digest of each file, and copy
 * `effekseer.min.js` and `effekseer.wasm` plus a `effekseer.lock.json` of their digests to the output
 * directory (CITY-RENDER-R011.1). Refuses `KERNEL_UNAVAILABLE` when the archive or a file digest differs.
 * This script and `src/engine/render/vfx/effectTrial.ts` are the only code that touches the runtime.
 */
// spec: CITY-RENDER-R011.1
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { ROOT, fetchPinned, sha256Of } from './kit-tools.mjs'

/** Fetch, verify and copy the runtime files; return `{ files: { name: sha256 } }`. */
export async function fetchEffekseer({ out = join(ROOT, 'dist', 'upstream', 'effekseer'), lockPath = join(ROOT, 'kit', 'effekseer.lock.json'), fetchImpl } = {}) {
  const { runtime } = JSON.parse(readFileSync(lockPath, 'utf8'))
  let archive
  try {
    archive = await fetchPinned(runtime, `effekseer-${runtime.archive.replace(/^.*?(\d+\.\d+\.\d+).*$/, '$1')}`, fetchImpl)
  } catch (e) {
    throw Object.assign(new Error(`KERNEL_UNAVAILABLE: ${e.message}`), { code: 'KERNEL_UNAVAILABLE' })
  }
  const tmp = mkdtempSync(join(tmpdir(), 'effekseer-'))
  try {
    mkdirSync(out, { recursive: true })
    const files = {}
    for (const [name, expected] of Object.entries(runtime.files)) {
      const r = spawnSync('python3', ['-I', '-c', 'import sys,zipfile; sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2]))', archive, name], { maxBuffer: 1 << 26 })
      if (r.status !== 0) throw Object.assign(new Error(`KERNEL_UNAVAILABLE: ${name} is not in the archive`), { code: 'KERNEL_UNAVAILABLE' })
      const actual = sha256Of(r.stdout)
      if (actual !== expected) throw Object.assign(new Error(`KERNEL_UNAVAILABLE: ${name} expected ${expected} got ${actual}`), { code: 'KERNEL_UNAVAILABLE' })
      writeFileSync(join(out, name), r.stdout)
      files[name] = actual
    }
    writeFileSync(join(out, 'effekseer.lock.json'), `${JSON.stringify({ archive: runtime.archive, sha256: runtime.sha256, files }, null, 2)}\n`)
    return { files }
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { out: { type: 'string' } } })
  fetchEffekseer(values.out ? { out: resolve(ROOT, values.out) } : {})
    .then((r) => console.log(`fetch-effekseer: ${Object.keys(r.files).join(', ')}`))
    .catch((e) => {
      console.error(e.message)
      process.exit(1)
    })
}
