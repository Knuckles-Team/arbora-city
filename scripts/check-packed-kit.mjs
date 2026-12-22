#!/usr/bin/env node
/**
 * `prepublishOnly`: refuse to publish a package that a host cannot fetch its asset kit with (CITY-PACKAGE-R003.2).
 *
 *   node scripts/check-packed-kit.mjs [--root <package dir>]
 *
 * It packs the package as npm would publish it and reads the packed files, not the working tree, so a file the
 * `files` list leaves out is missing here too. Exits 1 with `KIT_FILES_MISSING` or `KIT_POINTER_INVALID`.
 */
// spec: CITY-PACKAGE-R003.2
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const run = (command, args, cwd) => {
  const r = spawnSync(command, args, { cwd, encoding: 'utf8' })
  if (r.status !== 0) throw new Error(`${command} failed: ${r.stderr}`)
}

/** What stops the package at `root` from giving a host its kit; empty when nothing does. */
export function packedKitProblems(root) {
  const work = mkdtempSync(join(tmpdir(), 'arbora-city-packed-'))
  try {
    // `npm publish --dry-run` hands its flag to this command, and a dry pack writes no file.
    run('npm', ['pack', '--dry-run=false', '--ignore-scripts', '--silent', '--pack-destination', work], root)
    run('tar', ['-xzf', join(work, readdirSync(work)[0]), '-C', work], work)
    const packed = join(work, 'package')
    const needed = ['dist/kit.json', 'dist/bin/fetch-kit.js', 'dist/bin/untar.js', 'dist/upstream/upstream.lock.json']
    const missing = needed.filter((f) => !existsSync(join(packed, f)))
    if (missing.length > 0) return [`KIT_FILES_MISSING: the packed file holds no ${missing.join(', ')}`]

    const { version } = JSON.parse(readFileSync(join(packed, 'package.json'), 'utf8'))
    const kit = JSON.parse(readFileSync(join(packed, 'dist/kit.json'), 'utf8'))
    const problems = []
    if (kit.version !== version) problems.push(`KIT_POINTER_INVALID: kit.json is for ${kit.version}, the package is ${version}`)
    if (typeof kit.url !== 'string' || !kit.url.startsWith('https://') || !kit.url.endsWith(`/v${version}/arbora-city-kit-${version}.tar.gz`)) problems.push('KIT_POINTER_INVALID: url is not this release\'s kit')
    if (!/^[0-9a-f]{64}$/.test(kit.sha256)) problems.push('KIT_POINTER_INVALID: sha256 is not a digest')
    if (!Number.isInteger(kit.bytes) || kit.bytes <= 0) problems.push('KIT_POINTER_INVALID: bytes is not a size')
    return problems
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { values } = parseArgs({ options: { root: { type: 'string', default: join(dirname(fileURLToPath(import.meta.url)), '..') } }, strict: true })
  const problems = packedKitProblems(resolve(values.root))
  for (const p of problems) console.error(p)
  process.exit(problems.length === 0 ? 0 : 1)
}
