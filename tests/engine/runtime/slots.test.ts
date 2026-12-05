/**
 * @file slots.test.ts
 * @description CITY-RUNTIME-R004.1: the save slots in browser storage. Ten
 * manual slots fill and the 11th refuses `SLOT_FULL`; the quick and auto
 * slots are single; a write that fails midway leaves the old record equal by
 * digest; listing returns name, time, tick and thumbnail for each.
 */
// spec: CITY-RUNTIME-R004.1
import { describe, expect, it } from 'vitest'
import {
  createSlot,
  deleteSlot,
  listSlots,
  overwriteSlot,
  SLOT_DATABASE,
  SLOT_STORE,
  SlotRefusal,
  type SlotDatabase,
  type SlotFactory,
  type SlotInput,
  type SlotObjectStore,
  type SlotOpenRequest,
  type SlotRecord,
  type SlotRequest,
  type SlotTransaction,
} from '../../../src/engine/runtime/slots'
import { saveCity, type SaveContext } from '../../../src/engine/runtime/save'
import { createSimState } from '../../../src/engine/runtime/step'

const CTX: SaveContext = {
  mode: 'demo',
  seed: 42,
  clockState: 'Running',
  avatar: { mode: 'Street', position: [1, 2, 3], heading: 0.5, vehicleKind: null, interiorId: null },
  camera: { mode: 'Orbit', position: [4, 5, 6], target: [1, 2, 3] },
  mission: null,
}

/** The save text of one demo run: the `CitySave` JSON of CITY-RUNTIME-R003.1. */
const SAVE_TEXT = JSON.stringify(saveCity(createSimState(42), CTX))
/** A second save text, from another seed. */
const OTHER_SAVE_TEXT = JSON.stringify(saveCity(createSimState(43), CTX))
/** A small thumbnail stands in for the generated one. */
const THUMBNAIL = 'data:image/png;base64,iVBORw0KGgo='

/** One slot input, with the fields the test varies. */
function input(overrides: Partial<SlotInput> = {}): SlotInput {
  return {
    kind: 'manual',
    name: 'Slot',
    playTimeS: 0,
    tick: 0,
    bodyId: 'body-1',
    thumbnail: THUMBNAIL,
    save: SAVE_TEXT,
    ...overrides,
  }
}

describe('the save slots', () => {
  // spec: CITY-RUNTIME-R004.1
  it('ten_manual_slots_quick_auto_and_atomic_write', async () => {
    const db = new FakeIndexedDB()
    const deps = { factory: db.factory() }
    expect(SLOT_DATABASE).toBe('arbora-city')
    expect(SLOT_STORE).toBe('slots')

    // Ten manual slots fill the ring.
    for (let i = 0; i < 10; i += 1) {
      const record = await createSlot(input({ name: `Slot ${i + 1}`, playTimeS: i * 60, tick: i * 120, bodyId: `body-${i}` }), deps)
      expect(record.kind).toBe('manual')
    }

    // The 11th manual slot refuses SLOT_FULL.
    let refused: unknown = null
    try {
      await createSlot(input({ name: 'Slot 11' }), deps)
      throw new Error('the 11th manual slot was expected to refuse')
    } catch (err) {
      refused = err
    }
    expect(refused).toBeInstanceOf(SlotRefusal)
    expect((refused as SlotRefusal).code).toBe('SLOT_FULL')

    // The quick and auto slots are single: a second quick create overwrites the first.
    await createSlot(input({ kind: 'quick', name: 'Quick' }), deps)
    await createSlot(input({ kind: 'quick', name: 'Quick again', save: OTHER_SAVE_TEXT }), deps)
    await createSlot(input({ kind: 'auto', name: 'Auto' }), deps)
    const slots = await listSlots(deps)
    expect(slots.filter((record) => record.kind === 'manual')).toHaveLength(10)
    expect(slots.filter((record) => record.kind === 'quick')).toHaveLength(1)
    expect(slots.filter((record) => record.kind === 'auto')).toHaveLength(1)
    expect(slots.find((record) => record.kind === 'quick')?.save).toBe(OTHER_SAVE_TEXT)

    // A write that fails midway leaves the old record equal by digest.
    const first = slots.find((record) => record.kind === 'manual')
    expect(first).toBeDefined()
    if (!first) throw new Error('the first manual slot is missing')
    db.failWrites = true
    await expect(overwriteSlot(first.id, input({ name: 'Corrupted', save: OTHER_SAVE_TEXT }), deps)).rejects.toThrow()
    db.failWrites = false
    const kept = (await listSlots(deps)).find((record) => record.id === first.id)
    expect(kept?.save).toBe(first.save)
    expect(kept?.name).toBe(first.name)
    expect(kept?.tick).toBe(first.tick)

    // Listing returns name, time, tick and thumbnail for each record.
    for (const record of await listSlots(deps)) {
      expect(record.name.length).toBeGreaterThanOrEqual(1)
      expect(record.name.length).toBeLessThanOrEqual(32)
      expect(typeof record.playTimeS).toBe('number')
      expect(typeof record.tick).toBe('number')
      expect(typeof record.thumbnail).toBe('string')
      expect(record.thumbnail.length).toBeGreaterThan(0)
    }

    // The slot name and the thumbnail size are the record's contract.
    await expect(createSlot(input({ name: '' }), deps)).rejects.toThrow()
    await expect(createSlot(input({ name: 'x'.repeat(33) }), deps)).rejects.toThrow()
    await expect(createSlot(input({ thumbnail: 'x'.repeat(64 * 1024 + 1) }), deps)).rejects.toThrow()

    // A delete removes one slot; the undo of a delete lives in the backup of CITY-RUNTIME-R004.3.
    await deleteSlot(first.id, deps)
    expect((await listSlots(deps)).some((record) => record.id === first.id)).toBe(false)

    // Every open went to the one database, and the store the records live in is `slots`.
    expect(db.opened.every((name) => name === SLOT_DATABASE)).toBe(true)
    expect(db.opened.length).toBeGreaterThan(0)
    expect(db.hasStore(SLOT_STORE)).toBe(true)
  })
})

/**
 * A minimal in-memory IndexedDB: the slots store with staged transactions.
 * A transaction snapshots its store; `abort` and a failed write roll the
 * snapshot back, so a write that fails midway leaves the old record intact.
 */
class FakeIndexedDB {
  readonly opened: string[] = []
  failWrites = false
  private stores = new Map<string, Map<string, Map<string, SlotRecord>>>()
  private versions = new Map<string, number>()

  factory(): SlotFactory {
    return { open: (name, version) => this.open(name, version) }
  }

  hasStore(store: string): boolean {
    for (const databases of this.stores.values()) if (databases.has(store)) return true
    return false
  }

  private open(name: string, version: number): SlotOpenRequest {
    this.opened.push(name)
    const request: SlotOpenRequest = { result: null, error: null, onsuccess: null, onerror: null, onupgradeneeded: null }
    queueMicrotask(() => {
      const databases = this.stores.get(name) ?? new Map<string, Map<string, SlotRecord>>()
      this.stores.set(name, databases)
      const db: SlotDatabase = {
        objectStoreNames: { contains: (store) => databases.has(store) },
        createObjectStore: (store) => {
          databases.set(store, new Map())
        },
        transaction: (store) => new FakeTransaction(this, databases.get(store)),
        close: () => {},
      }
      request.result = db
      if (version > (this.versions.get(name) ?? 0)) request.onupgradeneeded?.()
      this.versions.set(name, version)
      request.onsuccess?.()
    })
    return request
  }
}

/** One transaction over one store: the store snapshot rolls back on abort or failure. */
class FakeTransaction implements SlotTransaction {
  oncomplete: (() => void) | null = null
  onerror: (() => void) | null = null
  onabort: (() => void) | null = null
  private readonly fake: FakeIndexedDB
  private readonly store: Map<string, SlotRecord>
  private snapshot: Map<string, SlotRecord>
  private pending = 0
  private settled = false
  private aborted = false

  constructor(fake: FakeIndexedDB, store: Map<string, SlotRecord> | undefined) {
    if (!store) throw new Error(`the transaction named a store that does not exist`)
    this.fake = fake
    this.store = store
    this.snapshot = new Map(store)
  }

  objectStore(name: string): SlotObjectStore {
    void name
    return new FakeStore(this, this.store, this.fake)
  }

  abort(): void {
    if (this.settled || this.aborted) return
    this.aborted = true
    this.rollback()
    this.settled = true
    this.pending = 0
    this.onabort?.()
  }

  /** Runs one request; the transaction commits once the last request finishes. */
  stage<T>(run: () => T): SlotRequest<T> {
    const request: SlotRequest<T> = { result: undefined as unknown as T, error: null, onsuccess: null, onerror: null }
    this.pending += 1
    queueMicrotask(() => {
      if (this.settled) return
      try {
        request.result = run()
      } catch (err) {
        request.error = err
        this.fail()
        request.onerror?.()
        return
      }
      request.onsuccess?.()
      this.pending -= 1
      if (this.pending === 0 && !this.settled && !this.aborted) {
        this.settled = true
        this.oncomplete?.()
      }
    })
    return request
  }

  private fail(): void {
    if (this.settled) return
    this.aborted = true
    this.rollback()
    this.settled = true
    this.pending = 0
    this.onerror?.()
  }

  private rollback(): void {
    this.store.clear()
    for (const [key, value] of this.snapshot) this.store.set(key, value)
  }
}

/** The slots store: reads see the live records, writes stage through the transaction. */
class FakeStore implements SlotObjectStore {
  private readonly tx: FakeTransaction
  private readonly store: Map<string, SlotRecord>
  private readonly fake: FakeIndexedDB

  constructor(tx: FakeTransaction, store: Map<string, SlotRecord>, fake: FakeIndexedDB) {
    this.tx = tx
    this.store = store
    this.fake = fake
  }

  put(value: SlotRecord): SlotRequest<void> {
    return this.tx.stage(() => {
      if (this.fake.failWrites) {
        // A write that fails midway: the record is half-written, then the write fails.
        this.store.set(value.id, { ...value, save: '' })
        throw new Error('IndexedDB: the write failed midway')
      }
      this.store.set(value.id, value)
    })
  }

  get(key: string): SlotRequest<SlotRecord | undefined> {
    return this.tx.stage(() => this.store.get(key))
  }

  delete(key: string): SlotRequest<void> {
    return this.tx.stage(() => {
      this.store.delete(key)
    })
  }

  getAll(): SlotRequest<SlotRecord[]> {
    return this.tx.stage(() => [...this.store.values()].map((record) => ({ ...record })))
  }

  count(): SlotRequest<number> {
    return this.tx.stage(() => this.store.size)
  }
}