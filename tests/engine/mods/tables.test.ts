// spec: CITY-PACKAGE-R007.3
import { describe, it, expect } from 'vitest'
import {
  mergeTables,
  viewFor,
  ModViewRefusal,
  type TableMergeInput,
  type RowsReader,
} from '../../../src/engine/mods/tables'
import { validateMod, type ModManifest, type ModFileFact } from '../../../src/engine/mods/validate'
import type { ModTableName } from '../../../src/engine/mods/validate'

const FACTS: readonly ModFileFact[] = [{ path: 'data/items.json', size: 10, sha256: 'a'.repeat(64) }]
const READ_FACTS = (): readonly ModFileFact[] => FACTS

/** A minimal validated manifest carrying the extension list. */
function manifestFor(id: string, extensions: Array<{ table: ModTableName; overrides?: string[] }>, views: string[] = []): ModManifest {
  const result = validateMod(
    {
      id,
      version: '1.0.0',
      engine: { min: '0.0.1', max: '0.2.0' },
      dependencies: [],
      files: [{ path: 'data/items.json', sha256: 'a'.repeat(64) }],
      extensions,
      views,
    },
    READ_FACTS,
    '0.1.2',
  )
  if (!result.valid) throw new Error(`manifestFor: fixture refused: ${result.message}`)
  return result.manifest
}

describe('merge_override_access_and_events', () => {
  // spec: CITY-PACKAGE-R007.3
  it('merges rows by id in load order and replaces only an overridden id', () => {
    const modA: TableMergeInput = {
      id: 'mod-a',
      status: 'Loaded',
      manifest: manifestFor('mod-a', [{ table: 'items' }]),
    }
    const modB: TableMergeInput = {
      id: 'mod-b',
      status: 'Loaded',
      manifest: manifestFor('mod-b', [{ table: 'items', overrides: ['item-1'] }]),
    }
    const rows: RowsReader = (modId): Record<string, Record<string, unknown>> | null => {
      if (modId === 'mod-a') {
        return { 'item-1': { name: 'A' }, 'item-2': { name: 'A-2' }, 'item-3': { name: 'A-3' } }
      }
      if (modId === 'mod-b') {
        return { 'item-1': { name: 'B-replaced' }, 'item-4': { name: 'B-new' } }
      }
      return null
    }

    const merged = mergeTables([modA, modB], rows)
    const items = merged.tables.items
    expect([...items.keys()].sort()).toEqual(['item-1', 'item-2', 'item-3', 'item-4'])
    // The later mod replaces its overridden row.
    expect(items.get('item-1')?.data).toEqual({ name: 'B-replaced' })
    expect(items.get('item-1')?.modId).toBe('mod-b')
    // Rows it never overrode are the first mod's.
    expect(items.get('item-2')?.data).toEqual({ name: 'A-2' })
    expect(items.get('item-2')?.modId).toBe('mod-a')
    expect(items.get('item-3')?.modId).toBe('mod-a')
    expect(items.get('item-4')?.modId).toBe('mod-b')
    // No conflict was recorded.
    expect(merged.conflicts).toEqual([])
  })

  it('refuses a later mod to replace a row it did not list under overrides', () => {
    const modA: TableMergeInput = {
      id: 'mod-a',
      status: 'Loaded',
      manifest: manifestFor('mod-a', [{ table: 'items' }]),
    }
    const modB: TableMergeInput = {
      id: 'mod-b',
      status: 'Loaded',
      manifest: manifestFor('mod-b', [{ table: 'items' }]),
    }
    const rows: RowsReader = (modId): Record<string, Record<string, unknown>> | null =>
      modId === 'mod-a'
        ? { 'item-1': { name: 'A' } }
        : { 'item-1': { name: 'B-would-replace' }, 'item-2': { name: 'B-new' } }

    const merged = mergeTables([modA, modB], rows)
    const items = merged.tables.items
    // The row stays with the first mod, the refusal is recorded, and the new row lands.
    expect(items.get('item-1')?.data).toEqual({ name: 'A' })
    expect(items.get('item-1')?.modId).toBe('mod-a')
    expect(items.get('item-2')?.data).toEqual({ name: 'B-new' })
    expect(merged.conflicts).toEqual([{ modId: 'mod-b', table: 'items', rowId: 'item-1', reason: 'MOD_OVERRIDE_DENIED' }])
  })

  it('refuses an unrequested view with MOD_ACCESS_DENIED and serves a requested one', () => {
    const manifest = manifestFor('mod-a', [{ table: 'items' }], ['items'])
    const merged = mergeTables(
      [{ id: 'mod-a', status: 'Loaded', manifest: manifestFor('mod-a', [{ table: 'items' }], ['items']) }],
      (): Record<string, Record<string, unknown>> | null => ({ 'item-1': { name: 'A' } }),
    )
    // A requested view serves the merged rows.
    const view = viewFor(manifest, merged, 'items')
    expect(view.get('item-1')?.data).toEqual({ name: 'A' })
    // An unrequested view refuses.
    expect(() => viewFor(manifest, merged, 'settlements')).toThrow(ModViewRefusal)
    expect(() => viewFor(manifest, merged, 'settlements')).toThrow(/MOD_ACCESS_DENIED/)
  })

  it('emits the three events in order: mod.loaded, mod.table.merged, mod.failed', () => {
    const modA: TableMergeInput = {
      id: 'mod-a',
      status: 'Loaded',
      manifest: manifestFor('mod-a', [{ table: 'items' }]),
    }
    const modB: TableMergeInput = {
      id: 'mod-b',
      status: 'Failed',
      manifest: null,
      refusalCode: 'MOD_EXECUTABLE',
    }
    const rows: RowsReader = (modId): Record<string, Record<string, unknown>> | null => (modId === 'mod-a' ? { 'item-1': { name: 'A' } } : null)

    const merged = mergeTables([modA, modB], rows)
    expect(merged.events.map((e) => `${e.type}:${e.modId}`)).toEqual([
      'mod.loaded:mod-a',
      'mod.table.merged:mod-a',
      'mod.failed:mod-b',
    ])
    expect(merged.events[0].modId).toBe('mod-a')
    expect(merged.events[1].table).toBe('items')
    expect(merged.events[2].detail).toBe('MOD_EXECUTABLE')
  })

  it('validates a declared extension list and a views list', () => {
    // A declared extension with an unknown table refuses MOD_BAD_FORMAT.
    const badTable = validateMod(
      {
        id: 'mod-x',
        version: '1.0.0',
        engine: { min: '0.0.1', max: '0.2.0' },
        dependencies: [],
        files: [{ path: 'data/items.json', sha256: 'a'.repeat(64) }],
        extensions: [{ table: 'nonsense' }],
      },
      READ_FACTS,
      '0.1.2',
    )
    expect(badTable.valid).toBe(false)
    if (!badTable.valid) expect(badTable.refusal).toBe('MOD_BAD_FORMAT')

    // A declared views list with an unknown view refuses MOD_BAD_FORMAT.
    const badViews = validateMod(
      {
        id: 'mod-x',
        version: '1.0.0',
        engine: { min: '0.0.1', max: '0.2.0' },
        dependencies: [],
        files: [{ path: 'data/items.json', sha256: 'a'.repeat(64) }],
        views: ['teleport'],
      },
      READ_FACTS,
      '0.1.2',
    )
    expect(badViews.valid).toBe(false)
    if (!badViews.valid) expect(badViews.refusal).toBe('MOD_BAD_FORMAT')

    // A valid extension and views list passes and passes through.
    const good = validateMod(
      {
        id: 'mod-y',
        version: '1.0.0',
        engine: { min: '0.0.1', max: '0.2.0' },
        dependencies: [],
        files: [{ path: 'data/items.json', sha256: 'a'.repeat(64) }],
        extensions: [{ table: 'recipes', overrides: ['r-1'] }],
        views: ['items', 'clock'],
      },
      READ_FACTS,
      '0.1.2',
    )
    expect(good.valid).toBe(true)
    if (good.valid) {
      expect(good.manifest.extensions).toEqual([{ table: 'recipes', overrides: ['r-1'] }])
      expect(good.manifest.views).toEqual(['items', 'clock'])
    }
  })

  it('a manifest with no extensions or views stays valid and contributes nothing', () => {
    const manifest = validateMod(
      {
        id: 'mod-z',
        version: '1.0.0',
        engine: { min: '0.0.1', max: '0.2.0' },
        dependencies: [],
        files: [{ path: 'data/items.json', sha256: 'a'.repeat(64) }],
      },
      READ_FACTS,
      '0.1.2',
    )
    expect(manifest.valid).toBe(true)
    if (manifest.valid) {
      expect(manifest.manifest.extensions).toBeUndefined()
      expect(manifest.manifest.views).toBeUndefined()
    }
    const merged = mergeTables(
      [{ id: 'mod-z', status: 'Loaded', manifest: manifest.valid ? manifest.manifest : null }],
      () => null,
    )
    expect(merged.tables.items.size).toBe(0)
    expect(merged.events.map((e) => e.type)).toEqual(['mod.loaded'])
  })
})

// --- loadMods carries the merged tables ----------------------------------------

import { loadMods, type ModDirectoryReader } from '../../../src/engine/mods/load'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

function makeModOnDisk(dir: string, id: string, extensions: unknown): void {
  const path = join(dir, id)
  mkdirSync(path, { recursive: true })
  const manifest = {
    id,
    version: '1.0.0',
    engine: { min: '0.0.1', max: '0.2.0' },
    dependencies: [],
    files: [{ path: 'data/items.json', sha256: 'a'.repeat(64) }],
    extensions,
  }
  writeFileSync(join(path, 'mod.json'), JSON.stringify(manifest))
}

function makeReader(dir: string): ModDirectoryReader {
  return {
    listModDirs: () =>
      readdirSync(dir)
        .filter((n) => statSync(join(dir, n)).isDirectory())
        .map((n) => join(dir, n)),
    readManifest: (path: string) => JSON.parse(readFileSync(join(path, 'mod.json'), 'utf8')),
    readFacts: (_path: string, paths: readonly string[]): readonly ModFileFact[] =>
      paths.map((p) => ({ path: p, size: 10, sha256: 'a'.repeat(64) })),
  }
}

describe('loadMods carries the merged tables', () => {
  // spec: CITY-PACKAGE-R007.3
  it('merges the extension rows of the loaded mods and emits the three event types', () => {
    const dir = mkdtempSync(join(tmpdir(), 'tables-load-'))
    makeModOnDisk(dir, 'mod-a', [{ table: 'items' }])
    makeModOnDisk(dir, 'mod-b', [{ table: 'items', overrides: ['item-1'] }])

    const merged = loadMods(makeReader(dir), { dir, packageVersion: '0.1.2' }, {
      rows: (modId): Record<string, Record<string, unknown>> | null =>
        modId === 'mod-a'
          ? { 'item-1': { name: 'A' }, 'item-2': { name: 'A-2' } }
          : { 'item-1': { name: 'B-replaced' } },
    })

    expect(merged.loaded.map((m) => m.id)).toEqual(['mod-a', 'mod-b'])
    const items = merged.tables.items
    expect(items.get('item-1')?.data).toEqual({ name: 'B-replaced' })
    expect(items.get('item-2')?.data).toEqual({ name: 'A-2' })

    const eventTypes = merged.events.map((e) => e.type)
    expect(eventTypes).toContain('mod.loaded')
    expect(eventTypes).toContain('mod.table.merged')
    expect(eventTypes.filter((t) => t === 'mod.loaded')).toHaveLength(2)
  })
})
