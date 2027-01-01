/**
 * @file assets.test.ts
 * @description Pinned asset verification (CITY-KIT-R007/R016): the
 * lockfile is parsed by its Zod schema, every pinned file is verified
 * byte-for-byte (byte count + SHA-256) against the real files under
 * the built kit (`build/kit/` staged as `city-assets/`).
 */
// spec: CITY-KIT-R007, OVERSTORY-CITY-R016
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { assetsLockSchema, KIT_LICENCE_ALLOWLIST, kitLockSchema } from '../../src/source/schemas'
import { KIT_DIR, REPO_ROOT, kitBuilt, readKitLock, type KitLockEntry } from '../support/kit'

let lock: KitLockEntry[]

beforeAll(() => {
  if (!kitBuilt) return
  const parsed = kitLockSchema.safeParse(readKitLock())
  expect(parsed.success).toBe(true)
  if (!parsed.success) throw new Error('lockfile failed its own schema')
  lock = parsed.data
})

describe.skipIf(!kitBuilt)('lockfile (R013)', () => {
  it('lists the shared rig and the CC0 manifest as the imported sources; every other file is the kit\'s own or the civilian pack', () => {
    const cc0 = JSON.parse(readFileSync(join(REPO_ROOT, 'kit', 'cc0-manifest.json'), 'utf8')) as { assets: { file: string }[] }
    const imported = lock.filter((f) => f.source !== undefined && f.source !== 'civilian-pack')
    expect(imported.map((f) => f.file).sort()).toEqual(['characters/robot-expressive.glb', ...cc0.assets.map((a) => a.file)].sort())
    expect(lock.length).toBeGreaterThan(215) // one file per family plus the rig, material maps, meshlets and the CC0 imports
  })

  it('every imported source carries a licence inside the allowlist (R013 gate)', () => {
    for (const f of lock) {
      if (f.source === undefined) {
        expect(f.licence, `${f.file}: a file the build made carries no licence`).toBeUndefined()
        continue
      }
      expect(KIT_LICENCE_ALLOWLIST as readonly string[], `${f.file}: licence "${f.licence}" outside the allowlist`).toContain(f.licence)
    }
  })

  it('verifies every locked file: byte count and SHA-256', () => {
    const bad: string[] = []
    let ok = 0
    for (const spec of lock) {
      const buf = readFileSync(join(KIT_DIR, spec.file))
      if (buf.byteLength !== spec.bytes) {
        bad.push(`${spec.file}: size ${buf.byteLength} != ${spec.bytes}`)
        continue
      }
      const hash = createHash('sha256').update(buf).digest('hex')
      if (hash !== spec.sha256) bad.push(`${spec.file}: sha256 mismatch`)
      else ok++
    }
    expect(bad, bad.join('; ')).toHaveLength(0)
    expect(ok).toBe(lock.length)
  })
})

// spec: CITY-KIT-R020
// The lock schema reads no kit file, so it runs without a built kit.
describe('lockfile schema (R013)', () => {
  it('the schema requires the per-file license and a non-empty allowlist', () => {
    // A pin without a license fails the schema (licensing is a gate, not a note).
    const noLicense = {
      files: { 'x.glb': { source_path: 'x.glb', sha256: 'a'.repeat(64), bytes: 10 } },
      license_allowlist: ['MIT'],
    }
    expect(assetsLockSchema.safeParse(noLicense).success).toBe(false)
    // An empty allowlist fails the schema.
    const noAllowlist = {
      files: { 'x.glb': { source_path: 'x.glb', sha256: 'a'.repeat(64), bytes: 10, license: 'MIT' } },
      license_allowlist: [],
    }
    expect(assetsLockSchema.safeParse(noAllowlist).success).toBe(false)
    // A well-formed lock parses.
    const ok = {
      files: { 'x.glb': { source_path: 'x.glb', sha256: 'a'.repeat(64), bytes: 10, license: 'MIT' } },
      license_allowlist: ['MIT', 'CC0-1.0'],
    }
    expect(assetsLockSchema.safeParse(ok).success).toBe(true)
  })
})
