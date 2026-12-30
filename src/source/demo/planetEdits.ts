// spec: CITY-SOURCE-R014.4
/**
 * @file planetEdits.ts
 * @description CITY-SOURCE-R014.4: the demo source's planet edit store —
 * the six edit methods of the interface over the local save in the
 * database of the browser. It checks the sequence like the real one: the
 * append names the expected sequence and the store refuses another one
 * with `EDIT_SEQ_CONFLICT`, and a repeated batch with the same entries
 * returns the stored sequence. The local save writes a batch in one step;
 * the edits survive a reload. Without that storage they last as long as
 * the page, and the page says so once. It is always labelled as demo. No
 * network code: the store reads and writes the local save and nothing
 * else.
 *
 * The same limits as the real one hold (CITY-SOURCE-R014.2): a page read
 * carries 1..1000 entries, an append holds at least one entry, a snapshot
 * call holds at least one brick key or record, and a trim carries 1..4096
 * sequence numbers; each breach refuses `PAYLOAD_INVALID`, as the real
 * source refuses it. The 256-entry and 64-brick wire bounds are the real
 * source's chunking over its transport; the demo has no wire, so a batch
 * stores as one whole log in one step.
 */
import type {
  PlanetEditAppend,
  PlanetEditAppendReceipt,
  PlanetEditEntry,
  PlanetEditRead,
  PlanetEditTrimReceipt,
  PlanetPolicyRead,
  PlanetRef,
  PlanetSnapshotPutReceipt,
  PlanetSnapshotRead,
  PlanetSnapshotRecord,
} from '../citySource'
import { SourceError } from '../errors'

/**
 * The local save's edit store backend: the browser database or a
 * stand-in. The store loads the log once and writes every batch back in
 * one step.
 */
export interface DemoEditBackend {
  /** The stored log, or null when the save holds none. */
  load(): Promise<DemoEditLog | null>
  /** Store the log; the local save writes a batch in one step. */
  save(log: DemoEditLog): Promise<void>
}

/** The demo edit log as the local save holds it: always labelled as demo. */
export interface DemoEditLog {
  /** Always `demo`: the store is always labelled as demo. */
  label: 'demo'
  /** The world revision the log stands at. */
  worldRevision: number
  /** The last sequence the log holds. */
  lastSeq: number
  /** The entries of the log, in order. */
  entries: PlanetEditEntry[]
  /** The folded entries the trim moved out of the log, in order. */
  history: PlanetEditEntry[]
  /** The snapshot records, one per brick key. */
  snapshots: PlanetSnapshotRecord[]
}

/** The store's options: the local save's backend and the page's one notice. */
export interface DemoPlanetEditsOptions {
  /**
   * The local save's backend; `null` keeps the edits in memory. When the
   * option is absent the store takes the browser database, and a page
   * without it falls back to memory.
   */
  backend?: DemoEditBackend | null
  /** The one notice the page shows when the store has no local save. */
  notice?: (notice: string) => void
}

/** The demo edit store: the six edit methods over the local save. */
export interface DemoPlanetEdits {
  readonly label: 'demo'
  planetPolicy(ref: PlanetRef): Promise<PlanetPolicyRead>
  planetEdits(ref: PlanetRef, afterSeq: number, limit: number): Promise<PlanetEditRead>
  appendPlanetEdits(ref: PlanetRef, put: PlanetEditAppend): Promise<PlanetEditAppendReceipt>
  planetSnapshots(ref: PlanetRef, keys: readonly string[]): Promise<PlanetSnapshotRead>
  putPlanetSnapshots(ref: PlanetRef, records: readonly PlanetSnapshotRecord[]): Promise<PlanetSnapshotPutReceipt>
  trimPlanetEdits(ref: PlanetRef, seqs: readonly number[]): Promise<PlanetEditTrimReceipt>
}

/** The notice the page shows once when the store has no local save. */
const NO_SAVE_NOTICE = 'the demo page has no local save; planet edits last as long as the page'

/** The most entries one page read carries (CITY-SOURCE-R014.2). */
const PAGE_MAX = 1000
/** The most sequence numbers one trim carries (CITY-SOURCE-R014.2). */
const TRIM_MAX_SEQS = 4096

/**
 * Create the demo edit store. The backend is the option when one is
 * given, else the browser database when the page has one; without either
 * the edits live in memory for this page and the page says so once. The
 * same options give the same store.
 */
export async function demoPlanetEdits(options: DemoPlanetEditsOptions = {}): Promise<DemoPlanetEdits> {
  const backend = options.backend !== undefined ? options.backend : browserBackend()
  if (backend === null) options.notice?.(NO_SAVE_NOTICE)
  const loaded = backend === null ? null : await backend.load()
  let log: DemoEditLog = loaded ?? { label: 'demo', worldRevision: 1, lastSeq: 0, entries: [], history: [], snapshots: [] }
  const persist = async (): Promise<void> => {
    if (backend !== null) await backend.save(log)
  }

  const store: DemoPlanetEdits = {
    label: 'demo',
    planetPolicy: async (ref: PlanetRef): Promise<PlanetPolicyRead> => ({
      worldRevision: log.worldRevision,
      // The demo planet is the player's alone: open to the player, who
      // holds the terraform right; no grant covers a single player.
      policy: { mode: 'open', terraform: 'player', freeBuild: true, playerFire: true },
      freeBuild: true,
      playerFire: true,
      bodies: [ref.bodyId],
      recipeVersion: ref.recipeVersion,
      rights: ['terraform'],
      grant: null,
    }),
    planetEdits: async (_ref: PlanetRef, afterSeq: number, limit: number): Promise<PlanetEditRead> => {
      if (!Number.isInteger(limit) || limit < 1 || limit > PAGE_MAX) {
        throw new SourceError('PAYLOAD_INVALID', `the planet edit limit ${String(limit)} is outside 1..${String(PAGE_MAX)}`, 'planetEdits')
      }
      const page = log.entries.filter((entry) => entry.seq > afterSeq).slice(0, limit)
      return {
        entries: page,
        nextAfterSeq: page.length > 0 ? page[page.length - 1].seq : afterSeq,
        endSeq: log.lastSeq,
        worldRevision: log.worldRevision,
      }
    },
    appendPlanetEdits: async (_ref: PlanetRef, put: PlanetEditAppend): Promise<PlanetEditAppendReceipt> => {
      if (put.entries.length < 1) {
        throw new SourceError('PAYLOAD_INVALID', 'a planet edit append holds at least one entry', 'appendPlanetEdits')
      }
      // A repeated batch with the same entries returns the stored sequence
      // and stores nothing again (CITY-SOURCE-R014.7).
      const stored = new Set(log.entries.map((entry) => entry.clientId))
      if (put.entries.every((entry) => stored.has(entry.clientId))) return { lastSeq: log.lastSeq }
      // The append names the expected sequence and the store refuses
      // another one, like the real one.
      if (put.expectedSeq !== log.lastSeq) {
        throw new SourceError('EDIT_SEQ_CONFLICT', `expected_seq ${String(put.expectedSeq)} is not the log end ${String(log.lastSeq)}`, 'appendPlanetEdits')
      }
      let seq = log.lastSeq
      const fresh: PlanetEditEntry[] = []
      for (const entry of put.entries) {
        if (stored.has(entry.clientId)) continue
        seq += 1
        fresh.push({ ...entry, seq })
      }
      log = { ...log, lastSeq: seq, entries: [...log.entries, ...fresh] }
      await persist()
      return { lastSeq: seq }
    },
    planetSnapshots: async (_ref: PlanetRef, keys: readonly string[]): Promise<PlanetSnapshotRead> => {
      if (keys.length < 1) {
        throw new SourceError('PAYLOAD_INVALID', 'a planet snapshot read holds at least one brick key', 'planetSnapshots')
      }
      const wanted = new Set(keys)
      return {
        records: log.snapshots.filter((record) => wanted.has(record.brickKey)),
        worldRevision: log.worldRevision,
      }
    },
    putPlanetSnapshots: async (_ref: PlanetRef, records: readonly PlanetSnapshotRecord[]): Promise<PlanetSnapshotPutReceipt> => {
      if (records.length < 1) {
        throw new SourceError('PAYLOAD_INVALID', 'a planet snapshot write holds at least one record', 'putPlanetSnapshots')
      }
      const written = new Set(records.map((record) => record.brickKey))
      const kept = log.snapshots.filter((record) => !written.has(record.brickKey))
      log = { ...log, snapshots: [...kept, ...records] }
      await persist()
      return { stored: records.length, kept: kept.length }
    },
    trimPlanetEdits: async (_ref: PlanetRef, seqs: readonly number[]): Promise<PlanetEditTrimReceipt> => {
      if (seqs.length < 1 || seqs.length > TRIM_MAX_SEQS) {
        throw new SourceError('PAYLOAD_INVALID', `a planet edit trim holds 1..${String(TRIM_MAX_SEQS)} sequence numbers`, 'trimPlanetEdits')
      }
      const cut = new Set(seqs)
      const trimmed = log.entries.filter((entry) => cut.has(entry.seq))
      if (trimmed.length === 0) return { trimmed: 0 }
      log = {
        ...log,
        entries: log.entries.filter((entry) => !cut.has(entry.seq)),
        history: [...log.history, ...trimmed],
      }
      await persist()
      return { trimmed: trimmed.length }
    },
  }
  return store
}

// The browser database is reached only through the guard below, so a page
// without it — and the node test — keeps the edits in memory.

/** The demo save's database name in the browser. */
const DB_NAME = 'arbora-city-demo-edits'
/** The demo save's object store name in the browser. */
const STORE_NAME = 'planet-edits'
/** The demo save's database version. */
const DB_VERSION = 1
/** The one record the store holds: the demo edit log. */
const LOG_KEY = 'log'

/**
 * The browser database backend, or null when the page has no IndexedDB:
 * the node test and a private page fall back to memory.
 */
function browserBackend(): DemoEditBackend | null {
  if (typeof indexedDB === 'undefined') return null
  const factory = indexedDB
  const open = (): Promise<IDBDatabase> =>
    new Promise((resolve, reject) => {
      const request = factory.open(DB_NAME, DB_VERSION)
      request.onerror = () => reject(request.error ?? new Error('the demo save database refused to open'))
      request.onsuccess = () => resolve(request.result)
      request.onupgradeneeded = (event) => {
        const database = (event.target as IDBOpenDBRequest).result as IDBDatabase
        if (!database.objectStoreNames.contains(STORE_NAME)) database.createObjectStore(STORE_NAME)
      }
    })
  return {
    load: async (): Promise<DemoEditLog | null> => {
      const database = await open()
      try {
        return await new Promise<DemoEditLog | null>((resolve, reject) => {
          const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(LOG_KEY)
          request.onsuccess = () => resolve((request.result as DemoEditLog | undefined) ?? null)
          request.onerror = () => reject(request.error ?? new Error('the demo save read failed'))
        })
      } finally {
        database.close()
      }
    },
    save: async (log: DemoEditLog): Promise<void> => {
      const database = await open()
      try {
        await new Promise<void>((resolve, reject) => {
          const transaction = database.transaction(STORE_NAME, 'readwrite')
          transaction.objectStore(STORE_NAME).put(log, LOG_KEY)
          transaction.oncomplete = () => resolve()
          transaction.onerror = () => reject(transaction.error ?? new Error('the demo save write failed'))
          transaction.onabort = () => reject(transaction.error ?? new Error('the demo save write aborted'))
        })
      } finally {
        database.close()
      }
    },
  }
}
