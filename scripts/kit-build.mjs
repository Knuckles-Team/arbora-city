#!/usr/bin/env node
/**
 * `pnpm run kit:build`: build the kit headless with the pinned Blender (CITY-KIT-R008).
 *
 *   node scripts/kit-build.mjs [--out build/kit] [--families all|id,id] [--blender <path>]
 *
 * Per family the steps run in a fixed order and each reads only the previous
 * step's output in `build/kit/` (CITY-KIT-R022.4): export, lod, meshlets,
 * compress, catalog. `KitBuildMachine` records the run in `build-report.json`.
 */
// spec: CITY-KIT-R008
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { KitBuildMachine } from '../kit/buildMachine.mjs'
import { canonicalize } from '../kit/canonical.mjs'
import { compressGlb } from '../kit/compress.mjs'
import { buildLods, lod0Info } from '../kit/lod.mjs'
import { buildMeshlets } from '../kit/meshlets.mjs'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

/** The cache directory for downloaded authoring tools (outside the repository). */
export function cacheDir() {
  return process.env.KIT_TOOLS_CACHE ?? join(process.env.XDG_CACHE_HOME ?? join(homedir(), '.cache'), 'arbora-city-kit')
}

export const sha256Of = (buf) => createHash('sha256').update(buf).digest('hex')

/**
 * Download `lock.url` into the cache, check `lock.sha256`, and return the archive path.
 * Refuses `TOOL_DIGEST` { url, expected, actual } when the digest differs.
 */
export async function fetchPinned(lock, name, fetchImpl = fetch) {
  const dir = join(cacheDir(), name)
  mkdirSync(dir, { recursive: true })
  const file = join(dir, lock.url.split('/').pop())
  if (!existsSync(file)) {
    const res = await fetchImpl(lock.url)
    if (!res.ok) throw new Error(`TOOL_DOWNLOAD: ${lock.url} answered ${res.status}`)
    writeFileSync(file, Buffer.from(await res.arrayBuffer()))
  }
  const actual = sha256Of(readFileSync(file))
  if (actual !== lock.sha256) {
    rmSync(file)
    throw Object.assign(new Error(`TOOL_DIGEST: ${lock.url} expected ${lock.sha256} got ${actual}`), { code: 'TOOL_DIGEST' })
  }
  return file
}

/** Path to the pinned Blender executable, downloaded and unpacked on first use. */
export async function blenderBinary(override) {
  if (override ?? process.env.KIT_BLENDER) return override ?? process.env.KIT_BLENDER
  const lock = JSON.parse(readFileSync(join(ROOT, 'kit', 'blender.lock.json'), 'utf8'))
  const archive = await fetchPinned(lock, `blender-${lock.version}`)
  const dir = join(dirname(archive), 'unpacked')
  const bin = join(dir, `blender-${lock.version}-linux-x64`, 'blender')
  if (!existsSync(bin)) {
    mkdirSync(dir, { recursive: true })
    const r = spawnSync('tar', ['-xJf', archive, '-C', dir], { stdio: 'inherit' })
    if (r.status !== 0) throw new Error('TOOL_UNPACK: tar failed on the Blender archive')
  }
  return bin
}

/** Every `.glb` under `dir` as sorted relative paths. */
export function glbFiles(dir, base = dir) {
  return readdirSync(dir)
    .sort()
    .flatMap((n) => {
      const p = join(dir, n)
      return statSync(p).isDirectory() ? glbFiles(p, base) : n.endsWith('.glb') ? [p.slice(base.length + 1)] : []
    })
}

/** Run the headless export and return the families it built. */
export function exportFamilies(blender, out, families) {
  const r = spawnSync(
    blender,
    ['--background', '--factory-startup', '--python', join(ROOT, 'kit', 'build.py'), '--', '--out', out, '--families', families],
    { encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, PYTHONHASHSEED: '0' } },
  )
  const line = r.stdout.split('\n').find((l) => l.startsWith('KIT_BUILD_REPORT '))
  if (r.status !== 0 || !line) throw new Error(`KIT_EXPORT_FAILED: blender exited ${r.status}\n${r.stdout.slice(-2000)}${r.stderr.slice(-2000)}`)
  return JSON.parse(line.slice('KIT_BUILD_REPORT '.length))
}

/**
 * Build the kit. `steps` replaces the per-family steps that follow the export, for tests.
 * Returns the report; the machine ends `Passed` or `Failed`.
 */
export async function runKitBuild({ out, families = 'all', blender, style = JSON.parse(readFileSync(join(ROOT, 'kit', 'style', 'style.json'), 'utf8')) }) {
  const machine = new KitBuildMachine()
  const report = { state: 'Pending', families: {}, steps: [] }
  const save = () => {
    report.state = machine.state
    if (machine.failure) report.failure = machine.failure
    writeFileSync(join(out, 'build-report.json'), `${JSON.stringify(report, null, 2)}\n`)
  }
  mkdirSync(out, { recursive: true })
  machine.send('Start')
  try {
    report.steps.push('export')
    const built = exportFamilies(await blenderBinary(blender), out, families)
    for (const f of built) {
      report.families[f.id] = { category: f.category, file: f.file, steps: ['export'] }
      const path = join(out, f.file)
      writeFileSync(path, await canonicalize(readFileSync(path)))
    }
    report.steps.push('lod', 'meshlets')
    for (const f of built) {
      const path = join(out, f.file)
      const fam = { id: f.id, category: f.category }
      let glb = readFileSync(path)
      Object.assign(report.families[f.id], await lod0Info(glb, f.id))
      if (style.budgets[f.category]) {
        const lod = await buildLods(glb, fam, style, machine)
        glb = Buffer.from(lod.glb)
        writeFileSync(path, glb)
        report.families[f.id].lod = lod.report
        report.families[f.id].triangles = [report.families[f.id].triangles[0], ...lod.report.map((r) => r.triangles)]
      }
      report.families[f.id].steps.push('lod')
      report.families[f.id].meshlets = await buildMeshlets(glb, fam, style, out)
      report.families[f.id].steps.push('meshlets')
    }
    report.steps.push('compress')
    for (const f of built) {
      const path = join(out, f.file)
      writeFileSync(path, await compressGlb(readFileSync(path), { keepVertexOrder: report.families[f.id].meshlets !== null }))
      report.families[f.id].steps.push('compress')
    }
    report.steps.push('catalog')
    save()
    const cat = spawnSync('python3', ['-I', join(ROOT, 'kit', 'catalog.py'), out], { encoding: 'utf8' })
    if (cat.status !== 0) throw new Error(`KIT_CATALOG_FAILED: ${cat.stderr.slice(-1000)}`)
    for (const f of built) report.families[f.id].steps.push('catalog')
    machine.send('Validate')
    machine.send('Pass')
  } catch (e) {
    if (machine.state !== 'Failed') machine.send('Fail', { code: e.code ?? 'KIT_BUILD_FAILED', message: String(e.message).slice(0, 500) })
    save()
    throw e
  }
  save()
  return report
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { out: { type: 'string', default: 'build/kit' }, families: { type: 'string', default: 'all' }, blender: { type: 'string' } } })
  runKitBuild({ out: resolve(ROOT, values.out), families: values.families, blender: values.blender })
    .then((r) => console.log(`kit:build ${r.state}: ${Object.keys(r.families).length} families`))
    .catch((e) => {
      console.error(e.message)
      process.exit(1)
    })
}
