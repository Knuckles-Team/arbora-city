#!/usr/bin/env node
/**
 * Refuse to publish a package whose bytes are not the tested ones (CITY-PACKAGE-R003.2).
 *
 *   node scripts/check-release-bytes.mjs <file that holds the tested sha256> [--root <package dir>]
 *
 * It packs the package as npm would publish it and compares the SHA-256 of that file with the one given with the
 * tag. Exits 1 with `PACKAGE_DIGEST_INVALID` or `PACKAGE_BYTES_MISMATCH`.
 */
// spec: CITY-PACKAGE-R003.2
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

/** The SHA-256 of the file `npm pack` writes for the package at `root`. */
export function packedSha256(root) {
  const work = mkdtempSync(join(tmpdir(), 'arbora-city-bytes-'))
  try {
    const r = spawnSync('npm', ['pack', '--dry-run=false', '--ignore-scripts', '--silent', '--pack-destination', work], { cwd: root, encoding: 'utf8' })
    if (r.status !== 0) throw new Error(`npm pack failed: ${r.stderr}`)
    return createHash('sha256').update(readFileSync(join(work, readdirSync(work)[0]))).digest('hex')
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}

/** Why the package at `root` is not the one with `expected`, or null when it is. */
export function releaseBytesProblem(root, expected) {
  if (!/^[0-9a-f]{64}$/.test(expected)) return 'PACKAGE_DIGEST_INVALID: the tag gives no sha256 of the tested package'
  const actual = packedSha256(root)
  return actual === expected ? null : `PACKAGE_BYTES_MISMATCH: this build packs ${actual}, the tested package is ${expected}`
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { values, positionals } = parseArgs({
    options: { root: { type: 'string', default: join(dirname(fileURLToPath(import.meta.url)), '..') } },
    allowPositionals: true,
    strict: true,
  })
  const expected = positionals.length === 1 ? readFileSync(positionals[0], 'utf8').trim() : ''
  const problem = releaseBytesProblem(resolve(values.root), expected)
  if (problem) console.error(`::error::${problem}. Nothing published.`)
  process.exit(problem ? 1 : 0)
}
