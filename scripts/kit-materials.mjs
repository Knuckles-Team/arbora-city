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
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { KitBuildMachine } from '../kit/buildMachine.mjs'
import { KitError } from '../kit/lod.mjs'
import { pngSize } from '../kit/png.mjs'
import { fetchPinned, ROOT, sha256Of } from './kit-tools.mjs'

export const MAPS = ['albedo', 'normal', 'orm']
const SIZES = [512, 1024]

/** Read and check `kit/materials/materials.json` under `root`; refuse `BAD_ARGUMENT`. */
export function loadMaterials(root = ROOT) {
  const style = JSON.parse(readFileSync(join(root, 'kit', 'style', 'style.json'), 'utf8'))
  const { materials } = JSON.parse(readFileSync(join(root, 'kit', 'materials', 'materials.json'), 'utf8'))
  for (const m of materials) {
    if (!SIZES.includes(m.sizePx)) throw new KitError('BAD_ARGUMENT', { id: m.id, sizePx: m.sizePx })
    if (!style.materialClasses[m.materialClass]) throw new KitError('BAD_ARGUMENT', { id: m.id, materialClass: m.materialClass })
    if (!existsSync(join(root, 'kit', 'materials', m.ptex))) throw new KitError('BAD_ARGUMENT', { id: m.id, ptex: m.ptex })
  }
  const cap = style.budgets.materials
  const mib = textureMiB(materials)
  if (materials.length > cap.maxMaterials || mib > cap.textureMiB.laptop) throw new KitError('BAD_ARGUMENT', { count: materials.length, textureMiB: mib, cap })
  return materials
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
 * It never renders. Refusals (each sends `Fail`): `MATERIAL_MAPS_UNPINNED` { id }, `MATERIAL_MAP_MISSING` { id, map, url },
 * `MATERIAL_MAP_DIGEST` { id, map, expected, actual }, `MATERIAL_SIZE_MISMATCH` { id, map, width, height }.
 * Returns `{ <id>: { albedo, normal, orm } }` of files under `<out>/materials/raw/<id>/`.
 */
export async function fetchMaterialMaps({ root = ROOT, out, machine = new KitBuildMachine(), ids, fetchImpl = fetch, manifestPath = join(root, 'kit', 'material-maps.json') } = {}) {
  const fail = (code, detail) => {
    if (machine.state === 'Building') machine.send('Fail', { code, ...detail })
    throw new KitError(code, detail)
  }
  if (machine.state === 'Pending') machine.send('Start')
  const pinned = JSON.parse(readFileSync(manifestPath, 'utf8')).maps
  const result = {}
  for (const m of loadMaterials(root).filter((x) => !ids || ids.includes(x.id))) {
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
