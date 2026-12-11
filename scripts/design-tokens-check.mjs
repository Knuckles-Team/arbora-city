#!/usr/bin/env node
/**
 * @file design-tokens-check.mjs
 * @description Verify the scene-colour provenance of kit/style/style.json
 * against the @arbora/design-tokens package payload (CITY-KIT-R001.1).
 *
 * Every sceneColors entry names the design token it derives from (a
 * `--`-prefixed colour-group token of the package). This check asserts:
 *  - every claimed token exists in the package payload;
 *  - every `direct` entry's hex equals the token's light-theme value.
 * Derived entries (a declared derivative note) name their source token;
 * their hex is an authored derivative and is not compared byte-wise.
 *
 * Usage:
 *   node scripts/design-tokens-check.mjs [stylePath] [payloadPath]
 * The payload reads the vendored copy under vendor/design-tokens/ (the pin
 * until the package is published); an installed package of the same name
 * resolves first, so the pin flip to the published package needs no script
 * change.
 */
import { createRequire } from 'node:module'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..')

function payloadPath() {
  try {
    return createRequire(import.meta.url).resolve('@arbora/design-tokens/json')
  } catch {
    // Before `pnpm install` has run (or in a bare CI checkout) the installed
    // package is absent; the payload the dependency points at is committed
    // under vendor/design-tokens/, so read it directly.
    const vendored = join(ROOT, 'vendor', 'design-tokens', 'tokens.json')
    if (existsSync(vendored)) return vendored
    throw new Error('the design-token payload is missing: vendor/design-tokens/tokens.json must be committed (see specs/kit, CITY-KIT-R001.1)')
  }
}

/** The problems found in one style file against one payload; empty when clean. */
export function findProvenanceProblems(style, payload) {
  const problems = []
  const colors = payload.color ?? {}
  for (const [name, entry] of Object.entries(style.sceneColors ?? {})) {
    const token = String(entry.token ?? '').replace(/^--/, '')
    const tokenDef = colors[token]
    if (tokenDef === undefined) {
      problems.push(`${name}: token ${entry.token} is not in the design-token package`)
      continue
    }
    if (String(entry.derivation ?? '').startsWith('direct')) {
      const light = String(tokenDef.$value).toLowerCase()
      if (String(entry.hex).toLowerCase() !== light) {
        problems.push(`${name}: direct entry ${entry.hex} does not equal ${entry.token} = ${tokenDef.$value}`)
      }
    }
  }
  return problems
}

function main() {
  const stylePath = process.argv[2] ?? join(ROOT, 'kit', 'style', 'style.json')
  const payload = JSON.parse(readFileSync(process.argv[3] ?? payloadPath(), 'utf8'))
  const style = JSON.parse(readFileSync(stylePath, 'utf8'))
  const problems = findProvenanceProblems(style, payload)
  if (problems.length > 0) {
    console.error(`design tokens: ${problems.length} scene-colour provenance problem(s) in ${stylePath}:`)
    for (const problem of problems) console.error(`  ${problem}`)
    return 1
  }
  console.log(`design tokens: the scene-colour provenance of ${stylePath} matches the design-token package`)
  return 0
}

// Run as a script (the CI drift job and the bound tests spawn it); importing
// the module for findProvenanceProblems must not run main.
if (process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1]) {
  process.exitCode = main()
}
