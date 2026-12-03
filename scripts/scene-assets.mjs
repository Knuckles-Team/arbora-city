#!/usr/bin/env node
/**
 * Verify the scene generators against their tracked manifest (CITY-KIT-R019).
 * `kit/scene-manifest.json` holds reviewed recipes and their locked geometry
 * hashes. This runner regenerates every entry through the TypeScript
 * generators the engine runs and compares the hashes.
 *
 *   node scripts/scene-assets.mjs --check          exit 1 when a hash differs (CI)
 *   node scripts/scene-assets.mjs --report         print one line per entry
 *   node scripts/scene-assets.mjs --write-hashes   rewrite the locked hashes
 *   --manifest <path>                              read another manifest file
 */
// spec: CITY-KIT-R019
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { createJiti } from 'jiti'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
export const DEFAULT_MANIFEST = join(ROOT, 'kit', 'scene-manifest.json')

/** Load the generator module the engine runs, straight from its TypeScript source. */
export async function loadGenerators() {
  const jiti = createJiti(import.meta.url)
  return jiti.import(join(ROOT, 'src', 'engine', 'scene3d', 'generators', 'index.ts'))
}

/** Regenerate one manifest entry through its generator. */
export function regenerate(kit, entry) {
  const { seed } = entry
  if (entry.generator === 'building') return kit.buildingAsset({ seed, ...entry.recipe })
  if (entry.generator === 'road-tile') return kit.roadTileAsset({ seed, ...entry.recipe })
  if (entry.generator === 'prop') return kit.propAsset({ seed, ...entry.recipe })
  throw new Error(`unknown generator: ${entry.generator}`)
}

/** Run one mode over one manifest; returns the exit code. */
export function run(kit, mode, manifestPath, log = console.log, error = console.error) {
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  const regenerated = new Map()
  for (const entry of manifest.entries) {
    const asset = regenerate(kit, entry)
    const hash = kit.geometryHash(asset.geometry)
    regenerated.set(entry.id, hash)
    if (mode === 'report') {
      const state = hash === entry.hash ? 'ok' : 'MISMATCH'
      log(`${state.padEnd(9)} ${entry.id.padEnd(28)} triangles ${String(asset.triangles).padEnd(6)} hash ${hash}`)
    }
  }
  if (mode === 'write') {
    for (const entry of manifest.entries) entry.hash = regenerated.get(entry.id)
    writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
    log(`wrote ${manifest.entries.length} hashes to ${manifestPath}`)
    return 0
  }
  const failures = manifest.entries.filter((entry) => regenerated.get(entry.id) !== entry.hash)
  if (failures.length > 0) {
    error(`FAILED: ${failures.length} manifest entries do not regenerate to their locked hash:`)
    for (const entry of failures) error(`  ${entry.id}: locked ${entry.hash} regenerated ${regenerated.get(entry.id)}`)
    return 1
  }
  if (mode === 'check') log(`ok: ${manifest.entries.length} manifest entries regenerate to their locked hashes`)
  return 0
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { values } = parseArgs({
    options: {
      check: { type: 'boolean' },
      report: { type: 'boolean' },
      'write-hashes': { type: 'boolean' },
      manifest: { type: 'string' },
    },
    strict: true,
  })
  const mode = values.check ? 'check' : values['write-hashes'] ? 'write' : 'report'
  const manifestPath = values.manifest ? resolve(values.manifest) : DEFAULT_MANIFEST
  process.exit(run(await loadGenerators(), mode, manifestPath))
}
