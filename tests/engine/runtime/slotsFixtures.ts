/**
 * @file slotsFixtures.ts
 * @description The shared in-memory IndexedDB fake for the slot suites: the
 * slots store with staged transactions. A transaction snapshots its store;
 * `abort` and a failed write roll the snapshot back, so a write that fails
 * midway leaves the old record intact.
 */
// spec: CITY-RUNTIME-R004.1
import type { SlotDatabase, SlotFactory, SlotObjectStore, SlotOpenRequest, SlotRecord, SlotRequest, SlotTransaction } from '../../../src/engine/runtime/slots'

/** A minimal in-memory IndexedDB: the slots store with staged transactions. */
export class FakeIndexedDB {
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
        objectStoreNames: { contains: (store: string) => databases.has(store) },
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