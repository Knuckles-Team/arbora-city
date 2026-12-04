/**
 * @file upstream.test.ts
 * @description CITY-ARCH-R020.1: one table names every upstream WebAssembly
 * module; the build copies each module's one single-thread file and locks its digest.
 */
// spec: CITY-ARCH-R020.1
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
// @ts-expect-error -- plain ES module script without type declarations
import { copyUpstream } from '../../../scripts/copy-upstream.mjs'
import { UPSTREAM_MODULES, type UpstreamLockEntry } from '../../../src/engine/arch/upstream'
import { REPO_ROOT } from '../../support/kit'

const fixture = mkdtempSync(join(tmpdir(), 'upstream-'))
afterAll(() => rmSync(fixture, { recursive: true, force: true }))

/** A fake installed package holding the named files in `dist/`. */
const fakePackage = (key: string, name: string, version: string, files: string[]): string => {
  const dir = join(fixture, key)
  mkdirSync(join(dir, 'dist'), { recursive: true })
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name, version }))
  for (const file of files) writeFileSync(join(dir, 'dist', file), `bytes of ${file}`)
  return dir
}

const oneModule = { jolt: { id: 'jolt', npm: 'jolt-physics', version: '1.1.2', entry: 'jolt-physics/wasm' } }

describe('the upstream table', () => {
  // spec: CITY-ARCH-R020.1
  it('table_pins_exact_versions_and_lock_matches_files', () => {
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')) as { dependencies: Record<string, string> }
    expect(Object.keys(UPSTREAM_MODULES)).toEqual(['jolt', 'recast'])
    expect(Object.isFrozen(UPSTREAM_MODULES)).toBe(true)
    for (const module of Object.values(UPSTREAM_MODULES)) {
      expect(module.version, module.id).toBe(pkg.dependencies[module.npm])
    }
    expect(UPSTREAM_MODULES.jolt).toMatchObject({ npm: 'jolt-physics', version: '1.1.2', entry: 'jolt-physics/wasm', licence: 'MIT' })
    expect(UPSTREAM_MODULES.recast).toMatchObject({
      npm: 'recast-navigation',
      version: '0.44.0',
      entry: '@recast-navigation/wasm/wasm',
      licence: 'MIT AND Zlib',
    })

    // The script reads the same table and copies the one non-multithread file of each installed package.
    const out = join(fixture, 'dist-upstream')
    const lock = copyUpstream({ outDir: out }) as UpstreamLockEntry[]
    expect(lock.map((e) => e.id)).toEqual(['jolt', 'recast'])
    for (const entry of lock) {
      const copied = readFileSync(join(out, entry.id, entry.file))
      expect(entry.sha256).toBe(createHash('sha256').update(copied).digest('hex'))
      expect(entry.bytes).toBe(copied.length)
      expect(entry.version).toBe(UPSTREAM_MODULES[entry.id].version)
      expect(entry.file).not.toContain('multithread')
      expect(Number.isFinite(entry.brotliBytes) && entry.brotliBytes > 0 && entry.brotliBytes < entry.bytes).toBe(true)
    }
    expect(JSON.parse(readFileSync(join(out, 'upstream.lock.json'), 'utf8'))).toEqual(lock)

    // A package with two candidate files refuses.
    const two = fakePackage('two', 'jolt-physics', '1.1.2', ['a.wasm', 'b.wasm', 'c.multithread.wasm'])
    expect(() => copyUpstream({ outDir: join(fixture, 'o1'), table: oneModule, locate: () => two })).toThrow(/UPSTREAM_WASM_AMBIGUOUS/)
    const none = fakePackage('none', 'jolt-physics', '1.1.2', ['c.multithread.wasm'])
    expect(() => copyUpstream({ outDir: join(fixture, 'o2'), table: oneModule, locate: () => none })).toThrow(/UPSTREAM_WASM_AMBIGUOUS/)

    // A drifted version refuses.
    const drift = fakePackage('drift', 'jolt-physics', '1.1.3', ['a.wasm'])
    expect(() => copyUpstream({ outDir: join(fixture, 'o3'), table: oneModule, locate: () => drift })).toThrow(/UPSTREAM_VERSION_DRIFT/)
  }, 60_000) // brotli at the default quality is slow for 2 MB
})
