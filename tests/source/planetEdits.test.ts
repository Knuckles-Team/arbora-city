// spec: CITY-SOURCE-R014.1, CITY-SOURCE-R014.3
/**
 * @file planetEdits.test.ts
 * @description The planet edit methods of the `CitySource` interface
 * (CITY-SOURCE-R014.1), the six listed operations that carry them
 * (CITY-SOURCE-R014.2) and the grant, the conflict flow and the repeat
 * (CITY-SOURCE-R014.3). The sibling rows of the R014 family extend this
 * file: the demo store (R014.4), the writer wiring (R014.5), the hot-path
 * proof (R014.6) and the owner actions (R014.7).
 */
import { describe, expect, it } from 'vitest'
import { createDemoSource } from '../../src/source/demo/index'
import { createArboraSource, OPERATIONS } from '../../src/source/arbora'
import { planetEditsSupported } from '../../src/source/citySource'
import type { CitySource, PlanetEditEntry, PlanetGrantTerms, PlanetRef, PlanetSnapshotRecord } from '../../src/source/citySource'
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
    // The demo source keeps its store in the local save only once
    // CITY-SOURCE-R014.4 lands it: its capability is off and every call
    // refuses with PLANET_EDITS_UNSUPPORTED.
    expect(planetEditsSupported(demo)).toBe(false)
    await expect(demo.planetPolicy(REF)).rejects.toMatchObject({ code: 'PLANET_EDITS_UNSUPPORTED' })
    await expect(demo.planetEdits(REF, 0, 10)).rejects.toMatchObject({ code: 'PLANET_EDITS_UNSUPPORTED' })
    await expect(demo.appendPlanetEdits(REF, APPEND)).rejects.toMatchObject({ code: 'PLANET_EDITS_UNSUPPORTED' })
    await expect(demo.planetSnapshots(REF, [BRICK_KEY])).rejects.toMatchObject({ code: 'PLANET_EDITS_UNSUPPORTED' })
    await expect(demo.putPlanetSnapshots(REF, RECORDS)).rejects.toMatchObject({ code: 'PLANET_EDITS_UNSUPPORTED' })
    await expect(demo.trimPlanetEdits(REF, [1])).rejects.toMatchObject({ code: 'PLANET_EDITS_UNSUPPORTED' })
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
})
