/**
 * @file arbora.ts
 * @description The Arbora source over an injected transport (CITY-SOURCE-R002).
 * Every call goes through `transport.invoke`, is bounded by a timeout, and its
 * result is parsed with a schema (CITY-SOURCE-R001.2) before it leaves; the
 * source adds no fact. Parse failures refuse with `SourceError`
 * `{ code: 'SCHEMA_MISMATCH', op, issues }`.
 */
import type { CitySource, WriteOutcome, HeartbeatReceipt, ToolList, ToolItem, ApprovalList, ApprovalItem, ApprovalFilter, ApprovalDecision, ProposalList, ProposalItem, ProposalDecision } from './citySource'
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
   */
  const writeCall = async (op: string, params: Record<string, unknown>): Promise<unknown> => {
    try {
      return await call(op, params)
    } catch (err) {
      throw asPlanRefusal(err, op)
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
    // spec: CITY-SOURCE-R014.1 -- the planet edit capability is off until the
    // six listed operations of CITY-SOURCE-R014.2 carry the edits.
    capabilities: { heartbeat: false, edits: true, dispatch: false, control: options.signedInUser ?? false, planetEdits: false },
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
      return settled
    },
    close(): void {
      pending.clear()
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
    // spec: CITY-SOURCE-R014.1 -- the six planet edit methods. The capability
    // is off until CITY-SOURCE-R014.2 lists the operations, so every call
    // refuses with PLANET_EDITS_UNSUPPORTED before the transport is reached.
    planetPolicy: () => Promise.reject(new SourceError('PLANET_EDITS_UNSUPPORTED', 'the Arbora source has no planet edit operations yet', 'planetPolicy')),
    planetEdits: () => Promise.reject(new SourceError('PLANET_EDITS_UNSUPPORTED', 'the Arbora source has no planet edit operations yet', 'planetEdits')),
    appendPlanetEdits: () => Promise.reject(new SourceError('PLANET_EDITS_UNSUPPORTED', 'the Arbora source has no planet edit operations yet', 'appendPlanetEdits')),
    planetSnapshots: () => Promise.reject(new SourceError('PLANET_EDITS_UNSUPPORTED', 'the Arbora source has no planet edit operations yet', 'planetSnapshots')),
    putPlanetSnapshots: () => Promise.reject(new SourceError('PLANET_EDITS_UNSUPPORTED', 'the Arbora source has no planet edit operations yet', 'putPlanetSnapshots')),
    trimPlanetEdits: () => Promise.reject(new SourceError('PLANET_EDITS_UNSUPPORTED', 'the Arbora source has no planet edit operations yet', 'trimPlanetEdits')),
  }
}
