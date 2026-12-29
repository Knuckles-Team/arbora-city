// spec: CITY-KIT-R026.1
// spec: CITY-KIT-R026.7
/**
 * @file grownMaterials.test.ts
 * @description CITY-KIT-R026.1 — a catalog material names one source, a
 * graph or a growth recipe: readMaterialCatalog is the one reader of the
 * catalog, an entry holds either ptex or recipe and never both, a recipe
 * names one of the four generators with a real tile size and the closed
 * value table, and every entry holds one view class. The cap counts both
 * kinds of source. CITY-KIT-R026.7 — a recipe grows into the same three
 * maps as a graph on a host without a GPU: two growths give the pinned
 * digests, the ORM red is the sky share (darker in a crack than on a
 * face), the maps tile, and a changed number refuses until pinned.
 */
import { createHash } from 'node:crypto'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { KitError } from '../../kit/lod.mjs'
import { growMaterials } from '../../scripts/kit-grow-materials.mjs'
import { fetchMaterialMaps, loadMaterials, readMaterialCatalog, type RecipeMaterialEntry } from '../../scripts/kit-materials.mjs'
import { decodePng } from '../support/png'
import { REPO_ROOT } from '../support/kit'

const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex')

// The closed rock table of CITY-KIT-R026.1, in range.
const ROCK_VALUES: Record<string, unknown> = {
  baseColor: '#8a8078',
  jointColor: '#5c554e',
  stainColor: '#6e675d',
  jointDirectionDeg: 35,
  jointSpacingM: 1.4,
  jointSpreadDeg: 22,
  weathering: 0.55,
}

function recipe(over: Record<string, unknown> = {}): Record<string, unknown> {
  return { generator: 'rock', seed: 20261229, sizeM: 2, values: { ...ROCK_VALUES }, ...over }
}

/** A scratch repo root with the real style and the given catalog entries and recipe files. */
function fixtureRoot(entries: unknown[], recipes: Record<string, unknown> = {}): string {
  const root = mkdtempSync(join(tmpdir(), 'grown-'))
  mkdirSync(join(root, 'kit', 'materials'), { recursive: true })
  cpSync(join(REPO_ROOT, 'kit', 'style'), join(root, 'kit', 'style'), { recursive: true })
  writeFileSync(join(root, 'kit', 'materials', 'materials.json'), JSON.stringify({ materials: entries }))
  for (const [name, body] of Object.entries(recipes)) {
    writeFileSync(join(root, 'kit', 'materials', name), JSON.stringify(body))
  }
  return root
}

function refusal(fn: () => unknown, code: string, detail?: Record<string, unknown>): void {
  let caught: unknown = null
  try {
    fn()
  } catch (e) {
    caught = e
  }
  expect(caught, `${code} refuses`).toBeInstanceOf(KitError)
  const err = caught as KitError
  expect(err.code).toBe(code)
  if (detail) expect(err.detail).toMatchObject(detail)
}

describe('CITY-KIT-R026.1 grown material catalog', () => {
  it('one_source_real_size_and_view_class', () => {
    // The tracked catalog loads through readMaterialCatalog: the graph entry
    // and the first grown entry, rock-face, each with one source and one
    // view class.
    const catalog = readMaterialCatalog(REPO_ROOT)
    expect(catalog.map((m) => m.id)).toEqual(['masonry-brick-floor', 'rock-face'])
    const rockFace = catalog.find((m) => m.id === 'rock-face') as RecipeMaterialEntry
    expect(rockFace.recipe).toBe('rock-face.recipe.json')
    expect('ptex' in rockFace).toBe(false)
    expect(rockFace.viewClass).toBe('near')
    expect(catalog.find((m) => m.id === 'masonry-brick-floor')!.viewClass).toBe('near')
    // The recipe file holds one generator, a real tile size and the closed
    // rock value table.
    const body = JSON.parse(readFileSync(join(REPO_ROOT, 'kit', 'materials', rockFace.recipe), 'utf8')) as {
      generator: string
      seed: number
      sizeM: number
      values: Record<string, unknown>
    }
    expect(body.generator).toBe('rock')
    expect(Number.isFinite(body.seed)).toBe(true)
    expect(body.sizeM).toBeGreaterThanOrEqual(0.5)
    expect(body.sizeM).toBeLessThanOrEqual(4)
    expect(Object.keys(body.values).sort()).toEqual(Object.keys(ROCK_VALUES).sort())
    // loadMaterials reads through readMaterialCatalog and serves the ptex
    // entries only — a grown entry grows with CITY-KIT-R026.7, it is not
    // fetched or baked.
    expect(loadMaterials(REPO_ROOT)).toHaveLength(1)
    // A far entry is a valid view class too.
    expect(
      readMaterialCatalog(fixtureRoot([{ id: 'f', recipe: 'f.recipe.json', viewClass: 'far' }], { 'f.recipe.json': recipe() })),
    ).toHaveLength(1)

    // An entry with both sources and one with none refuse, naming the
    // material and the sources present.
    refusal(
      () =>
        readMaterialCatalog(
          fixtureRoot(
            [{ id: 'both', ptex: 'both.ptex', recipe: 'both.recipe.json', viewClass: 'near' }],
            { 'both.recipe.json': recipe() },
          ),
        ),
      'MATERIAL_SOURCE_AMBIGUOUS',
      { id: 'both', sources: ['ptex', 'recipe'] },
    )
    refusal(
      () => readMaterialCatalog(fixtureRoot([{ id: 'neither', viewClass: 'near' }])),
      'MATERIAL_SOURCE_AMBIGUOUS',
      { id: 'neither', sources: [] },
    )

    // A recipe refuses: an unknown generator, a size of 9 m and a size
    // outside 0.5 to 4 m, an unknown value name, a missing value name, a
    // value outside its range, a bad colour and an unknown or missing view
    // class — each naming the material and the field.
    const invalid = (entry: unknown, recipeBody: unknown, field: string): void =>
      refusal(
        () => readMaterialCatalog(fixtureRoot([entry], { 'r.recipe.json': recipeBody })),
        'MATERIAL_RECIPE_INVALID',
        { id: 'r', field },
      )
    const good = { id: 'r', recipe: 'r.recipe.json', viewClass: 'near' }
    invalid(good, recipe({ generator: 'clay' }), 'generator')
    invalid(good, recipe({ sizeM: 9 }), 'sizeM')
    invalid(good, recipe({ sizeM: 0.4 }), 'sizeM')
    invalid(good, recipe({ values: { ...ROCK_VALUES, mineral: '#123456' } }), 'mineral')
    invalid(
      good,
      recipe({ values: Object.fromEntries(Object.entries(ROCK_VALUES).filter(([k]) => k !== 'weathering')) }),
      'weathering',
    )
    invalid(good, recipe({ values: { ...ROCK_VALUES, weathering: 1.5 } }), 'weathering')
    invalid(good, recipe({ values: { ...ROCK_VALUES, baseColor: 'red' } }), 'baseColor')
    invalid({ id: 'r', recipe: 'r.recipe.json', viewClass: 'mid' }, recipe(), 'viewClass')
    invalid({ id: 'r', recipe: 'r.recipe.json' }, recipe(), 'viewClass')

    // The cap counts both kinds of source: 24 grown entries load and a
    // 25th refuses.
    const grown = Array.from({ length: 24 }, (_, i) => ({ id: `g${i}`, recipe: `g${i}.recipe.json`, viewClass: 'near' }))
    const bodies = Object.fromEntries(grown.map((_, i) => [`g${i}.recipe.json`, recipe()]))
    expect(readMaterialCatalog(fixtureRoot(grown, bodies))).toHaveLength(24)
    refusal(
      () =>
        readMaterialCatalog(
          fixtureRoot(
            [...grown, { id: 'g24', recipe: 'g24.recipe.json', viewClass: 'near' }],
            { ...bodies, 'g24.recipe.json': recipe() },
          ),
        ),
      'BAD_ARGUMENT',
    )
  })
})

// One recipe of each generator (CITY-KIT-R026.7), the closed tables of
// CITY-KIT-R026.1, every number in range.
const GENERATORS = [
  { id: 'rock-grown', body: { generator: 'rock', seed: 20261229, sizeM: 2, values: { ...ROCK_VALUES } } },
  {
    id: 'bark-grown',
    body: {
      generator: 'bark',
      seed: 20261229,
      sizeM: 1,
      values: { barkColor: '#6b4f32', crackColor: '#241a10', girthM: 0.8, crackShare: 0.5, smoothSpecies: 0 },
    },
  },
  {
    id: 'ground-grown',
    body: {
      generator: 'ground',
      seed: 20261229,
      sizeM: 2,
      values: { bedColor: '#7a6a4f', pieceColor: '#9c8a6a', grainSizeM: 0.02, coverShare: 0.3, rotShare: 0.1 },
    },
  },
  {
    id: 'masonry-grown',
    body: {
      generator: 'masonry',
      seed: 20261229,
      sizeM: 2,
      values: {
        stoneColor: '#9a938a',
        jointColor: '#57534e',
        fillingColor: '#7c766d',
        courseWidthM: 0.6,
        courseHeightM: 0.25,
        widthSpread: 0.4,
        stoneShare: 0.8,
        wear: 0.3,
      },
    },
  },
]
const MAPS3 = ['albedo', 'normal', 'orm'] as const
const SIZE_PX = 256

/** The tile bound of a decoded map: the largest step over the border against the largest step inside. */
function tileStep(img: { width: number; height: number; channels: number; data: Uint8Array }): { border: number; inside: number } {
  const { width: w, height: h, channels: c, data } = img
  const at = (x: number, y: number, k: number) => data[(y * w + x) * c + k]
  let inside = 0
  let border = 0
  for (let y = 0; y < h; y++) for (let x = 0; x < w - 1; x++) for (let k = 0; k < c; k++) inside = Math.max(inside, Math.abs(at(x + 1, y, k) - at(x, y, k)))
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w; x++) for (let k = 0; k < c; k++) inside = Math.max(inside, Math.abs(at(x, y + 1, k) - at(x, y, k)))
  for (let y = 0; y < h; y++) for (let k = 0; k < c; k++) border = Math.max(border, Math.abs(at(0, y, k) - at(w - 1, y, k)))
  for (let x = 0; x < w; x++) for (let k = 0; k < c; k++) border = Math.max(border, Math.abs(at(x, 0, k) - at(x, h - 1, k)))
  return { border, inside }
}

describe('CITY-KIT-R026.7 grown maps', () => {
  it('two_growths_give_the_pinned_maps_that_tile', async () => {
    const root = fixtureRoot(
      GENERATORS.map((g) => ({ id: g.id, recipe: `${g.id}.recipe.json`, viewClass: 'near' })),
      Object.fromEntries(GENERATORS.map((g) => [`${g.id}.recipe.json`, g.body])),
    )
    const manifestPath = join(root, 'kit', 'material-maps.json')
    writeFileSync(manifestPath, `${JSON.stringify({ version: 1, release: null, maps: [] })}\n`)
    // A grown map is never fetched or uploaded: a request here fails the test.
    const noRequests = (() => {
      throw new Error('a grown map is never fetched')
    }) as never

    // The first growth has no pin to answer to: it writes the three maps.
    const first = await fetchMaterialMaps({
      root,
      out: mkdtempSync(join(tmpdir(), 'grown-a-')),
      ids: GENERATORS.map((g) => g.id),
      sizePx: SIZE_PX,
      fetchImpl: noRequests,
    })
    const pins: { id: string; map: string; file: string; grown: boolean; sha256: string; bytes: number }[] = []
    for (const g of GENERATORS)
      for (const map of MAPS3) {
        const bytes = readFileSync(first[g.id][map])
        pins.push({ id: g.id, map, file: `${g.id}_${map}.png`, grown: true, sha256: sha(bytes), bytes: bytes.length })
      }
    writeFileSync(manifestPath, `${JSON.stringify({ version: 1, release: null, maps: pins })}\n`)

    // The second growth answers to the pin: equal digests, and no request.
    const second = await fetchMaterialMaps({
      root,
      out: mkdtempSync(join(tmpdir(), 'grown-b-')),
      ids: GENERATORS.map((g) => g.id),
      sizePx: SIZE_PX,
      fetchImpl: noRequests,
    })
    for (const p of pins) expect(sha(readFileSync(second[p.id][p.map]))).toBe(p.sha256)

    // The red channel is the sky share of the height: darker in a crack
    // than on a face. The cracks are the lowest quarter of the surface.
    const grown = growMaterials({
      root,
      out: mkdtempSync(join(tmpdir(), 'grown-c-')),
      sizePx: SIZE_PX,
      recipes: [join(root, 'kit', 'materials', 'bark-grown.recipe.json')],
      manifestPath,
    })
    const bark = grown['bark-grown']
    expect(bark.sizePx).toBe(SIZE_PX)
    const bin = readFileSync(join(bark.dir, 'grown.bin'))
    const height: number[] = []
    for (let i = 0; i < SIZE_PX * SIZE_PX; i++) height.push(bin.readFloatLE(i * 4))
    const orm = decodePng(readFileSync(bark.files.orm))
    const order = height.map((h, i) => [h, i] as const).sort((a, b) => a[0] - b[0])
    const quarter = Math.floor(order.length / 4)
    const meanRed = (sel: readonly (readonly [number, number])[]) => sel.reduce((s, [, i]) => s + orm.data[i * orm.channels], 0) / sel.length
    expect(meanRed(order.slice(0, quarter))).toBeLessThan(meanRed(order.slice(-quarter)))

    // The maps tile: the step over the border is no larger than the
    // largest step inside the map.
    for (const g of GENERATORS)
      for (const map of MAPS3) {
        const img = decodePng(readFileSync(second[g.id][map]))
        expect(img.width).toBe(SIZE_PX)
        expect(img.height).toBe(SIZE_PX)
        const { border, inside } = tileStep(img)
        expect(border, `${g.id} ${map} tiles`).toBeLessThanOrEqual(inside)
      }

    // A recipe with one changed number refuses MATERIAL_MAP_DIGEST until
    // it is pinned: the stale pin refuses, the new pin accepts.
    const rockPath = join(root, 'kit', 'materials', 'rock-grown.recipe.json')
    const rockRecipe = JSON.parse(readFileSync(rockPath, 'utf8'))
    rockRecipe.values.weathering = 0.56
    writeFileSync(rockPath, JSON.stringify(rockRecipe))
    refusal(() => growMaterials({ root, out: mkdtempSync(join(tmpdir(), 'grown-d-')), sizePx: SIZE_PX, recipes: [rockPath], manifestPath }), 'MATERIAL_MAP_DIGEST', {
      id: 'rock-grown',
    })
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
    manifest.maps = manifest.maps.filter((p: { id: string }) => p.id !== 'rock-grown')
    writeFileSync(manifestPath, `${JSON.stringify(manifest)}\n`)
    const regrown = growMaterials({ root, out: mkdtempSync(join(tmpdir(), 'grown-e-')), sizePx: SIZE_PX, recipes: [rockPath], manifestPath })
    for (const map of MAPS3)
      manifest.maps.push({
        id: 'rock-grown',
        map,
        file: `rock-grown_${map}.png`,
        grown: true,
        sha256: regrown['rock-grown'].digests[map],
        bytes: readFileSync(regrown['rock-grown'].files[map]).length,
      })
    writeFileSync(manifestPath, `${JSON.stringify(manifest)}\n`)
    const repinned = growMaterials({ root, out: mkdtempSync(join(tmpdir(), 'grown-f-')), sizePx: SIZE_PX, recipes: [rockPath], manifestPath })
    expect(repinned['rock-grown'].digests).toEqual(regrown['rock-grown'].digests)
  })
})
