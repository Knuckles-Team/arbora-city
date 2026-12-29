#!/usr/bin/env node
/**
 * Grow the material maps with our own engine (CITY-KIT-R026.2).
 *
 *   node scripts/kit-grow-materials.mjs [--out build/kit-grow] [--size 1024]
 *
 * The caller chain: `growMaterials` here -> `planet-engine/tools/grow`
 * (the command line of the grow crate) -> `grow(recipe, sizePx)` in
 * `planet-engine/src/grow/mod.rs`. One recipe per committed
 * `kit/materials/<id>.recipe.json`, one grown map set per recipe:
 * height, albedo, normal, roughness and occlusion, equal bytes on every
 * host. A recipe that never ends refuses `MATERIAL_GROW_TIMEOUT`: the
 * engine's own relaxation refuses it, and the tool ends the growth after
 * 60 s should the engine ever run long.
 */
// spec: CITY-KIT-R026.2
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { KitError } from '../kit/lod.mjs'
import { ROOT } from './kit-tools.mjs'

const TOOL_DIR = join(ROOT, 'planet-engine', 'tools', 'grow')
const TOOL_BIN = join(TOOL_DIR, 'target', 'release', 'kit-grow')

/** Build the tool once: the command line of the grow crate. */
function ensureTool() {
  if (existsSync(TOOL_BIN)) return
  const build = spawnSync('cargo', ['build', '--locked', '--release'], { cwd: TOOL_DIR, stdio: 'inherit' })
  if (build.status !== 0) throw new KitError('KIT_GROW_TOOL_BUILD_FAILED', { status: build.status })
}

/** The committed recipes of the kit, one per material that grows. */
export function growRecipes(materialsDir = join(ROOT, 'kit', 'materials')) {
  return readdirSync(materialsDir)
    .filter((name) => name.endsWith('.recipe.json'))
    .map((name) => join(materialsDir, name))
    .sort()
}

/**
 * Grow every committed recipe: one material at a time, each its own
 * `grown.bin` and `manifest.json` under `out`, the digests collected in
 * `grown-manifest.json`. Returns the per-material records.
 */
export function growMaterials({ out = 'build/kit-grow', sizePx = 1024, recipes = growRecipes() } = {}) {
  ensureTool()
  const outDir = resolve(ROOT, out)
  mkdirSync(outDir, { recursive: true })
  const grown = {}
  for (const recipe of recipes) {
    const id = basename(recipe, '.recipe.json')
    const dir = join(outDir, id)
    mkdirSync(dir, { recursive: true })
    const run = spawnSync(TOOL_BIN, [recipe, dir, String(sizePx)], { encoding: 'utf8' })
    if (run.status !== 0) {
      const message = (run.stderr || run.stdout || '').trim()
      // The tool refuses a recipe that never ends with MATERIAL_GROW_TIMEOUT
      // and a malformed recipe with MATERIAL_RECIPE_INVALID.
      const code = message.startsWith('MATERIAL_GROW_TIMEOUT')
        ? 'MATERIAL_GROW_TIMEOUT'
        : message.startsWith('MATERIAL_RECIPE_INVALID')
          ? 'MATERIAL_RECIPE_INVALID'
          : 'KIT_GROW_FAILED'
      throw new KitError(code, { id, message })
    }
    const digest = run.stdout.trim()
    const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'))
    grown[id] = { ...manifest, digest, dir }
  }
  writeFileSync(join(outDir, 'grown-manifest.json'), `${JSON.stringify({ sizePx, materials: grown }, null, 2)}\n`)
  return grown
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({
    options: {
      out: { type: 'string', default: 'build/kit-grow' },
      size: { type: 'string', default: '1024' },
    },
  })
  try {
    const grown = growMaterials({ out: values.out, sizePx: Number(values.size) })
    console.log(`kit:grow grown ${Object.keys(grown).length} materials`)
  } catch (e) {
    console.error(e.message)
    process.exit(1)
  }
}
