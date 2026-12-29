#!/usr/bin/env node
/**
 * `pnpm run kit:build`: build the kit headless with the pinned Blender (CITY-KIT-R008).
 *
 *   node scripts/kit-build.mjs [--out build/kit] [--families all|id,id] [--blender <path>]
 *
 * Per family the steps run in a fixed order and each reads only the previous
 * step's output in `build/kit/` (CITY-KIT-R022.4): export, lod, meshlets,
 * compress, then catalog. `KitBuildMachine` records the run in `build-report.json`.
 */
// spec: CITY-KIT-R008
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { ROOT, cacheDir, fetchPinned, sha256Of } from './kit-tools.mjs'
import { KitBuildMachine } from '../kit/buildMachine.mjs'
import { canonicalize } from '../kit/canonical.mjs'
import { compressGlb } from '../kit/compress.mjs'
import { repairSource } from '../kit/repair.mjs'
import { buildLods, lod0Info } from '../kit/lod.mjs'
import { encodeMaterials, readMaps, toktxBinary } from '../kit/materials.mjs'
import { buildMeshlets } from '../kit/meshlets.mjs'
import { buildCivilians } from '../kit/civilians.mjs'
import { fetchMaterialMaps } from './kit-materials.mjs'
import { fetchImportedAssets } from './kit-import.mjs'

export { ROOT, cacheDir, sha256Of, fetchPinned }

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

/**
 * Fetch the pinned sources (CITY-KIT-R018) and place each one that names a kit path in the kit. A GLB goes through
 * `repairSource` (skin weights and skinned node placement) so it passes the validator; any other file is copied.
 * Returns the ids that were placed.
 */
export async function placeSources(out, sourcesJson = join(ROOT, 'kit', 'sources.json')) {
  const sources = JSON.parse(readFileSync(sourcesJson, 'utf8')).sources.filter((s) => s.kit)
  if (sources.length === 0) return []
  const dest = join(ROOT, 'build', 'sources')
  const r = spawnSync('python3', ['-I', join(ROOT, 'kit', 'fetch_sources.py'), dest], { encoding: 'utf8', env: { ...process.env, KIT_SOURCES_JSON: sourcesJson } })
  if (r.status !== 0) throw new Error(`${(r.stderr.match(/SOURCE_[A-Z_]+/) ?? ['KIT_SOURCES_FAILED'])[0]}: ${r.stderr.slice(-500)}`)
  for (const s of sources) {
    mkdirSync(dirname(join(out, s.kit)), { recursive: true })
    if (s.kit.endsWith('.glb')) writeFileSync(join(out, s.kit), await repairSource(readFileSync(join(dest, s.file))))
    else copyFileSync(join(dest, s.file), join(out, s.kit))
  }
  return sources.map((s) => s.id)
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
      report.families[f.id] = { category: f.category, file: f.file, steps: ['export'], ...(f.material ? { material: f.material } : {}), sockets: f.sockets ?? [], bevel: f.bevel ?? null }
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
    const bound = [...new Set(built.map((f) => f.material).filter(Boolean))]
    if (bound.length) encodeMaterials(await toktxBinary(), out, await fetchMaterialMaps({ out, machine, ids: bound }))
    for (const f of built) {
      const path = join(out, f.file)
      const maps = f.material ? readMaps(out, f.material) : null
      writeFileSync(path, await compressGlb(readFileSync(path), { keepVertexOrder: report.families[f.id].meshlets !== null, maps }))
      report.families[f.id].steps.push('compress')
    }
    report.sources = await placeSources(out)
    if (families === 'all') report.generated = await buildCivilians(out) // CITY-WORLD-R049: the pack is a kit output, not a family
    // spec: CITY-KIT-R029
    // The imported CC0 assets fetch by their url with their sha256 and
    // bytes before the catalogue step, and make no request for a file
    // already present with the right digest; they are kit outputs, not
    // families.
    const imported = await fetchImportedAssets({ out, machine })
    report.generated = [...(report.generated ?? []), ...imported]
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
