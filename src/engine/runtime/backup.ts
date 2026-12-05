/**
 * @file backup.ts
 * @description CITY-RUNTIME-R004.3: backups roll automatically and restore
 * on request. The save module writes an automatic backup before each manual
 * save and every 5 minutes of play, and keeps the 5 newest in the object
 * store `backups`; the oldest is deleted when a sixth arrives.
 * `listBackups` and `restoreBackup` return the stored text; a restore
 * creates a new slot through the slot entry points and never overwrites. A
 * save that fails verification is stored with the label `rejected` instead
 * of being deleted.
 *
 * The backups live in their own IndexedDB database: the slots module opens
 * `arbora-city` at version 1, and two modules opening one database at
 * different versions would deadlock the versionchange upgrade, so each
 * storage module owns one database.
 */
// spec: CITY-RUNTIME-R004.3

import { createSlot, type SlotFactory, type SlotRecord } from './slots'

/** The IndexedDB database the backups live in. */
export const BACKUP_DATABASE = 'arbora-city-backups'
/** The object store the backup records live in. */
export const BACKUP_STORE = 'backups'
/** The schema version of the database. */
const BACKUP_DB_VERSION = 1
/** The newest backups the store keeps. */
export const BACKUP_LIMIT = 5
/** The play time between two automatic backups, in game seconds. */
export const BACKUP_INTERVAL_PLAY_S = 5 * 60

/** The labels a backup carries: the rolling `auto` ones and the `rejected` saves. */
export type BackupLabel = 'auto' | 'rejected'

/** One backup record as the object store holds it. */
export interface BackupRecord {
  /** The backup id; the record key of the store. */
  id: string
  /** The play time of the run, in game seconds. */
  playTimeS: number
  /** The simulation tick the backup was taken at. */
  tick: number
  /** The body id the save belongs to. */
  bodyId: string
  /** The thumbnail, at most 64 KiB. */
  thumbnail: string
  /** The save text of CITY-RUNTIME-R003.1. */
  save: string
  label: BackupLabel
}

/** What one backup write stores. */
export type BackupInput = Omit<BackupRecord, 'id'>

/** One restored backup: the new slot and the stored text. */
export interface RestoreResult {
  /** The new slot the restore created; a restore never overwrites. */
  slot: SlotRecord
  /** The stored text of the backup. */
  save: string
}

/** The injectable dependencies: a test injects a fake factory. */
export interface BackupDeps {
  factory?: SlotFactory
}

// spec: CITY-RUNTIME-R004.3 — the IndexedDB surface of the backups store,
// typed for the backup records.

/** One IndexedDB request of the backups store. */
export interface BackupRequest<T> {
  result: T
  error: unknown
  onsuccess: (() => void) | null
  onerror: (() => void) | null
}

/** The object store surface the backups use. */
export interface BackupObjectStore {
  put(value: BackupRecord): BackupRequest<void>
  get(key: string): BackupRequest<BackupRecord | undefined>
  delete(key: string): BackupRequest<void>
  getAll(): BackupRequest<BackupRecord[]>
}

/** The transaction surface the backups use. */
export interface BackupTransaction {
  objectStore(name: string): BackupObjectStore
  oncomplete: (() => void) | null
  onerror: (() => void) | null
  onabort: (() => void) | null
  abort(): void
}

/** The database surface the backups use. */
export interface BackupDatabase {
  objectStoreNames: { contains(name: string): boolean }
  createObjectStore(name: string, options: { keyPath: string }): void
  transaction(name: string, mode: 'readonly' | 'readwrite'): BackupTransaction
  close(): void
}

/** The open request surface the backups use. */
export interface BackupOpenRequest {
  result: BackupDatabase | null
  error: unknown
  onsuccess: (() => void) | null
  onerror: (() => void) | null
  onupgradeneeded: (() => void) | null
}

// spec: CITY-RUNTIME-R004.3 — the entry points.

/** True when an automatic backup is due: 5 minutes of play since the last one. */
export function backupDue(lastAutoPlayTimeS: number | null, playTimeS: number): boolean {
  return lastAutoPlayTimeS === null || playTimeS - lastAutoPlayTimeS >= BACKUP_INTERVAL_PLAY_S
}

/** Writes one backup; the oldest is deleted when a sixth arrives. */
export async function writeBackup(input: BackupInput, deps: BackupDeps = {}): Promise<BackupRecord> {
  const record: BackupRecord = { ...input, id: newBackupId() }
  await withTransaction(deps, 'readwrite', async (store) => {
    await requestValue(store.put(record))
  })
  // The roll: the newest BACKUP_LIMIT stay; the oldest are deleted.
  const records = await readAllBackups(deps)
  const kept = new Set([...records].sort((a, b) => b.playTimeS - a.playTimeS).slice(0, BACKUP_LIMIT).map((kept) => kept.id))
  for (const old of records) {
    if (!kept.has(old.id)) {
      await withTransaction(deps, 'readwrite', async (store) => {
        await requestValue(store.delete(old.id))
      })
    }
  }
  return record
}

/** Lists the backups, newest first. */
export async function listBackups(deps: BackupDeps = {}): Promise<BackupRecord[]> {
  const records = await readAllBackups(deps)
  return records.sort((a, b) => b.playTimeS - a.playTimeS)
}

/** Restores one backup into a new slot; the restore never overwrites. */
export async function restoreBackup(id: string, deps: BackupDeps = {}): Promise<RestoreResult> {
  const records = await readAllBackups(deps)
  const backup = records.find((record) => record.id === id)
  if (!backup) {
    throw new Error(`the backup ${id} does not exist`)
  }
  const slot = await createSlot(
    {
      kind: 'manual',
      name: `Backup ${backup.tick}`,
      playTimeS: backup.playTimeS,
      tick: backup.tick,
      bodyId: backup.bodyId,
      thumbnail: backup.thumbnail,
      save: backup.save,
    },
    deps,
  )
  return { slot, save: backup.save }
}

// spec: CITY-RUNTIME-R004.3 — the storage plumbing.

function readAllBackups(deps: BackupDeps): Promise<BackupRecord[]> {
  return withTransaction(deps, 'readonly', (store) => requestValue(store.getAll()))
}

let backupSequence = 0

/** One backup id: a UUID where the platform has one, a sequence otherwise. */
function newBackupId(): string {
  const uuid = globalThis.crypto?.randomUUID?.()
  if (uuid) return `backup-${uuid}`
  backupSequence += 1
  return `backup-${backupSequence}`
}

/** The open database of each factory, so the backups hold one connection per database. */
const openedDatabases = new WeakMap<object, Promise<BackupDatabase>>()

/** Opens the backups database, creating the store on the first open. */
function openDatabase(deps: BackupDeps): Promise<BackupDatabase> {
  const factory = deps.factory ?? globalThis.indexedDB
  if (!factory) return Promise.reject(new Error('the page has no IndexedDB'))
  const cached = openedDatabases.get(factory)
  if (cached) return cached
  const promise = openOnce(factory as { open(name: string, version: number): BackupOpenRequest }).catch((err: unknown) => {
    openedDatabases.delete(factory)
    throw err
  })
  openedDatabases.set(factory, promise)
  return promise
}

function openOnce(factory: { open(name: string, version: number): BackupOpenRequest }): Promise<BackupDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(BACKUP_DATABASE, BACKUP_DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (db !== null && !db.objectStoreNames.contains(BACKUP_STORE)) {
        db.createObjectStore(BACKUP_STORE, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => {
      const db = request.result
      if (db === null) reject(new Error('the backup database did not open'))
      else resolve(db)
    }
    request.onerror = () => reject(request.error ?? new Error('the backup database failed to open'))
  })
}

/** Waits for one request; the result arrives with `onsuccess`, the failure with `onerror`. */
function requestValue<T>(request: BackupRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('the backup request failed'))
  })
}

/**
 * Runs one transaction over the backups store with a single request inside
 * it, so no await ever leaves the transaction idle.
 */
async function withTransaction<T>(deps: BackupDeps, mode: 'readonly' | 'readwrite', run: (store: BackupObjectStore) => Promise<T>): Promise<T> {
  const db = await openDatabase(deps)
  return new Promise<T>((resolve, reject) => {
    let settled = false
    let failure: unknown = null
    const finish = (done: () => void): void => {
      if (settled) return
      settled = true
      done()
    }
    const tx = db.transaction(BACKUP_STORE, mode)
    tx.onerror = () => finish(() => reject(failure ?? new Error('the backup transaction failed')))
    tx.onabort = () => finish(() => reject(failure ?? new Error('the backup transaction aborted')))
    run(tx.objectStore(BACKUP_STORE)).then(
      (value) => finish(() => resolve(value)),
      (err) => {
        failure = err
        try {
          tx.abort()
        } catch {
          // The transaction already failed; the abort is best effort.
        }
        finish(() => reject(err))
      },
    )
  })
}