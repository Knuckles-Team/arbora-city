#!/usr/bin/env node
/**
 * @file fetch-kit.ts
 * @description `arbora-city-kit --out <dir> [--from <tarball>]`: fetch and
 * verify the asset kit at host build time (CITY-PACKAGE-R003.3). It reads the
 * installed `kit.json`, downloads its `url` over HTTPS only (or reads
 * `--from`), checks the tarball's SHA-256 and size, extracts into a temporary
 * sibling directory, checks every file against `assets.lock.json`, adds the
 * package's engine files as `upstream/`, then renames the directory to `<dir>`. A failure leaves no `<dir>`. Exit codes:
 * 0 success, 2 usage error, 3 digest mismatch, 4 download failure.
 */
// spec: CITY-PACKAGE-R003.3
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { get } from 'node:https'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { gunzipSync } from 'node:zlib'
import { readTar, TarError } from './untar'

export const EXIT = { ok: 0, usage: 2, digest: 3, download: 4 } as const

const USAGE = 'usage: arbora-city-kit --out <dir> [--from <tarball>]'

/** The release pointer the package ships as `kit.json`. */
export interface KitPointer {
  version: string
  url: string
  sha256: string
  bytes: number
}

/** Parse the command line; returns the options or a usage message. */
export function parseKitArgs(argv: string[]): { out: string; from?: string } | { usage: string } {
  try {
    const { values } = parseArgs({ args: argv, options: { out: { type: 'string' }, from: { type: 'string' } }, strict: true })
    if (!values.out) return { usage: USAGE }
    return { out: values.out, from: values.from }
  } catch (err) {
    return { usage: `${String(err instanceof Error ? err.message : err)}\n${USAGE}` }
  }
}

class KitFailure extends Error {
  readonly code: number
  constructor(code: number, message: string) {
    super(message)
    this.code = code
  }
}

const sha256 = (data: Uint8Array): string => createHash('sha256').update(data).digest('hex')

/** The URL without its query string or fragment, for messages. */
function shown(url: URL): string {
  return `${url.protocol}//${url.host}${url.pathname}`
}

/** Download over HTTPS only, following at most 5 redirects. */
function download(url: string, redirects = 5): Promise<Uint8Array> {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return Promise.reject(new KitFailure(EXIT.download, 'the kit URL is not a URL'))
  }
  if (parsed.protocol !== 'https:') return Promise.reject(new KitFailure(EXIT.download, `refusing a non-HTTPS kit URL: ${shown(parsed)}`))
  return new Promise((resolvePromise, reject) => {
    const request = get(parsed, (res) => {
      const status = res.statusCode ?? 0
      if (status >= 300 && status < 400 && res.headers.location) {
        res.resume()
        if (redirects === 0) return reject(new KitFailure(EXIT.download, `too many redirects from ${shown(parsed)}`))
        return resolvePromise(download(new URL(res.headers.location, parsed).href, redirects - 1))
      }
      if (status !== 200) {
        res.resume()
        return reject(new KitFailure(EXIT.download, `download of ${shown(parsed)} answered ${status}`))
      }
      const chunks: Buffer[] = []
      res.on('data', (c: Buffer) => chunks.push(c))
      res.on('end', () => resolvePromise(new Uint8Array(Buffer.concat(chunks))))
      res.on('error', () => reject(new KitFailure(EXIT.download, `download of ${shown(parsed)} failed`)))
    })
    request.on('error', () => reject(new KitFailure(EXIT.download, `download of ${shown(parsed)} failed`)))
  })
}

/** The entries of a lock: the list the kit build writes (CITY-KIT-R016), or the older `{ files: { path: entry } }`. */
function lockEntries(raw: unknown): Map<string, { sha256: string; bytes: number }> {
  const files = Array.isArray(raw) ? raw : (raw as { files?: unknown } | null)?.files
  const entries = new Map<string, { sha256: string; bytes: number }>()
  const add = (path: unknown, v: unknown): void => {
    const e = v as { sha256?: unknown; bytes?: unknown } | null
    if (typeof path !== 'string' || typeof e?.sha256 !== 'string' || typeof e.bytes !== 'number') {
      throw new KitFailure(EXIT.digest, 'assets.lock.json has a malformed entry')
    }
    entries.set(path, { sha256: e.sha256, bytes: e.bytes })
  }
  if (Array.isArray(files)) for (const f of files) add((f as { file?: unknown }).file, f)
  else if (files && typeof files === 'object') for (const [path, v] of Object.entries(files)) add(path, v)
  else throw new KitFailure(EXIT.digest, 'assets.lock.json lists no files')
  return entries
}

/** Fetch, verify and install the kit described by `kit` into `out`. */
export async function fetchKit(options: { out: string; from?: string; kit: KitPointer; upstream?: string }): Promise<void> {
  const out = resolve(options.out)
  const tarball = options.from ? new Uint8Array(readFileSync(options.from)) : await download(options.kit.url)
  if (tarball.length !== options.kit.bytes || sha256(tarball) !== options.kit.sha256) {
    throw new KitFailure(EXIT.digest, 'the kit tarball does not match kit.json')
  }
  const temp = join(dirname(out), `.${out.split('/').pop() ?? 'kit'}.tmp-${process.pid}`)
  rmSync(temp, { recursive: true, force: true })
  try {
    let members
    try {
      members = readTar(gunzipSync(tarball))
    } catch (err) {
      throw new KitFailure(EXIT.digest, `the kit tarball is unreadable: ${err instanceof TarError ? err.message : 'bad archive'}`)
    }
    const lockMember = members.find((m) => m.path === 'assets.lock.json')
    if (!lockMember) throw new KitFailure(EXIT.digest, 'the kit holds no assets.lock.json')
    let lockRaw: unknown
    try {
      lockRaw = JSON.parse(new TextDecoder().decode(lockMember.data))
    } catch {
      throw new KitFailure(EXIT.digest, 'assets.lock.json is not JSON')
    }
    const lock = lockEntries(lockRaw)
    for (const m of members) {
      if (m === lockMember) continue
      const want = lock.get(m.path)
      if (!want) throw new KitFailure(EXIT.digest, `${m.path} is not in assets.lock.json`)
      if (m.data.length !== want.bytes || sha256(m.data) !== want.sha256) throw new KitFailure(EXIT.digest, `${m.path} does not match assets.lock.json`)
      lock.delete(m.path)
    }
    if (lock.size > 0) throw new KitFailure(EXIT.digest, `${[...lock.keys()][0]} is in assets.lock.json but not in the kit`)
    for (const m of members) {
      const target = join(temp, m.path)
      mkdirSync(dirname(target), { recursive: true })
      writeFileSync(target, m.data)
    }
    // The engine reads its physics and navigation modules below the kit URL.
    if (options.upstream && existsSync(options.upstream)) cpSync(options.upstream, join(temp, 'upstream'), { recursive: true })
    rmSync(out, { recursive: true, force: true })
    renameSync(temp, out)
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}

/** A file of the installed package, beside `bin/`. */
const installed = (name: string): string => join(dirname(fileURLToPath(import.meta.url)), '..', name)

/** Read the `kit.json` the installed package ships next to `bin/`. */
function installedPointer(): KitPointer {
  const path = installed('kit.json')
  if (!existsSync(path)) throw new KitFailure(EXIT.download, 'this package ships no kit.json')
  const raw = JSON.parse(readFileSync(path, 'utf8')) as Partial<KitPointer>
  if (typeof raw.url !== 'string' || typeof raw.sha256 !== 'string' || typeof raw.bytes !== 'number') {
    throw new KitFailure(EXIT.download, 'kit.json is malformed')
  }
  return { version: String(raw.version ?? ''), url: raw.url, sha256: raw.sha256, bytes: raw.bytes }
}

/** Run the command; returns the exit code. */
export async function main(argv: string[], kit?: KitPointer): Promise<number> {
  const parsed = parseKitArgs(argv)
  if ('usage' in parsed) {
    process.stderr.write(`${parsed.usage}\n`)
    return EXIT.usage
  }
  try {
    await fetchKit({ out: parsed.out, from: parsed.from, kit: kit ?? installedPointer(), upstream: installed('upstream') })
    process.stdout.write(`arbora-city-kit: verified kit in ${parsed.out}\n`)
    return EXIT.ok
  } catch (err) {
    const code = err instanceof KitFailure ? err.code : EXIT.download
    process.stderr.write(`arbora-city-kit: ${err instanceof Error ? err.message : String(err)}\n`)
    return code
  }
}

// Package managers start the command through a link, so compare the real path.
if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) process.exit(await main(process.argv.slice(2)))
