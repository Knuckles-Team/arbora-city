// spec: CITY-KIT-R026.1
/**
 * @file grownMaterials.test.ts
 * @description CITY-KIT-R026.1 — a catalog material names one source, a
 * graph or a growth recipe: readMaterialCatalog is the one reader of the
 * catalog, an entry holds either ptex or recipe and never both, a recipe
 * names one of the four generators with a real tile size and the closed
 * value table, and every entry holds one view class. The cap counts both
 * kinds of source.
 */
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { KitError } from '../../kit/lod.mjs'
import { loadMaterials, readMaterialCatalog, type RecipeMaterialEntry } from '../../scripts/kit-materials.mjs'
import { REPO_ROOT } from '../support/kit'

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
