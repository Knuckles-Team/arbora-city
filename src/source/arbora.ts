/**
 * @file arbora.ts
 * @description The Arbora source over an injected transport (CITY-SOURCE-R002).
 * Every call goes through `transport.invoke`, is bounded by a timeout, and its
 * result is parsed with a schema (CITY-SOURCE-R001.2) before it leaves; the
 * source adds no fact. Parse failures refuse with `SourceError`
 * `{ code: 'SCHEMA_MISMATCH', op, issues }`.
 */
import type { CitySource, WriteOutcome, HeartbeatReceipt, ToolList, ToolItem, ApprovalList, ApprovalItem, ApprovalFilter, ApprovalDecision, ProposalList, ProposalItem, ProposalDecision, SourceCapabilities, PlanetRef, PlanetEditEntry, PlanetEditAppend, PlanetEditAppendReceipt, PlanetEditRead, PlanetPolicyRead, PlanetSnapshotRecord, PlanetSnapshotRead, PlanetSnapshotPutReceipt, PlanetEditTrimReceipt, PlanetGrantAction, PlanetGrantTerms, PlanetGrantPreview, PlanetGrantEndReceipt, PlanetWorldCreate, PlanetWorldChange, PlanetWorldCreateReceipt, PlanetWorldChangeReceipt, PlanetBrushApproval } from './citySource'
import {
  parseResult,
  layoutOverrideSchema,
  heartbeatReceiptSchema,
  writeOutcomeWireSchema,
  writeOutcomeSchema,
  toolPageWireSchema,
  toolListSchema,
  approvalListWireSchema,
  approvalListSchema,
  approvalItemWireSchema,
  approvalItemSchema,
  proposalListWireSchema,
  proposalListSchema,
  planetPolicyWireSchema,
  planetEditEntryWireSchema,
  planetEditReadWireSchema,
  planetEditAppendResultWireSchema,
  planetSnapshotReadWireSchema,
  planetSnapshotRecordWireSchema,
  planetSnapshotPutResultWireSchema,
  planetEditTrimResultWireSchema,
  planetGrantOpenResultWireSchema,
  planetGrantEndResultWireSchema,
  planetWorldCreateResultWireSchema,
  planetWorldChangeResultWireSchema,
  planetBrushApproveResultWireSchema,
  planetWorldCreateInputSchema,
  planetWorldChangeInputSchema,
  verifyPlanetDigests,
} from './schemas'
import type { FleetServer } from '../engine/core/ecosystem'
import type { LayoutOverride } from '../engine/core/layoutEdit'
import type { AvatarHeartbeat } from '../engine/core/types'
import { editsOf, fleetCensusSchema, fleetOf, layoutOf, parseEditLayer, storedLayer, type EditLayer } from './arboraWire'
import { TransportError, type ArboraTransport } from './transport'
import { SourceError } from './errors'
import operations from './operations.json'
import { z } from 'zod'

// spec: CITY-SOURCE-R001.3
/** The closed operation list: every op the source may call, and its verb. */
export const OPERATIONS = operations

/** The allowlist of op ids, exactly the list in `operations.json`. */
const ALLOWED_OPS: ReadonlySet<string> = new Set(operations.map((entry) => entry.op))

/** Refuse an op absent from the closed list, before the transport. */
function assertListed(op: string): void {
  if (!ALLOWED_OPS.has(op)) {
    throw new SourceError('OP_NOT_LISTED', `the op ${op} is absent from the closed operation list`, op)
  }
}

/**
 * The one gate between the source and the transport: a listed op is invoked,
 * an absent one raises `SourceError` `OP_NOT_LISTED` before the transport.
 */
export function invokeListed(op: string, params: Record<string, unknown>, transport: ArboraTransport): Promise<unknown> {
  assertListed(op)
  return transport.invoke(op, params)
}

// spec: CITY-SOURCE-R014.2 -- the six listed operations carry the edits:
// a page holds at most 1000 entries or 1 MiB, an append at most 256 entries
// or 256 KiB, a snapshot call at most 64 bricks or 4 MiB, and a trim at most
// 4096 sequence numbers.
/** The most entries one append call carries. */
const APPEND_MAX_ENTRIES = 256
/** The most bytes one append call carries. */
const APPEND_MAX_BYTES = 256 * 1024
/** The most bricks one snapshot call carries. */
const SNAPSHOT_MAX_BRICKS = 64
/** The most bytes one snapshot write call carries. */
const SNAPSHOT_MAX_BYTES = 4 * 1024 * 1024
/** The most sequence numbers one trim call carries. */
const TRIM_MAX_SEQS = 4096

/** The key one shared planet is tracked by: world, body and recipe version. */
function refKey(ref: PlanetRef): string {
  return `${ref.worldId}\u0000${ref.bodyId}\u0000${ref.recipeVersion}`
}

/** The ref as the wire carries it: the names are snake case there. */
function refWire(ref: PlanetRef): Record<string, unknown> {
  return { world_id: ref.worldId, body_id: ref.bodyId, recipe_version: ref.recipeVersion }
}

/** One edit entry as the wire carries it. */
function toWireEntry(entry: PlanetEditEntry): Record<string, unknown> {
  const wire: Record<string, unknown> = {
    seq: entry.seq,
    client_id: entry.clientId,
    kind: entry.kind,
    op: entry.op,
    params: entry.params,
    bounds: entry.bounds,
    edit_level: entry.editLevel,
    actor: entry.actor,
    tick: entry.tick,
  }
  if (entry.grantId !== undefined) wire.grant_id = entry.grantId
  if (entry.approvalId !== undefined) wire.approval_id = entry.approvalId
  return wire
}

/** One edit entry as the city carries it. */
function toEntry(wire: z.infer<typeof planetEditEntryWireSchema>): PlanetEditEntry {
  const entry: PlanetEditEntry = {
    seq: wire.seq,
    clientId: wire.client_id,
    kind: 'edit',
    op: wire.op,
    params: wire.params,
    bounds: wire.bounds,
    editLevel: wire.edit_level,
    actor: wire.actor,
    tick: wire.tick,
  }
  if (wire.grant_id !== undefined) entry.grantId = wire.grant_id
  if (wire.approval_id !== undefined) entry.approvalId = wire.approval_id
  return entry
}

/** One snapshot record as the wire carries it. */
function toWireRecord(record: PlanetSnapshotRecord): Record<string, unknown> {
  return { brick_key: record.brickKey, last_seq: record.lastSeq, digest: record.digest, bytes_b64: record.bytesB64 }
}

/** One snapshot record as the city carries it. */
function toRecord(wire: z.infer<typeof planetSnapshotRecordWireSchema>): PlanetSnapshotRecord {
  return { brickKey: wire.brick_key, lastSeq: wire.last_seq, digest: wire.digest, bytesB64: wire.bytes_b64 }
}

/** The wire size of one edit entry, in UTF-8 bytes. */
function entryBytes(entry: PlanetEditEntry): number {
  return new TextEncoder().encode(JSON.stringify(toWireEntry(entry))).length
}

/**
 * Split items into calls of at most `maxCount` items and at most `maxBytes`
 * bytes, keeping the order. A chunk never splits an item across calls.
 */
function chunkBy<T>(items: readonly T[], maxCount: number, sizeOf: (item: T) => number, maxBytes: number): T[][] {
  const chunks: T[][] = [[]]
  let count = 0
  let bytes = 0
  for (const item of items) {
    const size = sizeOf(item)
    if (count > 0 && (count >= maxCount || bytes + size > maxBytes)) {
      chunks.push([])
      count = 0
      bytes = 0
    }
    chunks[chunks.length - 1].push(item)
    count += 1
    bytes += size
  }
  return chunks
}

// spec: CITY-SOURCE-R014.3 -- one confirmed grant covers the edits of a
// session: the largest brush is at most 32 m, the rate at most 10 edits per
// second for one player, and the end at most 30 days away.
/** The largest brush one grant carries, in metres. */
const MAX_GRANT_BRUSH_M = 32
/** The largest edit rate one grant carries, in edits per second. */
const MAX_GRANT_EDITS_PER_S = 10
/** The longest window one grant carries, in milliseconds: 30 days. */
const MAX_GRANT_WINDOW_MS = 30 * 24 * 60 * 60 * 1000

/** The wire names of the grant actions (ARBORA-FLEET-R160.4). */
const GRANT_ACTIONS_TO_WIRE: Record<PlanetGrantAction, string> = { append: 'append', snapshotWrite: 'snapshot_write', trim: 'trim' }
/** The engine names of the grant actions, from the wire. */
const GRANT_ACTIONS_FROM_WIRE: Record<string, PlanetGrantAction> = { append: 'append', snapshot_write: 'snapshotWrite', trim: 'trim' }

/**
 * The brush of one entry in metres (CITY-SOURCE-R014.3): the widest extent
 * the operation carries — the diameter of a dig or a flatten, the wide side
 * of a tunnel, the diameter of a crater. The sizes are integers in
 * millimetres on the wire (CITY-PLANET-R019.5).
 */
export function brushMeters(entry: PlanetEditEntry): number {
  const num = (value: unknown): number => (typeof value === 'number' ? value : 0)
  const params = entry.params
  let mm = 0
  if (entry.op === 'dig' || entry.op === 'flatten') mm = 2 * num(params.radius)
  else if (entry.op === 'tunnel') mm = Math.max(num(params.width), num(params.height))
  else if (entry.op === 'crater') mm = num(params.diameter)
  return mm / 1000
}

/** Whether one failed call is the store refusing a stale sequence. */
function isSeqConflict(err: unknown): boolean {
  if (!(err instanceof SourceError)) return false
  return err.code === 'EDIT_SEQ_CONFLICT' || (err instanceof TransportError && err.refusal === 'EDIT_SEQ_CONFLICT')
}

// spec: CITY-SOURCE-R008
/**
 * The platform's two plan refusals. A write that meets one rejects with a
 * `SourceError` of the same code; the refusal label arrives as the
 * transport's `refusal`, or as its code when no label is set.
 */
const PLAN_REFUSAL_CODES: readonly string[] = ['PLAN_EXPIRED', 'PLAN_CONSUMED']

/**
 * Map one write refusal onto the row's typed refusal: a `PLAN_EXPIRED` or
 * `PLAN_CONSUMED` refusal rejects with a `SourceError` of the same code.
 * Every other error passes through untouched.
 */
function asPlanRefusal(err: unknown, op: string): unknown {
  if (err instanceof SourceError) {
    const label = err instanceof TransportError ? (err.refusal ?? err.code) : err.code
    if (typeof label === 'string' && PLAN_REFUSAL_CODES.includes(label)) {
      return new SourceError(label, err.message, op)
    }
  }
  return err
}

// spec: CITY-SOURCE-R014.7 -- the planet refusals of the family contract
// (planet-operations.md, "Refusal codes"). They arrive as the transport's
// refusal label and leave as a `SourceError` of the same code, so the
// engine sees one typed refusal, never a bare transport error.
const PLANET_REFUSAL_CODES: readonly string[] = [
  'PLANET_GRANT_REQUIRED',
  'PLANET_GRANT_EXCEEDED',
  'PLANET_APPROVAL_REQUIRED',
  'PLANET_RIGHT_REQUIRED',
  'PLANET_OWNER_REQUIRED',
  'PLANET_TRIM_UNCOVERED',
  'WORLD_CHANGED',
  'EDIT_SEQ_CONFLICT',
  'PLANET_LOG_FULL',
  'PLANET_RESTORE_UNAVAILABLE',
  'PLANET_WORLD_STATE_ILLEGAL',
  'CONFIRMATION_REQUIRED',
  'INVALID_ARGUMENT',
  'NOT_FOUND',
]

/** Map one planet refusal onto the typed refusal of its code; else pass through. */
function asPlanetRefusal(err: unknown, op: string): unknown {
  if (err instanceof TransportError && typeof err.refusal === 'string' && PLANET_REFUSAL_CODES.includes(err.refusal)) {
    return new SourceError(err.refusal, err.message, op)
  }
  return err
}

/**
 * One JSON value in a stable order, so the same content always fingerprints
 * the same whatever the insertion order of its keys was.
 */
function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map((item) => canonicalJson(item)).join(',')}]`
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>
    return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`).join(',')}}`
  }
  return value === undefined ? 'null' : JSON.stringify(value)
}

/**
 * The identity an approval binds to (CITY-SOURCE-R014.7): one wire entry
 * without its place fields — the sequence, the grant and the approval
 * itself. The approval of one brush covers exactly this entry.
 */
function entryFingerprint(wire: Record<string, unknown>): string {
  const rest: Record<string, unknown> = { ...wire }
  delete rest.seq
  delete rest.grant_id
  delete rest.approval_id
  return canonicalJson(rest)
}

/** What `createArboraSource` accepts besides the transport. */
export interface ArboraSourceOptions {
  /** The timeout of one call in milliseconds (default 5000). */
  timeoutMs?: number
  /** The most catalog pages one read follows (default 10). */
  pageCap?: number
  /**
   * The host's declaration that a signed-in user is present. When true the
   * source reports `capabilities.control: true` (CITY-SOURCE-R010.1) — the
   * control rows of R010 land the signed-in-user plumbing; until then every
   * control method refuses with `SourceError`.
   */
  signedInUser?: boolean
}

const PAGE_LIMIT = 100

/** Create the source that reads and writes the city through `transport`. */
export function createArboraSource(transport: ArboraTransport, options: ArboraSourceOptions = {}): CitySource {
  const timeoutMs = options.timeoutMs ?? 5000
  const pageCap = options.pageCap ?? 10
  /** The operation each unconfirmed preview belongs to. */
  const pending = new Map<string, { op: string; params: Record<string, unknown> }>()
  // spec: CITY-SOURCE-R013 -- the edit layer a save is based on: the last one the source read or stored.
  let editLayer: EditLayer | null = null
  // spec: CITY-SOURCE-R014.2 -- the capability starts on: the six methods ride
  // the six listed operations, and a host that does not serve one turns it off.
  const capabilities: SourceCapabilities = {
    heartbeat: false,
    edits: true,
    dispatch: false,
    control: options.signedInUser ?? false,
    planetEdits: true,
  }
  // spec: CITY-SOURCE-R014.2 -- the last world revision each planet read
  // reported; a new value means a reset, a restore or a new policy, and the
  // next edit read then starts again at 0.
  const planetRevisions = new Map<string, number>()
  const planetReseed = new Set<string>()
  const rememberRevision = (ref: PlanetRef, revision: number): void => {
    const key = refKey(ref)
    const held = planetRevisions.get(key)
    planetRevisions.set(key, revision)
    if (held !== undefined && held !== revision) planetReseed.add(key)
  }

  // spec: CITY-SOURCE-R014.3 -- the open grant of each world and the grants
  // this source ended: an append, a snapshot write and a trim run without a
  // preview and carry the grant id, and an ended grant covers no call.
  const openGrants = new Map<string, { grantId: string; endsAt: number; terms?: PlanetGrantTerms }>()
  const endedGrants = new Set<string>()
  // spec: CITY-SOURCE-R014.7 -- the approvals of large brushes: each covers
  // exactly one entry, works once and ends at its expiry. A confirmed
  // approval plan waits in `brushPlans` until its confirm settles it.
  const brushApprovals = new Map<string, { worldId: string; fingerprint: string; expiresAt: number; spent: boolean }>()
  const brushPlans = new Map<string, { worldId: string; entry: Record<string, unknown> }>()
  /** The open grant of one world that covers one action, or the refusal. */
  const grantFor = (ref: PlanetRef, action: PlanetGrantAction, op: string): { grantId: string; terms?: PlanetGrantTerms } => {
    const held = openGrants.get(ref.worldId)
    if (held === undefined || endedGrants.has(held.grantId)) {
      throw new SourceError('PLANET_GRANT_REQUIRED', `no open grant covers ${op} on ${ref.worldId}`, op)
    }
    if (held.terms !== undefined && !held.terms.actions.includes(action)) {
      throw new SourceError('PLANET_GRANT_REQUIRED', `the grant of ${op} on ${ref.worldId} does not allow the action`, op)
    }
    return held
  }

  // spec: CITY-SOURCE-R014.3 -- the edit read the conflict path loads: the
  // entries the writer misses, behind the sequence it last stored.
  const readPlanetEdits = async (ref: PlanetRef, afterSeq: number, limit: number): Promise<PlanetEditRead> => {
    const op = 'fleet.city.planet.edits'
    if (!Number.isInteger(limit) || limit < 1 || limit > 1000) {
      throw new SourceError('PAYLOAD_INVALID', `the planet edit limit ${limit} is outside 1..1000`, op)
    }
    // A new world revision voided the cursor the caller carries, so the
    // read starts again at 0.
    const reseed = planetReseed.delete(refKey(ref))
    const wire = parseResult(
      planetEditReadWireSchema,
      await planetCall(op, { ...refWire(ref), after_seq: reseed ? 0 : afterSeq, limit }),
      op,
    )
    rememberRevision(ref, wire.world_revision)
    return {
      entries: wire.entries.map(toEntry),
      nextAfterSeq: wire.next_after_seq,
      endSeq: wire.end_seq,
      worldRevision: wire.world_revision,
    }
  }

  // spec: CITY-SOURCE-R014.2 -- a host that does not serve an operation gives
  // OP_UNKNOWN, and the capability turns false.
  const planetCall = async (op: string, params: Record<string, unknown>): Promise<unknown> => {
    try {
      return await call(op, params)
    } catch (err) {
      if (err instanceof TransportError && err.refusal === 'OP_UNKNOWN') {
        capabilities.planetEdits = false
        throw new SourceError('OP_UNKNOWN', `the host does not serve ${op}`, op)
      }
      // spec: CITY-SOURCE-R014.7 -- the planet refusals leave as a typed
      // SourceError of their own code.
      throw asPlanetRefusal(err, op)
    }
  }

  const call = async (op: string, params: Record<string, unknown>): Promise<unknown> => {
    // spec: CITY-SOURCE-R001.3 -- the closed list refuses an absent op before
    // the transport is reached.
    assertListed(op)
    let timer: ReturnType<typeof setTimeout> | undefined
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new TransportError('TIMEOUT', `${op} did not answer in ${timeoutMs} ms`)), timeoutMs)
    })
    try {
      return await Promise.race([transport.invoke(op, params), deadline])
    } catch (err) {
      if (err instanceof TransportError) throw err
      throw new TransportError('UNAVAILABLE', `${op} failed: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      clearTimeout(timer)
    }
  }

  const outcome = (raw: unknown, op: string, params: Record<string, unknown>): WriteOutcome => {
    const wire = parseResult(writeOutcomeWireSchema, raw, op)
    if (wire.status === 'done') return { status: 'done', value: wire.value }
    pending.set(wire.plan_ref, { op, params })
    // spec: CITY-SOURCE-R010.3 — the plan's expiry becomes `expiresAt`; a wire
    // without one maps to a preview without it.
    const mapped: WriteOutcome =
      wire.expires_at === null || wire.expires_at === undefined
        ? { status: 'preview', planRef: wire.plan_ref, summary: wire.summary }
        : { status: 'preview', planRef: wire.plan_ref, summary: wire.summary, expiresAt: wire.expires_at }
    // The mapped outcome is the method's result: it parses with its own schema before it leaves.
    return parseResult(writeOutcomeSchema, mapped, op) as WriteOutcome
  }

  // spec: CITY-SOURCE-R008
  /**
   * One write call: the plan refusals surface as a `SourceError` of their
   * own code; every other error passes through `call`'s mapping.
   *
   * spec: CITY-SOURCE-R014.7 — the planet refusals of the owner actions and
   * the large brushes surface with their own code as well.
   */
  const writeCall = async (op: string, params: Record<string, unknown>): Promise<unknown> => {
    try {
      return await call(op, params)
    } catch (err) {
      throw asPlanetRefusal(asPlanRefusal(err, op), op)
    }
  }

  // spec: CITY-SOURCE-R008
  /**
   * The two-step write flow `saveEdits` and the control writes share:
   * the operation is invoked without `execute`; a result holding `plan_ref`
   * becomes a preview that waits for `confirm`, which invokes the same
   * operation with `{ plan_ref, execute: true }`.
   *
   * spec: CITY-SOURCE-R010.3 — with `requirePlan` the call carries the
   * request control `require_plan: true` and no `execute`, so Arbora previews
   * even an operation that would run without a plan; a reply with no
   * `plan_ref` raises `PLAN_MISSING`, so no control write completes in one
   * call. The held parameters stay the original ones: the confirm resends the
   * same operation and parameters with `{ plan_ref, execute: true }`.
   */
  const write = async (op: string, params: Record<string, unknown>, options: { requirePlan?: boolean } = {}): Promise<WriteOutcome> => {
    const wireParams = options.requirePlan ? { ...params, require_plan: true } : params
    const raw = await writeCall(op, wireParams)
    if (options.requirePlan) {
      const wire = parseResult(writeOutcomeWireSchema, raw, op)
      if (wire.status !== 'preview') {
        throw new SourceError('PLAN_MISSING', `the control write ${op} returned no plan_ref`, op)
      }
    }
    return outcome(raw, op, params)
  }

  /**
   * Map one wire approval onto the engine shape. The engine item carries
   * `server` only for the `fleet.call` op — the source takes it from the
   * item's `params.server` and never from the wire (CITY-SOURCE-R010.2).
   */
  const mapApprovalItem = (item: z.infer<typeof approvalItemWireSchema>): ApprovalItem => {
    const { params, ...rest } = item
    const mapped: ApprovalItem = { ...rest }
    const server = item.op === 'fleet.call' ? (params?.server ?? undefined) : undefined
    if (server !== undefined) mapped.server = server
    return mapped
  }

  return {
    kind: 'arbora',
    capabilities,
    async fleet(): Promise<FleetServer[]> {
      const servers: FleetServer[] = []
      let cursor: string | undefined
      for (let page = 0; page < pageCap; page++) {
        const op = 'fleet.catalog.list'
        const raw = await call(op, { summary: true, limit: PAGE_LIMIT, ...(cursor ? { cursor } : {}) })
        const page2 = parseResult(fleetCensusSchema, raw, op)
        servers.push(...fleetOf(page2))
        if (!page2.next_cursor) break
        cursor = page2.next_cursor
      }
      return servers
    },
    async layout(): Promise<LayoutOverride | null> {
      const op = 'fleet.city.edit_layer.get'
      const layer = parseEditLayer(await call(op, {}), op)
      const doc = layoutOf(layer, op)
      // The caller gets this document, so a save may replace it; an unreadable one never becomes the base.
      editLayer = layer
      return doc
    },
    async saveEdits(doc: LayoutOverride): Promise<WriteOutcome> {
      const op = 'fleet.city.edit_layer.put'
      const layer = editLayer
      // spec: CITY-SOURCE-R013 -- a base read here would hide from the caller the edits that the save replaces.
      if (layer === null) throw new SourceError('LAYOUT_NOT_READ', 'the layout was not read before the save', op)
      const params = { edits: editsOf(parseResult(layoutOverrideSchema, doc, op), layer), base_version: layer.version }
      // spec: CITY-SOURCE-R008
      return write(op, params)
    },
    // spec: CITY-SOURCE-R009 -- `agents.plan_run` takes a finished plan and no goal, so a call could only be refused.
    planRun: () => Promise.reject(new SourceError('PLAN_RUN_UNAVAILABLE', 'a run cannot be planned from the city yet', 'agents.plan_run')),
    async confirm(planRef: string): Promise<WriteOutcome> {
      const held = pending.get(planRef)
      if (!held) throw new TransportError('REFUSED', `no preview is waiting for ${planRef}`, 'UNKNOWN_PLAN')
      pending.delete(planRef)
      // spec: CITY-SOURCE-R008 -- the confirm carries the plan reference and
      // `execute: true`; the plan refusals surface with their own code.
      const raw = await writeCall(held.op, { ...held.params, plan_ref: planRef, execute: true })
      const settled = outcome(raw, held.op, held.params)
      // A refused save keeps its base, so it stays refused until the layout is read again and nobody's edit is lost.
      if (held.op === 'fleet.city.edit_layer.put' && settled.status === 'done') {
        editLayer = storedLayer(settled.value, held.params.edits as EditLayer['edits'])
      }
      // spec: CITY-SOURCE-R014.3 -- the confirmed grant is remembered with
      // the terms it was previewed under: every write of the world then
      // carries its id, and the brush of the grant bounds the entries.
      if (held.op === 'fleet.city.planet.grant.open' && settled.status === 'done') {
        const wire = parseResult(planetGrantOpenResultWireSchema, settled.value, held.op)
        openGrants.set(String(held.params.world_id), {
          grantId: wire.grant_id,
          endsAt: wire.ends_at,
          terms: {
            writer: String(held.params.writer),
            actions: (held.params.actions as string[]).map((action) => GRANT_ACTIONS_FROM_WIRE[action]),
            maxBrushM: Number(held.params.max_brush_m),
            editsPerS: Number(held.params.edits_per_s),
            endsAt: Number(held.params.ends_at),
          },
        })
        return { status: 'done', value: { grantId: wire.grant_id, endsAt: wire.ends_at } }
      }
      // spec: CITY-SOURCE-R014.7 -- the confirmed owner actions answer with
      // their own receipt.
      if (held.op === 'fleet.city.planet.world.create' && settled.status === 'done') {
        const wire = parseResult(planetWorldCreateResultWireSchema, settled.value, held.op)
        const receipt: PlanetWorldCreateReceipt = { worldId: wire.world_id }
        return { status: 'done', value: receipt }
      }
      // spec: CITY-SOURCE-R014.7 -- delete, reset, recipe and restore end
      // the open grant of the world in the same step: the source forgets it,
      // so no call of the world rides it again. A policy change keeps it.
      if (held.op === 'fleet.city.planet.world.change' && settled.status === 'done') {
        const wire = parseResult(planetWorldChangeResultWireSchema, settled.value, held.op)
        if (wire.change !== 'policy') {
          const worldId = String(held.params.world_id)
          const open = openGrants.get(worldId)
          if (open !== undefined) {
            endedGrants.add(open.grantId)
            openGrants.delete(worldId)
          }
        }
        const receipt: PlanetWorldChangeReceipt = { change: wire.change, hiddenEntries: wire.hidden_entries }
        return { status: 'done', value: receipt }
      }
      if (held.op === 'fleet.city.planet.brush.approve' && settled.status === 'done') {
        const wire = parseResult(planetBrushApproveResultWireSchema, settled.value, held.op)
        const plan = brushPlans.get(planRef)
        if (plan !== undefined) {
          brushApprovals.set(wire.approval_id, {
            worldId: plan.worldId,
            fingerprint: entryFingerprint(plan.entry),
            expiresAt: wire.expires_at,
            spent: false,
          })
        }
        const receipt: PlanetBrushApproval = { approvalId: wire.approval_id, expiresAt: wire.expires_at }
        return { status: 'done', value: receipt }
      }
      return settled
    },
    close(): void {
      pending.clear()
      brushPlans.clear()
      brushApprovals.clear()
    },
    // The rows that own these reads — the closed operation list (R001.3),
    // presence (R007), events (R004), the run loop (R009) and the
    // machine/work reads — refuse honestly today.
    classes: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source has no classes read yet', 'classes')),
    chunk: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source has no chunk read yet', 'chunk')),
    machines: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source has no machine read yet', 'machines')),
    work: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source has no work read yet', 'work')),
    run: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source has no run read yet', 'run')),
    events: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source has no event stream yet', 'events')),
    presence: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source has no presence read yet', 'presence')),
    // spec: CITY-SOURCE-R008 -- the presence write admits no plan: the
    // heartbeat passes `execute: true` on its first call. The flat wire
    // parameters of CITY-SOURCE-R007.1 land with that row.
    async heartbeat(h: AvatarHeartbeat): Promise<HeartbeatReceipt> {
      const op = 'fleet.city.presence.heartbeat'
      const raw = await writeCall(op, { ...h, execute: true })
      return parseResult(heartbeatReceiptSchema, raw, op)
    },
    ask: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source answers no question yet', 'ask')),
    // The control rows of CITY-SOURCE-R010.2: each method maps to one listed
    // operation and parses every result with its schema before it leaves.
    async tools(server: string): Promise<ToolList> {
      const items: ToolItem[] = []
      let cursor: string | undefined
      for (let page = 0; page < pageCap; page++) {
        const op = 'fleet.catalog.list'
        const raw = await call(op, { servers: [server], kinds: ['tool'], limit: PAGE_LIMIT, ...(cursor ? { cursor } : {}) })
        const pageData = parseResult(toolPageWireSchema, raw, op)
        const items2 = parseResult(toolListSchema, pageData.tools, op)
        items.push(...items2)
        if (!pageData.next_cursor) break
        cursor = pageData.next_cursor
      }
      return items
    },
    async callTool(server: string, tool: string, args: Record<string, unknown>): Promise<WriteOutcome> {
      const params = { server, tool, arguments: args }
      // spec: CITY-SOURCE-R010.3 — every control write asks Arbora for a plan.
      return write('fleet.call', params, { requirePlan: true })
    },
    async approvals(filter?: ApprovalFilter): Promise<ApprovalList> {
      const op = 'approvals.list'
      const params: Record<string, unknown> = filter?.state ? { state: filter.state } : {}
      const raw = await call(op, params)
      const items = parseResult(approvalListWireSchema, raw, op).approvals.map(mapApprovalItem)
      return parseResult(approvalListSchema, items, op)
    },
    async approval(id: string): Promise<ApprovalItem> {
      const op = 'approvals.get'
      const raw = await call(op, { id })
      const item = parseResult(approvalItemWireSchema, raw, op)
      return parseResult(approvalItemSchema, mapApprovalItem(item), op)
    },
    async decideApproval(id: string, decision: ApprovalDecision): Promise<WriteOutcome> {
      const params = { id, decision: decision.decision, plan_digest: decision.planDigest, reason: decision.reason }
      // spec: CITY-SOURCE-R010.3 — every control write asks Arbora for a plan.
      return write('approvals.decide', params, { requirePlan: true })
    },
    async proposals(): Promise<ProposalList> {
      const items: ProposalItem[] = []
      let cursor: string | undefined
      for (let page = 0; page < pageCap; page++) {
        const op = 'evolution.proposals.list'
        const raw = await call(op, { limit: PAGE_LIMIT, ...(cursor ? { cursor } : {}) })
        const pageData = parseResult(proposalListWireSchema, raw, op)
        const items2 = parseResult(proposalListSchema, pageData.proposals, op)
        items.push(...items2)
        if (!pageData.next_cursor) break
        cursor = pageData.next_cursor
      }
      return items
    },
    async decideProposal(id: string, decision: ProposalDecision): Promise<WriteOutcome> {
      const params = { proposal_id: id, decision: decision.decision, proposal_digest: decision.proposalDigest, reason: decision.reason }
      // spec: CITY-SOURCE-R010.3 — every control write asks Arbora for a plan.
      return write('evolution.proposals.decide', params, { requirePlan: true })
    },
    // spec: CITY-SOURCE-R014.2 -- the six planet edit methods ride the six
    // listed operations; each read returns the world revision, an append is
    // split into calls of at most 256 entries or 256 KiB, snapshot bytes are
    // verified against their digest, and a host that does not serve an
    // operation turns the capability off.
    async planetPolicy(ref: PlanetRef): Promise<PlanetPolicyRead> {
      const op = 'fleet.city.planet.policy'
      const wire = parseResult(planetPolicyWireSchema, await planetCall(op, refWire(ref)), op)
      rememberRevision(ref, wire.world_revision)
      // spec: CITY-SOURCE-R014.3 -- the policy carries the open grant of the
      // caller: the writes of the world then carry its id.
      if (wire.grant !== null && wire.grant !== undefined) {
        openGrants.set(ref.worldId, { grantId: wire.grant.grant_id, endsAt: wire.grant.ends_at })
      }
      return {
        worldRevision: wire.world_revision,
        policy: {
          mode: wire.policy.mode,
          terraform: wire.policy.terraform,
          freeBuild: wire.policy.free_build,
          playerFire: wire.policy.player_fire,
        },
        freeBuild: wire.free_build,
        playerFire: wire.player_fire,
        bodies: wire.bodies,
        recipeVersion: wire.recipe_version,
        rights: wire.rights,
        grant: wire.grant ? { grantId: wire.grant.grant_id, endsAt: wire.grant.ends_at } : null,
      }
    },
    async planetEdits(ref: PlanetRef, afterSeq: number, limit: number): Promise<PlanetEditRead> {
      return readPlanetEdits(ref, afterSeq, limit)
    },
    async appendPlanetEdits(ref: PlanetRef, put: PlanetEditAppend): Promise<PlanetEditAppendReceipt> {
      const op = 'fleet.city.planet.edits.append'
      if (put.entries.length < 1) {
        throw new SourceError('PAYLOAD_INVALID', 'a planet edit append holds at least one entry', op)
      }
      // spec: CITY-SOURCE-R014.3 -- the append runs without a plan: the open
      // grant of the world covers it and carries its id into every call. A
      // brush above 32 m always needs an approval; a smaller brush above the
      // grant exceeds it.
      //
      // spec: CITY-SOURCE-R014.7 -- an entry that carries an approval id
      // rides the approval instead: it must be one this source confirmed,
      // for this world, for exactly this entry, unspent and unexpired. The
      // approval is the gate for a brush above 32 m, whatever grant is open.
      const grant = grantFor(ref, 'append', op)
      const approvalsUsed: string[] = []
      const spendApprovals = (): void => {
        for (const id of approvalsUsed) {
          const approval = brushApprovals.get(id)
          if (approval !== undefined) approval.spent = true
        }
      }
      for (const entry of put.entries) {
        const brush = brushMeters(entry)
        if (entry.approvalId !== undefined) {
          const approval = brushApprovals.get(entry.approvalId)
          if (
            approval === undefined ||
            approval.worldId !== ref.worldId ||
            approval.spent ||
            approval.expiresAt <= Date.now() ||
            approval.fingerprint !== entryFingerprint(toWireEntry(entry))
          ) {
            throw new SourceError('PLANET_APPROVAL_REQUIRED', `the approval ${entry.approvalId} does not cover the brush of ${brush} m of this entry`, op)
          }
          approvalsUsed.push(entry.approvalId)
        } else {
          if (brush > MAX_GRANT_BRUSH_M) {
            throw new SourceError('PLANET_APPROVAL_REQUIRED', `the brush of ${brush} m is above 32 m and needs an approval`, op)
          }
          if (grant.terms !== undefined && brush > grant.terms.maxBrushM) {
            throw new SourceError('PLANET_GRANT_EXCEEDED', `the brush of ${brush} m is above the ${grant.terms.maxBrushM} m of the grant`, op)
          }
        }
      }
      // The append names the expected sequence, and the store refuses another
      // one, so a second writer cannot fork the log. After the refusal the
      // writer loads the entries it misses, drops the ones already stored by
      // their client id, and puts the others behind them with new numbers.
      let expected = put.expectedSeq
      let lastSeq = put.expectedSeq
      let queue = [...put.entries]
      let renumberFrom: number | undefined
      let retried = false
      for (;;) {
        let conflicted = false
        let sent = 0
        for (const chunk of chunkBy(queue, APPEND_MAX_ENTRIES, entryBytes, APPEND_MAX_BYTES)) {
          const from = renumberFrom
          const numbered = from === undefined ? chunk : chunk.map((entry, index) => ({ ...entry, seq: from + sent + index + 1 }))
          try {
            const wire = parseResult(
              planetEditAppendResultWireSchema,
              await planetCall(
                op,
                { ...refWire(ref), grant_id: grant.grantId, expected_seq: expected, entries: numbered.map((entry) => toWireEntry({ ...entry, grantId: entry.grantId ?? grant.grantId })) },
              ),
              op,
            )
            expected = wire.last_seq
            lastSeq = wire.last_seq
            sent += chunk.length
          } catch (err) {
            if (!isSeqConflict(err)) throw err
            conflicted = true
            break
          }
        }
        if (!conflicted) {
          // The append stored its entries: the approvals it carried are spent.
          spendApprovals()
          return { lastSeq }
        }
        if (retried) {
          // A second conflict stops the writer and tells the person: none of
          // the unsent entries is dropped in silence, they stay with the caller.
          throw new SourceError('EDIT_SEQ_CONFLICT', `the log moved again: ${queue.length - sent} entries were not stored and stay with the writer`, op)
        }
        retried = true
        const read = await readPlanetEdits(ref, expected, 1000)
        const missed = new Set(read.entries.map((entry) => entry.clientId))
        queue = queue.slice(sent).filter((entry) => !missed.has(entry.clientId))
        if (queue.length === 0) {
          spendApprovals()
          return { lastSeq: read.endSeq }
        }
        expected = read.endSeq
        renumberFrom = read.endSeq
      }
    },
    async planetSnapshots(ref: PlanetRef, keys: readonly string[]): Promise<PlanetSnapshotRead> {
      const op = 'fleet.city.planet.snapshots'
      if (keys.length < 1) {
        throw new SourceError('PAYLOAD_INVALID', 'a planet snapshot read holds at least one brick key', op)
      }
      const records: PlanetSnapshotRecord[] = []
      let worldRevision = 0
      let nextCursor: string | undefined
      for (const group of chunkBy(keys, SNAPSHOT_MAX_BRICKS, () => 0, Number.POSITIVE_INFINITY)) {
        const wire = parseResult(planetSnapshotReadWireSchema, await planetCall(op, { ...refWire(ref), brick_keys: group }), op)
        await verifyPlanetDigests(wire.records, op)
        records.push(...wire.records.map(toRecord))
        worldRevision = wire.world_revision
        nextCursor = wire.next_cursor
        rememberRevision(ref, wire.world_revision)
      }
      const read: PlanetSnapshotRead = { records, worldRevision }
      if (nextCursor !== undefined) read.nextCursor = nextCursor
      return read
    },
    async putPlanetSnapshots(ref: PlanetRef, records: readonly PlanetSnapshotRecord[]): Promise<PlanetSnapshotPutReceipt> {
      const op = 'fleet.city.planet.snapshots.put'
      if (records.length < 1) {
        throw new SourceError('PAYLOAD_INVALID', 'a planet snapshot write holds at least one record', op)
      }
      // spec: CITY-SOURCE-R014.3 -- the write runs without a plan: the open
      // grant of the world covers it and carries its id. Each call holds at
      // most 64 bricks or 4 MiB.
      const grant = grantFor(ref, 'snapshotWrite', op)
      let stored = 0
      let kept = 0
      for (const group of chunkBy(records, SNAPSHOT_MAX_BRICKS, (record) => record.bytesB64.length, SNAPSHOT_MAX_BYTES)) {
        const wire = parseResult(
          planetSnapshotPutResultWireSchema,
          await planetCall(op, { ...refWire(ref), grant_id: grant.grantId, records: group.map(toWireRecord) }),
          op,
        )
        stored += wire.stored
        kept += wire.kept
      }
      return { stored, kept }
    },
    async trimPlanetEdits(ref: PlanetRef, seqs: readonly number[]): Promise<PlanetEditTrimReceipt> {
      const op = 'fleet.city.planet.edits.trim'
      if (seqs.length < 1 || seqs.length > TRIM_MAX_SEQS) {
        throw new SourceError('PAYLOAD_INVALID', `a planet edit trim holds 1..${TRIM_MAX_SEQS} sequence numbers`, op)
      }
      // spec: CITY-SOURCE-R014.3 -- the trim runs without a plan: the open
      // grant of the world covers it and carries its id.
      const grant = grantFor(ref, 'trim', op)
      const wire = parseResult(planetEditTrimResultWireSchema, await planetCall(op, { ...refWire(ref), grant_id: grant.grantId, seqs }), op)
      return { trimmed: wire.trimmed }
    },
    // spec: CITY-SOURCE-R014.3 -- the grant lifecycle: the owner previews and
    // confirms one grant when the world is shared, and ends it at once.
    async openPlanetGrant(ref: PlanetRef, terms: PlanetGrantTerms): Promise<PlanetGrantPreview> {
      const op = 'fleet.city.planet.grant.open'
      if (!(terms.maxBrushM > 0) || terms.maxBrushM > MAX_GRANT_BRUSH_M) {
        throw new SourceError('INVALID_ARGUMENT', `the grant brush ${terms.maxBrushM} m is outside 1..32 m`, op)
      }
      if (!(terms.editsPerS > 0) || terms.editsPerS > MAX_GRANT_EDITS_PER_S) {
        throw new SourceError('INVALID_ARGUMENT', `the grant rate ${terms.editsPerS} per second is outside 1..10`, op)
      }
      if (terms.actions.length < 1) {
        throw new SourceError('INVALID_ARGUMENT', 'a grant allows at least one action', op)
      }
      const now = Date.now()
      if (terms.endsAt <= now || terms.endsAt > now + MAX_GRANT_WINDOW_MS) {
        throw new SourceError('INVALID_ARGUMENT', 'the grant ends outside the 30-day window', op)
      }
      // The grant opens through the preview and the confirm of CITY-SOURCE-
      // R008: the first call previews, the confirm executes.
      const outcome = await write(op, {
        world_id: ref.worldId,
        writer: terms.writer,
        actions: terms.actions.map((action) => GRANT_ACTIONS_TO_WIRE[action]),
        max_brush_m: terms.maxBrushM,
        edits_per_s: terms.editsPerS,
        ends_at: terms.endsAt,
      })
      if (outcome.status !== 'preview') {
        throw new SourceError('PLAN_MISSING', `the grant open ${op} returned no plan_ref`, op)
      }
      return {
        worldId: ref.worldId,
        writer: terms.writer,
        actions: terms.actions,
        maxBrushM: terms.maxBrushM,
        editsPerS: terms.editsPerS,
        endsAt: terms.endsAt,
        planRef: outcome.planRef,
      }
    },
    async endPlanetGrant(ref: PlanetRef, grantId: string): Promise<PlanetGrantEndReceipt> {
      const op = 'fleet.city.planet.grant.end'
      // The end needs no plan: it only takes a right away, so the call
      // carries `execute: true` on its first call.
      const raw = await planetCall(op, { world_id: ref.worldId, grant_id: grantId, execute: true })
      const wire = parseResult(planetGrantEndResultWireSchema, raw, op)
      endedGrants.add(grantId)
      const held = openGrants.get(ref.worldId)
      if (held !== undefined && held.grantId === grantId) openGrants.delete(ref.worldId)
      return { state: wire.state, endedAt: wire.ended_at }
    },
    // spec: CITY-SOURCE-R014.7 -- the owner actions and the large brushes:
    // each world change and each large brush has its own preview and its own
    // confirm, whatever grant is open. The grant never covers them.
    async createPlanetWorld(world: PlanetWorldCreate): Promise<WriteOutcome> {
      const op = 'fleet.city.planet.world.create'
      const parsed = planetWorldCreateInputSchema.safeParse(world)
      if (!parsed.success) {
        throw new SourceError('INVALID_ARGUMENT', `${op}: ${parsed.error.issues[0]?.message ?? 'the world create does not hold its shape'}`, op)
      }
      const data = parsed.data
      const params: Record<string, unknown> = {
        world_id: data.worldId,
        policy: { mode: data.policy.mode, terraform: data.policy.terraform, free_build: data.policy.freeBuild, player_fire: data.policy.playerFire },
        visibility: data.visibility,
        bodies: data.bodies,
        recipe_version: data.recipeVersion,
        members: data.members,
        ...(data.freeBuild !== undefined ? { free_build: data.freeBuild } : {}),
        ...(data.playerFire !== undefined ? { player_fire: data.playerFire } : {}),
      }
      const outcome = await write(op, params)
      if (outcome.status !== 'preview') {
        throw new SourceError('PLAN_MISSING', `the world create ${op} returned no plan_ref`, op)
      }
      return outcome
    },
    async changePlanetWorld(ref: PlanetRef, change: PlanetWorldChange): Promise<WriteOutcome> {
      const op = 'fleet.city.planet.world.change'
      const parsed = planetWorldChangeInputSchema.safeParse(change)
      if (!parsed.success) {
        throw new SourceError('INVALID_ARGUMENT', `${op}: ${parsed.error.issues[0]?.message ?? 'the world change does not hold its shape'}`, op)
      }
      const data = parsed.data
      // A policy change holds one or more of its optional fields.
      if (
        data.change === 'policy' &&
        data.policy === undefined &&
        data.visibility === undefined &&
        data.freeBuild === undefined &&
        data.playerFire === undefined &&
        data.members === undefined
      ) {
        throw new SourceError('INVALID_ARGUMENT', `${op}: a policy change holds at least one of its fields`, op)
      }
      // The person types the id of the world before a delete; it must be the
      // id of the ref, and it never rides the wire.
      if (data.change === 'delete' && data.typedWorldId !== ref.worldId) {
        throw new SourceError('INVALID_ARGUMENT', `${op}: the delete needs the typed id of the world`, op)
      }
      const params: Record<string, unknown> = { world_id: ref.worldId, expected_revision: data.expectedRevision }
      switch (data.change) {
        case 'policy': {
          params.change = 'policy'
          if (data.policy !== undefined) {
            params.policy = { mode: data.policy.mode, terraform: data.policy.terraform, free_build: data.policy.freeBuild, player_fire: data.policy.playerFire }
          }
          if (data.visibility !== undefined) params.visibility = data.visibility
          if (data.freeBuild !== undefined) params.free_build = data.freeBuild
          if (data.playerFire !== undefined) params.player_fire = data.playerFire
          if (data.members !== undefined) params.members = data.members
          break
        }
        case 'recipe':
          params.change = 'recipe'
          params.recipe_version = data.recipeVersion
          break
        case 'restore':
          params.change = 'restore'
          params.body_id = data.bodyId
          params.to_seq = data.toSeq
          break
        case 'reset':
          params.change = 'reset'
          break
        case 'delete':
          params.change = 'delete'
          break
      }
      const outcome = await write(op, params)
      if (outcome.status !== 'preview') {
        throw new SourceError('PLAN_MISSING', `the world change ${op} returned no plan_ref`, op)
      }
      return outcome
    },
    async approvePlanetBrush(ref: PlanetRef, entry: PlanetEditEntry): Promise<WriteOutcome> {
      const op = 'fleet.city.planet.brush.approve'
      // The entry rides the wire as it is; the entry schema validates it
      // before it leaves, and the approval binds to exactly that entry.
      const wireEntry = parseResult(planetEditEntryWireSchema, toWireEntry(entry), op)
      const brush = brushMeters(entry)
      if (brush <= MAX_GRANT_BRUSH_M) {
        throw new SourceError('INVALID_ARGUMENT', `${op}: the brush of ${brush} m does not need an approval; only brushes above 32 m do`, op)
      }
      const outcome = await write(op, { ...refWire(ref), entry: wireEntry })
      if (outcome.status !== 'preview') {
        throw new SourceError('PLAN_MISSING', `the brush approval ${op} returned no plan_ref`, op)
      }
      brushPlans.set(outcome.planRef, { worldId: ref.worldId, entry: wireEntry })
      return outcome
    },
  }
}
