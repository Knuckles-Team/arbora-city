// spec: CITY-PACKAGE-R007.3

/**
 * The mod interface: data tables, read access and events (CITY-PACKAGE-R007.3).
 *
 * A mod extends the named tables — `items`, `recipes`, `scenarios`, `strings`
 * and `kitPieces` — through the extension list its manifest declares. The
 * engine merges rows by id in load order and a later mod may replace a row of
 * an earlier one only when it lists that id under `overrides`; a refused
 * override is recorded and the row stays. The engine emits the events
 * `mod.loaded`, `mod.failed` and `mod.table.merged` to the debug view (a
 * sink injected by the caller; the default is an in-memory list). A mod reads
 * game data only through the read-only views its manifest requests
 * (`items`, `settlements`, `clock`); an unrequested view refuses
 * `MOD_ACCESS_DENIED`. Mod code never runs.
 *
 * All I/O lives in the loader: the tables themselves are pure — the rows of a
 * mod are gathered by the injected `rows` reader, keyed by row id.
 */
import type { ModManifest, ModTableName } from './validate'

/** The tables the mod interface extends. */
export const MOD_TABLES: readonly ModTableName[] = ['items', 'recipes', 'scenarios', 'strings', 'kitPieces']

/**
 * A refused read of a read-only view: a mod read a view its manifest did not
 * request, or an unknown view. Carries the refusal code in the message so the
 * debug view can name it (CITY-PACKAGE-R007.3).
 */
export class ModViewRefusal extends Error {
  readonly code = 'MOD_ACCESS_DENIED'

  constructor(message: string) {
    super(message)
    this.name = 'ModViewRefusal'
  }
}

/** One merged data row: a mod's contribution, keyed by id, with its source. */
export interface TableRow {
  /** Row id. */
  id: string
  /** The mod id that contributed the row. */
  modId: string
  /** The row payload; the base game's row shape. */
  data: Record<string, unknown>
}

/** One refused merge: a later mod tried to replace a row it did not declare. */
export interface TableConflict {
  modId: string
  table: ModTableName
  rowId: string
  reason: 'MOD_OVERRIDE_DENIED'
}

/** One event emitted to the debug view. */
export interface TableEvent {
  type: 'mod.loaded' | 'mod.failed' | 'mod.table.merged'
  modId: string
  table?: ModTableName
  detail?: string
}

/** One mod the merge works on: its id, its status and its manifest. */
export interface TableMergeInput {
  id: string
  status: 'Loaded' | 'Failed'
  /** The validated manifest; null for mods whose validation failed. */
  manifest: ModManifest | null
  refusalCode?: string
}

/** The rows of one mod for one declared table, keyed by row id. */
export type RowsReader = (modId: string, table: ModTableName) => Record<string, Record<string, unknown>> | null

/** The result of the merge: the tables, the conflicts and the events. */
export interface MergedTables {
  tables: Record<ModTableName, Map<string, TableRow>>
  conflicts: TableConflict[]
  events: TableEvent[]
}

/** An empty merge, for a caller with nothing to merge. */
export function emptyMergedTables(): MergedTables {
  return {
    tables: Object.fromEntries(MOD_TABLES.map((t) => [t, new Map<string, TableRow>()])) as Record<ModTableName, Map<string, TableRow>>,
    conflicts: [],
    events: [],
  }
}

/**
 * Merge the declarations of one load order into the base tables (CITY-PACKAGE-R007.3).
 *
 * In load order, per mod: a failed mod emits `mod.failed` and is skipped;
 * a loaded mod emits `mod.loaded`, then the rows of its declared extensions
 * are merged into the table — a new id is added, an existing id is replaced
 * only when the extension lists it under `overrides`, otherwise the conflict
 * is recorded and the row stays. One `mod.table.merged` event is emitted per
 * declared extension table.
 */
export function mergeTables(mods: readonly TableMergeInput[], rows: RowsReader): MergedTables {
  const out = emptyMergedTables()

  for (const mod of mods) {
    if (mod.status === 'Failed') {
      out.events.push({ type: 'mod.failed', modId: mod.id, detail: mod.refusalCode })
      continue
    }
    if (!mod.manifest) {
      throw new Error(`MOD_STATUS inconsistency: loaded mod ${mod.id} has no manifest`)
    }
    out.events.push({ type: 'mod.loaded', modId: mod.id })
    for (const ext of mod.manifest.extensions ?? []) {
      const tableRows = rows(mod.id, ext.table) ?? {}
      const table = out.tables[ext.table]
      let merged = 0
      for (const [rowId, data] of Object.entries(tableRows)) {
        const existing = table.get(rowId)
        if (existing && !(ext.overrides ?? []).includes(rowId)) {
          out.conflicts.push({ modId: mod.id, table: ext.table, rowId, reason: 'MOD_OVERRIDE_DENIED' })
          continue
        }
        table.set(rowId, { id: rowId, modId: mod.id, data })
        merged++
      }
      out.events.push({ type: 'mod.table.merged', modId: mod.id, table: ext.table, detail: `${merged} rows` })
    }
  }

  return out
}

/** The read-only views a mod may request. */
export const MOD_VIEW_NAMES = ['items', 'settlements', 'clock'] as const
export type ModViewName = (typeof MOD_VIEW_NAMES)[number]

/**
 * Read one read-only view of the merged tables (CITY-PACKAGE-R007.3).
 *
 * A mod reads only the views its manifest requests; anything else refuses
 * `MOD_ACCESS_DENIED`. `items` is the merged items table; `settlements` and
 * `clock` are honest empty tables — the base game declares neither yet.
 *
 * @param manifest - The validated manifest of the mod asking.
 * @param merged - The merged tables.
 * @param view - The view name the mod asks for.
 * @returns The read-only slice of the view; the caller must not mutate it.
 */
export function viewFor(manifest: ModManifest, merged: MergedTables, view: string): Map<string, TableRow> {
  const requested = manifest.views ?? []
  if (!requested.includes(view)) {
    throw new ModViewRefusal(`MOD_ACCESS_DENIED: mod ${manifest.id} did not request view '${view}'`)
  }
  if (view === 'items') return new Map(merged.tables.items)
  if (view === 'settlements' || view === 'clock') return new Map()
  throw new ModViewRefusal(`MOD_ACCESS_DENIED: unknown view '${view}'`)
}
