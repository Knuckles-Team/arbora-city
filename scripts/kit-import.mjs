// spec: CITY-KIT-R029
/**
 * @file kit-import.mjs
 * @description The CC0 asset import (CITY-KIT-R029): `pnpm run kit:import`
 * fetches the committed list of Poly Haven assets (HDRI, textures and
 * props, all CC0-1.0) with sha256 checks against `kit/cc0-manifest.json`,
 * writes one catalogue row per asset with its author, its source, the
 * licence `CC0-1.0` and the digest, and refuses an entry without
 * attribution. The build calls `fetchImportedAssets` before the catalogue
 * step and makes no request for a file already present with the right
 * digest, so the GPU-less build ships the imported assets. The fetched
 * files stay untracked like every other artifact; the manifest and the
 * catalogue rows are the committed record. Poly Haven is a content
 * source, not a code upstream.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { KitBuildMachine } from '../kit/buildMachine.mjs'
import { KitError } from '../kit/lod.mjs'
import { ROOT, sha256Of } from './kit-tools.mjs'

/** Whether a cached file stands with the manifest's digest and byte count. */
function verified(path, asset) {
  if (!existsSync(path)) return false
  const bytes = readFileSync(path)
  return bytes.length === asset.bytes && sha256Of(bytes) === asset.sha256
}

/**
 * Fetch every asset of `kit/cc0-manifest.json` by its url with its
 * `sha256` and `bytes` and place it unchanged at its kit path under
 * `out`: an imported prop is the third origin of CITY-KIT-R007 — the
 * file of its author stays unchanged and carries no script digest.
 * Returns one catalogue row `{ file, licence, source }` per asset, which
 * the lock records the way it records an imported source: an imported
 * asset is no catalog family.
 *
 * Refusals: `ATTRIBUTION_MISSING` { id } for an entry without author,
 * source or licence — no request is made for it; `ASSET_HASH_MISMATCH`
 * { id, expected, actual } when the bytes differ from the manifest, and
 * an unreachable archive fails here naming the asset.
 */
export async function fetchImportedAssets({
  root = ROOT,
  out,
  machine = new KitBuildMachine(),
  fetchImpl = fetch,
  manifestPath = join(root, 'kit', 'cc0-manifest.json'),
} = {}) {
  const fail = (code, detail) => {
    if (machine.state === 'Building') machine.send('Fail', { code, ...detail })
    throw new KitError(code, detail)
  }
  if (machine.state === 'Pending') machine.send('Start')
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  const cache = join(root, 'build', 'imported')
  const rows = []
  for (const asset of manifest.assets) {
    // An entry without attribution is refused before any request.
    if (!asset.author || !asset.source || !asset.licence) fail('ATTRIBUTION_MISSING', { id: asset.id })
    const cached = join(cache, asset.file)
    if (!verified(cached, asset)) {
      const res = await fetchImpl(asset.url).catch(() => null)
      if (!res?.ok) fail('ASSET_HASH_MISMATCH', { id: asset.id, url: asset.url, expected: asset.sha256 })
      const bytes = Buffer.from(await res.arrayBuffer())
      if (bytes.length !== asset.bytes || sha256Of(bytes) !== asset.sha256) {
        fail('ASSET_HASH_MISMATCH', { id: asset.id, expected: asset.sha256, actual: sha256Of(bytes) })
      }
      mkdirSync(dirname(cached), { recursive: true })
      writeFileSync(cached, bytes)
    }
    // The file of its author is copied unchanged into the kit.
    const dest = join(out, asset.file)
    mkdirSync(dirname(dest), { recursive: true })
    copyFileSync(cached, dest)
    rows.push({ file: asset.file, licence: asset.licence, source: asset.id })
  }
  return rows
}

// The maintainer command: `pnpm run kit:import`.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const rows = await fetchImportedAssets({ out: join(ROOT, 'build', 'kit') })
    process.stdout.write(`${JSON.stringify(rows, null, 2)}\n`)
  } catch (e) {
    process.stderr.write(`${e instanceof Error ? e.message : String(e)}\n`)
    process.exitCode = 1
  }
}
