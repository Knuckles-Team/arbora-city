// spec: CITY-SOURCE-R014.1
/**
 * @file planetEdits.test.ts
 * @description The planet edit methods of the `CitySource` interface
 * (CITY-SOURCE-R014.1) and the six listed operations that carry them
 * (CITY-SOURCE-R014.2). The sibling rows of the R014 family extend this
 * file: the grant and the conflict flow (R014.3), the demo store (R014.4),
 * the writer wiring (R014.5), the hot-path proof (R014.6) and the owner
 * actions (R014.7).
 */
import { describe, expect, it } from 'vitest'
import { createDemoSource } from '../../src/source/demo/index'
import { createArboraSource, OPERATIONS } from '../../src/source/arbora'
import { planetEditsSupported } from '../../src/source/citySource'
import type { CitySource, PlanetEditEntry, PlanetRef, PlanetSnapshotRecord } from '../../src/source/citySource'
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
    // sequence the first call stored.
    let appendSeq = 1000
    const append = new RecordingTransport((op) => {
      if (op === 'fleet.city.planet.edits.append') return { last_seq: (appendSeq += 1) }
      throw new Error(`unexpected op ${op}`)
    })
    const writer: CitySource = createArboraSource(append)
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
})
