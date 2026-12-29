/**
 * @file catalog.test.ts
 * @description CITY-KIT-R016: the build writes the catalog and lock the engine reads.
 */
// spec: CITY-KIT-R016
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { builtKit, kitAvailable } from '../support/builtKit'


const REPORTS = new Set(['build-report.json', 'assets.lock.json', 'validation.json'])

/** Every kit file under `dir` (relative, sorted), without the build's own reports and the raw bakes. */
function kitFiles(dir: string, base = dir): string[] {
  return readdirSync(dir).sort().flatMap((n) => {
    const p = join(dir, n)
    const rel = p.slice(base.length + 1)
    if (statSync(p).isDirectory()) return rel === 'materials/raw' ? [] : kitFiles(p, base)
    return REPORTS.has(rel) ? [] : [rel]
  })
}

describe.skipIf(!kitAvailable)('CITY-KIT-R016 catalog', () => {
  it('catalog_and_lock_agree_with_the_files', async () => {
    const { dir, files } = await builtKit()
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
    const lock: { file: string; sha256: string; bytes: number; licence?: string; source?: string }[] = JSON.parse(readFileSync(join(dir, 'assets.lock.json'), 'utf8'))
    expect(catalog.families.length).toBe(files.length)
    for (const f of catalog.families) {
      expect(Object.keys(f).sort()).toEqual(expect.arrayContaining(['bounds', 'bytes', 'category', 'file', 'id', 'lodDistancesM', 'sha256', 'sockets', 'triangles']))
      expect(f.triangles[0]).toBeGreaterThan(0)
      expect(f.bounds).toHaveLength(2)
      const path = join(dir, f.file)
      expect(existsSync(path)).toBe(true)
      const bytes = readFileSync(path)
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(f.sha256)
      expect(statSync(path).size).toBe(f.bytes)
      expect(lock).toContainEqual({ file: f.file, sha256: f.sha256, bytes: f.bytes })
    }
    // an imported source is a locked file with its licence and source id, and no family
    {
      const rig = lock.find((l) => l.file === 'characters/robot-expressive.glb')
      expect(rig).toMatchObject({ licence: 'CC0-1.0', source: 'character-rig' })
    }
    // every locked file exists with its digest and size, and no file is unlisted
    for (const l of lock) {
      const bytes = readFileSync(join(dir, l.file))
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(l.sha256)
      expect(bytes.length).toBe(l.bytes)
    }

    expect(lock.map((l) => l.file).sort()).toEqual(kitFiles(dir))
  }, 300_000)
})

/** The 35 family ids of the row, in the order the row lists them. */
const R014_1_FAMILIES = [
  'building.police-station', 'building.firehouse', 'building.hospital', 'building.energy-plant',
  'building.nuclear-plant', 'building.coal-plant', 'building.water-works', 'building.funeral-home',
  'building.train-station', 'building.bus-station', 'building.airport-terminal', 'building.cargo-rail-depot',
  'building.shipyard', 'building.train-yard', 'building.farm-barn', 'building.farm-house',
  'building.farmers-market', 'landscape.orchard-row', 'building.house-suburban', 'landscape.rural-plot',
  'building.city-hall', 'building.courthouse', 'building.treasury', 'building.passport-office',
  'building.post-office', 'building.radio-station', 'building.tv-tower', 'building.library',
  'building.school', 'building.university', 'building.planning-office', 'building.toll-plaza',
  'building.cooling-tower', 'building.landfill', 'building.datacenter',
]

// spec: CITY-KIT-R014.1
describe.skipIf(!kitAvailable)('CITY-KIT-R014.1 infrastructure and civic families', () => {
  it('families_r014_1', async () => {
    const { dir } = await builtKit()
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
    type Fam = { id: string; file: string; category: string; bounds: [number[], number[]]; triangles: number[] }
    const byId = new Map<string, Fam>(catalog.families.map((f: Fam) => [f.id, f]))
    const readJson = (rel: string) => JSON.parse(readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8'))
    const registry = readJson('../../kit/families.json') as Record<string, { stage: string; category: string }>
    const style = readJson('../../kit/style/style.json') as { budgets: Record<string, number[]> }
    for (const id of R014_1_FAMILIES) {
      const fam = byId.get(id)
      expect(fam, `the catalog lists ${id}`).toBeDefined()
      expect(existsSync(join(dir, fam!.file))).toBe(true)
      expect(registry[id], `the registry names ${id}`).toBeDefined()
      expect(registry[id].stage).toMatch(/^stage\d\d_/)
      expect(registry[id].category).toBe(fam!.category)
      // the budget table derives the category from the measured bounds
      const [lo, hi] = fam!.bounds
      const w = hi[0] - lo[0]
      const h = hi[1] - lo[1]
      const d = hi[2] - lo[2]
      const derived = id.startsWith('landscape.')
        ? 'nature'
        : h >= 30 ? 'skyscraper' : Math.max(w, d) >= 20 ? 'building-large' : 'building-small'
      expect(fam!.category, `${id} follows the budget table`).toBe(derived)
      // every LOD stays inside the category budget
      const caps = style.budgets[fam!.category]
      expect(caps, `the budget table names ${fam!.category}`).toBeDefined()
      fam!.triangles.forEach((count, level) => {
        expect(count, `${id} LOD${level} triangles`).toBeLessThanOrEqual(caps[level])
      })
    }
  }, 300_000)
  it('registry_covers_every_family_with_its_derived_category', async () => {
    const { dir } = await builtKit()
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
    type Fam = { id: string; category: string }
    const registry = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/families.json', import.meta.url)), 'utf8')) as Record<string, { stage: string; category: string }>
    expect(Object.keys(registry).sort()).toEqual(catalog.families.map((f: Fam) => f.id).sort())
    for (const fam of catalog.families as Fam[]) {
      expect(registry[fam.id], `the registry names ${fam.id}`).toBeDefined()
      expect(registry[fam.id].category, `${fam.id} category matches the build`).toBe(fam.category)
    }
  }, 300_000)
})

/** The 9 family ids of the row: three shipped landscape ids and six new nature families. */
const R014_2_FAMILIES = [
  'landscape.wild-lake', 'landscape.wild-river', 'landscape.sand-dune',
  'nature.forest-conifer', 'nature.forest-broadleaf', 'nature.desert-rock',
  'nature.cactus', 'nature.jungle-tree', 'nature.jungle-undergrowth',
]

// spec: CITY-KIT-R014.2
describe.skipIf(!kitAvailable)('CITY-KIT-R014.2 wilderness families', () => {
  it('families_r014_2', async () => {
    const { dir } = await builtKit()
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
    type Fam = { file: string; category: string; bounds: [number[], number[]]; triangles: number[] }
    const byId = new Map<string, Fam>(catalog.families.map((f: { id: string } & Fam) => [f.id, f]))
    const registry = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/families.json', import.meta.url)), 'utf8')) as Record<string, { stage: string; category: string }>
    const style = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/style/style.json', import.meta.url)), 'utf8')) as { budgets: Record<string, number[]> }
    for (const id of R014_2_FAMILIES) {
      const fam = byId.get(id)
      expect(fam, `the catalog lists ${id}`).toBeDefined()
      expect(existsSync(join(dir, fam!.file))).toBe(true)
      expect(registry[id], `the registry names ${id}`).toBeDefined()
      expect(registry[id].stage).toMatch(/^stage\d\d_/)
      expect(registry[id].category).toBe(fam!.category)
      // the budget table derives the category from the measured bounds
      const [lo, hi] = fam!.bounds
      const w = hi[0] - lo[0]
      const d = hi[2] - lo[2]
      const derived = id.startsWith('landscape.')
        ? (Math.max(w, d) >= 20 ? 'building-large' : 'nature')
        : 'nature'
      expect(fam!.category, `${id} follows the budget table`).toBe(derived)
      if (id.startsWith('nature.')) expect(Math.max(w, d), `${id} stays under the 20 m side`).toBeLessThan(20)
      // every LOD stays inside the category budget
      const caps = style.budgets[fam!.category]
      expect(caps, `the budget table names ${fam!.category}`).toBeDefined()
      fam!.triangles.forEach((count, level) => {
        expect(count, `${id} LOD${level} triangles`).toBeLessThanOrEqual(caps[level])
      })
    }
  }, 300_000)
})

/** The 19 family ids of the row: five shipped as-is, eight repointed to the
 * shipped equivalents the kit already builds, six built new by the owning change. */
const R014_3_AS_IS = [
  'building.arcade', 'building.mall', 'building.clothing-store',
  'building.furniture-store', 'building.fast-food',
]
const R014_3_REPOINTED: Record<string, string> = {
  'building.cinema': 'building.movie-theater',
  'building.restaurant': 'building.restaurant-row',
  'landmark.pier-carnival': 'building.pier-carnival',
  'landmark.carnival': 'building.carnival-bigtop',
  'nature.recreational-lake': 'landscape.recreational-lake',
  'landmark.theme-park': 'building.theme-park',
  'landmark.stadium': 'building.stadium',
  'building.gas-station': 'building.fuel-station',
}
const R014_3_BUILT: Array<[string, string]> = [
  ['building.bank', 'building-small'],
  ['building.stock-exchange', 'building-small'],
  ['building.gym', 'building-small'],
  ['building.concert-hall', 'building-large'],
  ['building.heritage-museum', 'building-small'],
  ['ground.cemetery', 'nature'],
]
const R014_4_AS_IS = ['building.warehouse']
const R014_4_REPOINTED: Record<string, string> = {
  'building.ore-processing': 'building.ore-plant',
  'building.mine-head': 'landscape.mining-site',
  'building.data-centre': 'building.datacenter',
  'building.office-low': 'building.office-campus',
  'building.office-mid': 'building.office-tower',
  'building.gas-refinery': 'building.oil-gas-plant',
}
const R014_4_BUILT: Array<[string, string]> = [
  ['building.oil-rig', 'building-large'],
  ['building.factory', 'building-large'],
  ['building.storage-silo', 'building-large'],
  ['building.reservoir', 'building-large'],
  ['building.port-crane', 'building-large'],
  ['prop.mine-cart', 'prop'],
  ['prop.pumpjack', 'prop'],
]

// spec: CITY-KIT-R014.3
describe.skipIf(!kitAvailable)('CITY-KIT-R014.3 commercial and leisure families', () => {
  it('families_r014_3', async () => {
    const { dir } = await builtKit()
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
    type Fam = { file: string; category: string; bounds: [number[], number[]]; triangles: number[] }
    const byId = new Map<string, Fam>(catalog.families.map((f: { id: string } & Fam) => [f.id, f]))
    const registry = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/families.json', import.meta.url)), 'utf8')) as Record<string, { stage: string; category: string }>
    const style = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/style/style.json', import.meta.url)), 'utf8')) as { budgets: Record<string, number[]> }
    // the shipped ids — as-is and repointed — resolve to catalog families
    for (const id of [...R014_3_AS_IS, ...Object.keys(R014_3_REPOINTED)]) {
      const shipped = R014_3_REPOINTED[id] ?? id
      const fam = byId.get(shipped)
      expect(fam, `the catalog lists ${shipped} for the row's ${id}`).toBeDefined()
      expect(existsSync(join(dir, fam!.file))).toBe(true)
      expect(registry[shipped], `the registry names ${shipped}`).toBeDefined()
      expect(registry[shipped].category, `${shipped} category matches the build`).toBe(fam!.category)
    }
    // the built ids carry the category the budget table derives and the LOD caps
    for (const [id, category] of R014_3_BUILT) {
      const fam = byId.get(id)
      expect(fam, `the catalog lists ${id}`).toBeDefined()
      expect(existsSync(join(dir, fam!.file))).toBe(true)
      expect(registry[id], `the registry names ${id}`).toBeDefined()
      expect(registry[id].stage).toMatch(/^stage\d\d_/)
      expect(registry[id].category).toBe(fam!.category)
      expect(fam!.category).toBe(category)
      const [lo, hi] = fam!.bounds
      const w = hi[0] - lo[0]
      const d = hi[2] - lo[2]
      const derived = id === 'ground.cemetery'
        ? 'nature'
        : Math.max(w, d) >= 20 ? 'building-large' : 'building-small'
      expect(fam!.category, `${id} follows the budget table`).toBe(derived)
      const caps = style.budgets[fam!.category]
      expect(caps, `the budget table names ${fam!.category}`).toBeDefined()
      fam!.triangles.forEach((count, level) => {
        expect(count, `${id} LOD${level} triangles`).toBeLessThanOrEqual(caps[level])
      })
    }
  }, 300_000)
})

// spec: CITY-KIT-R014.4
describe.skipIf(!kitAvailable)('CITY-KIT-R014.4 industry and office families', () => {
  it('families_r014_4', async () => {
    const { dir } = await builtKit()
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
    type Fam = { file: string; category: string; bounds: [number[], number[]]; triangles: number[] }
    const byId = new Map<string, Fam>(catalog.families.map((f: { id: string } & Fam) => [f.id, f]))
    const registry = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/families.json', import.meta.url)), 'utf8')) as Record<string, { stage: string; category: string }>
    const style = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/style/style.json', import.meta.url)), 'utf8')) as { budgets: Record<string, number[]> }
    // the shipped ids — as-is and repointed — resolve to catalog families
    for (const id of [...R014_4_AS_IS, ...Object.keys(R014_4_REPOINTED)]) {
      const shipped = R014_4_REPOINTED[id] ?? id
      const fam = byId.get(shipped)
      expect(fam, `the catalog lists ${shipped} for the row's ${id}`).toBeDefined()
      expect(existsSync(join(dir, fam!.file))).toBe(true)
      expect(registry[shipped], `the registry names ${shipped}`).toBeDefined()
      expect(registry[shipped].category, `${shipped} category matches the build`).toBe(fam!.category)
    }
    // the built ids carry the category the budget table derives and the LOD caps
    for (const [id, category] of R014_4_BUILT) {
      const fam = byId.get(id)
      expect(fam, `the catalog lists ${id}`).toBeDefined()
      expect(existsSync(join(dir, fam!.file))).toBe(true)
      expect(registry[id], `the registry names ${id}`).toBeDefined()
      expect(registry[id].stage).toMatch(/^stage\d\d_/)
      expect(registry[id].category).toBe(fam!.category)
      expect(fam!.category).toBe(category)
      const [lo, hi] = fam!.bounds
      const w = hi[0] - lo[0]
      const d = hi[2] - lo[2]
      const derived = id.startsWith('prop.')
        ? 'prop'
        : Math.max(w, d) >= 20 ? 'building-large' : 'building-small'
      expect(fam!.category, `${id} follows the budget table`).toBe(derived)
      const caps = style.budgets[fam!.category]
      expect(caps, `the budget table names ${fam!.category}`).toBeDefined()
      fam!.triangles.forEach((count, level) => {
        expect(count, `${id} LOD${level} triangles`).toBeLessThanOrEqual(caps[level])
      })
    }
  }, 300_000)
})

const R014_5_BUILT: Array<[string, string]> = [
  ['building.skyscraper-slab', 'skyscraper'],
  ['building.skyscraper-setback', 'skyscraper'],
  ['building.skyscraper-tapered', 'skyscraper'],
  ['building.skyscraper-podium', 'skyscraper'],
  ['building.skyscraper-twin', 'skyscraper'],
]

// spec: CITY-KIT-R014.5
describe.skipIf(!kitAvailable)('CITY-KIT-R014.5 skyscraper families', () => {
  it('families_r014_5', async () => {
    const { dir } = await builtKit()
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
    type Fam = { file: string; category: string; bounds: [number[], number[]]; triangles: number[] }
    const byId = new Map<string, Fam>(catalog.families.map((f: { id: string } & Fam) => [f.id, f]))
    const registry = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/families.json', import.meta.url)), 'utf8')) as Record<string, { stage: string; category: string }>
    const style = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/style/style.json', import.meta.url)), 'utf8')) as { budgets: Record<string, number[]> }
    for (const [id, category] of R014_5_BUILT) {
      const fam = byId.get(id)
      expect(fam, `the catalog lists ${id}`).toBeDefined()
      expect(existsSync(join(dir, fam!.file))).toBe(true)
      expect(registry[id], `the registry names ${id}`).toBeDefined()
      expect(registry[id].stage).toMatch(/^stage\d\d_/)
      expect(registry[id].category).toBe(fam!.category)
      expect(fam!.category).toBe(category)
      const [lo, hi] = fam!.bounds
      const w = hi[0] - lo[0]
      const h = hi[1] - lo[1]
      const d = hi[2] - lo[2]
      // the budget table's thresholds: skyscraper at 30 m and over, else
      // building-large beyond 20 m a side, else building-small
      const derived = h >= 30 ? 'skyscraper' : Math.max(w, d) >= 20 ? 'building-large' : 'building-small'
      expect(fam!.category, `${id} follows the budget table`).toBe(derived)
      const caps = style.budgets[fam!.category]
      expect(caps, `the budget table names ${fam!.category}`).toBeDefined()
      fam!.triangles.forEach((count, level) => {
        expect(count, `${id} LOD${level} triangles`).toBeLessThanOrEqual(caps[level])
      })
    }
  }, 300_000)
})

const R014_6_AS_IS = [
  'vehicle.ambulance', 'vehicle.fire-truck', 'vehicle.police-suv',
  'vehicle.police-helicopter', 'vehicle.van', 'vehicle.sedan',
  'vehicle.hearse', 'vehicle.taxi', 'vehicle.bus',
  'vehicle.plane-small', 'vehicle.plane-medium', 'vehicle.plane-large',
]
const R014_6_REPOINTED: Record<string, string> = {
  'vehicle.police-car': 'vehicle.patrol',
  'vehicle.delivery-van': 'vehicle.van',
  'vehicle.train-cargo-wagon': 'vehicle.train-cargo',
  'vehicle.train-passenger-car': 'vehicle.train-passenger',
  'boat.fishing': 'marine.fishing-boat',
  'boat.cargo': 'marine.cargo-ship',
  'boat.container-ship': 'marine.cargo-ship',
  'boat.yacht': 'marine.yacht',
  'boat.kayak': 'marine.kayak',
  'boat.jetski': 'marine.pwc',
}
const R014_6_BUILT: Array<[string, string]> = [
  ['vehicle.suv', 'vehicle'],
  ['vehicle.helicopter', 'vehicle'],
  ['vehicle.armoured-van', 'vehicle'],
  ['vehicle.subway-car', 'vehicle'],
  ['vehicle.train-cargo-loco', 'vehicle'],
  ['vehicle.train-passenger-loco', 'vehicle'],
]

// spec: CITY-KIT-R014.6
describe.skipIf(!kitAvailable)('CITY-KIT-R014.6 vehicle and boat families', () => {
  it('families_r014_6', async () => {
    const { dir } = await builtKit()
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
    type Fam = { file: string; category: string; bounds: [number[], number[]]; triangles: number[] }
    const byId = new Map<string, Fam>(catalog.families.map((f: { id: string } & Fam) => [f.id, f]))
    const registry = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/families.json', import.meta.url)), 'utf8')) as Record<string, { stage: string; category: string }>
    const style = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/style/style.json', import.meta.url)), 'utf8')) as { budgets: Record<string, number[]> }
    // the shipped ids — as-is and repointed — resolve to catalog families
    for (const id of [...R014_6_AS_IS, ...Object.keys(R014_6_REPOINTED)]) {
      const shipped = R014_6_REPOINTED[id] ?? id
      const fam = byId.get(shipped)
      expect(fam, `the catalog lists ${shipped} for the row's ${id}`).toBeDefined()
      expect(existsSync(join(dir, fam!.file))).toBe(true)
      expect(registry[shipped], `the registry names ${shipped}`).toBeDefined()
      expect(registry[shipped].category, `${shipped} category matches the build`).toBe(fam!.category)
      expect(fam!.category, `${shipped} is a vehicle`).toBe('vehicle')
    }
    // the built ids carry the vehicle category and the LOD caps
    for (const [id, category] of R014_6_BUILT) {
      const fam = byId.get(id)
      expect(fam, `the catalog lists ${id}`).toBeDefined()
      expect(existsSync(join(dir, fam!.file))).toBe(true)
      expect(registry[id], `the registry names ${id}`).toBeDefined()
      expect(registry[id].stage).toMatch(/^stage\d\d_/)
      expect(registry[id].category).toBe(fam!.category)
      expect(fam!.category).toBe(category)
      const caps = style.budgets[fam!.category]
      expect(caps, `the budget table names ${fam!.category}`).toBeDefined()
      fam!.triangles.forEach((count, level) => {
        expect(count, `${id} LOD${level} triangles`).toBeLessThanOrEqual(caps[level])
      })
    }
  }, 300_000)
})

const R014_7_AS_IS = [
  'road.bridge-deck', 'road.straight-10', 'road.bend-90', 'road.t-junction',
  'road.cross-junction', 'road.end-cap', 'road.width-transition',
  'road.flyover-ramp',
]
const R014_7_REPOINTED: Record<string, string> = {
  'road.bridge-pier': 'road.abutment-support',
  'road.overpass': 'road.viaduct-elevated',
  'road.interchange-stack-level': 'road.interchange-double',
  'road.toll-booth': 'road.toll-portal',
  'road.tree-median': 'road.boulevard-tree',
  'rail.track': 'road.rail-track',
}
const R014_7_BUILT: Array<[string, string]> = [
  ['road.drawbridge', 'road'],
  ['road.tunnel-portal', 'road'],
  ['rail.platform', 'road'],
]

// spec: CITY-KIT-R014.7
describe.skipIf(!kitAvailable)('CITY-KIT-R014.7 road families', () => {
  it('families_r014_7', async () => {
    const { dir } = await builtKit()
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
    type Fam = { file: string; category: string; bounds: [number[], number[]]; triangles: number[] }
    const byId = new Map<string, Fam>(catalog.families.map((f: { id: string } & Fam) => [f.id, f]))
    const registry = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/families.json', import.meta.url)), 'utf8')) as Record<string, { stage: string; category: string }>
    const style = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/style/style.json', import.meta.url)), 'utf8')) as { budgets: Record<string, number[]> }
    // the shipped ids — as-is and repointed — resolve to catalog families
    for (const id of [...R014_7_AS_IS, ...Object.keys(R014_7_REPOINTED)]) {
      const shipped = R014_7_REPOINTED[id] ?? id
      const fam = byId.get(shipped)
      expect(fam, `the catalog lists ${shipped} for the row's ${id}`).toBeDefined()
      expect(existsSync(join(dir, fam!.file))).toBe(true)
      expect(registry[shipped], `the registry names ${shipped}`).toBeDefined()
      expect(registry[shipped].category, `${shipped} category matches the build`).toBe(fam!.category)
      expect(fam!.category, `${shipped} is a road`).toBe('road')
    }
    // the built ids carry the road category and the LOD caps
    for (const [id, category] of R014_7_BUILT) {
      const fam = byId.get(id)
      expect(fam, `the catalog lists ${id}`).toBeDefined()
      expect(existsSync(join(dir, fam!.file))).toBe(true)
      expect(registry[id], `the registry names ${id}`).toBeDefined()
      expect(registry[id].stage).toMatch(/^stage\d\d_/)
      expect(registry[id].category).toBe(fam!.category)
      expect(fam!.category).toBe(category)
      const caps = style.budgets[fam!.category]
      expect(caps, `the budget table names ${fam!.category}`).toBeDefined()
      fam!.triangles.forEach((count, level) => {
        expect(count, `${id} LOD${level} triangles`).toBeLessThanOrEqual(caps[level])
      })
    }
  }, 300_000)
})

const R014_8_AS_IS = ['prop.stop-sign', 'prop.yield-sign']
const R014_8_REPOINTED: Record<string, string> = {
  'prop.traffic-light': 'prop.traffic-signal',
}
const R014_8_BUILT = [
  'prop.lane-arrow-decal', 'prop.crosswalk-decal', 'prop.lane-divider',
  'prop.overhead-lane-sign', 'prop.speed-sign', 'prop.one-way-sign',
]

// spec: CITY-KIT-R014.8
describe.skipIf(!kitAvailable)('CITY-KIT-R014.8 traffic control families', () => {
  it('families_r014_8', async () => {
    const { dir } = await builtKit()
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
    type Fam = { file: string; category: string; bounds: [number[], number[]]; triangles: number[] }
    const byId = new Map<string, Fam>(catalog.families.map((f: { id: string } & Fam) => [f.id, f]))
    const registry = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/families.json', import.meta.url)), 'utf8')) as Record<string, { stage: string; category: string }>
    const style = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/style/style.json', import.meta.url)), 'utf8')) as { budgets: Record<string, number[]> }
    for (const id of [...R014_8_AS_IS, ...Object.keys(R014_8_REPOINTED)]) {
      const shipped = R014_8_REPOINTED[id] ?? id
      const fam = byId.get(shipped)
      expect(fam, `the catalog lists ${shipped} for the row's ${id}`).toBeDefined()
      expect(existsSync(join(dir, fam!.file))).toBe(true)
      expect(registry[shipped], `the registry names ${shipped}`).toBeDefined()
      expect(registry[shipped].category, `${shipped} category matches the build`).toBe(fam!.category)
      expect(fam!.category, `${shipped} is a prop`).toBe('prop')
    }
    for (const id of R014_8_BUILT) {
      const fam = byId.get(id)
      expect(fam, `the catalog lists ${id}`).toBeDefined()
      expect(existsSync(join(dir, fam!.file))).toBe(true)
      expect(registry[id], `the registry names ${id}`).toBeDefined()
      expect(registry[id].stage).toMatch(/^stage\d\d_/)
      expect(registry[id].category).toBe(fam!.category)
      expect(fam!.category).toBe('prop')
      const caps = style.budgets[fam!.category]
      expect(caps, `the budget table names ${fam!.category}`).toBeDefined()
      fam!.triangles.forEach((count, level) => {
        expect(count, `${id} LOD${level} triangles`).toBeLessThanOrEqual(caps[level])
      })
    }
  }, 300_000)
})

const R014_9_REPOINTED: Record<string, string> = {
  'shore.reef': 'landscape.reef-rocks',
  'shore.sand-beach': 'landscape.sand-dune',
}
const R014_9_BUILT = [
  'shore.rocky-coast', 'shore.cliff', 'shore.delta',
  'shore.pier', 'shore.harbour-wall',
]

// spec: CITY-KIT-R014.9
describe.skipIf(!kitAvailable)('CITY-KIT-R014.9 shoreline families', () => {
  it('families_r014_9', async () => {
    const { dir } = await builtKit()
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
    type Fam = { file: string; category: string; bounds: [number[], number[]]; triangles: number[] }
    const byId = new Map<string, Fam>(catalog.families.map((f: { id: string } & Fam) => [f.id, f]))
    const registry = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/families.json', import.meta.url)), 'utf8')) as Record<string, { stage: string; category: string }>
    const style = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/style/style.json', import.meta.url)), 'utf8')) as { budgets: Record<string, number[]> }
    for (const [id, shipped] of Object.entries(R014_9_REPOINTED)) {
      const fam = byId.get(shipped)
      expect(fam, `the catalog lists ${shipped} for the row's ${id}`).toBeDefined()
      expect(existsSync(join(dir, fam!.file))).toBe(true)
      expect(registry[shipped], `the registry names ${shipped}`).toBeDefined()
      expect(registry[shipped].category, `${shipped} category matches the build`).toBe(fam!.category)
      expect(fam!.category, `${shipped} is nature`).toBe('nature')
    }
    for (const id of R014_9_BUILT) {
      const fam = byId.get(id)
      expect(fam, `the catalog lists ${id}`).toBeDefined()
      expect(existsSync(join(dir, fam!.file))).toBe(true)
      expect(registry[id], `the registry names ${id}`).toBeDefined()
      expect(registry[id].stage).toMatch(/^stage\d\d_/)
      expect(registry[id].category).toBe(fam!.category)
      expect(fam!.category).toBe('nature')
      const caps = style.budgets[fam!.category]
      expect(caps, `the budget table names ${fam!.category}`).toBeDefined()
      fam!.triangles.forEach((count, level) => {
        expect(count, `${id} LOD${level} triangles`).toBeLessThanOrEqual(caps[level])
      })
    }
  }, 300_000)
})

const R014_10 = [
  'hill.retaining-wall', 'hill.terrace-step', 'hill.stilt-post',
  'hill.stilt-deck', 'hill.stepped-base', 'hill.outdoor-stair',
  'hill.cable-car-cabin', 'hill.cable-car-pylon', 'hill.cable-car-station',
]

// spec: CITY-KIT-R014.10
describe.skipIf(!kitAvailable)('CITY-KIT-R014.10 hillside families', () => {
  it('families_r014_10', async () => {
    const { dir } = await builtKit()
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
    type Fam = { file: string; category: string; bounds: [number[], number[]]; triangles: number[] }
    const byId = new Map<string, Fam>(catalog.families.map((f: { id: string } & Fam) => [f.id, f]))
    const registry = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/families.json', import.meta.url)), 'utf8')) as Record<string, { stage: string; category: string }>
    const style = JSON.parse(readFileSync(fileURLToPath(new URL('../../kit/style/style.json', import.meta.url)), 'utf8')) as { budgets: Record<string, number[]> }
    const measured: Record<string, unknown> = { courseM: 0.5, families: {} }
    for (const id of R014_10) {
      const fam = byId.get(id)
      expect(fam, `the catalog lists ${id}`).toBeDefined()
      expect(existsSync(join(dir, fam!.file))).toBe(true)
      expect(registry[id], `the registry names ${id}`).toBeDefined()
      expect(registry[id].stage).toMatch(/^stage\d\d_/)
      expect(registry[id].category).toBe(fam!.category)
      expect(fam!.category).toBe('nature')
      const caps = style.budgets[fam!.category]
      expect(caps, `the budget table names ${fam!.category}`).toBeDefined()
      fam!.triangles.forEach((count, level) => {
        expect(count, `${id} LOD${level} triangles`).toBeLessThanOrEqual(caps[level])
      })
      const lo = fam!.bounds[0], hi = fam!.bounds[1]
      ;(measured.families as Record<string, number[]>)[id] = hi.map((v, i) => Math.round((v - lo[i]) * 100) / 100)
    }
    // the 0.5 m course: wall and post heights above ground are exact
    // multiples of the course, so stacked copies meet without a gap
    const wall = byId.get('hill.retaining-wall')!
    const post = byId.get('hill.stilt-post')!
    const wallAbove = wall.bounds[1][1] - wall.bounds[0][1] - 0.5
    const postAbove = post.bounds[1][1] - post.bounds[0][1] - 0.5
    const wallGap = Math.abs(wallAbove % 0.5)
    const postGap = Math.abs(postAbove % 0.5)
    expect(wallAbove, 'the wall stands 6 m above ground').toBeCloseTo(6, 3)
    expect(postAbove, 'the post stands 8 m above ground').toBeCloseTo(8, 3)
    const gap = Math.max(wallGap, postGap)
    expect(gap, 'a wall and a post assemble without a gap above 1 cm').toBeLessThanOrEqual(0.01)
    measured.wallAboveGroundM = Math.round(wallAbove * 1000) / 1000
    measured.postAboveGroundM = Math.round(postAbove * 1000) / 1000
    measured.stackGapM = Math.round(gap * 1000000) / 1000000
    const benchPath = fileURLToPath(new URL('../../build/bench/CITY-KIT-R014.10.json', import.meta.url))
    mkdirSync(fileURLToPath(new URL('../../build/bench', import.meta.url)), { recursive: true })
    writeFileSync(benchPath, JSON.stringify(measured, null, 2) + '\n')
  }, 300_000)
})
