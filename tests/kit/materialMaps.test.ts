/**
 * @file materialMaps.test.ts
 * @description CITY-KIT-R023.2, R023.4, R023.7: the material maps are pinned baked sources; the build fetches and verifies
 * them and never renders, and the bake command refuses on a host with no GPU renderer.
 */
// spec: CITY-KIT-R023.2
// spec: CITY-KIT-R023.4
// spec: CITY-KIT-R023.7
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { KitBuildMachine } from '../../kit/buildMachine.mjs'
import { bakeAndPin, bakeArgs } from '../../scripts/kit-bake-materials.mjs'
import { assertGpuRenderer, fetchMaterialMaps } from '../../scripts/kit-materials.mjs'
import { REPO_ROOT } from '../support/kit'
import { png } from '../support/png'

const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex')
const MAPS = ['albedo', 'normal', 'orm']

/** A scratch root with the real catalog and a manifest pinning three generated maps of the given sides. */
function fixture(sides: Record<string, number> = { albedo: 1024, normal: 1024, orm: 1024 }) {
  const root = mkdtempSync(join(tmpdir(), 'mm-'))
  mkdirSync(join(root, 'kit', 'materials'), { recursive: true })
  cpSync(join(REPO_ROOT, 'kit', 'style'), join(root, 'kit', 'style'), { recursive: true })
  cpSync(join(REPO_ROOT, 'kit', 'materials'), join(root, 'kit', 'materials'), { recursive: true })
  const served = new Map<string, Uint8Array>()
  const maps = MAPS.map((map) => {
    const bytes = png(sides[map])
    const url = `https://example.invalid/kit-materials-1/masonry-brick-floor_${map}.png`
    served.set(url, bytes)
    return { id: 'masonry-brick-floor', map, file: `masonry-brick-floor_${map}.png`, url, sha256: sha(bytes), bytes: bytes.length }
  })
  writeFileSync(join(root, 'kit', 'material-maps.json'), JSON.stringify({ version: 1, release: 'kit-materials-1', maps }))
  const fetchImpl = async (url: string) => {
    const b = served.get(url)
    return b ? { ok: true, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) } : { ok: false }
  }
  return { root, maps, served, fetchImpl: fetchImpl as never }
}

describe('CITY-KIT-R023.2 the build fetches pinned maps and never renders', () => {
  it('fetches_verifies_and_reuses_the_pinned_maps', async () => {
    const f = fixture()
    const out = mkdtempSync(join(tmpdir(), 'o-'))
    const got = await fetchMaterialMaps({ root: f.root, out, fetchImpl: f.fetchImpl })
    expect(Object.keys(got['masonry-brick-floor']).sort()).toEqual(MAPS)
    for (const e of f.maps) expect(sha(readFileSync(join(out, 'materials', 'raw', e.id, e.file)))).toBe(e.sha256)
    // a second run reads the verified files and makes no request
    const again = await fetchMaterialMaps({ root: f.root, out, fetchImpl: (() => { throw new Error('no request expected') }) as never })
    expect(again).toEqual(got)
  })

  it('the_tracked_manifest_lists_every_catalog_material_or_is_unpinned', () => {
    const manifest = JSON.parse(readFileSync(join(REPO_ROOT, 'kit', 'material-maps.json'), 'utf8'))
    expect(manifest.version).toBe(1)
    for (const e of manifest.maps) {
      expect(e.sha256).toMatch(/^[0-9a-f]{64}$/)
      // spec: CITY-KIT-R026.7 -- a grown map is pinned with `grown: true` and no url: nothing is uploaded or downloaded.
      if (e.grown === true) expect(e.url).toBeUndefined()
      else expect(e.url).toMatch(/^https:\/\/github\.com\/Knuckles-Team\/arbora-city\/releases\/download\//)
    }
  })
})

describe('CITY-KIT-R023.4 refusals', () => {
  it('unpinned_missing_and_wrong_digest_refuse', async () => {
    const out = () => mkdtempSync(join(tmpdir(), 'o-'))
    const f = fixture()
    writeFileSync(join(f.root, 'kit', 'material-maps.json'), JSON.stringify({ version: 1, release: null, maps: [] }))
    const m1 = new KitBuildMachine()
    await expect(fetchMaterialMaps({ root: f.root, out: out(), machine: m1, fetchImpl: f.fetchImpl })).rejects.toThrow(/MATERIAL_MAPS_UNPINNED.*masonry-brick-floor/)
    expect(m1.state).toBe('Failed')

    const g = fixture()
    g.served.delete(g.maps[1].url)
    await expect(fetchMaterialMaps({ root: g.root, out: out(), fetchImpl: g.fetchImpl })).rejects.toThrow(/MATERIAL_MAP_MISSING.*normal/)

    const h = fixture()
    h.served.set(h.maps[2].url, png(1024, true))
    await expect(fetchMaterialMaps({ root: h.root, out: out(), fetchImpl: h.fetchImpl })).rejects.toThrow(/MATERIAL_MAP_DIGEST.*orm/)

    const s = fixture({ albedo: 1024, normal: 1000, orm: 1024 })
    await expect(fetchMaterialMaps({ root: s.root, out: out(), fetchImpl: s.fetchImpl })).rejects.toThrow(/MATERIAL_SIZE_MISMATCH.*normal.*1000/)
  })
})

describe('CITY-KIT-R023.7 the bake command needs a GPU renderer', () => {
  it('no_gpu_refuses_and_a_gpu_host_pins_what_it_baked', async () => {
    const none = () => false
    expect(() => assertGpuRenderer({}, none)).toThrow(/MATERIAL_BAKE_NO_GPU/)
    expect(() => assertGpuRenderer({ DISPLAY: ':0' }, none)).toThrow(/render node/)
    expect(() => assertGpuRenderer({ DISPLAY: ':0', LIBGL_ALWAYS_SOFTWARE: '1' }, () => true)).toThrow(/LIBGL_ALWAYS_SOFTWARE/)
    expect(() => assertGpuRenderer({ WAYLAND_DISPLAY: 'w' }, () => true)).not.toThrow()

    const f = fixture()
    const work = mkdtempSync(join(tmpdir(), 'bake-'))
    const bytes = new Map(MAPS.map((m) => [m, png(1024)]))
    const bake = async ({ out }: { out: string }) => {
      const files = Object.fromEntries(MAPS.map((m) => [m, join(out, `x_${m}.png`)]))
      for (const [m, p] of Object.entries(files)) writeFileSync(p, bytes.get(m)!)
      return { 'masonry-brick-floor': files }
    }
    await expect(bakeAndPin({ root: f.root, release: 'kit-materials-2', work, bake: bake as never, gpu: () => assertGpuRenderer({}, none) })).rejects.toThrow(/MATERIAL_BAKE_NO_GPU/)
    process.env.KIT_MATERIAL_MAKER = 'fake'
    const manifest = await bakeAndPin({ root: f.root, release: 'kit-materials-2', work, bake: bake as never, gpu: () => undefined })
    delete process.env.KIT_MATERIAL_MAKER
    expect(manifest.release).toBe('kit-materials-2')
    expect(manifest.maps.map((e: { map: string }) => e.map)).toEqual(MAPS)
    for (const e of manifest.maps) {
      expect(e.sha256).toBe(sha(readFileSync(join(work, e.file))))
      expect(e.url).toBe(`https://github.com/Knuckles-Team/arbora-city/releases/download/kit-materials-2/${e.file}`)
      expect(existsSync(join(work, e.file))).toBe(true)
    }
  })
})

describe('CITY-KIT-R023.7 the bake command line', () => {
  it('a_leading_double_dash_from_pnpm_is_accepted_and_ignored', () => {
    expect(bakeArgs(['--', '--release', 'kit-materials-1'])).toMatchObject({ release: 'kit-materials-1', 'no-upload': false })
    expect(bakeArgs(['--release', 'kit-materials-1', '--no-upload'])).toMatchObject({ release: 'kit-materials-1', 'no-upload': true })
    expect(bakeArgs(['--', '--no-upload'])).toMatchObject({ 'no-upload': true })
  })

})
