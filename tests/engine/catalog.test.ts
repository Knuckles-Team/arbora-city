/**
 * @file catalog.test.ts
 * @description Catalog/lock integrity for the original city kit
 * (CITY-WORLD-R048.1): every catalog entry matches its lock entry and
 * its real file on disk (digest, byte count), every kit file in the lock
 * has a catalog entry, the catalog covers exactly the GLBs under
 * the built kit, and the catalog's measured costs stay inside the per-category
 * budgets. The catalog and the lock come from one build, so this test is the
 * tripwire for a stale catalog or a lock entry that no file backs.
 */
// spec: CITY-WORLD-R048.1, CITY-WORLD-R048.10, CITY-WORLD-R048.11, CITY-WORLD-R048.12, CITY-WORLD-R048.13, CITY-WORLD-R048.14, CITY-WORLD-R048.15, CITY-WORLD-R051
// spec: CITY-KIT-R007, CITY-WORLD-R068
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { catalogFamily, catalogFamilyCount, clearCatalog, setCatalog } from '../../src/engine/core/catalog'
import { allowedAssetPath, EXEMPT_NONKIT_PINS } from '../../src/engine/core/provenance'
import { KIT_DIR, REPO_ROOT, kitBuilt, readKitCatalog, readKitLock, sizeOf } from '../support/kit'

const catalog = readKitCatalog()
const lock = readKitLock()
const lockByFile = new Map(lock.map((e) => [e.file, e]))

/** The family GLBs on disk: every GLB of the kit except the imported sources. */
function diskFamilyFiles(): Set<string> {
  const out = new Set<string>()
  const walk = (dir: string, rel: string): void => {
    for (const e of readdirSync(join(dir, rel), { withFileTypes: true })) {
      const path = rel === '' ? e.name : `${rel}/${e.name}`
      if (e.isDirectory()) walk(dir, path)
      else if (e.name.endsWith('.glb') && !lockByFile.get(path)?.source) out.add(path)
    }
  }
  walk(KIT_DIR, '')
  return out
}

describe.skipIf(!kitBuilt)('catalog integrity (R048.1)', () => {
  it('the catalog covers exactly the family GLBs on disk', () => {
    const onDisk = diskFamilyFiles()
    expect(catalog, 'catalog has no duplicate ids').toHaveLength(new Set(catalog.map((e) => e.id)).size)
    expect(new Set(catalog.map((e) => e.file)), 'catalog lists files that do not exist on disk, or omits some').toEqual(onDisk)
    expect(new Set(lock.filter((e) => e.file.endsWith('.glb') && !e.source).map((e) => e.file)), 'lock differs from disk').toEqual(onDisk)
  })

  it('every catalog entry matches its lock entry and its real file', () => {
    for (const entry of catalog) {
      const spec = lockByFile.get(entry.file)
      expect(spec, `${entry.file}: missing from the lock`).toBeDefined()
      expect(entry.sha256, `${entry.file}: catalog digest differs from the lock`).toBe(spec!.sha256)
      expect(entry.bytes, `${entry.file}: catalog byte count differs from the lock`).toBe(spec!.bytes)
      const buf = readFileSync(join(KIT_DIR, entry.file))
      expect(buf.byteLength, `${entry.file}: file size`).toBe(entry.bytes)
      expect(createHash('sha256').update(buf).digest('hex'), `${entry.file}: file digest`).toBe(entry.sha256)
      expect(entry.file.endsWith(`${entry.id}.glb`), `${entry.file}: file path shape`).toBe(true)
    }
  })

  it('every catalog entry states a positive footprint, height and triangle count', () => {
    for (const entry of catalog) {
      const { footprint, height } = sizeOf(entry)
      expect(footprint[0], `${entry.id}: footprint x`).toBeGreaterThan(0)
      expect(footprint[1], `${entry.id}: footprint z`).toBeGreaterThan(0)
      expect(height, `${entry.id}: height`).toBeGreaterThan(0)
      expect(entry.triangles[0], `${entry.id}: triangles`).toBeGreaterThan(0)
    }
  })

  it('catalog-measured costs stay inside the per-category budgets (R004)', () => {
    const { budgets } = JSON.parse(readFileSync(join(REPO_ROOT, 'kit', 'style', 'style.json'), 'utf8')) as { budgets: Record<string, number[]> }
    for (const entry of catalog) {
      const lod0 = budgets[entry.category]?.[0]
      expect(lod0, `${entry.id}: category ${entry.category} has a budget`).toBeGreaterThan(0)
      expect(entry.triangles[0], `${entry.id}: triangle budget`).toBeLessThanOrEqual(lod0)
    }
  })
})

describe.skipIf(!kitBuilt)('kit_only (R063)', () => {
  it('every locked file is on disk with a matching digest', () => {
    for (const spec of lock) {
      const buf = readFileSync(join(KIT_DIR, spec.file))
      expect(buf.byteLength, `${spec.file}: locked byte count`).toBe(spec.bytes)
      expect(createHash('sha256').update(buf).digest('hex'), `${spec.file}: locked digest`).toBe(spec.sha256)
    }
  })

  it('catalog, lock and disk stay in integrity at the full family count', () => {
    expect(catalog, 'kit family count').toHaveLength(215)
    expect(diskFamilyFiles().size, 'family GLBs on disk').toBe(215)
  })

  it('the load-layer gate admits only kit families and the exempt pins', () => {
    // The runtime mounts the kit under `city-assets/kit/` (the gate's contract), so a family file `<f>` is `city-assets/kit/<f>`.
    for (const entry of catalog) {
      expect(allowedAssetPath(`city-assets/kit/${entry.file}`), `${entry.id}: catalog family loads`).toBe(true)
    }
    for (const pin of EXEMPT_NONKIT_PINS) {
      expect(allowedAssetPath(pin), `${pin}: exempt pin loads`).toBe(true)
    }
    // Nothing else may load: external paths, other categories and hard-coded geometry all fail the gate.
    expect(allowedAssetPath('city-assets/models/external.glb')).toBe(false)
    expect(allowedAssetPath('city-assets/characters/other-rig.glb')).toBe(false)
    expect(allowedAssetPath('https://example.com/model.glb')).toBe(false)
    expect(allowedAssetPath('city-assets/kit')).toBe(false)
  })
})

// spec: CITY-KIT-R020
// The registry needs only catalog data: a fixture stands in when no kit is built.
const FIXTURE_CATALOG = [
  { file: 'kit/building-fixture-a.glb', id: 'building.fixture-a', source: 'kit/stage06_buildings.py' },
  { file: 'kit/prop-fixture-b.glb', id: 'prop.fixture-b', source: 'kit/stage02_props.py' },
]

describe('the runtime catalog (R063): the provenance registry resolves families by pinned path', () => {
  it('setCatalog installs the pinned-path to family map and clearCatalog empties it', () => {
    const entries = kitBuilt ? catalog.map((f) => ({ file: `kit/${f.file}`, id: f.id, source: `kit/${f.file}` })) : FIXTURE_CATALOG
    clearCatalog()
    expect(catalogFamilyCount()).toBe(0)
    setCatalog(entries.map((e) => ({ file: e.file, id: e.id, source: e.source })))
    expect(catalogFamilyCount(), 'every kit family installed').toBe(entries.length)
    for (const entry of entries) {
      expect(catalogFamily(`city-assets/${entry.file}`), entry.id).toEqual({
        id: entry.id,
        source: entry.source,
      })
    }
    // The 14 exempt non-kit pins have no catalog family.
    for (const pin of EXEMPT_NONKIT_PINS) {
      expect(catalogFamily(pin), pin).toBeNull()
    }
    clearCatalog()
    expect(catalogFamilyCount()).toBe(0)
  })
})

describe.skipIf(!kitBuilt)('absorbed landmarks (R068): launch-era assets converted to kit families', () => {
  it('every family GLB on disk has a catalog entry — absorbed landmarks are catalogued', () => {
    const catalogFiles = new Set(catalog.map((e) => e.file))
    for (const f of diskFamilyFiles()) expect(catalogFiles.has(f), `${f} must be in the catalog`).toBe(true)
  })

  it('absorbed landmarks are reachable through the load-layer gate', () => {
    for (const entry of catalog) {
      expect(allowedAssetPath(`city-assets/kit/${entry.file}`), `${entry.id} absorbed landmark`).toBe(true)
    }
  })
})
