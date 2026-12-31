// spec: CITY-SOURCE-R014.1, CITY-SOURCE-R014.3, CITY-SOURCE-R014.4, CITY-SOURCE-R014.7
/**
 * @file planetEdits.test.ts
 * @description The planet edit methods of the `CitySource` interface
 * (CITY-SOURCE-R014.1), the six listed operations that carry them
 * (CITY-SOURCE-R014.2), the grant, the conflict flow and the repeat
 * (CITY-SOURCE-R014.3), the demo store over the local save (R014.4) and
 * the owner actions and large brushes that carry their own previews
 * (CITY-SOURCE-R014.7). The sibling rows of the R014 family extend this
 * file: the writer wiring (R014.5) and the hot-path proof (R014.6).
 */
import { describe, expect, it, vi } from 'vitest'
import { createDemoSource } from '../../src/source/demo/index'
import { createArboraSource, OPERATIONS } from '../../src/source/arbora'
import { planetEditsSupported } from '../../src/source/citySource'
import type { CitySource, PlanetBrushApproval, PlanetEditEntry, PlanetEditPolicy, PlanetGrantTerms, PlanetRef, PlanetSnapshotRecord, PlanetWorldChange } from '../../src/source/citySource'
import { demoPlanetEdits, type DemoEditBackend, type DemoEditLog } from '../../src/source/demo/planetEdits'
import { SourceError } from '../../src/source/errors'
import { TransportError, type ArboraTransport } from '../../src/source/transport'

const TRANSPORT: ArboraTransport = { invoke: () => Promise.reject(new Error('no transport in the planet edits test')) }

/** The ref of one shared planet: the world, the body and the terrain recipe version. */
const REF: PlanetRef = { worldId: 'planet-edits-world', bodyId: 'planet-edits-body', recipeVersion: 'starter-v1' }

/** The six planet edit methods the interface gains (CITY-SOURCE-R014.1). */
const PLANET_METHODS = [
  'planetPolicy',
  'planetEdits',
  'appendPlanetEdits',
  'planetSnapshots',
  'putPlanetSnapshots',
  'trimPlanetEdits',
] as const

/** One append of the writer: entries behind the sequence the writer last read. */
const APPEND = { expectedSeq: 0, entries: [] as PlanetEditEntry[] }

/** A 32-lowercase-hexadecimal brick key. */
const BRICK_KEY = '0123456789abcdef0123456789abcdef'

const RECORDS: PlanetSnapshotRecord[] = []

/** One edit entry of the log, for the append and the wire assertions. */
function makeEntry(seq: number): PlanetEditEntry {
  return {
    seq,
    clientId: `planet-client-${seq}`,
    kind: 'edit',
    op: 'dig',
    params: { shape: 'sphere', centre: [0, 0, 0], radius: 1000 },
    bounds: [BRICK_KEY, BRICK_KEY],
    editLevel: 3,
    actor: 'planet-actor-1',
    tick: seq * 10,
  }
}

/** A source whose six planet methods all work and whose capability is on. */
function completeSource(): Record<string, unknown> {
  const ok = (): Promise<never> => Promise.resolve(undefined as never)
  return {
    capabilities: { heartbeat: false, edits: false, dispatch: false, control: false, planetEdits: true },
    planetPolicy: ok,
    planetEdits: ok,
    appendPlanetEdits: ok,
    planetSnapshots: ok,
    putPlanetSnapshots: ok,
    trimPlanetEdits: ok,
  }
}

/** A transport that records every call and answers it with one programmed reply. */
class RecordingTransport implements ArboraTransport {
  readonly calls: { op: string; params: Record<string, unknown> }[] = []
  private readonly answer: (op: string, params: Record<string, unknown>, index: number) => unknown
  constructor(answer: (op: string, params: Record<string, unknown>, index: number) => unknown) {
    this.answer = answer
  }
  async invoke(op: string, params: Record<string, unknown>): Promise<unknown> {
    this.calls.push({ op, params })
    return this.answer(op, params, this.calls.length - 1)
  }
  /** The recorded calls of one operation, in order. */
  of(op: string): { op: string; params: Record<string, unknown> }[] {
    return this.calls.filter((call) => call.op === op)
  }
}

/** One edit read the wire carries: a page of entries with the world revision. */
function editRead(worldRevision: number, entries: unknown[] = [], nextAfterSeq = 0): Record<string, unknown> {
  return { entries, next_after_seq: nextAfterSeq, end_seq: nextAfterSeq, world_revision: worldRevision }
}

/** One edit entry of the log under one client id, with an optional dig radius in millimetres. */
function namedEntry(clientId: string, seq: number, radiusMm = 1000): PlanetEditEntry {
  return {
    seq,
    clientId,
    kind: 'edit',
    op: 'dig',
    params: { shape: 'sphere', centre: [0, 0, 0], radius: radiusMm },
    bounds: [BRICK_KEY, BRICK_KEY],
    editLevel: 3,
    actor: 'planet-actor-1',
    tick: seq * 10,
  }
}

/** The grant terms the tests open under (CITY-SOURCE-R014.3). */
const GRANT_TERMS: PlanetGrantTerms = {
  writer: 'session-writer-1',
  actions: ['append', 'snapshotWrite', 'trim'],
  maxBrushM: 32,
  editsPerS: 10,
  endsAt: Date.now() + 3_600_000,
}

/** One entry as the store holds it. */
interface StoredEntry {
  clientId: string
  seq: number
  grantId?: string
}

/**
 * A transport that behaves like the planet store of the contract: grants
 * open through a preview and a confirm, an append refuses a stale sequence
 * with `EDIT_SEQ_CONFLICT`, and an edit read answers the entries behind a
 * sequence (CITY-SOURCE-R014.3).
 */
class PlanetStoreTransport implements ArboraTransport {
  readonly calls: { op: string; params: Record<string, unknown> }[] = []
  readonly stored: StoredEntry[] = []
  lastSeq = 0
  private grantNo = 0
  private planNo = 0
  private conflictsLeft = 0
  constructor(init: { stored?: StoredEntry[]; lastSeq?: number } = {}) {
    this.stored.push(...(init.stored ?? []))
    this.lastSeq = init.lastSeq ?? this.stored.length
  }
  /** Refuse the next `count` append calls with `EDIT_SEQ_CONFLICT`. */
  conflict(count: number): void {
    this.conflictsLeft = count
  }
  async invoke(op: string, params: Record<string, unknown>): Promise<unknown> {
    this.calls.push({ op, params })
    if (op === 'fleet.city.planet.grant.open') {
      if (params.execute === true) {
        this.grantNo += 1
        return { status: 'done', value: { grant_id: `grant-${this.grantNo}`, ends_at: params.ends_at } }
      }
      this.planNo += 1
      return { status: 'preview', plan_ref: `plan-${this.planNo}`, summary: 'open the grant' }
    }
    if (op === 'fleet.city.planet.grant.end') {
      return { state: 'ended', ended_at: Date.now() }
    }
    if (op === 'fleet.city.planet.edits.append') {
      if (this.conflictsLeft > 0) {
        this.conflictsLeft -= 1
        throw new TransportError('REFUSED', `expected_seq ${String(params.expected_seq)} is not the log end`, 'EDIT_SEQ_CONFLICT')
      }
      if (params.expected_seq !== this.lastSeq) {
        throw new TransportError('REFUSED', `expected_seq ${String(params.expected_seq)} is not the log end ${this.lastSeq}`, 'EDIT_SEQ_CONFLICT')
      }
      const callGrant = params.grant_id as string | undefined
      for (const entry of params.entries as { client_id: string; grant_id?: string }[]) {
        this.lastSeq += 1
        this.stored.push({ clientId: entry.client_id, seq: this.lastSeq, grantId: entry.grant_id ?? callGrant })
      }
      return { last_seq: this.lastSeq }
    }
    if (op === 'fleet.city.planet.edits') {
      const after = Number(params.after_seq)
      const entries = this.stored
        .filter((entry) => entry.seq > after)
        .slice(0, 1000)
        .map((entry) => ({
          seq: entry.seq,
          client_id: entry.clientId,
          kind: 'edit',
          op: 'dig',
          params: {},
          bounds: [BRICK_KEY, BRICK_KEY],
          edit_level: 0,
          actor: 'planet-actor-1',
          tick: entry.seq * 10,
          ...(entry.grantId !== undefined ? { grant_id: entry.grantId } : {}),
        }))
      return { entries, next_after_seq: this.lastSeq, end_seq: this.lastSeq, world_revision: 1 }
    }
    throw new Error(`unexpected op ${op}`)
  }
  /** The recorded calls of one operation, in order. */
  of(op: string): { op: string; params: Record<string, unknown> }[] {
    return this.calls.filter((call) => call.op === op)
  }
}

/**
 * A transport that behaves like the world owner of the contract: every
 * world change and every brush approval previews first and acts only on
 * its own confirm, a stale revision refuses `WORLD_CHANGED`, a caller who
 * is not the owner refuses `PLANET_OWNER_REQUIRED`, and an approval
 * carries its id and its expiry (CITY-SOURCE-R014.7, ARBORA-FLEET-R160.5
 * and ARBORA-FLEET-R160.6).
 */
class OwnerActionsTransport implements ArboraTransport {
  readonly calls: { op: string; params: Record<string, unknown> }[] = []
  readonly stored: { clientId: string; seq: number }[] = []
  /** The world revision the store holds; every change moves it by one. */
  revision = 4
  /** Whether the caller is the owner of the world. */
  owner = true
  /** The life of one approval in ms; the provider ends it after 10 minutes. */
  approvalTtlMs = 600_000
  lastSeq = 0
  private grantNo = 0
  private planNo = 0
  private approvalNo = 0
  constructor(init: { revision?: number } = {}) {
    if (init.revision !== undefined) this.revision = init.revision
  }
  async invoke(op: string, params: Record<string, unknown>): Promise<unknown> {
    this.calls.push({ op, params })
    if (op === 'fleet.city.planet.grant.open') {
      if (params.execute === true) {
        this.grantNo += 1
        return { status: 'done', value: { grant_id: `grant-${this.grantNo}`, ends_at: params.ends_at } }
      }
      this.planNo += 1
      return { status: 'preview', plan_ref: `plan-${this.planNo}`, summary: 'open the grant' }
    }
    if (op === 'fleet.city.planet.grant.end') {
      return { state: 'ended', ended_at: Date.now() }
    }
    if (op === 'fleet.city.planet.edits.append') {
      if (params.expected_seq !== this.lastSeq) {
        throw new TransportError('REFUSED', `expected_seq ${String(params.expected_seq)} is not the log end ${this.lastSeq}`, 'EDIT_SEQ_CONFLICT')
      }
      for (const entry of params.entries as { client_id: string }[]) {
        this.lastSeq += 1
        this.stored.push({ clientId: entry.client_id, seq: this.lastSeq })
      }
      return { last_seq: this.lastSeq }
    }
    if (op === 'fleet.city.planet.world.create') {
      if (!this.owner) throw new TransportError('REFUSED', 'only the owner creates a world', 'PLANET_OWNER_REQUIRED')
      if (params.execute === true) return { status: 'done', value: { world_id: params.world_id } }
      this.planNo += 1
      return { status: 'preview', plan_ref: `plan-${this.planNo}`, summary: 'create the world' }
    }
    if (op === 'fleet.city.planet.world.change') {
      if (!this.owner) throw new TransportError('REFUSED', 'only the owner changes a world', 'PLANET_OWNER_REQUIRED')
      if (params.expected_revision !== this.revision) {
        throw new TransportError('REFUSED', `expected_revision ${String(params.expected_revision)} is not the world revision ${this.revision}`, 'WORLD_CHANGED')
      }
      if (params.execute === true) {
        this.revision += 1
        return { status: 'done', value: { change: params.change, hidden_entries: 3 } }
      }
      this.planNo += 1
      return { status: 'preview', plan_ref: `plan-${this.planNo}`, summary: 'change the world' }
    }
    if (op === 'fleet.city.planet.brush.approve') {
      if (params.execute === true) {
        this.approvalNo += 1
        return { status: 'done', value: { approval_id: `appr-${this.approvalNo}`, expires_at: Date.now() + this.approvalTtlMs } }
      }
      this.planNo += 1
      return { status: 'preview', plan_ref: `plan-${this.planNo}`, summary: 'approve the brush' }
    }
    throw new Error(`unexpected op ${op}`)
  }
  /** The recorded calls of one operation, in order. */
  of(op: string): { op: string; params: Record<string, unknown> }[] {
    return this.calls.filter((call) => call.op === op)
  }
}

/** Open one grant on a source whose store answers the grant operations; the grant id comes back. */
async function openGrant(source: CitySource, terms: PlanetGrantTerms = GRANT_TERMS): Promise<string> {
  const preview = await source.openPlanetGrant(REF, terms)
  const outcome = await source.confirm(preview.planRef)
  expect(outcome.status).toBe('done')
  if (outcome.status !== 'done') throw new Error('the grant confirm did not settle')
  const value = outcome.value as { grantId?: string }
  return value.grantId ?? ''
}

describe('planet edit methods of the interface', () => {
  it('six_methods_on_both_sources', async () => {
    // Both sources type-check against the extended interface...
    const demo: CitySource = createDemoSource(42)
    const arbora: CitySource = createArboraSource(TRANSPORT)
    // ...and both carry the six methods the interface requires.
    for (const name of PLANET_METHODS) {
      expect(typeof demo[name], `demo.${name}`).toBe('function')
      expect(typeof arbora[name], `arbora.${name}`).toBe('function')
    }
    // The capability is true only when all six work: a source with five
    // methods reports the capability as false, whatever its flag says.
    const six = completeSource()
    expect(planetEditsSupported(six)).toBe(true)
    const { trimPlanetEdits: _omitted, ...five } = six
    expect(planetEditsSupported(five)).toBe(false)
    // A source with all six methods but the capability off reports it false.
    const off = { ...six, capabilities: { heartbeat: false, edits: false, dispatch: false, control: false, planetEdits: false } }
    expect(planetEditsSupported(off)).toBe(false)
    // The Arbora source carries the six listed operations (CITY-SOURCE-R014.2)
    // and reports the capability on; with the dead transport every call
    // rejects as a SourceError before any data moves.
    expect(planetEditsSupported(arbora)).toBe(true)
    await expect(arbora.planetPolicy(REF)).rejects.toBeInstanceOf(SourceError)
    await expect(arbora.planetEdits(REF, 0, 10)).rejects.toBeInstanceOf(SourceError)
    await expect(arbora.appendPlanetEdits(REF, APPEND)).rejects.toBeInstanceOf(SourceError)
    await expect(arbora.planetSnapshots(REF, [BRICK_KEY])).rejects.toBeInstanceOf(SourceError)
    await expect(arbora.putPlanetSnapshots(REF, RECORDS)).rejects.toBeInstanceOf(SourceError)
    await expect(arbora.trimPlanetEdits(REF, [1])).rejects.toBeInstanceOf(SourceError)
    // The demo source keeps its edits in the local save (CITY-SOURCE-R014.4):
    // its capability is on and digging works without a host. The node test
    // has no browser database, so the store keeps this page's edits in
    // memory — the save itself is proven by the demo store gate below.
    expect(planetEditsSupported(demo)).toBe(true)
    const demoReceipt = await demo.appendPlanetEdits(REF, { expectedSeq: 0, entries: [makeEntry(1)] })
    expect(demoReceipt).toEqual({ lastSeq: 1 })
    const demoRead = await demo.planetEdits(REF, 0, 10)
    expect(demoRead.entries).toHaveLength(1)
    expect(demoRead.entries[0]).toMatchObject({ seq: 1, clientId: 'planet-client-1', op: 'dig' })
    await expect(demo.planetPolicy(REF)).resolves.toMatchObject({ recipeVersion: REF.recipeVersion, bodies: [REF.bodyId] })
    await expect(demo.planetSnapshots(REF, [BRICK_KEY])).resolves.toMatchObject({ records: [] })
    // The same limits as the real one hold: an empty snapshot write refuses.
    await expect(demo.putPlanetSnapshots(REF, RECORDS)).rejects.toMatchObject({ code: 'PAYLOAD_INVALID' })
    await expect(demo.trimPlanetEdits(REF, [1])).resolves.toEqual({ trimmed: 1 })
  })

  it('operations_limits_and_schemas', async () => {
    // The six names are in the closed operation list, with their verb.
    const listed = new Map(OPERATIONS.map((entry) => [entry.op, entry.verb]))
    for (const op of ['fleet.city.planet.policy', 'fleet.city.planet.edits', 'fleet.city.planet.snapshots']) {
      expect(listed.get(op), `${op} is listed as a read`).toBe('ask')
    }
    for (const op of ['fleet.city.planet.edits.append', 'fleet.city.planet.snapshots.put', 'fleet.city.planet.edits.trim']) {
      expect(listed.get(op), `${op} is listed as a write`).toBe('write')
    }
    // 257 entries are split into two calls: 256 entries, then one behind the
    // sequence the first call stored. The append rides an open grant
    // (CITY-SOURCE-R014.3).
    let appendSeq = 1000
    const append = new RecordingTransport((op, params) => {
      if (op === 'fleet.city.planet.grant.open') {
        if (params.execute === true) return { status: 'done', value: { grant_id: 'grant-split', ends_at: Date.now() + 3_600_000 } }
        return { status: 'preview', plan_ref: 'plan-split', summary: 'open the grant' }
      }
      if (op === 'fleet.city.planet.edits.append') return { last_seq: (appendSeq += 1) }
      throw new Error(`unexpected op ${op}`)
    })
    const writer: CitySource = createArboraSource(append)
    await openGrant(writer)
    const entries = Array.from({ length: 257 }, (_, i) => makeEntry(i + 1))
    const receipt = await writer.appendPlanetEdits(REF, { expectedSeq: 0, entries })
    const appends = append.of('fleet.city.planet.edits.append')
    expect(appends).toHaveLength(2)
    expect(appends[0].params.entries as unknown[]).toHaveLength(256)
    expect(appends[1].params.entries as unknown[]).toHaveLength(1)
    expect(appends[0].params.expected_seq).toBe(0)
    expect(appends[1].params.expected_seq).toBe(1001)
    expect(appends[0].params.world_id).toBe(REF.worldId)
    expect(appends[0].params.body_id).toBe(REF.bodyId)
    expect(appends[0].params.recipe_version).toBe(REF.recipeVersion)
    expect(receipt).toEqual({ lastSeq: 1002 })
    // A wrong digest rejects with PAYLOAD_INVALID; the right one passes.
    const bytes = 'hello planet'
    const bytesB64 = Buffer.from(bytes, 'utf8').toString('base64')
    const wrongDigest = new RecordingTransport(() => ({
      records: [{ brick_key: BRICK_KEY, last_seq: 1, digest: 'a'.repeat(64), bytes_b64: bytesB64 }],
      world_revision: 1,
    }))
    await expect(createArboraSource(wrongDigest).planetSnapshots(REF, [BRICK_KEY])).rejects.toMatchObject({ code: 'PAYLOAD_INVALID' })
    const { createHash } = await import('node:crypto')
    const rightDigest = new RecordingTransport(() => ({
      records: [{ brick_key: BRICK_KEY, last_seq: 1, digest: createHash('sha256').update(bytes, 'utf8').digest('hex'), bytes_b64: bytesB64 }],
      world_revision: 1,
    }))
    const snap = await createArboraSource(rightDigest).planetSnapshots(REF, [BRICK_KEY])
    expect(snap.records).toHaveLength(1)
    expect(snap.records[0]).toMatchObject({ brickKey: BRICK_KEY, lastSeq: 1 })
    // A new world_revision starts the read again at 0: the world was reset,
    // restored or re-policy'd, and the old cursor is void.
    const revisions = new RecordingTransport((_op, _params, index) =>
      editRead(index === 0 ? 5 : index === 1 ? 6 : 6, [], 0))
    const reader: CitySource = createArboraSource(revisions)
    await reader.planetEdits(REF, 0, 100)
    await reader.planetEdits(REF, 3, 100)
    await reader.planetEdits(REF, 7, 100)
    const reads = revisions.of('fleet.city.planet.edits')
    expect(reads).toHaveLength(3)
    expect(reads[0].params.after_seq).toBe(0)
    expect(reads[1].params.after_seq).toBe(3)
    expect(reads[2].params.after_seq, 'the new revision restarts the read at 0').toBe(0)
    // An unknown operation turns the capability off.
    const unknown = new RecordingTransport(() => {
      throw new TransportError('REFUSED', 'the host does not serve the operation', 'OP_UNKNOWN')
    })
    const hostless: CitySource = createArboraSource(unknown)
    expect(hostless.capabilities.planetEdits).toBe(true)
    await expect(hostless.planetPolicy(REF)).rejects.toMatchObject({ code: 'OP_UNKNOWN' })
    expect(hostless.capabilities.planetEdits).toBe(false)
    expect(planetEditsSupported(hostless)).toBe(false)
  })

  // spec: CITY-SOURCE-R014.3
  it('grant_conflict_and_repeat', async () => {
    // An append without a grant refuses before the transport is reached.
    const bare = new PlanetStoreTransport()
    const bareSource: CitySource = createArboraSource(bare)
    await expect(bareSource.appendPlanetEdits(REF, { expectedSeq: 0, entries: [namedEntry('late-0', 1)] })).rejects.toMatchObject({
      code: 'PLANET_GRANT_REQUIRED',
    })
    expect(bare.calls).toHaveLength(0)

    // The preview states the six facts: the world, the writer, the allowed
    // actions, the largest brush, the edit rate and the end.
    const store = new PlanetStoreTransport({
      stored: [
        { clientId: 'other-1', seq: 1 },
        { clientId: 'other-2', seq: 2 },
        { clientId: 'other-3', seq: 3 },
      ],
      lastSeq: 3,
    })
    const owner: CitySource = createArboraSource(store)
    const preview = await owner.openPlanetGrant(REF, GRANT_TERMS)
    expect(preview).toMatchObject({
      worldId: REF.worldId,
      writer: 'session-writer-1',
      actions: ['append', 'snapshotWrite', 'trim'],
      maxBrushM: 32,
      editsPerS: 10,
      endsAt: GRANT_TERMS.endsAt,
    })
    expect(typeof preview.planRef).toBe('string')
    expect(preview.planRef.length).toBeGreaterThan(0)
    // A grant above the limits refuses before any call.
    await expect(owner.openPlanetGrant(REF, { ...GRANT_TERMS, maxBrushM: 33 })).rejects.toMatchObject({ code: 'INVALID_ARGUMENT' })
    await expect(owner.openPlanetGrant(REF, { ...GRANT_TERMS, editsPerS: 11 })).rejects.toMatchObject({ code: 'INVALID_ARGUMENT' })
    await expect(owner.openPlanetGrant(REF, { ...GRANT_TERMS, endsAt: Date.now() + 31 * 86_400_000 })).rejects.toMatchObject({
      code: 'INVALID_ARGUMENT',
    })
    expect(store.calls).toHaveLength(1)
    const grantId = await openGrant(owner)
    expect(grantId).toBe('grant-1')

    // A stale sequence: the store refuses, the writer loads the 3 missed
    // entries and stores its own 2 behind them, with new numbers.
    const mine = [namedEntry('mine-1', 4), namedEntry('mine-2', 5)]
    const receipt = await owner.appendPlanetEdits(REF, { expectedSeq: 0, entries: mine })
    expect(receipt).toEqual({ lastSeq: 5 })
    expect(store.stored.map((entry) => entry.clientId)).toEqual(['other-1', 'other-2', 'other-3', 'mine-1', 'mine-2'])
    const appends = store.of('fleet.city.planet.edits.append')
    expect(appends).toHaveLength(2)
    expect(appends[1].params.expected_seq).toBe(3)
    expect(appends[1].params.grant_id).toBe(grantId)
    const retryEntries = appends[1].params.entries as { seq: number; client_id: string; grant_id?: string }[]
    expect(retryEntries.map((entry) => entry.client_id)).toEqual(['mine-1', 'mine-2'])
    expect(retryEntries.map((entry) => entry.seq)).toEqual([4, 5])
    // Each stored entry holds the grant id.
    for (const entry of retryEntries) expect(entry.grant_id).toBe(grantId)
    expect(store.stored.filter((entry) => entry.clientId.startsWith('mine-')).every((entry) => entry.grantId === grantId)).toBe(true)

    // A second conflict stops the writer: it tells the person and keeps the
    // entries; none is dropped in silence.
    const rival = new PlanetStoreTransport({ stored: [{ clientId: 'other-1', seq: 1 }], lastSeq: 1 })
    rival.conflict(2)
    const stopped: CitySource = createArboraSource(rival)
    await openGrant(stopped)
    const kept = [namedEntry('kept-1', 2), namedEntry('kept-2', 3)]
    const stopErr: unknown = await stopped.appendPlanetEdits(REF, { expectedSeq: 0, entries: kept }).catch((err: unknown) => err)
    expect(stopErr).toBeInstanceOf(SourceError)
    expect((stopErr as SourceError).code).toBe('EDIT_SEQ_CONFLICT')
    expect((stopErr as Error).message).toContain('2 entries')
    expect(rival.of('fleet.city.planet.edits.append')).toHaveLength(2)
    expect(rival.stored.map((entry) => entry.clientId)).toEqual(['other-1'])
    expect(kept.map((entry) => entry.clientId)).toEqual(['kept-1', 'kept-2'])

    // A repeated batch with the same entries is stored once and returns the
    // stored sequence.
    const again = new PlanetStoreTransport()
    const repeater: CitySource = createArboraSource(again)
    await openGrant(repeater)
    const batch = [namedEntry('rep-1', 1), namedEntry('rep-2', 2)]
    const first = await repeater.appendPlanetEdits(REF, { expectedSeq: 0, entries: batch })
    expect(first).toEqual({ lastSeq: 2 })
    const second = await repeater.appendPlanetEdits(REF, { expectedSeq: 0, entries: batch })
    expect(second).toEqual({ lastSeq: 2 })
    expect(again.stored.map((entry) => entry.clientId)).toEqual(['rep-1', 'rep-2'])

    // An ended grant stops the next append: the end needs no preview and the
    // append never reaches the transport.
    const endStore = new PlanetStoreTransport()
    const ender: CitySource = createArboraSource(endStore)
    const endedId = await openGrant(ender)
    const ended = await ender.endPlanetGrant(REF, endedId)
    expect(ended).toMatchObject({ state: 'ended' })
    expect(typeof ended.endedAt).toBe('number')
    expect(endStore.of('fleet.city.planet.grant.end')).toHaveLength(1)
    await expect(ender.appendPlanetEdits(REF, { expectedSeq: 0, entries: [namedEntry('late-1', 1)] })).rejects.toMatchObject({
      code: 'PLANET_GRANT_REQUIRED',
    })
    expect(endStore.of('fleet.city.planet.edits.append')).toHaveLength(0)

    // A brush above 32 m always needs an approval; a smaller brush above the
    // grant exceeds it.
    const brushStore = new PlanetStoreTransport()
    const brushy: CitySource = createArboraSource(brushStore)
    await openGrant(brushy, { ...GRANT_TERMS, maxBrushM: 16 })
    await expect(brushy.appendPlanetEdits(REF, { expectedSeq: 0, entries: [namedEntry('big-1', 1, 16_500)] })).rejects.toMatchObject({
      code: 'PLANET_APPROVAL_REQUIRED',
    })
    await expect(brushy.appendPlanetEdits(REF, { expectedSeq: 0, entries: [namedEntry('mid-1', 1, 10_000)] })).rejects.toMatchObject({
      code: 'PLANET_GRANT_EXCEEDED',
    })
    expect(brushStore.of('fleet.city.planet.edits.append')).toHaveLength(0)

    // No recorded call holds a name, a token or an address.
    for (const transport of [bare, store, rival, again, endStore, brushStore]) {
      for (const call of transport.calls) {
        const text = JSON.stringify(call.params)
        expect(text).not.toContain('@')
        expect(text).not.toMatch(/"(name|player_name|token|email|address)"\s*:/)
      }
    }
  })

  // spec: CITY-SOURCE-R014.7
  it('owner_actions_preview_each_time', async () => {
    const store = new OwnerActionsTransport()
    const source: CitySource = createArboraSource(store)
    const policy: PlanetEditPolicy = { mode: 'claims', terraform: 'builder', freeBuild: false, playerFire: false }

    // The five operations are in the closed list with their verb.
    const listed = new Map(OPERATIONS.map((entry) => [entry.op, entry.verb]))
    for (const op of ['fleet.city.planet.world.create', 'fleet.city.planet.grant.open', 'fleet.city.planet.grant.end', 'fleet.city.planet.world.change', 'fleet.city.planet.brush.approve']) {
      expect(listed.get(op), `${op} is listed as a write`).toBe('write')
    }

    // A new world previews and acts only after its own confirm.
    const create = await source.createPlanetWorld({
      worldId: 'brand-new-world',
      policy,
      visibility: 'shared',
      bodies: ['brand-new-body'],
      recipeVersion: 'starter-v1',
      members: ['player-1', 'player-2'],
    })
    expect(create.status).toBe('preview')
    if (create.status !== 'preview') throw new Error('the world create did not preview')
    const creates = store.of('fleet.city.planet.world.create')
    expect(creates).toHaveLength(1)
    expect(creates[0].params.execute).toBeUndefined()
    expect(creates[0].params).toMatchObject({
      world_id: 'brand-new-world',
      policy: { mode: 'claims', terraform: 'builder', free_build: false, player_fire: false },
      visibility: 'shared',
      bodies: ['brand-new-body'],
      recipe_version: 'starter-v1',
      members: ['player-1', 'player-2'],
    })
    const created = await source.confirm(create.planRef)
    expect(created).toEqual({ status: 'done', value: { worldId: 'brand-new-world' } })
    const createdCalls = store.of('fleet.city.planet.world.create')
    expect(createdCalls).toHaveLength(2)
    expect(createdCalls[1].params).toMatchObject({ execute: true, plan_ref: create.planRef })
    // A confirmed plan does not run a second change.
    await expect(source.confirm(create.planRef)).rejects.toBeInstanceOf(SourceError)
    expect(store.of('fleet.city.planet.world.create')).toHaveLength(2)

    // Each of the five world changes previews and acts only after its own
    // confirm, whatever grant is open.
    const grantId = await openGrant(source)
    expect(grantId).toBe('grant-1')
    const tags = ['policy', 'recipe', 'restore', 'reset', 'delete'] as const
    const changeFor = (tag: (typeof tags)[number], revision: number): PlanetWorldChange => {
      switch (tag) {
        case 'policy':
          return { change: 'policy', expectedRevision: revision, policy: { ...policy, mode: 'locked' } }
        case 'recipe':
          return { change: 'recipe', expectedRevision: revision, recipeVersion: 'starter-v2' }
        case 'restore':
          return { change: 'restore', expectedRevision: revision, bodyId: 'brand-new-body', toSeq: 100 }
        case 'reset':
          return { change: 'reset', expectedRevision: revision }
        case 'delete':
          return { change: 'delete', expectedRevision: revision, typedWorldId: REF.worldId }
      }
    }
    let lastPlanRef = ''
    for (const tag of tags) {
      const change = changeFor(tag, store.revision)
      const before = store.revision
      const preview = await source.changePlanetWorld(REF, change)
      expect(preview.status, `the ${tag} change previews`).toBe('preview')
      if (preview.status !== 'preview') throw new Error('the world change did not preview')
      lastPlanRef = preview.planRef
      const done = await source.confirm(preview.planRef)
      expect(done, `the ${tag} change acts on its own confirm`).toEqual({ status: 'done', value: { change: tag, hiddenEntries: 3 } })
      expect(store.revision, `the ${tag} change moved the revision`).toBe(before + 1)
      const calls = store.of('fleet.city.planet.world.change')
      const previewCall = calls[calls.length - 2].params
      const executeCall = calls[calls.length - 1].params
      expect(executeCall).toMatchObject({ execute: true, plan_ref: preview.planRef, world_id: REF.worldId, expected_revision: before })
      if (tag === 'policy') {
        expect(previewCall).toMatchObject({ change: 'policy', policy: { mode: 'locked', terraform: 'builder', free_build: false, player_fire: false } })
        // The policy change leaves the open grant covering the session.
        const receipt = await source.appendPlanetEdits(REF, { expectedSeq: 0, entries: [namedEntry('under-grant', 1)] })
        expect(receipt).toEqual({ lastSeq: 1 })
        expect(store.of('fleet.city.planet.edits.append')).toHaveLength(1)
      } else if (tag === 'recipe') {
        expect(previewCall).toMatchObject({ change: 'recipe', recipe_version: 'starter-v2' })
      } else if (tag === 'restore') {
        expect(previewCall).toMatchObject({ change: 'restore', body_id: 'brand-new-body', to_seq: 100 })
      } else if (tag === 'reset') {
        expect(previewCall).toEqual({ world_id: REF.worldId, expected_revision: before, change: 'reset' })
      } else {
        // The typed world id confirms the delete; it never rides the wire.
        expect(previewCall).toEqual({ world_id: REF.worldId, expected_revision: before, change: 'delete' })
      }
      if (tag !== 'policy') {
        // Delete, reset, recipe and restore end the open grant: the next
        // append refuses and never reaches the transport.
        const appendsBefore = store.of('fleet.city.planet.edits.append').length
        await expect(source.appendPlanetEdits(REF, { expectedSeq: 1, entries: [namedEntry(`after-${tag}`, 2)] })).rejects.toMatchObject({
          code: 'PLANET_GRANT_REQUIRED',
        })
        expect(store.of('fleet.city.planet.edits.append')).toHaveLength(appendsBefore)
      }
    }
    // A confirmed plan does not run a second change.
    const changesBefore = store.of('fleet.city.planet.world.change').length
    await expect(source.confirm(lastPlanRef)).rejects.toBeInstanceOf(SourceError)
    expect(store.of('fleet.city.planet.world.change')).toHaveLength(changesBefore)

    // The end of a grant needs no preview: it acts on its first call and
    // carries `execute: true` with no plan.
    const endStore = new OwnerActionsTransport()
    const ender: CitySource = createArboraSource(endStore)
    const endedGrantId = await openGrant(ender)
    expect(endedGrantId).toBe('grant-1')
    const ended = await ender.endPlanetGrant(REF, endedGrantId)
    expect(ended).toMatchObject({ state: 'ended' })
    expect(typeof ended.endedAt).toBe('number')
    const endCalls = endStore.of('fleet.city.planet.grant.end')
    expect(endCalls).toHaveLength(1)
    expect(endCalls[0].params).toMatchObject({ execute: true, world_id: REF.worldId, grant_id: endedGrantId })
    expect(endCalls[0].params.plan_ref).toBeUndefined()

    // A caller who is not the owner refuses with PLANET_OWNER_REQUIRED.
    const strangerStore = new OwnerActionsTransport()
    strangerStore.owner = false
    const outsider: CitySource = createArboraSource(strangerStore)
    await expect(
      outsider.createPlanetWorld({ worldId: 'stranger-world', policy, visibility: 'shared', bodies: ['stranger-body'], recipeVersion: 'starter-v1', members: ['stranger-player'] }),
    ).rejects.toMatchObject({ code: 'PLANET_OWNER_REQUIRED' })
    await expect(outsider.changePlanetWorld(REF, { change: 'reset', expectedRevision: strangerStore.revision })).rejects.toMatchObject({
      code: 'PLANET_OWNER_REQUIRED',
    })
    expect(strangerStore.of('fleet.city.planet.world.create')).toHaveLength(1)
    expect(strangerStore.of('fleet.city.planet.world.change')).toHaveLength(1)

    // A change with an old revision refuses WORLD_CHANGED; the client reads
    // the policy again.
    const staleStore = new OwnerActionsTransport({ revision: 9 })
    const staler: CitySource = createArboraSource(staleStore)
    await expect(staler.changePlanetWorld(REF, { change: 'reset', expectedRevision: 4 })).rejects.toMatchObject({ code: 'WORLD_CHANGED' })
    expect(staleStore.of('fleet.city.planet.world.change')).toHaveLength(1)
    // The same refusal reaches the confirm when the revision moved between
    // the preview and the confirm.
    const movedStore = new OwnerActionsTransport({ revision: 4 })
    const mover: CitySource = createArboraSource(movedStore)
    const movedPreview = await mover.changePlanetWorld(REF, { change: 'reset', expectedRevision: 4 })
    if (movedPreview.status !== 'preview') throw new Error('the world change did not preview')
    movedStore.revision = 5
    await expect(mover.confirm(movedPreview.planRef)).rejects.toMatchObject({ code: 'WORLD_CHANGED' })

    // A delete without the typed world id sends nothing.
    const gateStore = new OwnerActionsTransport()
    const gated: CitySource = createArboraSource(gateStore)
    const missingTyped = { change: 'delete', expectedRevision: 4 } as unknown as PlanetWorldChange
    const wrongTyped: PlanetWorldChange = { change: 'delete', expectedRevision: 4, typedWorldId: 'another-world' }
    await expect(gated.changePlanetWorld(REF, missingTyped)).rejects.toMatchObject({ code: 'INVALID_ARGUMENT' })
    await expect(gated.changePlanetWorld(REF, wrongTyped)).rejects.toMatchObject({ code: 'INVALID_ARGUMENT' })
    // A policy change without a field and a change with an unknown field refuse.
    await expect(gated.changePlanetWorld(REF, { change: 'policy', expectedRevision: 4 })).rejects.toMatchObject({ code: 'INVALID_ARGUMENT' })
    const unknownField = { change: 'reset', expectedRevision: 4, extra: 'x' } as unknown as PlanetWorldChange
    await expect(gated.changePlanetWorld(REF, unknownField)).rejects.toMatchObject({ code: 'INVALID_ARGUMENT' })
    expect(gateStore.calls).toHaveLength(0)

    // A 40 m brush previews and acts only after its own confirm, whatever
    // grant is open; the approval covers exactly one entry, works once and
    // ends after 10 minutes.
    const brushStore = new OwnerActionsTransport()
    const brushy: CitySource = createArboraSource(brushStore)
    await openGrant(brushy, { ...GRANT_TERMS, maxBrushM: 16 })
    const big = namedEntry('big-1', 1, 20_000) // the 40 m dig brush
    const approvalPreview = await brushy.approvePlanetBrush(REF, big)
    expect(approvalPreview.status).toBe('preview')
    if (approvalPreview.status !== 'preview') throw new Error('the brush approval did not preview')
    const approveCalls = brushStore.of('fleet.city.planet.brush.approve')
    expect(approveCalls).toHaveLength(1)
    expect(approveCalls[0].params.execute).toBeUndefined()
    expect(approveCalls[0].params).toMatchObject({
      world_id: REF.worldId,
      body_id: REF.bodyId,
      recipe_version: REF.recipeVersion,
      entry: { client_id: 'big-1', op: 'dig', edit_level: 3 },
    })
    const beforeApproval = Date.now()
    const approved = await brushy.confirm(approvalPreview.planRef)
    const afterApproval = Date.now()
    expect(approved.status).toBe('done')
    if (approved.status !== 'done') throw new Error('the brush approval did not settle')
    const approval = approved.value as PlanetBrushApproval
    expect(approval.approvalId).toBe('appr-1')
    // The approval ends ten minutes after the moment the store granted it:
    // the two clock reads around the confirm bound that moment, so the
    // bounds never race a millisecond. The single upper bound against
    // `beforeApproval` alone failed the suite whenever the confirm crossed
    // one — the store's clock read is never before the first read.
    expect(approval.expiresAt).toBeGreaterThanOrEqual(beforeApproval + 600_000)
    expect(approval.expiresAt).toBeLessThanOrEqual(afterApproval + 600_000)
    const approvedCalls = brushStore.of('fleet.city.planet.brush.approve')
    expect(approvedCalls).toHaveLength(2)
    expect(approvedCalls[1].params).toMatchObject({ execute: true, plan_ref: approvalPreview.planRef })

    // The approved 40 m brush rides the append under the 16 m grant: the
    // approval is the gate for a brush above 32 m, whatever the grant says.
    const bigReceipt = await brushy.appendPlanetEdits(REF, { expectedSeq: 0, entries: [{ ...big, approvalId: approval.approvalId }] })
    expect(bigReceipt).toEqual({ lastSeq: 1 })
    expect(brushStore.stored.map((entry) => entry.clientId)).toEqual(['big-1'])

    // The approval works once and covers exactly one entry; another brush
    // and a reused id refuse with PLANET_APPROVAL_REQUIRED, and so does a
    // 40 m brush without an approval.
    await expect(
      brushy.appendPlanetEdits(REF, { expectedSeq: 1, entries: [{ ...namedEntry('big-2', 2, 20_000), approvalId: approval.approvalId }] }),
    ).rejects.toMatchObject({ code: 'PLANET_APPROVAL_REQUIRED' })
    await expect(brushy.appendPlanetEdits(REF, { expectedSeq: 1, entries: [{ ...big, approvalId: approval.approvalId }] })).rejects.toMatchObject({
      code: 'PLANET_APPROVAL_REQUIRED',
    })
    await expect(
      brushy.appendPlanetEdits(REF, { expectedSeq: 1, entries: [{ ...namedEntry('stray-1', 3, 1), approvalId: 'appr-999' }] }),
    ).rejects.toMatchObject({ code: 'PLANET_APPROVAL_REQUIRED' })
    await expect(brushy.appendPlanetEdits(REF, { expectedSeq: 1, entries: [namedEntry('big-3', 4, 20_000)] })).rejects.toMatchObject({
      code: 'PLANET_APPROVAL_REQUIRED',
    })
    expect(brushStore.of('fleet.city.planet.edits.append')).toHaveLength(1)

    // A brush that does not need an approval gets none.
    await expect(brushy.approvePlanetBrush(REF, namedEntry('small-1', 5, 1000))).rejects.toMatchObject({ code: 'INVALID_ARGUMENT' })
    expect(brushStore.of('fleet.city.planet.brush.approve')).toHaveLength(2)

    // An approval that has ended covers no entry.
    const expiredStore = new OwnerActionsTransport()
    expiredStore.approvalTtlMs = -1
    const expired: CitySource = createArboraSource(expiredStore)
    await openGrant(expired)
    const deadPreview = await expired.approvePlanetBrush(REF, big)
    if (deadPreview.status !== 'preview') throw new Error('the brush approval did not preview')
    await expired.confirm(deadPreview.planRef)
    await expect(expired.appendPlanetEdits(REF, { expectedSeq: 0, entries: [{ ...big, approvalId: 'appr-1' }] })).rejects.toMatchObject({
      code: 'PLANET_APPROVAL_REQUIRED',
    })
    expect(expiredStore.of('fleet.city.planet.edits.append')).toHaveLength(0)

    // No recorded call holds a name, a token or an address.
    for (const transport of [store, endStore, strangerStore, staleStore, movedStore, gateStore, brushStore, expiredStore]) {
      for (const call of transport.calls) {
        const text = JSON.stringify(call.params)
        expect(text).not.toContain('@')
        expect(text).not.toMatch(/"(name|player_name|token|email|address)"\s*:/)
      }
    }
  })
})

// spec: CITY-SOURCE-R014.4
/**
 * A stand-in for the local save: the log lives in a field, so a new store
 * on the same stand-in reads what the last page stored — the reload. The
 * stand-in is the fixture the test spec names; the demo source's own
 * default home is the one save store, which the store test below checks.
 */
class StandInSave implements DemoEditBackend {
  log: DemoEditLog | null = null
  saves = 0
  async load(): Promise<DemoEditLog | null> {
    return this.log
  }
  async save(log: DemoEditLog): Promise<void> {
    this.saves += 1
    this.log = log
  }
}

describe('the demo store checks the order', () => {
  // spec: CITY-SOURCE-R014.4
  it('demo_store_checks_the_order', async () => {
    const network = vi.spyOn(globalThis, 'fetch')
    // An append, a read: digging works without a host.
    const save = new StandInSave()
    const store = await demoPlanetEdits({ backend: save })
    const receipt = await store.appendPlanetEdits(REF, { expectedSeq: 0, entries: [makeEntry(1)] })
    expect(receipt).toEqual({ lastSeq: 1 })
    const read = await store.planetEdits(REF, 0, 10)
    expect(read.entries).toHaveLength(1)
    expect(read.entries[0]).toMatchObject({ seq: 1, clientId: 'planet-client-1', op: 'dig' })
    expect(read.endSeq).toBe(1)

    // A snapshot round-trip.
    const record: PlanetSnapshotRecord = {
      brickKey: BRICK_KEY,
      lastSeq: 1,
      digest: 'a'.repeat(64),
      bytesB64: Buffer.from('the pit', 'utf8').toString('base64'),
    }
    expect(await store.putPlanetSnapshots(REF, [record])).toEqual({ stored: 1, kept: 0 })
    expect((await store.planetSnapshots(REF, [BRICK_KEY])).records).toEqual([record])

    // A wrong sequence rejects; a repeated batch is accepted once: it
    // returns the stored sequence and stores nothing again.
    await expect(store.appendPlanetEdits(REF, { expectedSeq: 0, entries: [makeEntry(2)] })).rejects.toMatchObject({
      code: 'EDIT_SEQ_CONFLICT',
    })
    expect(await store.appendPlanetEdits(REF, { expectedSeq: 0, entries: [makeEntry(1)] })).toEqual({ lastSeq: 1 })
    expect((await store.planetEdits(REF, 0, 10)).entries).toHaveLength(1)
    // The same limits as the real one hold (CITY-SOURCE-R014.2): an empty
    // append, a page beyond 1000 and a trim beyond 4096 sequence numbers
    // refuse with PAYLOAD_INVALID, and a refused call stores nothing.
    await expect(store.appendPlanetEdits(REF, { expectedSeq: 1, entries: [] })).rejects.toMatchObject({ code: 'PAYLOAD_INVALID' })
    await expect(store.planetEdits(REF, 0, 1001)).rejects.toMatchObject({ code: 'PAYLOAD_INVALID' })
    await expect(store.trimPlanetEdits(REF, Array.from({ length: 4097 }, (_, index) => index + 1))).rejects.toMatchObject({
      code: 'PAYLOAD_INVALID',
    })
    // The local save writes each batch in one step: the append and the
    // snapshot write are the two saves the store made.
    expect(save.saves).toBe(2)

    // After a reload the pit is still there: a new store on the same save
    // reads the log the last page stored, labelled as demo.
    const reloaded = await demoPlanetEdits({ backend: save })
    const afterReload = await reloaded.planetEdits(REF, 0, 10)
    expect(afterReload.entries[0]).toMatchObject({ clientId: 'planet-client-1', op: 'dig' })
    expect(afterReload.endSeq).toBe(1)
    expect(save.log?.label).toBe('demo')

    // Without storage one notice shows and the edits end with the page.
    const notices: string[] = []
    const bare = await demoPlanetEdits({ notice: (notice) => notices.push(notice) })
    expect(notices).toHaveLength(1)
    await bare.appendPlanetEdits(REF, { expectedSeq: 0, entries: [makeEntry(1)] })
    const bareReload = await demoPlanetEdits({ notice: () => {} })
    expect((await bareReload.planetEdits(REF, 0, 10)).entries).toHaveLength(0)

    // No network call is made.
    expect(network).not.toHaveBeenCalled()
    network.mockRestore()
  })
})

// spec: CITY-SOURCE-R014.4
describe('the demo edits live in the one save store', () => {
  it('the_demo_source_keeps_its_edits_in_the_one_save_store', async () => {
    // The page's storage is a stub: the demo source's edit log lands in the
    // one save store, keyed by the source's world identity (CITY-WORLD-R122).
    const saved = new Map<string, string>()
    const storage = {
      getItem: (key: string): string | null => saved.get(key) ?? null,
      setItem: (key: string, value: string): void => { saved.set(key, value) },
    }
    const g = globalThis as { localStorage?: unknown }
    const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
    Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true })
    try {
      const receipt = await createDemoSource(42).appendPlanetEdits(REF, { expectedSeq: 0, entries: [makeEntry(1)] })
      expect(receipt).toEqual({ lastSeq: 1 })
      const raw = saved.get('arbora-city.world::42:planet-edits')
      expect(raw).toBeDefined()
      const log = JSON.parse(raw!) as DemoEditLog
      expect(log.label).toBe('demo')
      expect(log.lastSeq).toBe(1)
      expect(log.entries[0]).toMatchObject({ seq: 1, clientId: 'planet-client-1', op: 'dig' })
      // A second source on the same save reads the stored log: the reload.
      const reloaded = await createDemoSource(42).planetEdits(REF, 0, 10)
      expect(reloaded.entries).toHaveLength(1)
    } finally {
      if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
      else delete g.localStorage
    }
  })
})
