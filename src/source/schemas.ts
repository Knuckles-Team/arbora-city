/**
 * @file schemas.ts
 * @description Zod schemas for every City host response (`/api/apps/city/*`)
 * and the pinned-asset lockfile. The host answers the strict normalized fleet
 * shape (OVERSTORY-CITY-R003/R017); the browser never sees anything else.
 */
// spec: OVERSTORY-CITY-R003, OVERSTORY-CITY-R017, CITY-WORLD-R021, CITY-WORLD-R032
import { z } from 'zod'

export const PACK_STATUSES = ['served', 'registered_unpublished'] as const

export const fleetServerSchema = z.object({
  server: z.string().min(1).max(200),
  toolCount: z.number().int().nonnegative(),
  tools: z.array(z.string().min(1).max(200)).max(12),
  packStatus: z.enum(PACK_STATUSES),
})

export const cityFleetSchema = z.object({
  servers: z.array(fleetServerSchema),
  captured_at: z.string().min(1),
  cache: z.object({
    stale: z.boolean(),
    age_seconds: z.number().nonnegative(),
  }),
})

export const cityStatusSchema = z.object({
  status: z.literal('ok'),
  arbora: z.object({
    reachable: z.boolean(),
  }),
  connectors: z.object({
    served: z.number().int().nonnegative(),
    registered: z.number().int().nonnegative(),
  }),
})

// ---- The layout override document (R032) --------------------------------------
/** Quarter-turn rotations the layout edit accepts. */
export const LAYOUT_ROTATIONS = [0, 90, 180, 270] as const
/** The district archetypes the layout edit accepts (the generator's vocabulary). */
export const LAYOUT_ARCHETYPES = ['gateway', 'datahall', 'workshop', 'storehouse', 'studio', 'docks'] as const

/**
 * The stored layout override document (R032): the final-state delta over the
 * derived layout — building moves and rotations, road segments added or
 * removed, district styles. The browser-side twin of the host's strict
 * whitelist; both refuse anything outside these bounds.
 */
export const layoutDocSchema = z.object({
  version: z.literal(1),
  moves: z
    .array(
      z.object({
        buildingId: z.string().min(1).max(200),
        plot: z.number().int().min(0).max(1023),
        rotation: z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)]),
      }),
    )
    .max(200),
  roads: z
    .array(
      z.object({
        kind: z.enum(['add', 'remove']),
        segmentId: z.string().min(1).max(200),
        from: z.string().min(1).max(200).optional(),
        to: z.string().min(1).max(200).optional(),
      }),
    )
    .max(400),
  styles: z
    .array(
      z.object({
        domain: z.string().min(1).max(50),
        archetype: z.enum(LAYOUT_ARCHETYPES),
      }),
    )
    .max(20),
})

/** The served layout read (GET /layout): the stored doc with its capture stamp. */
export const cityLayoutSchema = z.object({
  doc: layoutDocSchema,
  captured_at: z.string().min(1),
  cache: z.object({
    stale: z.boolean(),
    age_seconds: z.number().nonnegative(),
  }),
})

/** The served layout write ack (PUT /layout): the stored doc after the write. */
export const layoutSavedSchema = z.object({
  doc: layoutDocSchema,
  captured_at: z.string().min(1),
})

export type LayoutDoc = z.infer<typeof layoutDocSchema>
export type LayoutSaved = z.infer<typeof layoutSavedSchema>

// ---- Medulla-backed layout (R021) ------------------------------------------

/**
 * A Medulla-persisted layout document with version tracking, deterministic
 * serialization fields and world-level metadata. The browser-side twin of
 * the host's layout document — same bounds, same version.
 */
export const medullaLayoutDocSchema = z.object({
  version: z.number().int().positive(),
  seed: z.string().optional(),
  buildings: z
    .array(
      z.object({
        id: z.string().min(1).max(200),
        x: z.number(),
        z: z.number(),
        rot: z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)]),
        plot: z.number().int().min(0).max(1023),
        door: z.object({ x: z.number(), z: z.number() }).nullable().optional(),
      }),
    )
    .max(500),
  roads: z
    .array(
      z.object({
        id: z.string().min(1).max(200),
        from: z.string().min(1).max(200),
        to: z.string().min(1).max(200),
        x1: z.number().optional(),
        z1: z.number().optional(),
        x2: z.number().optional(),
        z2: z.number().optional(),
      }),
    )
    .max(1000),
  styles: z.record(z.string().min(1).max(50), z.enum(LAYOUT_ARCHETYPES)),
  captured_at: z.string().min(1),
  /** Monotonically increasing revision number (R021). */
  revision: z.number().int().positive(),
})

/**
 * A published layout — the layout document plus the Arbora-world metadata
 * that turns a local save into a world-change event (R021).
 */
export const publishedLayoutSchema = z.object({
  doc: layoutDocSchema,
  worldKey: z.string().min(1),
  version: z.string().min(1),
  publishedAt: z.string().min(1),
  accepted: z.boolean(),
  reason: z.string().min(1).max(500).optional(),
})

/** A layout change event fired by the Medulla client (R021). */
export const layoutEventSchema = z.object({
  type: z.enum(['layout-save', 'layout-published', 'layout-version']),
  version: z.string().min(1),
  detail: z.string().max(500).optional(),
})

/** A Medulla layout key (tenant-scoped KV). */
export const medullaLayoutKeySchema = z.object({
  tenant: z.string().min(1),
  key: z.string().min(1).optional(),
})

/** A Medulla layout document (with world-level metadata). */
export type MedullaLayoutDoc = z.infer<typeof medullaLayoutDocSchema>
/** A published layout (with Arbora-world metadata, R021). */
export type PublishedLayoutIn = z.infer<typeof publishedLayoutSchema>
/** A layout change event (R021). */
export type LayoutEvent = z.infer<typeof layoutEventSchema>
/** A Medulla layout key (R021). */
export type MedullaLayoutKey = z.infer<typeof medullaLayoutKeySchema>

export const assetsLockPinSchema = z.object({
  source_path: z.string().min(1),
  sha256: z.string().length(64),
  bytes: z.number().int().positive(),
  /** The asset's own license — the generator model's terms, for generated assets. */
  license: z.string().min(1),
})

export const assetsLockSchema = z.object({
  files: z.record(z.string(), assetsLockPinSchema),
  /**
   * The license allowlist (R013 amendment): licensing is a gate, not a note —
   * startup verification refuses any pin whose license is outside this list.
   */
  license_allowlist: z.array(z.string().min(1)).min(1),
})

/**
 * The lock the kit build writes (CITY-KIT-R016): one entry per kit file. An imported source also carries its `licence`
 * and `source` id (CITY-KIT-R018); a file the build made itself carries neither.
 */
export const kitLockSchema = z.array(
  z.object({
    file: z.string().min(1),
    sha256: z.string().length(64),
    bytes: z.number().int().positive(),
    licence: z.string().min(1).optional(),
    source: z.string().min(1).optional(),
  }),
)

/** The licences an imported source may carry into the kit. */
export const KIT_LICENCE_ALLOWLIST = ['CC0-1.0'] as const

/** One kit family in the versioned catalog (catalog.json, R048.1/R063). */
export const catalogEntrySchema = z.object({
  file: z.string().min(1),
  id: z.string().min(1),
  source: z.string().min(1),
})

/** The runtime fields of catalog.json the provenance registry consumes. */
export const catalogSchema = z.object({
  entries: z.array(catalogEntrySchema),
})

/** The catalog the kit build writes (CITY-KIT-R016), as the same entries: its families name no authoring stage. */
export const kitCatalogSchema = z
  .object({ families: z.array(catalogEntrySchema.omit({ source: true })) })
  .transform(({ families }) => ({ entries: families.map((f) => ({ ...f, source: 'kit-build' })) }))

/** Either catalog a kit may carry. */
export const anyCatalogSchema = z.union([kitCatalogSchema, catalogSchema])

export type FleetServer = z.infer<typeof fleetServerSchema>
export type CityFleet = z.infer<typeof cityFleetSchema>
export type CityStatus = z.infer<typeof cityStatusSchema>
export type AssetsLockPin = z.infer<typeof assetsLockPinSchema>
export type AssetsLock = z.infer<typeof assetsLockSchema>
export type CatalogEntry = z.infer<typeof catalogEntrySchema>
export type Catalog = z.infer<typeof catalogSchema>

// ---- CITY-SOURCE-R001.2: one zod schema per payload ────────────────────────
// The one schema set for every method result of the CitySource interface
// (CITY-SOURCE-R001.1) and for every events.list event kind. The Arbora source
// parses every operation result with one before it returns.

import { EVENT_KINDS } from './scenario'
import { SourceError, type SchemaIssue } from './errors'

// The secret list (CITY-SOURCE-R001.2): a field carrying a secret never
// passes through a parsed value, wherever it sits in the tree.
export const SECRET_KEYS = ['token', 'secret', 'password', 'authorization', 'cookie'] as const

// Re-exported so the source module and the engine keep one vocabulary.
export { EVENT_KINDS }

/** The path of an issue inside zod's issue list as `$.a.b[2]`. */
function issuePath(path: PropertyKey[]): string {
  let out = '$'
  for (const key of path) out += typeof key === 'number' ? `[${key}]` : `.${String(key)}`
  return out
}

/** Strip every secret-named key from a plain-JSON tree, at any depth. */
export function stripSecrets<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripSecrets(item)) as T
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      if ((SECRET_KEYS as readonly string[]).includes(key.toLowerCase())) continue
      out[key] = stripSecrets(child)
    }
    return out as T
  }
  return value
}

/**
 * Parse `raw` with `schema` after dropping secret-named keys. A parse failure
 * raises a `SourceError` with code `SCHEMA_MISMATCH`, the operation it was
 * raised for and at most 5 issues.
 */
export function parseResult<S extends z.ZodType>(
  schema: S,
  raw: unknown,
  op: string,
): z.infer<S> {
  const clean = stripSecrets(raw)
  const result = schema.safeParse(clean)
  if (!result.success) {
    const issues: SchemaIssue[] = result.error.issues.slice(0, 5).map((issue) => ({
      path: issuePath(issue.path),
      message: issue.message,
    }))
    throw new SourceError('SCHEMA_MISMATCH', `${op}: schema MISMATCH for ${op} (${issues.length} issue${issues.length === 1 ? '' : 's'})`, op, issues)
  }
  return result.data as z.infer<S>
}

// ---- The layout read ────────────────────────────────────────────────────────
/** The stored layout override document — the engine-side shape of the layout read. Alias kept for R001.1. */
export const layoutOverrideSchema = layoutDocSchema
/** The layout read: null when no document is stored. */
export const cityLayoutReadSchema = layoutDocSchema.nullable()

// ---- The fleet, classes, chunk, machines, work, run, presence,
// ---- heartbeat, ask and write results ──────────────────────────────────────

/** The fleet snapshot: the servers the source reports. */
export const fleetSnapshotSchema = z.array(fleetServerSchema)

/** One connector class entry of the role-derivation set. */
export const connectorClassEntrySchema = z.object({
  server: z.string().min(1).max(200),
  classes: z.array(z.string().min(1).max(120)).max(24),
  closure: z.array(z.string().min(1).max(120)).max(64),
  capabilities: z.array(z.string().min(1).max(120)).max(64),
  toolCount: z.number().int().nonnegative(),
})
export const connectorClassSetSchema = z.array(connectorClassEntrySchema)

/** One inclusive rectangular range of cells in world units. */
export const cellRangeSchema = z.object({
  x0: z.number(),
  z0: z.number(),
  x1: z.number(),
  z1: z.number(),
})

/** One streamed chunk of cells with the objects it holds. */
export const cityChunkSchema = z.object({
  range: cellRangeSchema,
  cells: z.number().int().nonnegative(),
  objects: z.number().int().nonnegative(),
})

/** One machine of the machine read. */
export const machineEntrySchema = z.object({
  id: z.string().min(1).max(200),
  name: z.string().min(1).max(200),
  status: z.string().min(1).max(120),
})

/** The machine read. */
export const machineSnapshotSchema = z.object({
  machines: z.array(machineEntrySchema).max(1000),
})

/** One work item of the work read. */
export const workItemSchema = z.object({
  id: z.string().min(1).max(200),
  kind: z.string().min(1).max(120),
  status: z.string().min(1).max(120),
})

/** The work read. */
export const workSnapshotSchema = z.object({
  workItems: z.array(workItemSchema).max(1000),
})

/** One run's view: id and state. */
export const runViewSchema = z.object({
  runId: z.string().min(1).max(200),
  state: z.string().min(1).max(80),
})

/** The cursors of one batch. */
export const streamCursorsSchema = z.object({
  events: z.number().int().nullable(),
  activity: z.string().nullable(),
})

/** One source event as the events.list stream carries it. */
export const sourceEventSchema = z.object({
  seq: z.number().int(),
  at: z.number(),
  tick: z.number().int().min(0),
  stream: z.string().min(1).max(120),
  kind: z.string().min(1).max(120),
  state: z.string().max(40).nullable(),
  subject: z.object({ role: z.string().max(120), server: z.string().max(200) }).nullable(),
  attrs: z.record(z.string(), z.unknown()),
  provenance: z.enum(['demo', 'live']),
})

/** One batch of source events and the next cursors. */
export const eventBatchSchema = z.object({
  events: z.array(sourceEventSchema).max(1000),
  nextCursors: streamCursorsSchema,
})

/** One presence entity as the snapshot reports it. */
export const presenceEntrySchema = z.object({
  id: z.string().min(1).max(200),
  kind: z.string().min(1).max(40),
  position: z.object({ x: z.number(), z: z.number() }),
  heading: z.number(),
  activity: z.string().min(1).max(120),
  expiresAt: z.number(),
  self: z.boolean(),
})

/** The presence read. */
export const presenceSnapshotSchema = z.object({
  entities: z.array(presenceEntrySchema).max(1000),
})

/** The accept/refuse outcome of a heartbeat. */
export const heartbeatReceiptSchema = z.object({
  accepted: z.boolean(),
  revision: z.number().int().optional(),
})

/** The answer of one free-form question. */
export const askAnswerSchema = z.object({
  answer: z.string().min(1).max(4000),
})

/** The write outcome: a preview awaiting a confirm, or the stored value. */
export const writeOutcomeSchema = z.union([
  z.object({ status: z.literal('preview'), planRef: z.string().min(1), summary: z.string(), expiresAt: z.number().optional() }),
  z.object({ status: z.literal('done'), value: z.unknown() }),
])

/** The wire shape of one write, as the transport returns it (snake_case). */
export const writeOutcomeWireSchema = z.union([
  z.object({ status: z.literal('preview'), plan_ref: z.string().min(1), summary: z.string(), expires_at: z.number().nullish() }),
  z.object({ status: z.literal('done'), value: z.unknown() }),
])

// ---- One schema per events.list event kind ─────────────────────────────────

const EventAttrs = z.record(z.string().min(1).max(64), z.union([z.string().max(200), z.number(), z.boolean(), z.array(z.string().max(200)).max(32)]))
const EventSubject = z.object({ role: z.string().min(1).max(120) }).optional()

/** One events.list entry: the kind literal plus the kind's shared fields. */
export const eventKindSchema = (kind: string) =>
  z.object({
    kind: z.string().refine((v) => v === kind, { message: `kind must be '${kind}'` }),
    subject: EventSubject,
    state: z.string().min(1).max(40).optional(),
    refusal: z.string().min(1).max(80).optional(),
    attrs: EventAttrs,
  })

/** One schema per events.list event kind of the operations contract. */
export const EVENT_KIND_SCHEMAS: Record<string, z.ZodType> = Object.fromEntries(
  EVENT_KINDS.map((kind) => [kind, eventKindSchema(kind)]),
)

/** The events.list kinds the source may parse, in contract order. */
export const EVENT_KIND_NAMES: readonly string[] = EVENT_KINDS

/** The parse of one event kind payload: which schema, or null for an unknown kind. */
export function schemaForEventKind(kind: string): z.ZodType | null {
  return EVENT_KIND_SCHEMAS[kind] ?? null
}

// ---- CITY-SOURCE-R010.1: the control methods of the CitySource contract ──

/** One tool the host lists for one server. */
export const toolItemSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(400),
  inputSchema: z.record(z.string(), z.unknown()),
  schemaFingerprint: z.string().min(1).max(200),
  server: z.string().min(1).max(200),
})
export const toolListSchema = z.array(toolItemSchema).max(200)

/** One approval of the gate. */
export const approvalItemSchema = z.object({
  id: z.string().min(1).max(200),
  op: z.string().min(1).max(120),
  planDigest: z.string().min(1).max(200),
  proposer: z.string().min(1).max(200),
  gateClass: z.string().min(1).max(80),
  state: z.enum(['pending', 'decided', 'expired']),
  expiresAt: z.number().nullable(),
  preview: z.string().max(400),
  server: z.string().min(1).max(200).optional(),
})
export const approvalListSchema = z.array(approvalItemSchema).max(1000)

/** The decision a control method writes for an approval. */
export const approvalDecisionSchema = z.object({
  decision: z.enum(['granted', 'denied']),
  planDigest: z.string().min(1).max(200),
  reason: z.string().min(1).max(400),
})

/** One proposal of the evolution list. */
export const proposalItemSchema = z.object({
  id: z.string().min(1).max(200),
  state: z.string().min(1).max(40),
  digest: z.string().min(1).max(200),
})
export const proposalListSchema = z.array(proposalItemSchema).max(1000)

/** The decision a control method writes for a proposal. */
export const proposalDecisionSchema = z.object({
  decision: z.enum(['approve', 'veto']),
  proposalDigest: z.string().min(1).max(200),
  reason: z.string().min(1).max(400),
})

// ---- CITY-SOURCE-R010.2: the wire contracts of the control reads ──────────
// The Arbora source parses every control read result with one of the wire
// schemas here before it maps the value onto the engine shape (R010.1) and
// parses it again with the engine-side schema. Unknown keys are stripped, as
// at every hop of the source (CITY-SOURCE-R001.2).

/**
 * One approval as the transport returns it: the engine item minus the
 * derived fields. The engine item carries `server` only for the `fleet.call`
 * op, and the source takes that from `params.server` — it is never read from
 * the wire.
 */
export const approvalItemWireSchema = z.object({
  id: z.string().min(1).max(200),
  op: z.string().min(1).max(120),
  planDigest: z.string().min(1).max(200),
  proposer: z.string().min(1).max(200),
  gateClass: z.string().min(1).max(80),
  state: z.enum(['pending', 'decided', 'expired']),
  expiresAt: z.number().nullable(),
  preview: z.string().max(400),
  params: z.object({ server: z.string().min(1).max(200).nullish() }).optional(),
})

/** The approvals read result: the approvals plus the next cursor. */
export const approvalListWireSchema = z.object({
  approvals: z.array(approvalItemWireSchema).max(1000),
})

/** The proposal read result: the proposals plus the next cursor. */
export const proposalListWireSchema = z.object({
  proposals: z.array(proposalItemSchema).max(1000),
  next_cursor: z.string().min(1).nullish(),
})

/** The tools read result: one page of tool entries plus the next cursor. */
export const toolPageWireSchema = z.object({
  tools: z.array(toolItemSchema).max(100),
  next_cursor: z.string().min(1).nullish(),
})

// ---- The planet edits (CITY-SOURCE-R014.2) ─────────────────────────────────
// spec: CITY-SOURCE-R014.2
/** The world edit policy on the wire; the names are snake case there (CITY-PLANET-R019.9). */
export const planetEditPolicyWireSchema = z.object({
  mode: z.enum(['open', 'claims', 'locked']),
  /** The role that holds the `terraform` right. */
  terraform: z.string(),
  free_build: z.boolean(),
  player_fire: z.boolean(),
})

/** The open grant of one session on the wire (ARBORA-FLEET-R160.4). */
export const planetGrantWireSchema = z.object({
  grant_id: z.string().max(64),
  /** Expiry of the grant, in milliseconds since the epoch. */
  ends_at: z.number(),
})

/** The policy read on the wire: the edit policy and the rights of the caller (ARBORA-FLEET-R160.1). */
export const planetPolicyWireSchema = z.object({
  world_id: z.string(),
  world_revision: z.number().int(),
  policy: planetEditPolicyWireSchema,
  free_build: z.boolean(),
  player_fire: z.boolean(),
  /** The bodies the world holds. */
  bodies: z.array(z.string()),
  recipe_version: z.string(),
  rights: z.array(z.string()),
  grant: planetGrantWireSchema.nullable().optional(),
})

/** A brick key: 32 lowercase hexadecimal digits. */
const brickKeySchema = z.string().regex(/^[0-9a-f]{32}$/)

/** One entry of the planet edit log on the wire (CITY-PLANET-R019.5, table "Edit entry"). */
export const planetEditEntryWireSchema = z.object({
  seq: z.number().int().min(1),
  client_id: z.string().max(36),
  kind: z.literal('edit'),
  op: z.enum(['dig', 'tunnel', 'fill', 'deposit', 'flatten', 'grade', 'crater', 'smooth', 'paint']),
  params: z.record(z.string(), z.unknown()),
  /** The two corner bricks. */
  bounds: z.tuple([brickKeySchema, brickKeySchema]),
  edit_level: z.number().int().min(0).max(39),
  actor: z.string().max(64),
  tick: z.number().int(),
  grant_id: z.string().max(64).optional(),
  approval_id: z.string().max(64).optional(),
})

/** One page of the edit log on the wire: at most 1000 entries (ARBORA-FLEET-R160.2). */
export const planetEditReadWireSchema = z.object({
  entries: z.array(planetEditEntryWireSchema).max(1000),
  next_after_seq: z.number().int(),
  end_seq: z.number().int(),
  world_revision: z.number().int(),
})

/** The append receipt on the wire: the last stored sequence (ARBORA-FLEET-R160.2). */
export const planetEditAppendResultWireSchema = z.object({
  last_seq: z.number().int(),
})

/** One snapshot record on the wire: the bytes travel as base64 with a digest (ARBORA-FLEET-R160.3). */
export const planetSnapshotRecordWireSchema = z.object({
  brick_key: brickKeySchema,
  last_seq: z.number().int(),
  digest: z.string().length(64),
  bytes_b64: z.string(),
})

/** The snapshot read on the wire: at most 64 bricks (ARBORA-FLEET-R160.3). */
export const planetSnapshotReadWireSchema = z.object({
  records: z.array(planetSnapshotRecordWireSchema).max(64),
  next_cursor: z.string().optional(),
  world_revision: z.number().int(),
})

/** The snapshot write receipt on the wire: what was stored and what was kept. */
export const planetSnapshotPutResultWireSchema = z.object({
  stored: z.number().int(),
  kept: z.number().int(),
})

/** The trim receipt on the wire: the entries moved out of the log. */
export const planetEditTrimResultWireSchema = z.object({
  trimmed: z.number().int(),
})

/**
 * Verify that every snapshot record's bytes hash to their digest (CITY-SOURCE-
 * R014.2). A record whose bytes do not match their digest, or whose bytes are
 * not base64, rejects with `PAYLOAD_INVALID`. The caller passes the records the
 * wire schema already parsed.
 */
export async function verifyPlanetDigests(
  records: readonly z.infer<typeof planetSnapshotRecordWireSchema>[],
  op: string,
): Promise<void> {
  for (const record of records) {
    let bytes: Uint8Array<ArrayBuffer>
    try {
      const decoded = atob(record.bytes_b64)
      bytes = new Uint8Array(decoded.length)
      for (let i = 0; i < decoded.length; i += 1) bytes[i] = decoded.charCodeAt(i)
    } catch {
      throw new SourceError('PAYLOAD_INVALID', `${op}: the snapshot bytes of brick ${record.brick_key} are not base64`, op)
    }
    const hash = await globalThis.crypto.subtle.digest('SHA-256', bytes)
    const hex = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('')
    if (hex !== record.digest) {
      throw new SourceError('PAYLOAD_INVALID', `${op}: the bytes of brick ${record.brick_key} do not hash to their digest`, op)
    }
  }
}

// spec: CITY-SOURCE-R014.3 -- the grant lifecycle (ARBORA-FLEET-R160.4).
/** The result of the confirmed grant open: the grant id and its end. */
export const planetGrantOpenResultWireSchema = z.object({
  grant_id: z.string().max(64),
  ends_at: z.number(),
})

/** The result of the grant end: the state and the moment. */
export const planetGrantEndResultWireSchema = z.object({
  state: z.string().max(40),
  ended_at: z.number(),
})

// spec: CITY-SOURCE-R014.7 -- the owner actions and the large brushes
// (ARBORA-FLEET-R160.5 and ARBORA-FLEET-R160.6).
/** The result of the confirmed world create: the world id. */
export const planetWorldCreateResultWireSchema = z.object({
  world_id: z.string().min(1),
})

/** The result of the confirmed world change: the tag and the hidden count. */
export const planetWorldChangeResultWireSchema = z.object({
  change: z.enum(['policy', 'recipe', 'restore', 'reset', 'delete']),
  hidden_entries: z.number().int().min(0),
})

/** The result of the confirmed brush approval: the id and its expiry. */
export const planetBrushApproveResultWireSchema = z.object({
  approval_id: z.string().min(1).max(64),
  /** Expiry of the approval, in milliseconds since the epoch. */
  expires_at: z.number(),
})

/** The edit policy as the city carries it, for the create and change inputs. */
export const planetPolicyInputSchema = z
  .object({
    mode: z.enum(['open', 'claims', 'locked']),
    terraform: z.string().min(1),
    freeBuild: z.boolean(),
    playerFire: z.boolean(),
  })
  .strict()

/**
 * The closed world-create input (CITY-SOURCE-R014.7): the world, its policy,
 * visibility, bodies, recipe version and members, with the two optional
 * rules. `strict` refuses an unknown field.
 */
export const planetWorldCreateInputSchema = z
  .object({
    worldId: z.string().min(1),
    policy: planetPolicyInputSchema,
    visibility: z.string().min(1),
    bodies: z.array(z.string().min(1)).min(1),
    recipeVersion: z.string().min(1),
    members: z.array(z.string().min(1)),
    freeBuild: z.boolean().optional(),
    playerFire: z.boolean().optional(),
  })
  .strict()

/**
 * The closed world-change input (CITY-SOURCE-R014.7): the tagged union of
 * ARBORA-FLEET-R160.6. Each form is `strict`, so an unknown field refuses.
 * A `policy` change holds one or more of its optional fields (the row
 * checks the non-empty case); the other forms carry exactly their fields.
 */
export const planetWorldChangeInputSchema = z.discriminatedUnion('change', [
  z
    .object({
      change: z.literal('policy'),
      expectedRevision: z.number().int(),
      policy: planetPolicyInputSchema.optional(),
      visibility: z.string().min(1).optional(),
      freeBuild: z.boolean().optional(),
      playerFire: z.boolean().optional(),
      members: z.array(z.string().min(1)).optional(),
    })
    .strict(),
  z
    .object({
      change: z.literal('recipe'),
      expectedRevision: z.number().int(),
      recipeVersion: z.string().min(1),
    })
    .strict(),
  z
    .object({
      change: z.literal('restore'),
      expectedRevision: z.number().int(),
      bodyId: z.string().min(1),
      toSeq: z.number().int().min(0),
    })
    .strict(),
  z
    .object({
      change: z.literal('reset'),
      expectedRevision: z.number().int(),
    })
    .strict(),
  z
    .object({
      change: z.literal('delete'),
      expectedRevision: z.number().int(),
      typedWorldId: z.string().min(1),
    })
    .strict(),
])
