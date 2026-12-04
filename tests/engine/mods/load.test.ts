// spec: CITY-PACKAGE-R007.2
import { describe, it, expect } from 'vitest'
import {
  discoverMods,
  orderMods,
  loadMods,
  type ModDirectoryReader,
} from '../../../src/engine/mods/load'
import { validateMod, type ModFileFact } from '../../../src/engine/mods/validate'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/**
 * Build a mod folder on disk and the in-memory reader shape the engine expects.
 * The manifest lists files; the returned reader reports matching facts, so the
 * R007.1 validator passes.
 */
function makeMod(dir: string, id: string, dependencies: string[] = []): { manifest: Record<string, unknown>; path: string } {
  const path = join(dir, id)
  mkdirSync(path, { recursive: true })
  const manifest = {
    id,
    version: '1.0.0',
    engine: { min: '0.0.1', max: '0.2.0' },
    dependencies,
    files: [{ path: 'data/items.json', sha256: 'a'.repeat(64) }],
  }
  writeFileSync(join(path, 'mod.json'), JSON.stringify(manifest))
  return { manifest, path }
}

/** The reader the validator needs: lists the mod folders, reads manifests, gives facts. */
function makeReader(dir: string): ModDirectoryReader {
  return {
    listModDirs: () =>
      readdirSync(dir)
        .filter((n) => statSync(join(dir, n)).isDirectory())
        .map((n) => join(dir, n)),
    readManifest: (path: string) => JSON.parse(readFileSync(join(path, 'mod.json'), 'utf8')),
    readFacts: (_path: string, paths: readonly string[]): readonly ModFileFact[] =>
      paths.map((p) => ({ path: p, size: 10, sha256: 'a'.repeat(64) })),
  }
}

const PACK = '0.1.2'

describe('discovery_order_cycle_missing_and_status', () => {
  it('a 4-mod graph loads in dependency order', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mods-load-'))
    // d depends on c; c depends on b; b depends on a; a has no dependencies
    makeMod(dir, 'a')
    makeMod(dir, 'b', ['a'])
    makeMod(dir, 'c', ['b'])
    makeMod(dir, 'd', ['c'])

    const { statuses, loaded } = loadMods(makeReader(dir), { dir, packageVersion: PACK })

    expect(loaded.map((m) => m.id)).toEqual(['a', 'b', 'c', 'd'])
    for (const id of ['a', 'b', 'c', 'd']) {
      expect(statuses[id]).toEqual({ kind: 'Loaded' })
    }
  })

  it('a 2-mod cycle refuses MOD_CYCLE naming the members', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mods-cycle-'))
    makeMod(dir, 'cycle-a', ['cycle-b'])
    makeMod(dir, 'cycle-b', ['cycle-a'])

    const { statuses, loaded } = loadMods(makeReader(dir), { dir, packageVersion: PACK })

    expect(loaded).toHaveLength(0)
    expect(statuses['cycle-a'].kind).toBe('Failed')
    expect(statuses['cycle-b'].kind).toBe('Failed')
    if (statuses['cycle-a'].kind === 'Failed') {
      expect(statuses['cycle-a'].code).toBe('MOD_CYCLE')
      expect(statuses['cycle-a'].message).toContain('cycle-a')
      expect(statuses['cycle-a'].message).toContain('cycle-b')
    }
    if (statuses['cycle-b'].kind === 'Failed') {
      expect(statuses['cycle-b'].code).toBe('MOD_CYCLE')
    }
  })

  it('a missing dependency fails only its dependants', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mods-missing-'))
    makeMod(dir, 'a')                       // independent — loads
    makeMod(dir, 'b', ['missing'])          // missing dependency — fails
    makeMod(dir, 'c', ['b'])                // depends on the failed mod — fails

    const { statuses, loaded } = loadMods(makeReader(dir), { dir, packageVersion: PACK })

    expect(loaded.map((m) => m.id)).toEqual(['a'])
    expect(statuses['a']).toEqual({ kind: 'Loaded' })
    expect(statuses['b'].kind).toBe('Failed')
    expect(statuses['c'].kind).toBe('Failed')
    if (statuses['b'].kind === 'Failed') {
      expect(statuses['b'].code).toBe('MOD_DEP_MISSING')
      expect(statuses['b'].message).toContain('missing')
    }
    if (statuses['c'].kind === 'Failed') {
      expect(statuses['c'].code).toBe('MOD_DEP_MISSING')
    }
  })

  it('a failed validation never stops the others', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mods-validate-'))
    // Invalid mod: .js file, refused by the R007.1 validator.
    const bad = join(dir, 'bad')
    mkdirSync(bad, { recursive: true })
    writeFileSync(join(bad, 'mod.json'), JSON.stringify({
      id: 'bad', version: '1.0.0', engine: { min: '0.0.1', max: '0.2.0' }, dependencies: [],
      files: [{ path: 'data/x.js', sha256: 'b'.repeat(64) }],
    }))
    makeMod(dir, 'good')

    const { statuses, loaded } = loadMods(makeReader(dir), { dir, packageVersion: PACK })

    expect(loaded.map((m) => m.id)).toEqual(['good'])
    expect(statuses['bad'].kind).toBe('Failed')
    if (statuses['bad'].kind === 'Failed') {
      expect(statuses['bad'].code).toBe('MOD_EXECUTABLE')
    }
    expect(statuses['good']).toEqual({ kind: 'Loaded' })
  })

  it('orderMods breaks ties by id in dependency order', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mods-ties-'))
    // b and c both depend only on a; a comes first, then b, then c (ties by id).
    makeMod(dir, 'a')
    makeMod(dir, 'b', ['a'])
    makeMod(dir, 'c', ['a'])

    const records = discoverMods(makeReader(dir), dir)
    const validated = records.map((r) => {
      const result = validateMod(
        JSON.parse(readFileSync(join(r.path, 'mod.json'), 'utf8')),
        (paths) => paths.map((p) => ({ path: p, size: 10, sha256: 'a'.repeat(64) })),
        PACK,
      )
      if (!result.valid) throw new Error(`validation failed: ${result.message}`)
      return { path: r.path, manifest: result.manifest }
    })
    const { order, refusals } = orderMods(validated)
    expect(refusals).toHaveLength(0)
    expect(order.map((m) => m.manifest.id)).toEqual(['a', 'b', 'c'])
  })

  it('discovery lists every folder and reports an unreadable manifest', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mods-discover-'))
    const bad = join(dir, 'broken')
    mkdirSync(bad, { recursive: true })
    writeFileSync(join(bad, 'mod.json'), '{ not json')
    makeMod(dir, 'ok')

    const records = discoverMods(makeReader(dir), dir)
    expect(records.map((r) => basenameOf(r.path)).sort()).toEqual(['broken', 'ok'])
    expect(records.find((r) => basenameOf(r.path) === 'broken')?.discoveryError).toBeTruthy()
    expect(records.find((r) => basenameOf(r.path) === 'ok')?.discoveryError).toBeUndefined()
  })
})

function basenameOf(path: string): string {
  return path.split(/[\\/]/).filter(Boolean).pop() ?? path
}
