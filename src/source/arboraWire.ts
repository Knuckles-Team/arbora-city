/**
 * @file arboraWire.ts
 * @description The shapes Arbora serves for the fleet census and the city edit layer, and their mapping to the
 * engine's types (CITY-SOURCE-R013). The Arbora source reads no fleet row and no stored layout but through here.
 */
// spec: CITY-SOURCE-R013
import { z } from 'zod'
import type { FleetServer } from '../engine/core/ecosystem'
import type { LayoutOverride } from '../engine/core/layoutEdit'
import { layoutDocSchema, parseResult } from './schemas'

/** One page of `fleet.catalog.list` `{ summary: true }`: a row per connector, whatever it serves. */
export const fleetCensusSchema = z.object({
  servers: z.array(
    z.object({
      server: z.string().min(1).max(200),
      surfaces: z.object({ tools: z.object({ count: z.number().int().nonnegative() }) }),
      pack_status: z.string().min(1),
    }),
  ),
  next_cursor: z.string().min(1).nullish(),
})

/**
 * The connectors of one census page. The census names no tool, so `tools` is empty. A server that is no
 * registered connector (`not_in_fleet`) is not part of the fleet and gets no building.
 */
export function fleetOf(page: z.infer<typeof fleetCensusSchema>): FleetServer[] {
  return page.servers.flatMap(({ server, surfaces, pack_status }) =>
    pack_status === 'served' || pack_status === 'registered_unpublished'
      ? [{ server, toolCount: surfaces.tools.count, tools: [], packStatus: pack_status }]
      : [],
  )
}

/** The edit layer of `fleet.city.edit_layer.get`: a version, and edits that each claim one `cell` and at most one `pin`. */
const editLayerSchema = z.object({
  version: z.number().int().nonnegative(),
  edits: z.array(z.record(z.string(), z.unknown())),
})

export type EditLayer = z.infer<typeof editLayerSchema>

/** A tenant that never stored an edit. */
export const EMPTY_EDIT_LAYER: EditLayer = { version: 0, edits: [] }

/** Arbora wraps the edit layer as `{ value }`; a host may pass the wrapper through or take it off. */
function unwrapped(raw: unknown): unknown {
  return raw !== null && typeof raw === 'object' && 'value' in raw && !('version' in raw) ? raw.value : raw
}

/** Parse one edit-layer reply. */
export function parseEditLayer(raw: unknown, op: string): EditLayer {
  return raw === null ? EMPTY_EDIT_LAYER : parseResult(editLayerSchema, unwrapped(raw), op)
}

/** The layer after a stored write: the edits it sent, at the version the reply names; null when it names none. */
export function storedLayer(reply: unknown, edits: EditLayer['edits']): EditLayer | null {
  const stored = editLayerSchema.safeParse({ ...(unwrapped(reply) as object | null), edits })
  return stored.success ? stored.data : null
}

/** The edits that hold the city's layout document. Any other kind belongs to another writer. */
const KINDS: ReadonlySet<unknown> = new Set(['layout', 'move', 'road', 'style'])

const ofKind = (layer: EditLayer, kind: string): Record<string, unknown>[] => layer.edits.filter((edit) => edit.kind === kind)

/** The layout document in `layer`, or null when none is stored. */
export function layoutOf(layer: EditLayer, op: string): LayoutOverride | null {
  const header = ofKind(layer, 'layout')[0]
  if (!header) return null
  const doc = {
    version: header.version,
    moves: ofKind(layer, 'move').map(({ pin, plot, rotation }) => ({ buildingId: pin, plot, rotation })),
    roads: ofKind(layer, 'road').map(({ change, segmentId, from, to }) => ({ kind: change, segmentId, from, to })),
    styles: ofKind(layer, 'style').map(({ domain, archetype }) => ({ domain, archetype })),
  }
  return parseResult(layoutDocSchema, doc, op)
}

/**
 * `doc` as edits, with the edits of other writers in `layer` kept. Each edit claims its own cell, so Arbora
 * refuses two buildings on one plot. The `layout` edit is always there: Arbora takes no empty edit list, and
 * without it a restored layout would read as none stored.
 */
export function editsOf(doc: LayoutOverride, layer: EditLayer): Record<string, unknown>[] {
  return [
    ...layer.edits.filter((edit) => !KINDS.has(edit.kind)),
    { kind: 'layout', cell: 'city:layout', version: doc.version },
    ...doc.moves.map(({ buildingId, plot, rotation }) => ({ kind: 'move', cell: `plot:${plot}`, pin: buildingId, plot, rotation })),
    ...doc.roads.map(({ kind, ...road }) => ({ kind: 'road', cell: `road:${kind}:${road.segmentId}`, change: kind, ...road })),
    ...doc.styles.map((style) => ({ kind: 'style', cell: `district:${style.domain}`, ...style })),
  ]
}
