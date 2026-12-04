/**
 * Build step (CITY-ARCH-R020.1, CITY-ARCH-R020.9): copy the one single-thread `.wasm` file of
 * each upstream module, and the threaded file of a built module as a second lock entry with `variant: 'threaded'` into `dist/upstream/<id>/` and write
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
 * Modules whose bytes are our own pinned build, not a published upstream file. The project installs them under the
 * upstream name as an npm alias of our scoped package, and the digests they must hold are recorded in the committed
 * lock of the package source (`build.lock.json`), so a swapped or altered package cannot pass.
 */
const BUILT = { 'jolt-physics': 'packages/jolt-wasm' }

/** The real directory of an installed package: the project's own dependency, then each link of its chain. */
const packageDir = (projectRoot, npm, chain = CHAINS[npm] ?? []) => {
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

/** Every file named in the committed `build.lock.json` must hold the recorded SHA-256 and the version must match. */
const checkBuildLock = (projectRoot, source, dir, dist) => {
  const lock = JSON.parse(readFileSync(join(projectRoot, source, 'build.lock.json'), 'utf8'))
  const installed = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).version
  if (installed !== lock.version) throw fail('UPSTREAM_VENDOR_DRIFT', `package ${installed} differs from build.lock.json ${lock.version}`)
  for (const [file, digest] of Object.entries(lock.files)) {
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
    if (BUILT[m.npm] && !options.locate) checkBuildLock(projectRoot, BUILT[m.npm], dir, dist)
    const wasmFiles = readdirSync(dist).filter((f) => f.endsWith('.wasm'))
    const candidates = wasmFiles.filter((f) => !f.includes('multithread'))
    // A built module also ships its threaded file; the loader serves it only in an isolated page (CITY-ARCH-R020.9).
    const threaded = BUILT[m.npm] ? wasmFiles.filter((f) => f.includes('multithread')) : []
    if (threaded.length > 1) throw fail('UPSTREAM_WASM_AMBIGUOUS', `${id}: ${threaded.length} threaded files in ${dist}`)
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
    for (const tfile of threaded) {
      copyFileSync(join(dist, tfile), join(outDir, id, tfile))
      const tbytes = readFileSync(join(outDir, id, tfile))
      lock.push({
        id,
        version: m.version,
        file: tfile,
        variant: 'threaded',
        sha256: createHash('sha256').update(tbytes).digest('hex'),
        bytes: tbytes.length,
        brotliBytes: brotliCompressSync(tbytes).length,
      })
    }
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
