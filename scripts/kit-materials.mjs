#!/usr/bin/env node
/**
 * Bake every material graph to PNG maps with the pinned Material Maker (CITY-KIT-R023.1, R023.2, R023.4).
 *
 *   node scripts/kit-materials.mjs [--out build/kit]
 *
 * Runs `material_maker --export-material --target Godot --size <sizePx> -o build/kit/materials/raw/<id>/ kit/materials/<id>.ptex`
 * under `xvfb-run -a` (or the display already set in `DISPLAY`) with `LIBGL_ALWAYS_SOFTWARE=1` and
 * `LP_NUM_THREADS=1`. The pinned tool writes its maps and then keeps running, so the bake waits for the
 * three maps to settle and ends the tool by its recorded process id.
 */
// spec: CITY-KIT-R023.1
// spec: CITY-KIT-R023.2
// spec: CITY-KIT-R023.4
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { KitBuildMachine } from '../kit/buildMachine.mjs'
import { KitError } from '../kit/lod.mjs'
import { pngSize } from '../kit/png.mjs'
import { fetchPinned, ROOT } from './kit-tools.mjs'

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
    archive = await fetchPinned(lock, `material-maker-${lock.version}`)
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

export async function runExport(bin, ptex, outDir, { launch = defaultLaunch, timeoutMs = 300_000, settleMs = 1500, sizePx = 1024 } = {}) {
  rmSync(outDir, { recursive: true, force: true })
  mkdirSync(outDir, { recursive: true })
  const args = ['--export-material', '--target', 'Godot', '--size', String(sizePx), '-o', `${outDir}/`, ptex]
  const needsXvfb = !process.env.DISPLAY && spawnSync('which', ['xvfb-run']).status === 0
  const [cmd, full] = needsXvfb ? ['xvfb-run', ['-a', bin, ...args]] : [bin, args]
  const child = launch(cmd, full, { ...process.env, LIBGL_ALWAYS_SOFTWARE: '1', LP_NUM_THREADS: '1' })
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

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { out: { type: 'string', default: 'build/kit' } } })
  bakeMaterials({ out: resolve(ROOT, values.out) })
    .then((r) => console.log(`kit:materials baked ${Object.keys(r).length} materials`))
    .catch((e) => {
      console.error(e.message)
      process.exit(1)
    })
}
