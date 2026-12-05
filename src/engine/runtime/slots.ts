/**
 * @file slots.ts
 * @description CITY-RUNTIME-R004.1: the save slots in browser storage. The
 * player has 10 manual slots, one quick slot and one auto slot in the
 * IndexedDB database `arbora-city`, object store `slots`. Each record holds
 * the slot id, the name (1 to 32 characters), the play time, the tick, the
 * body id, a thumbnail of at most 64 KiB and the save text of
 * CITY-RUNTIME-R003.1 (the `CitySave` JSON its `serializeSimState` pipeline
 * produces). `createSlot`, `overwriteSlot`, `deleteSlot` and `listSlots` are
 * the only entry points; an 11th manual slot refuses `SLOT_FULL`, and a
 * failed write leaves the old slot unchanged. Every transaction holds one
 * request, so a read never keeps a write transaction alive between awaits.
 */
// spec: CITY-RUNTIME-R004.1

import { migrateSave, type MigrationStep } from './migrate'
import type { CitySave } from './save'

/** The IndexedDB database the slots live in. */
export const SLOT_DATABASE = 'arbora-city'
/** The object store the slot records live in. */
export const SLOT_STORE = 'slots'
/** The schema version of the database. */
const SLOT_DB_VERSION = 1
/** The manual slots the player has. */
export const MANUAL_SLOT_LIMIT = 10
/** The largest thumbnail a slot record holds, in characters (64 KiB). */
export const SLOT_THUMBNAIL_MAX = 64 * 1024
/** The shortest slot name. */
const SLOT_NAME_MIN = 1
/** The longest slot name. */
const SLOT_NAME_MAX = 32

/** The kinds of slots: ten manual, one quick and one auto. */
export type SlotKind = 'manual' | 'quick' | 'auto'

/** One slot record as the object store holds it. */
export interface SlotRecord {
  /** The slot id; the record key of the store. */
  id: string
  kind: SlotKind
  /** The slot name, 1 to 32 characters. */
  name: string
  /** The play time of the saved run, in game seconds. */
  playTimeS: number
  /** The simulation tick the save was taken at. */
  tick: number
  /** The body id the save belongs to. */
  bodyId: string
  /** The thumbnail, at most 64 KiB. */
  thumbnail: string
  /** The save text of CITY-RUNTIME-R003.1: the `CitySave` JSON. */
  save: string
}

/** What a create or an overwrite writes into a slot. */
export type SlotInput = Omit<SlotRecord, 'id'>

/** A refused slot operation. */
export class SlotRefusal extends Error {
  readonly code: 'SLOT_FULL'
  constructor(code: 'SLOT_FULL', message: string) {
    super(`${code}: ${message}`)
    this.name = 'SlotRefusal'
    this.code = code
  }
}

// spec: CITY-RUNTIME-R004.1 — the IndexedDB surface the slots use. The test
// injects a fake factory; `globalThis.indexedDB` stands in at run time.

/** One IndexedDB request: the result arrives with `onsuccess`, the failure with `onerror`. */
export interface SlotRequest<T> {
  result: T
  error: unknown
  onsuccess: (() => void) | null
  onerror: (() => void) | null
}

/** The object store surface the slots use. */
export interface SlotObjectStore {
  put(value: SlotRecord): SlotRequest<void>
  get(key: string): SlotRequest<SlotRecord | undefined>
  delete(key: string): SlotRequest<void>
  getAll(): SlotRequest<SlotRecord[]>
  count(): SlotRequest<number>
}

/** The transaction surface the slots use. */
export interface SlotTransaction {
  objectStore(name: string): SlotObjectStore
  oncomplete: (() => void) | null
  onerror: (() => void) | null
  onabort: (() => void) | null
  abort(): void
}

/** The database surface the slots use. */
export interface SlotDatabase {
  objectStoreNames: { contains(name: string): boolean }
  createObjectStore(name: string, options: { keyPath: string }): void
  transaction(name: string, mode: 'readonly' | 'readwrite'): SlotTransaction
  close(): void
}

/** The open request surface the slots use. */
export interface SlotOpenRequest {
  result: SlotDatabase | null
  error: unknown
  onsuccess: (() => void) | null
  onerror: (() => void) | null
  onupgradeneeded: (() => void) | null
}

/** The factory surface the slots use. */
export interface SlotFactory {
  open(name: string, version: number): SlotOpenRequest
}

/** The injectable dependencies: a test injects a fake factory. */
export interface SlotDeps {
  factory?: SlotFactory
  /** The migration steps of CITY-RUNTIME-R004.2; the hand-written chain stands in. */
  steps?: readonly MigrationStep[]
}

// spec: CITY-RUNTIME-R004.1 — the four entry points.

/** Creates one slot; the 11th manual slot refuses `SLOT_FULL`. */
export async function createSlot(input: SlotInput, deps: SlotDeps = {}): Promise<SlotRecord> {
  validateSlotInput(input)
  const records = await readAllSlots(deps)
  if (input.kind === 'manual') {
    const manual = records.filter((record) => record.kind === 'manual').length
    if (manual >= MANUAL_SLOT_LIMIT) {
      throw new SlotRefusal('SLOT_FULL', 'the ten manual slots are full')
    }
  } else {
    // The quick and the auto slot are single: a create overwrites the one of its kind.
    const existing = records.find((record) => record.kind === input.kind)
    if (existing) return writeSlot({ ...existing, ...input }, deps)
  }
  return writeSlot({ ...input, id: newSlotId() }, deps)
}

/** Overwrites one slot, keeping its id and kind. */
export async function overwriteSlot(id: string, input: SlotInput, deps: SlotDeps = {}): Promise<SlotRecord> {
  validateSlotInput(input)
  const existing = await readSlot(id, deps)
  if (existing === undefined) {
    throw new Error(`the slot ${id} does not exist`)
  }
  return writeSlot({ ...existing, ...input, id: existing.id, kind: existing.kind }, deps)
}

/** Deletes one slot; the undo of a delete lives in the backup of CITY-RUNTIME-R004.3. */
export function deleteSlot(id: string, deps: SlotDeps = {}): Promise<void> {
  return withTransaction(deps, 'readwrite', async (store) => {
    await requestValue(store.delete(id))
  })
}

/** Lists every slot: the manual ones first, then the quick and the auto, each by name. */
export function listSlots(deps: SlotDeps = {}): Promise<SlotRecord[]> {
  return withTransaction(deps, 'readonly', async (store) => {
    const records = await requestValue(store.getAll())
    const order: Record<SlotKind, number> = { manual: 0, quick: 1, auto: 2 }
    return records.sort((a, b) => order[a.kind] - order[b.kind] || a.name.localeCompare(b.name))
  })
}

/** One loaded slot: the save at the running version and its recorded digest. */
export interface LoadedSlot {
  /** The save, validated and at the running version. */
  save: CitySave
  /** The digest recorded for the loaded state. */
  digest: string
  /** True when the migration chain ran. */
  migrated: boolean
  /** The original text when a migration ran; null otherwise. */
  preMigrationCopy: string | null
}

/**
 * Loads one slot (CITY-RUNTIME-R004.2): the save's version is read first —
 * a newer version refuses `SAVE_VERSION_NEWER` — then the chain upgrades an
 * older save and `validateSave` checks the stored digest and the schema,
 * before any state is touched. The loaded state is validated again and its
 * digest recorded.
 */
export async function loadSlot(id: string, deps: SlotDeps = {}): Promise<LoadedSlot> {
  const record = await readSlot(id, deps)
  if (record === undefined) {
    throw new Error(`the slot ${id} does not exist`)
  }
  const migration = migrateSave(record.save, deps.steps ? { steps: deps.steps } : {})
  return {
    save: migration.save,
    digest: migration.save.demo?.digest ?? '',
    migrated: migration.migrated,
    preMigrationCopy: migration.migrated ? migration.preMigrationCopy : null,
  }
}

// spec: CITY-RUNTIME-R004.1 — the storage plumbing.

/** The record contract: a name of 1 to 32 characters, a thumbnail of at most 64 KiB, a save text. */
function validateSlotInput(input: SlotInput): void {
  if (input.name.length < SLOT_NAME_MIN || input.name.length > SLOT_NAME_MAX) {
    throw new Error(`the slot name must be ${SLOT_NAME_MIN} to ${SLOT_NAME_MAX} characters`)
  }
  if (input.thumbnail.length > SLOT_THUMBNAIL_MAX) {
    throw new Error(`the slot thumbnail must stay under ${SLOT_THUMBNAIL_MAX} characters`)
  }
  if (input.save.length === 0) {
    throw new Error('the slot save text is empty')
  }
}

let slotSequence = 0

/** One slot id: a UUID where the platform has one, a sequence otherwise. */
function newSlotId(): string {
  const uuid = globalThis.crypto?.randomUUID?.()
  if (uuid) return `slot-${uuid}`
  slotSequence += 1
  return `slot-${slotSequence}`
}

/** Reads every slot record in one readonly transaction. */
function readAllSlots(deps: SlotDeps): Promise<SlotRecord[]> {
  return withTransaction(deps, 'readonly', (store) => requestValue(store.getAll()))
}

/** Reads one slot record in one readonly transaction. */
function readSlot(id: string, deps: SlotDeps): Promise<SlotRecord | undefined> {
  return withTransaction(deps, 'readonly', (store) => requestValue(store.get(id)))
}

/** Writes one record in one read-write transaction; a failed write leaves the old record unchanged. */
function writeSlot(record: SlotRecord, deps: SlotDeps): Promise<SlotRecord> {
  return withTransaction(deps, 'readwrite', async (store) => {
    await requestValue(store.put(record))
    return record
  })
}

/** The open database of each factory, so the slots hold one connection per database. */
const openedDatabases = new WeakMap<SlotFactory, Promise<SlotDatabase>>()

/** Opens the slots database, creating the store on the first open. */
function openDatabase(deps: SlotDeps): Promise<SlotDatabase> {
  const factory = (deps.factory ?? globalThis.indexedDB) as unknown as SlotFactory
  const cached = openedDatabases.get(factory)
  if (cached) return cached
  const promise = openOnce(factory).catch((err: unknown) => {
    openedDatabases.delete(factory)
    throw err
  })
  openedDatabases.set(factory, promise)
  return promise
}

function openOnce(factory: SlotFactory): Promise<SlotDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(SLOT_DATABASE, SLOT_DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (db !== null && !db.objectStoreNames.contains(SLOT_STORE)) {
        db.createObjectStore(SLOT_STORE, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => {
      const db = request.result
      if (db === null) reject(new Error('the slot database did not open'))
      else resolve(db)
    }
    request.onerror = () => reject(request.error ?? new Error('the slot database failed to open'))
  })
}

/** Waits for one request; the result arrives with `onsuccess`, the failure with `onerror`. */
function requestValue<T>(request: SlotRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('the slot request failed'))
  })
}

/**
 * Runs one transaction over the slots store with a single request inside it,
 * so no await ever leaves the transaction idle. A failed request aborts the
 * transaction, which leaves the old records unchanged.
 */
async function withTransaction<T>(deps: SlotDeps, mode: 'readonly' | 'readwrite', run: (store: SlotObjectStore) => Promise<T>): Promise<T> {
  const db = await openDatabase(deps)
  return new Promise<T>((resolve, reject) => {
    let settled = false
    let failure: unknown = null
    const finish = (done: () => void): void => {
      if (settled) return
      settled = true
      done()
    }
    const tx = db.transaction(SLOT_STORE, mode)
    tx.onerror = () => finish(() => reject(failure ?? new Error('the slot transaction failed')))
    tx.onabort = () => finish(() => reject(failure ?? new Error('the slot transaction aborted')))
    run(tx.objectStore(SLOT_STORE)).then(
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