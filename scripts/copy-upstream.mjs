/**
 * Build step (CITY-ARCH-R020.1): copy the one single-thread `.wasm` file of
 * each upstream module into `dist/upstream/<id>/` and write
 * `dist/upstream/upstream.lock.json`. The lock is a build product and is never
 * committed. Refuses `UPSTREAM_WASM_AMBIGUOUS` and `UPSTREAM_VERSION_DRIFT`.
 */
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { brotliCompressSync } from 'node:zlib'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** Read the table from the TypeScript source so the script and the loader share one definition. */
const readTable = (tableFile) => {
  const text = readFileSync(tableFile, 'utf8')
  const table = {}
  for (const m of text.matchAll(/id: '(jolt|recast)',\s*npm: '([^']+)',\s*version: '([^']+)',\s*entry: '([^']+)'/g)) {
    table[m[1]] = { id: m[1], npm: m[2], version: m[3], entry: m[4] }
  }
  if (Object.keys(table).length === 0) throw new Error('UPSTREAM_TABLE_UNREADABLE: no module in the table')
  return table
}

/** Packages between a project dependency and the package that holds its `.wasm` file. */
const CHAINS = { 'recast-navigation': ['@recast-navigation/core', '@recast-navigation/wasm'] }

/**
 * Modules whose bytes are our own pinned build, not the published package: the directory under the project root
 * holds a package.json with the pinned version, `dist/` with the one `.wasm` file and `build.lock.json` with the
 * digests that `copyUpstream` re-checks (`UPSTREAM_VENDOR_DRIFT`).
 */
const VENDORED = { 'jolt-physics': 'vendor/jolt-physics' }

/** The real directory of an installed package: the project's own dependency, then each link of its chain. */
const packageDir = (projectRoot, npm, chain = CHAINS[npm] ?? []) => {
  if (VENDORED[npm]) return join(projectRoot, VENDORED[npm])
  let dir = realpathSync(join(projectRoot, 'node_modules', npm))
  let name = npm
  for (const next of chain) {
    // The packages a package depends on sit beside it under one `node_modules`.
    const modules = join(dir, ...name.split('/').map(() => '..'))
    dir = realpathSync(join(modules, next))
    name = next
  }
  return dir
}

/** Every file named in `build.lock.json` must hold the recorded SHA-256, or the vendored build was altered. */
const checkVendorLock = (dir, dist) => {
  const recorded = JSON.parse(readFileSync(join(dir, 'build.lock.json'), 'utf8')).files
  for (const [file, digest] of Object.entries(recorded)) {
    const actual = createHash('sha256').update(readFileSync(join(dist, file))).digest('hex')
    if (actual !== digest) throw fail('UPSTREAM_VENDOR_DRIFT', `${file}: ${actual} differs from build.lock.json`)
  }
}

const fail = (code, detail) => {
  const error = new Error(`${code}: ${detail}`)
  error.code = code
  return error
}

/**
 * @param {{ projectRoot?: string, outDir?: string, table?: Record<string, {id: string, npm: string, version: string, entry: string}>, locate?: (m: {id: string, npm: string, entry: string}) => string }} [options]
 */
export const copyUpstream = (options = {}) => {
  const projectRoot = options.projectRoot ?? root
  const outDir = options.outDir ?? join(projectRoot, 'dist', 'upstream')
  const table = options.table ?? readTable(join(projectRoot, 'src/engine/arch/upstream.ts'))
  const locate = options.locate ?? ((m) => packageDir(projectRoot, m.npm))
  const lock = []
  for (const id of Object.keys(table).sort()) {
    const m = table[id]
    const dir = locate(m)
    const installed = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).version
    if (installed !== m.version) throw fail('UPSTREAM_VERSION_DRIFT', `${id}: installed ${installed}, table ${m.version}`)
    const dist = join(dir, 'dist')
    if (VENDORED[m.npm] && join(projectRoot, VENDORED[m.npm]) === dir) checkVendorLock(dir, dist)
    const candidates = readdirSync(dist).filter((f) => f.endsWith('.wasm') && !f.includes('multithread'))
    if (candidates.length !== 1) throw fail('UPSTREAM_WASM_AMBIGUOUS', `${id}: ${candidates.length} candidate files in ${dist}`)
    const file = basename(candidates[0])
    mkdirSync(join(outDir, id), { recursive: true })
    copyFileSync(join(dist, file), join(outDir, id, file))
    const bytes = readFileSync(join(outDir, id, file))
    lock.push({
      id,
      version: m.version,
      file,
      sha256: createHash('sha256').update(bytes).digest('hex'),
      bytes: bytes.length,
      brotliBytes: brotliCompressSync(bytes).length,
    })
  }
  writeFileSync(join(outDir, 'upstream.lock.json'), `${JSON.stringify(lock, null, 2)}\n`)
  return lock
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const lock = copyUpstream()
    for (const e of lock) console.log(`${e.id} ${e.version} ${e.file} ${e.bytes} bytes (${e.brotliBytes} brotli)`)
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  }
}
