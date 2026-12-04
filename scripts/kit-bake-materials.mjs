#!/usr/bin/env node
/**
 * `pnpm run kit:bake-materials -- --release kit-materials-<n> [--no-upload]`: the maintainer command that renders the
 * material graphs and pins the result (CITY-KIT-R023.7).
 *
 * It needs a GPU host: the pinned Material Maker cannot render under Mesa software rendering (see the research of
 * `specs/kit/research.md`), so it refuses `MATERIAL_BAKE_NO_GPU` when no window system, no render node or a forced
 * software renderer is found. It bakes every catalog material with the pinned tool, copies the maps to
 * `build/kit-bake/<id>_<map>.png`, writes `kit/material-maps.json` with each map's `{ id, map, file, url, sha256, bytes }`
 * and uploads the files with `gh release create <release>` to the repository's releases. Commit the manifest afterwards.
 */
// spec: CITY-KIT-R023.7
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { assertGpuRenderer, bakeMaterials, loadMaterials, MAPS, materialMakerBinary } from './kit-materials.mjs'
import { ROOT, sha256Of } from './kit-tools.mjs'

const REPO = 'Knuckles-Team/arbora-city'

/** Bake the catalog on this host and return the manifest; `bake` is replaced by tests. */
export async function bakeAndPin({ root = ROOT, release, work = join(root, 'build', 'kit-bake'), bake = bakeMaterials, gpu = assertGpuRenderer } = {}) {
  gpu()
  rmSync(work, { recursive: true, force: true })
  mkdirSync(work, { recursive: true })
  const baked = await bake({ root, out: work, bin: await materialMakerBinary(root), runOptions: { software: false } })
  const maps = []
  for (const m of loadMaterials(root)) {
    for (const map of MAPS) {
      const bytes = readFileSync(baked[m.id][map])
      const file = `${m.id}_${map}.png`
      copyFileSync(baked[m.id][map], join(work, file))
      maps.push({ id: m.id, map, file, url: `https://github.com/${REPO}/releases/download/${release}/${file}`, sha256: sha256Of(bytes), bytes: bytes.length })
    }
  }
  return { version: 1, release, maps }
}

/** pnpm 10 passes the `--` of `pnpm run kit:bake-materials -- --release x` through to the script; accept and ignore a leading one. */
export function bakeArgs(argv) {
  const args = argv[0] === '--' ? argv.slice(1) : argv
  return parseArgs({ args, options: { release: { type: 'string' }, 'no-upload': { type: 'boolean', default: false } } }).values
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const values = bakeArgs(process.argv.slice(2))
  if (!values.release) {
    console.error('BAD_ARGUMENT: --release kit-materials-<n> is required')
    process.exit(1)
  }
  bakeAndPin({ release: values.release })
    .then((manifest) => {
      writeFileSync(join(ROOT, 'kit', 'material-maps.json'), `${JSON.stringify(manifest, null, 2)}\n`)
      if (!values['no-upload']) {
        const files = manifest.maps.map((e) => join(ROOT, 'build', 'kit-bake', e.file))
        const r = spawnSync('gh', ['release', 'create', values.release, ...files, '--repo', REPO, '--title', values.release, '--notes', 'Baked material maps pinned by kit/material-maps.json'], { stdio: 'inherit' })
        if (r.status !== 0) throw new Error('MATERIAL_UPLOAD_FAILED: gh release create failed')
      }
      console.log(`kit:bake-materials pinned ${manifest.maps.length} maps in ${values.release}; commit kit/material-maps.json`)
    })
    .catch((e) => {
      console.error(e.code ? `${e.code}: ${JSON.stringify(e.detail ?? {})}` : e.message)
      process.exit(1)
    })
}
