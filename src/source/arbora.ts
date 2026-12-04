/**
 * @file arbora.ts
 * @description The Arbora source over an injected transport (CITY-SOURCE-R002).
 * Every call goes through `transport.invoke`, is bounded by a timeout, and its
 * result is parsed with a schema (CITY-SOURCE-R001.2) before it leaves; the
 * source adds no fact. Parse failures refuse with `SourceError`
 * `{ code: 'SCHEMA_MISMATCH', op, issues }`.
 */
import type { CitySource, WriteOutcome } from './citySource'
import { parseResult, fleetSnapshotSchema, cityLayoutReadSchema, layoutOverrideSchema, writeOutcomeWireSchema, writeOutcomeSchema } from './schemas'
import type { FleetServer } from '../engine/core/ecosystem'
import type { LayoutOverride } from '../engine/core/layoutEdit'
import { TransportError, type ArboraTransport } from './transport'
import { SourceError } from './errors'
import { z } from 'zod'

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

const fleetPageSchema = z.object({
  servers: z.array(z.object({
    server: z.string().min(1).max(200),
    toolCount: z.number().int().nonnegative(),
    tools: z.array(z.string().min(1).max(200)).max(12),
    packStatus: z.enum(['served', 'registered_unpublished']),
  })),
  next_cursor: z.string().min(1).nullish(),
})

const layoutEnvelopeSchema = z.object({ doc: z.unknown() }).nullable()

/** Create the source that reads and writes the city through `transport`. */
export function createArboraSource(transport: ArboraTransport, options: ArboraSourceOptions = {}): CitySource {
  const timeoutMs = options.timeoutMs ?? 5000
  const pageCap = options.pageCap ?? 10
  /** The operation each unconfirmed preview belongs to. */
  const pending = new Map<string, { op: string; params: Record<string, unknown> }>()

  const call = async (op: string, params: Record<string, unknown>): Promise<unknown> => {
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
    const mapped: WriteOutcome = { status: 'preview', planRef: wire.plan_ref, summary: wire.summary }
    // The mapped outcome is the method's result: it parses with its own schema before it leaves.
    return parseResult(writeOutcomeSchema, mapped, op) as WriteOutcome
  }

  return {
    kind: 'arbora',
    capabilities: { heartbeat: false, edits: true, dispatch: false, control: options.signedInUser ?? false },
    async fleet(): Promise<FleetServer[]> {
      const servers: FleetServer[] = []
      let cursor: string | undefined
      for (let page = 0; page < pageCap; page++) {
        const op = 'fleet.catalog.list'
        const raw = await call(op, { limit: PAGE_LIMIT, ...(cursor ? { cursor } : {}) })
        const page2 = parseResult(fleetPageSchema, raw, op)
        const servers2 = parseResult(fleetSnapshotSchema, page2.servers, op)
        servers.push(...servers2)
        if (!page2.next_cursor) break
        cursor = page2.next_cursor
      }
      return servers
    },
    async layout(): Promise<LayoutOverride | null> {
      const op = 'fleet.city.edit_layer.get'
      const raw = await call(op, {})
      const envelope = parseResult(layoutEnvelopeSchema, raw, op)
      if (envelope === null) return null
      return parseResult(cityLayoutReadSchema, envelope.doc, op) ?? null
    },
    async saveEdits(doc: LayoutOverride): Promise<WriteOutcome> {
      const params = { doc: parseResult(layoutOverrideSchema, doc, 'fleet.city.edit_layer.put') }
      return outcome(await call('fleet.city.edit_layer.put', params), 'fleet.city.edit_layer.put', params)
    },
    async confirm(planRef: string): Promise<WriteOutcome> {
      const held = pending.get(planRef)
      if (!held) throw new TransportError('REFUSED', `no preview is waiting for ${planRef}`, 'UNKNOWN_PLAN')
      pending.delete(planRef)
      return outcome(await call(held.op, { ...held.params, plan_ref: planRef, execute: true }), held.op, held.params)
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
    heartbeat: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source publishes no heartbeat yet', 'heartbeat')),
    planRun: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source has no planRun yet', 'planRun')),
    ask: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source answers no question yet', 'ask')),
    // The control rows of CITY-SOURCE-R010.2 land these reads and writes; until
    // then each refuses honestly.
    tools: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source has no tools read yet', 'tools')),
    callTool: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source has no callTool yet', 'callTool')),
    approvals: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source has no approvals read yet', 'approvals')),
    approval: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source has no approval read yet', 'approval')),
    decideApproval: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source has no decideApproval yet', 'decideApproval')),
    proposals: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source has no proposals read yet', 'proposals')),
    decideProposal: () => Promise.reject(new SourceError('UNSUPPORTED', 'the Arbora source has no decideProposal yet', 'decideProposal')),
  }
}
