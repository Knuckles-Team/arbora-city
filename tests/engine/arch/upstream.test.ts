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
import { startEngines } from '../../../src/engine/arch/engines'
import { UPSTREAM_MODULES, type UpstreamLockEntry } from '../../../src/engine/arch/upstream'
import { getLastEvents, getTreasury } from '../../../src/engine/core/economy'
import type { SimMessage } from '../../../src/engine/runtime/messages'
import { bootWorld, createSimTicker } from '../../../src/engine/runtime/replay'
import { createSimHost } from '../../../src/engine/runtime/sim.worker'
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

const oneModule = { jolt: { id: 'jolt', npm: 'jolt-physics', version: '1.0.0', entry: 'jolt-physics/wasm' } }

describe('the upstream table', () => {
  // spec: CITY-ARCH-R020.1
  it('table_pins_exact_versions_and_lock_matches_files', () => {
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')) as { dependencies: Record<string, string> }
    expect(Object.keys(UPSTREAM_MODULES)).toEqual(['jolt', 'recast'])
    expect(Object.isFrozen(UPSTREAM_MODULES)).toBe(true)
    for (const module of Object.values(UPSTREAM_MODULES)) {
      expect(pkg.dependencies[module.npm], module.id).toMatch(new RegExp(`^(npm:@knuckles-team/arbora-city-jolt@)?${module.version.replace(/[.]/g, '\\.')}$`))
    }
    expect(UPSTREAM_MODULES.jolt).toMatchObject({ npm: 'jolt-physics', version: '1.0.0', entry: 'jolt-physics/wasm', licence: 'MIT' })
    expect(UPSTREAM_MODULES.recast).toMatchObject({
      npm: 'recast-navigation',
      version: '0.44.0',
      entry: '@recast-navigation/wasm/wasm',
      licence: 'MIT AND Zlib',
    })

    // The script reads the same table and copies the one non-multithread file of each installed package.
    const out = join(fixture, 'dist-upstream')
    const lock = copyUpstream({ outDir: out }) as UpstreamLockEntry[]
    // `jolt` lists its single-thread file and its threaded file (CITY-ARCH-R020.9); `recast` lists one.
    expect(lock.map((e) => `${e.id}/${e.variant ?? 'single'}`)).toEqual(['jolt/single', 'jolt/threaded', 'recast/single'])
    for (const entry of lock) {
      const copied = readFileSync(join(out, entry.id, entry.file))
      expect(entry.sha256).toBe(createHash('sha256').update(copied).digest('hex'))
      expect(entry.bytes).toBe(copied.length)
      expect(entry.version).toBe(UPSTREAM_MODULES[entry.id].version)
      expect(entry.file.includes('multithread')).toBe(entry.variant === 'threaded')
      expect(Number.isFinite(entry.brotliBytes) && entry.brotliBytes > 0 && entry.brotliBytes < entry.bytes).toBe(true)
    }
    expect(JSON.parse(readFileSync(join(out, 'upstream.lock.json'), 'utf8'))).toEqual(lock)

    // The jolt bytes are the pinned SIMD build: the lock entry equals the record of the committed `packages/jolt-wasm/build.lock.json`.
    const source = join(REPO_ROOT, 'packages/jolt-wasm')
    const record = JSON.parse(readFileSync(join(source, 'build.lock.json'), 'utf8')) as {
      version: string
      licence: string
      source: { commit: string; joltPhysicsCommit: string }
      features: string[]
      command: string
      toolchain: { emsdk: string }
      patches: Array<{ file: string; sha256: string }>
      files: Record<string, string>
    }
    for (const joltEntry of lock.filter((e) => e.id === 'jolt')) expect(record.files[joltEntry.file], joltEntry.file).toBe(joltEntry.sha256)
    expect(record).toMatchObject({ version: UPSTREAM_MODULES.jolt.version, licence: UPSTREAM_MODULES.jolt.licence, features: ['wasm-simd128'] })
    expect(record.command).toContain('-DENABLE_SIMD=ON')
    expect(record.toolchain.emsdk).toMatch(/^\d+\.\d+\.\d+$/)
    expect(record.source.commit).toMatch(/^[0-9a-f]{40}$/)
    expect(record.source.joltPhysicsCommit).toMatch(/^[0-9a-f]{40}$/)
    // Every patch of the series is on disk with the recorded digest, so the build input is the committed text.
    for (const patch of record.patches) {
      const text = readFileSync(join(source, 'patches', patch.file))
      expect(createHash('sha256').update(text).digest('hex'), patch.file).toBe(patch.sha256)
    }

    // An installed package with one byte changed refuses.
    const root = join(fixture, 'built-root')
    const installed = join(root, 'node_modules/jolt-physics')
    mkdirSync(join(installed, 'dist'), { recursive: true })
    mkdirSync(join(root, 'packages/jolt-wasm'), { recursive: true })
    writeFileSync(join(root, 'packages/jolt-wasm/build.lock.json'), readFileSync(join(source, 'build.lock.json')))
    writeFileSync(join(installed, 'package.json'), readFileSync(join(source, 'package.json')))
    for (const file of Object.keys(record.files)) {
      const bytes = readFileSync(join(REPO_ROOT, 'node_modules/jolt-physics/dist', file))
      if (file.endsWith('.wasm')) bytes[bytes.length >> 1] ^= 0xff
      writeFileSync(join(installed, 'dist', file), bytes)
    }
    expect(() => copyUpstream({ projectRoot: root, outDir: join(fixture, 'o4'), table: oneModule })).toThrow(/UPSTREAM_VENDOR_DRIFT/)

    // A package with two candidate files refuses.
    const two = fakePackage('two', 'jolt-physics', '1.0.0', ['a.wasm', 'b.wasm', 'c.multithread.wasm'])
    expect(() => copyUpstream({ outDir: join(fixture, 'o1'), table: oneModule, locate: () => two })).toThrow(/UPSTREAM_WASM_AMBIGUOUS/)
    const none = fakePackage('none', 'jolt-physics', '1.0.0', ['c.multithread.wasm'])
    expect(() => copyUpstream({ outDir: join(fixture, 'o2'), table: oneModule, locate: () => none })).toThrow(/UPSTREAM_WASM_AMBIGUOUS/)

    // A drifted version refuses.
    const drift = fakePackage('drift', 'jolt-physics', '1.0.1', ['a.wasm'])
    expect(() => copyUpstream({ outDir: join(fixture, 'o3'), table: oneModule, locate: () => drift })).toThrow(/UPSTREAM_VERSION_DRIFT/)
  }, 60_000) // brotli at the default quality is slow for 2 MB
})

// --- CITY-ARCH-R020.2 and CITY-ARCH-R020.5: the loader --------------------------------------------------------

import { copyFileSync, cpSync, readdirSync } from 'node:fs'
import { beforeAll, beforeEach, vi } from 'vitest'
import { configureWasm, KernelUnavailableError, loadUpstream, modeRefusal, resetWasmForTests, upstreamRefusals } from '../../../src/engine/arch/wasm'

const served = join(fixture, 'served')
const KIT = 'http://kit.test/city-kit'
let requests: string[] = []

const serve = (root: string): typeof fetch =>
  (async (input: RequestInfo | URL) => {
    const url = new URL(String(input))
    requests.push(url.href)
    try {
      return new Response(readFileSync(join(root, url.pathname.replace('/city-kit/', ''))))
    } catch {
      return new Response(null, { status: 404 })
    }
  }) as typeof fetch

beforeAll(() => {
  copyUpstream({ outDir: join(served, 'upstream') })
}, 60_000)

beforeEach(() => {
  resetWasmForTests()
  requests = []
  configureWasm({ kitBaseUrl: KIT, wasmMemoryMiB: 160, fetchImpl: serve(served) })
})

describe('the upstream loader', () => {
  // spec: CITY-ARCH-R020.2
  it('one_checked_instance_per_worker', async () => {
    const lock = JSON.parse(readFileSync(join(served, 'upstream', 'upstream.lock.json'), 'utf8')) as UpstreamLockEntry[]
    const instantiate = vi.spyOn(WebAssembly, 'instantiate')
    for (const id of ['jolt', 'recast'] as const) {
      const [a, b] = await Promise.all([loadUpstream(id), loadUpstream(id)])
      expect(a).toBe(b)
      expect(await loadUpstream(id)).toBe(a)
      expect(a.memoryBytes).toBeGreaterThan(0)
      const entry = lock.find((e) => e.id === id)!
      // The factory started from the checked bytes through the instantiate hook, not by fetching itself.
      expect(instantiate.mock.calls.some(([bytes]) => (bytes as Uint8Array).byteLength === entry.bytes)).toBe(true)
      expect(requests.filter((r) => r.endsWith(`/upstream/${id}/${entry.file}`))).toHaveLength(1)
    }
    instantiate.mockRestore()
    expect(requests.every((r) => r.startsWith(`${KIT}/upstream/`))).toBe(true)
    expect(requests.filter((r) => r.endsWith('upstream.lock.json'))).toHaveLength(1)
  }, 60_000)

  // spec: CITY-ARCH-R020.5
  it('bad_digest_refuses_and_modes_stay_refused', async () => {
    const lock = JSON.parse(readFileSync(join(served, 'upstream', 'upstream.lock.json'), 'utf8')) as UpstreamLockEntry[]
    const altered = join(fixture, 'altered')
    cpSync(join(served, 'upstream'), join(altered, 'upstream'), { recursive: true })
    for (const entry of lock) {
      const path = join(altered, 'upstream', entry.id, entry.file)
      const bytes = readFileSync(path)
      bytes[bytes.length >> 1] ^= 0xff
      writeFileSync(path, bytes)
    }
    configureWasm({ fetchImpl: serve(altered) })
    for (const id of ['jolt', 'recast'] as const) {
      await expect(loadUpstream(id)).rejects.toMatchObject({ code: 'KERNEL_UNAVAILABLE', detail: { id, reason: 'digest' } })
      expect(upstreamRefusals().get(id)).toBeInstanceOf(KernelUnavailableError)
    }
    // A missing file refuses with reason fetch, a tight ceiling with reason memory.
    resetWasmForTests()
    configureWasm({ kitBaseUrl: KIT, fetchImpl: serve(join(fixture, 'nothing')) })
    await expect(loadUpstream('jolt')).rejects.toMatchObject({ detail: { id: 'jolt', reason: 'fetch' } })
    resetWasmForTests()
    configureWasm({ kitBaseUrl: KIT, wasmMemoryMiB: 1, fetchImpl: serve(served) })
    await expect(loadUpstream('jolt')).rejects.toMatchObject({ detail: { id: 'jolt', reason: 'memory' } })
    expect(readdirSync(join(served, 'upstream')).sort()).toEqual(['jolt', 'recast', 'upstream.lock.json'])
    void copyFileSync
  }, 120_000)
})

// spec: CITY-ARCH-R020.5
describe('a refused engine', () => {
  // spec: CITY-ARCH-R020.5
  it('bad_digest_refuses_and_modes_stay_refused', async () => {
    // A flipped byte in each module: the digest differs, so both refuse `KERNEL_UNAVAILABLE` with reason `digest`.
    const joltBytes = new Uint8Array(readFileSync(join(REPO_ROOT, 'node_modules/jolt-physics/dist/jolt-physics.wasm.wasm')))
    const flipped = joltBytes.slice()
    flipped[100] = (flipped[100] ?? 0) ^ 0xff
    const recastBytes = new Uint8Array([1, 2, 3, 4])
    const lock: UpstreamLockEntry[] = [
      { id: 'jolt', version: UPSTREAM_MODULES.jolt.version, file: 'jolt.wasm', sha256: createHash('sha256').update(joltBytes).digest('hex'), bytes: joltBytes.length, brotliBytes: 0 },
      { id: 'recast', version: UPSTREAM_MODULES.recast.version, file: 'recast.wasm', sha256: createHash('sha256').update(new Uint8Array([9, 9])).digest('hex'), bytes: 4, brotliBytes: 0 },
    ]
    resetWasmForTests()
    configureWasm({
      kitBaseUrl: 'http://kit.test/kit',
      wasmMemoryMiB: 512,
      fetchImpl: (async (input: RequestInfo | URL) => {
        const path = new URL(String(input)).pathname
        if (path.endsWith('upstream.lock.json')) return new Response(JSON.stringify(lock))
        if (path.endsWith('jolt.wasm')) return new Response(flipped)
        if (path.endsWith('recast.wasm')) return new Response(recastBytes)
        return new Response(null, { status: 404 })
      }) as typeof fetch,
    })
    await expect(loadUpstream('jolt')).rejects.toMatchObject({ code: 'KERNEL_UNAVAILABLE', detail: { id: 'jolt', reason: 'digest' } })
    await expect(loadUpstream('recast')).rejects.toMatchObject({ code: 'KERNEL_UNAVAILABLE', detail: { id: 'recast', reason: 'digest' } })

    // The start path reports both refusals and the dependent modes stay refused with typed codes.
    const refusals = await startEngines()
    expect(refusals).toEqual([
      { id: 'jolt', reason: 'digest' },
      { id: 'recast', reason: 'digest' },
    ])
    expect(modeRefusal('ZoomIn', refusals)).toBe('PHYSICS_UNAVAILABLE')
    expect(modeRefusal('EnterVehicle', refusals)).toBe('PHYSICS_UNAVAILABLE')
    expect(modeRefusal('planTrip', refusals)).toBe('NAV_UNAVAILABLE')
    // With only `recast` refused, the walk modes stay allowed and only trips refuse.
    const onlyRecast = refusals.filter((r) => r.id === 'recast')
    expect(modeRefusal('ZoomIn', onlyRecast)).toBeUndefined()
    expect(modeRefusal('planTrip', onlyRecast)).toBe('NAV_UNAVAILABLE')

    // The worker posts `ready` with both refusals, and the rest of the city runs: the simulation still ticks and
    // the ledger of the budget tick still advances.
    const posted: SimMessage[] = []
    const host = createSimHost((m) => posted.push(m))
    await host.handle({ type: 'init', seed: 42, mode: 'demo', startTimeS: 8 * 3600, speed: 1 })
    expect(posted[0]).toEqual({ type: 'ready', refusals })
    host.wake(0)
    expect(host.wake(250)).toBe(5)
    expect(host.state?.tick).toBe(5)
    bootWorld(42, null, { timeOfDayS: 8 * 3600 })
    const before = getLastEvents().length + getTreasury()
    const ticker = createSimTicker(() => {})
    for (let i = 0; i < 200; i++) ticker.substep(1)
    expect(getLastEvents().length + getTreasury()).not.toBe(before)
    await host.handle({ type: 'dispose' })
    resetWasmForTests()
  })
})
