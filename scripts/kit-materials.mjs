#!/usr/bin/env node
/**
 * Material maps (CITY-KIT-R023.1, R023.2, R023.4, R023.7).
 *
 *   node scripts/kit-materials.mjs [--out build/kit]    fetch and verify the pinned maps, as `kit:build` does
 *   pnpm run kit:bake-materials                         re-render the graphs on a GPU host (scripts/kit-bake-materials.mjs)
 *
 * The bake runs `material_maker --export-material --target Godot --size <sizePx> -o <out>/materials/raw/<id>/ kit/materials/<id>.ptex`
 * on a real GPU renderer (`software: false`). The pinned tool writes its maps and then keeps running, so the bake waits for the
 * three maps to settle and ends the tool by its recorded process id. `kit:build` never bakes.
 */
// spec: CITY-KIT-R023.1
// spec: CITY-KIT-R023.2
// spec: CITY-KIT-R023.4
// spec: CITY-KIT-R026.7
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { KitBuildMachine } from '../kit/buildMachine.mjs'
import { KitError } from '../kit/lod.mjs'
import { pngSize } from '../kit/png.mjs'
import { growMaterials } from './kit-grow-materials.mjs'
import { fetchPinned, ROOT, sha256Of } from './kit-tools.mjs'

export const MAPS = ['albedo', 'normal', 'orm']
const SIZES = [512, 1024]

// spec: CITY-KIT-R026.1 -- the closed recipe value table. A bound of
// 'color' is a #rrggbb string; a [min, max] pair is an inclusive number
// range, a third element demanding a whole number. The names follow the
// behaviour rows CITY-KIT-R026.3 to CITY-KIT-R026.6 and the fit of
// CITY-KIT-R026.9, which changes numbers only among them: the grow of
// CITY-KIT-R026.2 consumes exactly these names.
export const GENERATOR_VALUES = {
  rock: {
    baseColor: 'color',
    jointColor: 'color',
    stainColor: 'color',
    jointDirectionDeg: [0, 180],
    jointSpacingM: [0.2, 8],
    jointSpreadDeg: [0, 90],
    weathering: [0, 1],
  },
  bark: {
    barkColor: 'color',
    crackColor: 'color',
    girthM: [0.05, 2],
    crackShare: [0, 1],
    smoothSpecies: [0, 1, true],
  },
  ground: {
    bedColor: 'color',
    pieceColor: 'color',
    grainSizeM: [0.001, 0.5],
    coverShare: [0, 1],
    rotShare: [0, 1],
  },
  masonry: {
    stoneColor: 'color',
    jointColor: 'color',
    fillingColor: 'color',
    courseWidthM: [0.1, 4],
    courseHeightM: [0.05, 1],
    widthSpread: [0, 1],
    stoneShare: [0, 1],
    wear: [0, 1],
  },
}
export const VIEW_CLASSES = ['near', 'far']
const GENERATORS = Object.keys(GENERATOR_VALUES)

/**
 * Read and check `kit/materials/materials.json` under `root`: the one
 * reader of the catalog (CITY-KIT-R026.1). Every entry names one source —
 * `ptex` or `recipe`, never both and never none — and holds one view class.
 * A recipe entry points at `kit/materials/<id>.recipe.json`,
 * `{ generator, seed, sizeM, values }`, with the closed value table above.
 * Refusals: `MATERIAL_SOURCE_AMBIGUOUS` { id, sources }, `MATERIAL_RECIPE_INVALID`
 * { id, field } and the `BAD_ARGUMENT` checks of CITY-KIT-R023.1.
 */
export function readMaterialCatalog(root = ROOT) {
  const style = JSON.parse(readFileSync(join(root, 'kit', 'style', 'style.json'), 'utf8'))
  const { materials } = JSON.parse(readFileSync(join(root, 'kit', 'materials', 'materials.json'), 'utf8'))
  for (const m of materials) {
    const sources = []
    if (m.ptex !== undefined && m.ptex !== null) sources.push('ptex')
    if (m.recipe !== undefined && m.recipe !== null) sources.push('recipe')
    if (sources.length !== 1) throw new KitError('MATERIAL_SOURCE_AMBIGUOUS', { id: m.id, sources })
    if (sources[0] === 'recipe') {
      if (!VIEW_CLASSES.includes(m.viewClass)) throw new KitError('MATERIAL_RECIPE_INVALID', { id: m.id, field: 'viewClass' })
      if (m.groundClass !== undefined && (typeof m.groundClass !== 'string' || !m.groundClass))
        throw new KitError('MATERIAL_RECIPE_INVALID', { id: m.id, field: 'groundClass' })
      if (!existsSync(join(root, 'kit', 'materials', m.recipe))) throw new KitError('BAD_ARGUMENT', { id: m.id, recipe: m.recipe })
      const r = JSON.parse(readFileSync(join(root, 'kit', 'materials', m.recipe), 'utf8'))
      if (!GENERATORS.includes(r.generator)) throw new KitError('MATERIAL_RECIPE_INVALID', { id: m.id, field: 'generator' })
      if (typeof r.sizeM !== 'number' || !Number.isFinite(r.sizeM) || r.sizeM < 0.5 || r.sizeM > 4)
        throw new KitError('MATERIAL_RECIPE_INVALID', { id: m.id, field: 'sizeM' })
      if (typeof r.seed !== 'number' || !Number.isFinite(r.seed))
        throw new KitError('MATERIAL_RECIPE_INVALID', { id: m.id, field: 'seed' })
      const table = GENERATOR_VALUES[r.generator]
      const values = r.values ?? {}
      for (const name of Object.keys(table)) {
        if (!(name in values)) throw new KitError('MATERIAL_RECIPE_INVALID', { id: m.id, field: name })
      }
      for (const [name, v] of Object.entries(values)) {
        if (!(name in table)) throw new KitError('MATERIAL_RECIPE_INVALID', { id: m.id, field: name })
        const bound = table[name]
        if (bound === 'color') {
          if (typeof v !== 'string' || !/^#[0-9a-f]{6}$/.test(v)) throw new KitError('MATERIAL_RECIPE_INVALID', { id: m.id, field: name })
        } else if (
          typeof v !== 'number' ||
          !Number.isFinite(v) ||
          v < bound[0] ||
          v > bound[1] ||
          (bound[2] === true && !Number.isInteger(v))
        )
          throw new KitError('MATERIAL_RECIPE_INVALID', { id: m.id, field: name })
      }
    } else {
      if (!SIZES.includes(m.sizePx)) throw new KitError('BAD_ARGUMENT', { id: m.id, sizePx: m.sizePx })
      if (!style.materialClasses[m.materialClass]) throw new KitError('BAD_ARGUMENT', { id: m.id, materialClass: m.materialClass })
      if (!existsSync(join(root, 'kit', 'materials', m.ptex))) throw new KitError('BAD_ARGUMENT', { id: m.id, ptex: m.ptex })
      if (m.viewClass !== undefined && !VIEW_CLASSES.includes(m.viewClass))
        throw new KitError('BAD_ARGUMENT', { id: m.id, field: 'viewClass' })
    }
  }
  // The cap counts both kinds of source: maxMaterials every entry, the
  // texture-MiB sum the fetched ptex maps only — a grown entry has no
  // pinned maps until CITY-KIT-R026.7 pins them.
  const cap = style.budgets.materials
  const mib = textureMiB(materials.filter((m) => m.ptex !== undefined))
  if (materials.length > cap.maxMaterials || mib > cap.textureMiB.laptop)
    throw new KitError('BAD_ARGUMENT', { count: materials.length, textureMiB: mib, cap })
  return materials
}

/** The ptex catalog (CITY-KIT-R023.1): readMaterialCatalog serves the
 * fetched graphs only — the fetch and bake paths never grow a recipe. */
export function loadMaterials(root = ROOT) {
  return readMaterialCatalog(root).filter((m) => m.ptex !== undefined)
}

/** GPU texture memory of the catalog at `laptop`: three 1 byte per pixel maps with mips (4/3). */
export function textureMiB(materials) {
  return materials.reduce((sum, m) => sum + (MAPS.length * m.sizePx * m.sizePx * (4 / 3)) / (1024 * 1024), 0)
}

/** The pinned Material Maker executable, downloaded and unpacked once. */
export async function materialMakerBinary(root = ROOT) {
  if (process.env.KIT_MATERIAL_MAKER) return process.env.KIT_MATERIAL_MAKER
  const lock = JSON.parse(readFileSync(join(root, 'kit', 'material-maker.lock.json'), 'utf8'))
  let archive
  try {
    archive = await fetchPinned(lock, `material-maker-${lock.version}-${lock.sha256.slice(0, 12)}`)
  } catch (e) {
    if (e.code === 'TOOL_DIGEST') throw new KitError('MATERIAL_TOOL_DIGEST', { url: lock.url, message: e.message })
    throw e
  }
  const dir = join(dirname(archive), 'unpacked')
  const bin = join(dir, `material_maker_${lock.version.replace('.', '_')}_linux`, 'material_maker.x86_64')
  if (!existsSync(bin)) {
    mkdirSync(dir, { recursive: true })
    if (spawnSync('tar', ['-xzf', archive, '-C', dir]).status !== 0) throw new Error('TOOL_UNPACK: tar failed on the Material Maker archive')
  }
  return bin
}

/** Our names for the files an export wrote, by suffix: `_albedo.png`, `_normal.png`, `_orm.png`. */
export function mapFiles(dir) {
  const found = {}
  for (const name of existsSync(dir) ? readdirSync(dir) : []) for (const m of MAPS) if (name.endsWith(`_${m}.png`)) found[m] = join(dir, name)
  return found
}

/**
 * Run the tool for one material and resolve when its three maps are written and stable.
 * `launch(cmd, args, env)` returns a child process; tests replace it.
 */
const defaultLaunch = (cmd, args, env) => spawn(cmd, args, { env, stdio: 'ignore' })

export async function runExport(bin, ptex, outDir, { launch = defaultLaunch, timeoutMs = 300_000, settleMs = 1500, sizePx = 1024, software = true } = {}) {
  rmSync(outDir, { recursive: true, force: true })
  mkdirSync(outDir, { recursive: true })
  const args = ['--export-material', '--target', 'Godot', '--size', String(sizePx), '-o', `${outDir}/`, ptex]
  const needsXvfb = software && !process.env.DISPLAY && spawnSync('which', ['xvfb-run']).status === 0
  const [cmd, full] = needsXvfb ? ['xvfb-run', ['-a', bin, ...args]] : [bin, args]
  const child = launch(cmd, full, software ? { ...process.env, LIBGL_ALWAYS_SOFTWARE: '1', LP_NUM_THREADS: '1' } : { ...process.env })
  const pid = child.pid
  let exited = false
  child.on?.('exit', () => {
    exited = true
  })
  const sizeOf = () => Object.values(mapFiles(outDir)).map((f) => statSync(f).size).join(',')
  const start = Date.now()
  let last = ''
  let stableSince = Date.now()
  try {
    for (;;) {
      await new Promise((r) => setTimeout(r, 250))
      const now = sizeOf()
      if (now !== last) {
        last = now
        stableSince = Date.now()
      }
      const done = Object.keys(mapFiles(outDir)).length === MAPS.length && Date.now() - stableSince >= settleMs
      if (done || (exited && Date.now() - stableSince >= settleMs) || Date.now() - start > timeoutMs) break
    }
  } finally {
    if (!exited && pid) {
      try {
        process.kill(pid, 'SIGKILL')
      } catch {
        // already gone
      }
    }
  }
  return mapFiles(outDir)
}

/**
 * Bake every catalog material into `<out>/materials/raw/<id>/` and check the maps.
 * Refusals (each sends `Fail`): `MATERIAL_TOOL_DIGEST`, `MATERIAL_EXPORT_INCOMPLETE` { id, missing },
 * `MATERIAL_SIZE_MISMATCH` { id, map, width, height }.
 */
export async function bakeMaterials({ root = ROOT, out, machine = new KitBuildMachine(), bin, runOptions, ids } = {}) {
  const fail = (code, detail) => {
    if (machine.state === 'Building') machine.send('Fail', { code, ...detail })
    throw new KitError(code, detail)
  }
  if (machine.state === 'Pending') machine.send('Start')
  const materials = loadMaterials(root).filter((m) => !ids || ids.includes(m.id))
  let tool = bin
  try {
    tool ??= await materialMakerBinary(root)
  } catch (e) {
    if (e instanceof KitError) fail(e.code, e.detail)
    throw e
  }
  const result = {}
  for (const m of materials) {
    const dir = join(out, 'materials', 'raw', m.id)
    const files = await runExport(tool, join(root, 'kit', 'materials', m.ptex), dir, { ...runOptions, sizePx: m.sizePx })
    const missing = MAPS.filter((k) => !files[k])
    if (missing.length) fail('MATERIAL_EXPORT_INCOMPLETE', { id: m.id, missing })
    for (const k of MAPS) {
      const size = pngSize(readFileSync(files[k]))
      if (!size || size.width !== m.sizePx || size.height !== m.sizePx) fail('MATERIAL_SIZE_MISMATCH', { id: m.id, map: k, width: size?.width, height: size?.height })
    }
    result[m.id] = files
  }
  return result
}

/**
 * The maps `kit:build` uses: fetched from the pinned `kit/material-maps.json` and verified by digest (CITY-KIT-R023.2).
 * It never renders. A requested recipe material grows on this host with our own engine instead (CITY-KIT-R026.7):
 * nothing is uploaded or downloaded, and the grown maps answer to their `grown: true` pin. Without `ids` the fetch
 * path serves the graphs only, as it always has. Refusals (each sends `Fail`): `MATERIAL_MAPS_UNPINNED` { id },
 * `MATERIAL_MAP_MISSING` { id, map, url }, `MATERIAL_MAP_DIGEST` { id, map, expected, actual },
 * `MATERIAL_SIZE_MISMATCH` { id, map, width, height }, and the refusals of `growMaterials`.
 * Returns `{ <id>: { albedo, normal, orm } }` of files under `<out>/materials/raw/<id>/`.
 */
export async function fetchMaterialMaps({ root = ROOT, out, machine = new KitBuildMachine(), ids, sizePx, fetchImpl = fetch, manifestPath = join(root, 'kit', 'material-maps.json') } = {}) {
  const fail = (code, detail) => {
    if (machine.state === 'Building') machine.send('Fail', { code, ...detail })
    throw new KitError(code, detail)
  }
  if (machine.state === 'Pending') machine.send('Start')
  const pinned = JSON.parse(readFileSync(manifestPath, 'utf8')).maps
  const result = {}
  // spec: CITY-KIT-R026.7 -- the build grows a bound recipe material with
  // our own engine on this host: the same three maps as a graph, through
  // the one encode path of CITY-KIT-R023.3, with no second path.
  const wanted = ids ? readMaterialCatalog(root).filter((x) => ids.includes(x.id)) : loadMaterials(root)
  for (const m of wanted) {
    if (m.recipe !== undefined) {
      const grown = growMaterials({ root, out, sizePx, recipes: [join(root, 'kit', 'materials', m.recipe)], manifestPath })
      result[m.id] = grown[m.id].files
      continue
    }
    const entries = pinned.filter((e) => e.id === m.id)
    if (entries.length === 0) fail('MATERIAL_MAPS_UNPINNED', { id: m.id })
    const dir = join(out, 'materials', 'raw', m.id)
    mkdirSync(dir, { recursive: true })
    const files = {}
    for (const map of MAPS) {
      const e = entries.find((x) => x.map === map)
      if (!e) fail('MATERIAL_MAPS_UNPINNED', { id: m.id, map })
      const file = join(dir, e.file)
      let bytes = existsSync(file) ? readFileSync(file) : null
      if (!bytes || sha256Of(bytes) !== e.sha256) {
        const res = await fetchImpl(e.url).catch(() => null)
        if (!res?.ok) fail('MATERIAL_MAP_MISSING', { id: m.id, map, url: e.url })
        bytes = Buffer.from(await res.arrayBuffer())
        if (bytes.length !== e.bytes || sha256Of(bytes) !== e.sha256) fail('MATERIAL_MAP_DIGEST', { id: m.id, map, expected: e.sha256, actual: sha256Of(bytes) })
        writeFileSync(file, bytes)
      }
      const size = pngSize(bytes)
      if (!size || size.width !== m.sizePx || size.height !== m.sizePx) fail('MATERIAL_SIZE_MISMATCH', { id: m.id, map, width: size?.width, height: size?.height })
      files[map] = file
    }
    result[m.id] = files
  }
  return result
}

/**
 * The bake needs a real GPU renderer: the pinned tool cannot render under Mesa software rendering (it segfaults on lavapipe
 * and the OpenGL path writes nothing). Refuses `MATERIAL_BAKE_NO_GPU` unless a window system is set, a DRM render node exists
 * and software rendering is not forced (CITY-KIT-R023.7).
 */
export function assertGpuRenderer(env = process.env, hasRenderNode = () => existsSync('/dev/dri') && readdirSync('/dev/dri').some((n) => n.startsWith('renderD'))) {
  const reasons = []
  if (!env.DISPLAY && !env.WAYLAND_DISPLAY) reasons.push('no DISPLAY or WAYLAND_DISPLAY')
  if (env.LIBGL_ALWAYS_SOFTWARE) reasons.push('LIBGL_ALWAYS_SOFTWARE is set')
  if (!hasRenderNode()) reasons.push('no /dev/dri render node')
  if (reasons.length) throw new KitError('MATERIAL_BAKE_NO_GPU', { reasons })
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { out: { type: 'string', default: 'build/kit' } } })
  fetchMaterialMaps({ out: resolve(ROOT, values.out) })
    .then((r) => console.log(`kit:materials fetched ${Object.keys(r).length} materials`))
    .catch((e) => {
      console.error(e.message)
      process.exit(1)
    })
}
