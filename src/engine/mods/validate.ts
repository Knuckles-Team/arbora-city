// spec: CITY-PACKAGE-R007.1

/**
 * Mod manifest validation (CITY-PACKAGE-R007.1).
 *
 * A mod is a folder or archive with a `mod.json`: an id, a version, an
 * engine version range, a dependency list and a list of files with SHA-256
 * digests. The engine never reads a file: the loader gathers the facts
 * (size and SHA-256 of each file) and passes them in. The validator checks
 * the schema, the engine range against the package version and the safety
 * rules, and compares the declared digests with the measured ones.
 *
 * The engine is browser code (no Node built-ins), so all I/O lives in the
 * loader through the `readFacts` reader; this module is pure.
 */

// --- CITY-PACKAGE-R007.3: the declared extension list and read-only views ---

/** The tables a mod may extend (CITY-PACKAGE-R007.3). */
export const MOD_TABLE_NAMES = ['items', 'recipes', 'scenarios', 'strings', 'kitPieces'] as const
/** The read-only views a mod may request (CITY-PACKAGE-R007.3). */
export const MOD_VIEW_NAMES = ['items', 'settlements', 'clock'] as const
/** One declared extension of a mod: a table it extends, and the row ids it may override. */
export interface ModExtension {
  table: ModTableName
  overrides?: string[]
}
/** The tables the mod interface extends. */
export type ModTableName = typeof MOD_TABLE_NAMES[number]
/** The read-only views a mod may request. */
export type ModViewName = typeof MOD_VIEW_NAMES[number]

/** Maximum size of one mod file, in bytes. */
export const MAX_MOD_SIZE_BYTES = 16 * 1024 * 1024
/** File extensions a mod may never carry; a mod is data, never code. */
export const FORBIDDEN_EXTENSIONS = ['.js', '.mjs', '.wasm', '.html'] as const
/** The refusal codes the validator can produce. */
export type ModRefusalCode =
  | 'MOD_BAD_FORMAT'
  | 'MOD_BAD_DIGEST'
  | 'MOD_EXECUTABLE'
  | 'MOD_PATH_ESCAPE'
  | 'MOD_TOO_LARGE'
  | 'MOD_ENGINE_RANGE'

export interface ModFileEntry {
  path: string
  sha256: string
}

export interface ModManifest {
  id: string
  version: string
  engine: { min: string; max: string }
  dependencies: string[]
  files: ModFileEntry[]
  /** The tables the mod extends (CITY-PACKAGE-R007.3). Absent means it extends nothing. */
  extensions?: ModExtension[]
  /** The read-only views the mod requests (CITY-PACKAGE-R007.3). Absent means it reads nothing. */
  views?: string[]
}

/** A measured fact about one declared file, gathered by the loader. */
export interface ModFileFact {
  path: string
  size: number
  sha256: string
}

/** Read-only facts reader, injected by the host loader. */
export type FactsReader = (paths: readonly string[]) => readonly ModFileFact[]

export type ModValidation =
  | { valid: true; manifest: ModManifest }
  | { valid: false; refusal: ModRefusalCode; message: string }

const SEMVER_RE = /^(\d+)\.(\d+)\.(\d+)$/
const SHA256_RE = /^[0-9a-f]{64}$/i

function semverTriple(value: unknown): [number, number, number] | null {
  if (typeof value !== 'string') return null
  const m = SEMVER_RE.exec(value.trim())
  if (!m) return null
  return [Number(m[1]), Number(m[2]), Number(m[3])]
}

function compareSemver(a: [number, number, number], b: [number, number, number]): number {
  for (let i = 0; i < 3; i++) {
    if (a[i] < b[i]) return -1
    if (a[i] > b[i]) return 1
  }
  return 0
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

interface NormalizedPath {
  ok: boolean
  normalized: string
}

/**
 * Normalize a relative path. Rejects absolute paths and traversal above the
 * root. Pure string logic — no filesystem access.
 */
function normalizeRelativePath(raw: string): NormalizedPath {
  if (raw.length === 0) return { ok: false, normalized: '' }
  if (raw.startsWith('/')) return { ok: false, normalized: '' }
  if (/^[A-Za-z]:[\\/]/.test(raw)) return { ok: false, normalized: '' }
  const parts: string[] = []
  for (const part of raw.split(/[\\/]+/)) {
    if (part === '' || part === '.') continue
    if (part === '..') {
      if (parts.length === 0) return { ok: false, normalized: '' }
      parts.pop()
      continue
    }
    parts.push(part)
  }
  if (parts.length === 0) return { ok: false, normalized: '' }
  return { ok: true, normalized: parts.join('/') }
}

/**
 * Validate a mod manifest against facts gathered by the loader.
 *
 * The safety checks run before the loader is asked for anything: a refused
 * mod is never read. The validator never throws.
 *
 * @param rawManifest - The parsed `mod.json` (any JSON value).
 * @param readFacts - Loader-side facts reader; called at most once, only
 *   after the schema, range, path and extension checks pass.
 * @param packageVersion - The running engine's version.
 */
export function validateMod(
  rawManifest: unknown,
  readFacts: FactsReader,
  packageVersion: string,
): ModValidation {
  // --- schema ---------------------------------------------------------------
  let manifest: ModManifest
  try {
    if (!isRecord(rawManifest)) throw new Error('mod.json must be an object')
    const id = rawManifest.id
    const version = rawManifest.version
    const engine = rawManifest.engine
    const dependencies = rawManifest.dependencies
    const files = rawManifest.files

    if (typeof id !== 'string' || id.trim() === '') throw new Error('id must be a non-empty string')
    if (typeof version !== 'string' || version.trim() === '') throw new Error('version must be a non-empty string')
    if (!isRecord(engine)) throw new Error('engine must be an object')
    const min = semverTriple(engine.min)
    const max = semverTriple(engine.max)
    if (!min || !max) throw new Error('engine.min and engine.max must be semver')
    if (compareSemver(min, max) > 0) throw new Error('engine range is empty (min > max)')
    const minStr = (engine.min as string).trim()
    const maxStr = (engine.max as string).trim()
    if (!Array.isArray(dependencies) || !dependencies.every((d) => typeof d === 'string')) {
      throw new Error('dependencies must be a list of strings')
    }
    if (!Array.isArray(files) || files.length === 0) throw new Error('files must be a non-empty list')
    const entries: ModFileEntry[] = []
    for (const f of files) {
      if (!isRecord(f)) throw new Error('each file entry must be an object')
      if (typeof f.path !== 'string' || f.path.trim() === '') throw new Error('file entries must name a path')
      if (typeof f.sha256 !== 'string' || !SHA256_RE.test(f.sha256)) throw new Error('file entries must name a sha256')
      entries.push({ path: f.path, sha256: f.sha256.toLowerCase() })
    }
    let extensions: ModExtension[] | undefined
    if (rawManifest.extensions !== undefined) {
      if (!Array.isArray(rawManifest.extensions)) throw new Error('extensions must be a list')
      const parsed: ModExtension[] = []
      for (const e of rawManifest.extensions) {
        if (!isRecord(e)) throw new Error('each extension must be an object')
        if (typeof e.table !== 'string' || !(MOD_TABLE_NAMES as readonly string[]).includes(e.table)) {
          throw new Error(`extension table must be one of ${MOD_TABLE_NAMES.join(', ')}`)
        }
        let overrides: string[] | undefined
        if (e.overrides !== undefined) {
          if (!Array.isArray(e.overrides) || !e.overrides.every((o) => typeof o === 'string' && o.trim() !== '')) {
            throw new Error('overrides must be a list of strings')
          }
          overrides = [...new Set(e.overrides.map((o) => (o as string).trim()))]
        }
        parsed.push({ table: e.table as ModTableName, ...(overrides ? { overrides } : {}) })
      }
      extensions = parsed
    }

    let views: string[] | undefined
    if (rawManifest.views !== undefined) {
      if (!Array.isArray(rawManifest.views) || !rawManifest.views.every((v) => typeof v === 'string' && (MOD_VIEW_NAMES as readonly string[]).includes(v))) {
        throw new Error(`views must be a list of known views (${MOD_VIEW_NAMES.join(', ')})`)
      }
      views = [...new Set(rawManifest.views as string[])]
    }

    manifest = { id: id.trim(), version: version.trim(), engine: { min: minStr, max: maxStr }, dependencies: dependencies as string[], files: entries, ...(extensions ? { extensions } : {}), ...(views ? { views } : {}) }
  } catch (err) {
    return { valid: false, refusal: 'MOD_BAD_FORMAT', message: `MOD_BAD_FORMAT: ${(err as Error).message}` }
  }

  // --- engine range ----------------------------------------------------------
  const pkg = semverTriple(packageVersion)
  if (!pkg) {
    return { valid: false, refusal: 'MOD_ENGINE_RANGE', message: `MOD_ENGINE_RANGE: package version ${packageVersion} is not semver` }
  }
  const min = semverTriple(manifest.engine.min) as [number, number, number]
  const max = semverTriple(manifest.engine.max) as [number, number, number]
  if (compareSemver(pkg, min) < 0 || compareSemver(pkg, max) > 0) {
    return {
      valid: false,
      refusal: 'MOD_ENGINE_RANGE',
      message: `MOD_ENGINE_RANGE: package version ${packageVersion} is outside [${manifest.engine.min}, ${manifest.engine.max}]`,
    }
  }

  // --- path escape (before any file read) ------------------------------------
  for (const entry of manifest.files) {
    const normalized = normalizeRelativePath(entry.path)
    if (!normalized.ok) {
      return { valid: false, refusal: 'MOD_PATH_ESCAPE', message: `MOD_PATH_ESCAPE: ${entry.path} is not a safe relative path` }
    }
  }

  // --- executable (before any file read) --------------------------------------
  for (const entry of manifest.files) {
    const dot = entry.path.lastIndexOf('.')
    const ext = dot === -1 ? '' : entry.path.slice(dot).toLowerCase()
    if ((FORBIDDEN_EXTENSIONS as readonly string[]).includes(ext)) {
      return { valid: false, refusal: 'MOD_EXECUTABLE', message: `MOD_EXECUTABLE: ${entry.path} is not a data file` }
    }
  }

  // --- size + digest (loader-side facts) --------------------------------------
  let facts: readonly ModFileFact[]
  try {
    facts = readFacts(manifest.files.map((f) => f.path))
  } catch (err) {
    return { valid: false, refusal: 'MOD_BAD_DIGEST', message: `MOD_BAD_DIGEST: ${(err as Error).message}` }
  }
  const factByPath = new Map(facts.map((f) => [f.path, f]))

  for (const entry of manifest.files) {
    const fact = factByPath.get(entry.path)
    if (!fact) {
      return { valid: false, refusal: 'MOD_BAD_DIGEST', message: `MOD_BAD_DIGEST: facts unavailable for ${entry.path}` }
    }
    if (fact.size > MAX_MOD_SIZE_BYTES) {
      return { valid: false, refusal: 'MOD_TOO_LARGE', message: `MOD_TOO_LARGE: ${entry.path} is ${fact.size} bytes (limit ${MAX_MOD_SIZE_BYTES})` }
    }
  }

  for (const entry of manifest.files) {
    const fact = factByPath.get(entry.path) as ModFileFact
    if (fact.sha256.toLowerCase() !== entry.sha256) {
      return { valid: false, refusal: 'MOD_BAD_DIGEST', message: `MOD_BAD_DIGEST: ${entry.path} digest mismatch` }
    }
  }

  return { valid: true, manifest }
}
