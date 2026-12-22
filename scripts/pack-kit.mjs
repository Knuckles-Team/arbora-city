#!/usr/bin/env node
/**
 * Pack the built kit into a byte-reproducible release tarball and write the
 * `dist/kit.json` pointer the package ships (CITY-PACKAGE-R003.2).
 *
 *   node scripts/pack-kit.mjs [--kit build/kit] [--out build] [--version <v>]
 *                             [--url-base <https url>] [--kit-json dist/kit.json]
 *                             [--commit <sha>]
 *
 * Names are sorted; every member has mtime 0, owner and group 0, mode 0644;
 * the gzip stream has no name and no time. The tarball holds `assets.lock.json`
 * and the files it lists: validation leaves its reports and captures in the same
 * directory, and a host refuses a file the lock does not name. The release attaches the tarball and the lock.
 * The pointer names the commit the kit was built from, so a repeated release can tell its own kit from another's.
 */
// spec: CITY-PACKAGE-R003.2
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { constants, gzipSync } from 'node:zlib'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const REPO_URL = 'https://github.com/Knuckles-Team/arbora-city'

/** The lock and every file it lists, as sorted paths relative to `dir`. */
function files(dir) {
  const lock = join(dir, 'assets.lock.json')
  if (!existsSync(lock)) throw new Error(`${dir} holds no assets.lock.json`)
  return ['assets.lock.json', ...JSON.parse(readFileSync(lock, 'utf8')).map((entry) => entry.file)].sort()
}

/** Write `value` as a zero-padded octal field of `length` bytes, NUL-terminated. */
function octal(header, offset, length, value) {
  header.write(value.toString(8).padStart(length - 1, '0'), offset, length - 1, 'ascii')
}

/** One ustar header for a regular file. */
function header(path, size) {
  const h = Buffer.alloc(512)
  let name = path
  let prefix = ''
  if (Buffer.byteLength(name) > 100) {
    const cut = path.lastIndexOf('/', 155)
    prefix = path.slice(0, cut)
    name = path.slice(cut + 1)
    if (cut <= 0 || Buffer.byteLength(name) > 100 || Buffer.byteLength(prefix) > 155) throw new Error(`path too long for ustar: ${path}`)
  }
  h.write(name, 0, 100, 'utf8')
  octal(h, 100, 8, 0o644)
  octal(h, 108, 8, 0)
  octal(h, 116, 8, 0)
  octal(h, 124, 12, size)
  octal(h, 136, 12, 0)
  h.fill(32, 148, 156)
  h.write('0', 156, 1, 'ascii')
  h.write('ustar\u000000', 257, 8, 'ascii')
  h.write(prefix, 345, 155, 'utf8')
  let sum = 0
  for (const b of h) sum += b
  h.write(`${sum.toString(8).padStart(6, '0')}\u0000 `, 148, 8, 'ascii')
  return h
}

/** The reproducible tarball of `kitDir`. */
export function packKit(kitDir) {
  const names = files(kitDir)
  const parts = []
  for (const name of names) {
    const data = readFileSync(join(kitDir, name))
    parts.push(header(name, data.length), data, Buffer.alloc((512 - (data.length % 512)) % 512))
  }
  parts.push(Buffer.alloc(1024))
  return gzipSync(Buffer.concat(parts), { level: constants.Z_BEST_COMPRESSION })
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { values } = parseArgs({
    options: {
      kit: { type: 'string', default: join(ROOT, 'build', 'kit') },
      out: { type: 'string', default: join(ROOT, 'build') },
      version: { type: 'string' },
      'url-base': { type: 'string' },
      commit: { type: 'string', default: process.env.GITHUB_SHA },
      'kit-json': { type: 'string', default: join(ROOT, 'dist', 'kit.json') },
    },
    strict: true,
  })
  const version = values.version ?? JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version
  const kitDir = resolve(values.kit)
  if (!existsSync(kitDir)) {
    console.error(`pack-kit: no kit at ${kitDir}; run pnpm run kit:build first`)
    process.exit(1)
  }
  const tarball = packKit(kitDir)
  const file = `arbora-city-kit-${version}.tar.gz`
  mkdirSync(resolve(values.out), { recursive: true })
  writeFileSync(join(resolve(values.out), file), tarball)
  const base = values['url-base'] ?? `${REPO_URL}/releases/download/v${version}`
  const pointer = { version, url: `${base}/${file}`, sha256: createHash('sha256').update(tarball).digest('hex'), bytes: tarball.length, ...(values.commit && { commit: values.commit }) }
  mkdirSync(dirname(resolve(values['kit-json'])), { recursive: true })
  writeFileSync(resolve(values['kit-json']), `${JSON.stringify(pointer, null, 2)}\n`)
  console.log(`pack-kit: ${file} ${pointer.bytes} bytes sha256 ${pointer.sha256}`)
}
