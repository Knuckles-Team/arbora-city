// spec: CITY-PACKAGE-R007.2

/**
 * Mod discovery, ordering and status tracking (CITY-PACKAGE-R007.2).
 *
 * `discoverMods` lists mod folders under the configured directory and reads
 * each `mod.json`. `orderMods` sorts the validated mods by the dependency
 * graph (ties broken by id), refuses a strongly connected component with
 * MOD_CYCLE naming the members, and fails a mod whose dependency is unavailable
 * (missing, failed, or cyclic) with MOD_DEP_MISSING. `loadMods` is the one
 * caller chain: it validates each mod through the CITY-PACKAGE-R007.1 validator
 * and drives the Found -> Validated -> Loaded -> Failed status machine. A
 * failed mod never stops the others.
 *
 * The engine is browser code (no Node built-ins), so all I/O — discovering
 * folders, reading manifests and gathering facts — is injected through
 * `ModDirectoryReader`. This module is pure: it never touches the file system.
 */
import { validateMod, type ModFileFact, type ModManifest, type ModValidation } from './validate'
import { mergeTables, type RowsReader, type TableConflict, type TableEvent, type TableMergeInput, type TableRow } from './tables'
import type { ModTableName } from './validate'
import { transitionModStatus, type ModStatusState } from './statusMachine'

/** The status machine of one mod. Every discovered mod appears exactly once. */
export type ModStatus =
  | { kind: 'Found' }
  | { kind: 'Validated' }
  | { kind: 'Loaded' }
  | { kind: 'Failed'; code: string; message: string }

/** One mod discovered under the directory. */
export interface ModRecord {
  /** Absolute path of the mod folder. */
  path: string
  /** The raw `mod.json` as discovered (unvalidated). */
  manifest: unknown
  /** A failure of the directory read itself (e.g. an unreadable folder). */
  discoveryError?: string
}

/** The status machine as a plain object, keyed by mod id. */
export type ModStatusMap = Record<string, ModStatus>

/** A valid mod, ready to be ordered or loaded. */
export interface ModEntry {
  path: string
  manifest: ModManifest
}

/** One refused mod: id, refusal code and message. */
export interface ModRefusal {
  id: string
  code: 'MOD_CYCLE' | 'MOD_DEP_MISSING'
  message: string
}

/** The outcome of one orderMods call. */
export interface OrderedMods {
  /** Validated mods in dependency order (parents before children; id for ties). */
  order: ModEntry[]
  /** The mods that did not load: cycles and unavailable-dependency dependants. */
  refusals: ModRefusal[]
}

/** The outcome of loadMods. */
export interface ModLoadResult {
  /** Status by mod id (Found -> Validated -> Loaded | Failed). */
  statuses: ModStatusMap
  /** The mods that loaded, in dependency order. */
  loaded: Array<{ id: string; path: string; manifest: ModManifest }>
  /** The merged data tables (CITY-PACKAGE-R007.3). */
  tables: Record<ModTableName, Map<string, TableRow>>
  /** The refused overrides, in load order. */
  conflicts: TableConflict[]
  /** The debug events the engine emitted, in order. */
  events: TableEvent[]
}

/** Everything the engine needs to gather facts, injected by the host loader. */
export interface ModDirectoryReader {
  /** Absolute paths of the mod folders directly under `dir`. */
  listModDirs(dir: string): string[]
  /** The raw parsed `mod.json` of the mod folder. */
  readManifest(path: string): unknown
  /**
   * Measured facts for one mod's declared files, keyed by the declared path.
   * The engine never reads a file: the loader gathers the facts here.
   */
  readFacts(path: string, paths: readonly string[]): readonly ModFileFact[]
}

/**
 * List the mod folders under `dir` and read each one's raw manifest.
 * A folder that cannot be read is still reported (with `discoveryError`); it
 * is never dropped, so every discovered mod reaches the status machine.
 */
export function discoverMods(reader: ModDirectoryReader, dir: string): ModRecord[] {
  const records: ModRecord[] = []
  for (const path of reader.listModDirs(dir)) {
    try {
      records.push({ path, manifest: reader.readManifest(path) })
    } catch (err) {
      records.push({ path, manifest: null, discoveryError: `${(err as Error).message}` })
    }
  }
  return records
}

/** Validate one discovered mod through the CITY-PACKAGE-R007.1 validator. */
function validateDiscovered(
  record: ModRecord,
  reader: ModDirectoryReader,
  packageVersion: string,
): { manifest: ModManifest | null; refusal: Extract<ModValidation, { valid: false }> | null } {
  if (record.discoveryError) {
    return {
      manifest: null,
      refusal: { valid: false, refusal: 'MOD_BAD_FORMAT', message: `MOD_BAD_FORMAT: ${record.discoveryError}` },
    }
  }
  const result = validateMod(
    record.manifest,
    (paths) => reader.readFacts(record.path, paths),
    packageVersion,
  )
  if (result.valid) return { manifest: result.manifest, refusal: null }
  return { manifest: null, refusal: result }
}

/** The dependency-id set of one validated manifest. */
function depsOf(manifest: ModManifest): string[] {
  return [...new Set(manifest.dependencies)]
}

/**
 * Order validated mods by the dependency graph and refuse the failures.
 *
 * - Ties between mods that are ready at the same time are broken by id.
 * - A mod whose dependency is missing (not among the valid mods) fails with
 *   MOD_DEP_MISSING, and so does every mod that depends on a mod that could
 *   not load (a missing or cyclic dependency is unavailable).
 * - A strongly connected component fails with MOD_CYCLE naming the members.
 */
export function orderMods(mods: ModEntry[]): OrderedMods {
  const byId = new Map(mods.map((m) => [m.manifest.id, m]))

  // Which dependencies are not present among the valid mods?
  const missingDepIds = new Set<string>()
  for (const m of mods) {
    for (const dep of depsOf(m.manifest)) {
      if (!byId.has(dep)) missingDepIds.add(dep)
    }
  }

  // The dependency closure that can never load: missing dependency, then any
  // mod that depends on such a mod (transitively).
  const unavailable = new Set<string>()
  let changed = true
  const directMissing = new Set<string>()
  for (const m of mods) {
    for (const dep of depsOf(m.manifest)) {
      if (missingDepIds.has(dep)) directMissing.add(m.manifest.id)
    }
  }
  for (const id of directMissing) unavailable.add(id)
  while (changed) {
    changed = false
    for (const m of mods) {
      if (unavailable.has(m.manifest.id)) continue
      for (const dep of depsOf(m.manifest)) {
        if (unavailable.has(dep)) {
          unavailable.add(m.manifest.id)
          changed = true
          break
        }
      }
    }
  }

  const loadable = mods.filter((m) => !unavailable.has(m.manifest.id))

  // Topological sort with a smallest-id tiebreak.
  const remaining = new Set(loadable.map((m) => m.manifest.id))
  const depsLeft = new Map(loadable.map((m) => [m.manifest.id, depsOf(m.manifest).filter((d) => remaining.has(d)).length]))
  const children = new Map<string, string[]>()
  for (const m of loadable) {
    for (const dep of depsOf(m.manifest)) {
      if (remaining.has(dep)) {
        const list = children.get(dep) ?? []
        list.push(m.manifest.id)
        children.set(dep, list)
      }
    }
  }
  const order: ModEntry[] = []
  for (;;) {
    const ready = [...remaining].filter((id) => (depsLeft.get(id) ?? 0) === 0).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
    if (ready.length === 0) break
    const id = ready[0]
    order.push(byId.get(id)!)
    remaining.delete(id)
    for (const child of children.get(id) ?? []) {
      depsLeft.set(child, (depsLeft.get(child) ?? 1) - 1)
    }
  }
  const orderedIds = new Set(order.map((o) => o.manifest.id))
  const cycleMembers = [...remaining].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))

  const refusals: ModRefusal[] = []
  for (const m of mods) {
    const id = m.manifest.id
    if (orderedIds.has(id)) continue
    if (cycleMembers.includes(id)) {
      refusals.push({ id, code: 'MOD_CYCLE', message: `MOD_CYCLE: ${cycleMembers.join(', ')} are in a dependency cycle` })
      continue
    }
    if (unavailable.has(id) || (missingDepIds.size > 0 && depsOf(m.manifest).some((d) => missingDepIds.has(d)))) {
      const missing = depsOf(m.manifest).find((d) => missingDepIds.has(d))
      refusals.push({
        id,
        code: 'MOD_DEP_MISSING',
        message: missing
          ? `MOD_DEP_MISSING: ${id} depends on missing ${missing}`
          : `MOD_DEP_MISSING: ${id} depends on a mod that could not load`,
      })
      continue
    }
    // A loadable mod that never made it out of the sort is in a cycle.
    refusals.push({ id, code: 'MOD_CYCLE', message: `MOD_CYCLE: ${cycleMembers.join(', ')} are in a dependency cycle` })
  }

  return { order, refusals }
}

/**
 * The one caller chain: discover, validate, order and load. Every discovered
 * mod reaches the status machine exactly once; a failed mod never stops the
 * others.
 */
export function loadMods(
  reader: ModDirectoryReader,
  options: { dir: string; packageVersion: string },
  tables?: { rows?: RowsReader },
): ModLoadResult {
  const records = discoverMods(reader, options.dir)
  const statuses: ModStatusMap = {}
  const validated: ModEntry[] = []
  const manifestById = new Map<string, ModManifest>()

  // Every discovered mod moves through the explicit status machine (Found ->
  // Validated -> Loaded | Failed): no status assignment bypasses the table.
  for (const record of records) {
    const id = (record.manifest as { id?: string } | null)?.id ?? basename(record.path)
    const state: ModStatusState = 'Found'
    statuses[id] = { kind: 'Found' }

    const { manifest, refusal } = validateDiscovered(record, reader, options.packageVersion)
    if (!manifest || refusal) {
      // Illegal transitions raise IllegalModStatusTransition, by design.
      transitionModStatus(state, 'Reject')
      const code = refusal ? refusal.refusal : 'MOD_BAD_FORMAT'
      const message = refusal ? refusal.message : 'MOD_BAD_FORMAT: manifest could not be validated'
      statuses[id] = { kind: 'Failed', code, message }
      continue
    }
    transitionModStatus(state, 'Validate')
    statuses[id] = { kind: 'Validated' }
    validated.push({ path: record.path, manifest })
    manifestById.set(id, manifest)
  }

  const { order, refusals } = orderMods(validated)
  for (const refusal of refusals) {
    transitionModStatus('Validated', 'Fail')
    statuses[refusal.id] = { kind: 'Failed', code: refusal.code, message: refusal.message }
  }

  const loaded: Array<{ id: string; path: string; manifest: ModManifest }> = []
  for (const mod of order) {
    transitionModStatus('Validated', 'Load')
    statuses[mod.manifest.id] = { kind: 'Loaded' }
    loaded.push({ id: mod.manifest.id, path: mod.path, manifest: mod.manifest })
  }

  // Merge the data tables (CITY-PACKAGE-R007.3). Every mod reaches the
  // merge; a failed mod merges nothing.
  const inputs: TableMergeInput[] = Object.keys(statuses).map((id) => {
    const status = statuses[id]
    return {
      id,
      status: status.kind === 'Loaded' ? 'Loaded' : 'Failed',
      manifest: manifestById.get(id) ?? null,
      ...(status.kind === 'Failed' ? { refusalCode: status.code } : {}),
    }
  })
  const rows: RowsReader = tables?.rows ?? (() => null)
  const merged = mergeTables(inputs, rows)
  return { statuses, loaded, tables: merged.tables, conflicts: merged.conflicts, events: merged.events }
}

/** Basename of a path, used only as a fallback id when the manifest is unreadable. */
function basename(path: string): string {
  const parts = path.split(/[\\/]/).filter(Boolean)
  return parts[parts.length - 1] ?? path
}
