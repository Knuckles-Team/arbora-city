/**
 * @file arbora.ts
 * @description The Arbora source over an injected transport (CITY-SOURCE-R002).
 * Every call goes through `transport.invoke`, is bounded by a timeout, and its
 * result is parsed with a schema before it leaves; the source adds no fact.
 */
import { z } from 'zod'
import type { FleetServer } from '../engine/core/ecosystem'
import type { LayoutOverride } from '../engine/core/layoutEdit'
import type { CitySource, WriteOutcome } from './citySource'
import { fleetServerSchema, layoutDocSchema } from './schemas'
import { TransportError, type ArboraTransport } from './transport'
import { SourceError } from './errors'

/** What `createArboraSource` accepts besides the transport. */
export interface ArboraSourceOptions {
  /** The timeout of one call in milliseconds (default 5000). */
  timeoutMs?: number
  /** The most catalog pages one read follows (default 10). */
  pageCap?: number
}

const PAGE_LIMIT = 100

const catalogPageSchema = z.object({
  servers: z.array(fleetServerSchema),
  next_cursor: z.string().min(1).nullish(),
})

const layoutReadSchema = z.object({ doc: layoutDocSchema.nullable() }).nullable()

const writeSchema = z.union([
  z.object({ status: z.literal('preview'), plan_ref: z.string().min(1), summary: z.string() }),
  z.object({ status: z.literal('done'), value: z.unknown() }),
])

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
    const parsed = writeSchema.parse(raw)
    if (parsed.status === 'done') return { status: 'done', value: parsed.value }
    pending.set(parsed.plan_ref, { op, params })
    return { status: 'preview', planRef: parsed.plan_ref, summary: parsed.summary }
  }

  return {
    kind: 'arbora',
    capabilities: { heartbeat: false, edits: true, dispatch: false },
    async fleet(): Promise<FleetServer[]> {
      const servers: FleetServer[] = []
      let cursor: string | undefined
      for (let page = 0; page < pageCap; page++) {
        const result = catalogPageSchema.parse(await call('fleet.catalog.list', { limit: PAGE_LIMIT, ...(cursor ? { cursor } : {}) }))
        servers.push(...result.servers)
        if (!result.next_cursor) break
        cursor = result.next_cursor
      }
      return servers
    },
    async layout(): Promise<LayoutOverride | null> {
      return layoutReadSchema.parse(await call('fleet.city.edit_layer.get', {}))?.doc ?? null
    },
    async saveEdits(doc: LayoutOverride): Promise<WriteOutcome> {
      const params = { doc: layoutDocSchema.parse(doc) }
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
    // Not landed yet: each of these refuses with `SourceError` rather than
    // invent an answer. The rows that own them — the closed operation list
    // (R001.3), the schemas (R001.2), presence (R007), events (R004), the run
    // loop (R009) and the machine/work reads — implement them.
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
  }
}
