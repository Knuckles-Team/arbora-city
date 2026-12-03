/**
 * @file scenario.ts
 * @description The scenario format (CITY-SOURCE-R011.1): a JSON document of
 * timed steps against the demo source. Each step names a stream and one entry
 * of that stream's result in the item shape of the Arbora operations contract,
 * with a role subject in place of a server id and no `seq` or `at`, which the
 * player sets. `parseScenario` refuses with `ScenarioError` naming the JSON
 * path of the first fault. Contract: `specs/source/contracts/scenario-format.md`.
 */
// spec: CITY-SOURCE-R011.1
import { z } from 'zod'
import { loadCatalog } from '../engine/mapping/catalog'
import { ScenarioError } from './errors'

/** The streams a step may name. */
export const SCENARIO_STREAMS = [
  'events.list',
  'fleet.city.activity',
  'runs.events',
  'fleet.status',
  'inventory.machines.list',
  'work.items.list',
  'ingest.jobs.list',
  'a2a.peer.list',
  'evolution.proposals.list',
  'fleet.city.presence',
] as const
export type ScenarioStream = (typeof SCENARIO_STREAMS)[number]

/** The `events.list` kinds of the operations contract. */
export const EVENT_KINDS = [
  'admission',
  'release_gate',
  'ci_gate',
  'alert',
  'security_audit',
  'remediation',
  'evolution_proposal',
  'a2a_handoff',
  'sandbox',
  'query',
  'decision',
] as const
export type EventKind = (typeof EVENT_KINDS)[number]

/** Field names that never enter a scenario (the secret list of CITY-SOURCE-R001.2). */
export const SECRET_KEYS = ['token', 'secret', 'password', 'authorization', 'cookie'] as const

export const SCENARIO_MAX_STEPS = 2000
export const SCENARIO_MAX_DURATION_S = 3600
/** The player runs 20 ticks per second of simulation time; a step lands on a tick. */
export const SCENARIO_TICKS_PER_S = 20

const ROLE_KEYS: readonly string[] = loadCatalog().roles.map((role) => role.key)

const RoleSubject = z.strictObject({
  role: z.string().refine((role) => ROLE_KEYS.includes(role), { message: 'role outside the catalog' }),
})
const Label = z.string().min(1).max(120)
const AttrValue = z.union([z.string().max(200), z.number(), z.boolean(), z.array(z.string().max(200)).max(32)])

const EventEntry = z.strictObject({
  kind: z.enum(EVENT_KINDS),
  subject: RoleSubject.optional(),
  state: z.string().min(1).max(40).optional(),
  refusal: z.string().min(1).max(80).optional(),
  attrs: z.record(z.string().min(1).max(64), AttrValue),
})
const ActivityEntry = z.strictObject({
  subject: RoleSubject,
  tool: Label,
  outcome: z.enum(['ok', 'refused', 'error']),
  duration_ms: z.number().int().min(0).max(600_000),
  sandboxed: z.boolean(),
})
const RunEventEntry = z.strictObject({
  run: Label,
  phase: z.enum(['start', 'step', 'finish']),
  node: Label.optional(),
  subject: RoleSubject.optional(),
})
const FleetStatusEntry = z.strictObject({
  subject: RoleSubject,
  breaker: z.enum(['closed', 'open', 'half_open']),
  restarts: z.number().int().min(0),
})
const MachineEntry = z.strictObject({
  id: Label,
  name: Label,
  lifecycle: z.enum(['commissioned', 'active', 'maintenance', 'decommissioned']),
  parts: z.array(z.strictObject({ kind: Label, model: Label.optional() })).max(32),
  observations: z.strictObject({
    disk_used_fraction: z.number().min(0).max(1).optional(),
    fan_rpm: z.array(z.number().min(0)).max(16).optional(),
    temperature_c: z.number().optional(),
    load_1m: z.number().min(0).optional(),
    tunnel: z.enum(['up', 'down']).optional(),
  }),
})
const WorkItemEntry = z.strictObject({ id: Label, title: Label, state: z.enum(['open', 'claimed', 'done']) })
const IngestJobEntry = z.strictObject({
  id: Label,
  subject: RoleSubject,
  state: z.enum(['running', 'finished', 'failed']),
  batches: z.number().int().min(0),
})
const PeerEntry = z.strictObject({ id: Label, name: Label })
const ProposalEntry = z.strictObject({ id: Label, state: z.string().min(1).max(40), digest: Label })
const PresenceEntry = z.strictObject({
  id: Label,
  kind: z.literal('human'),
  x: z.number(),
  y: z.number(),
  heading: z.number(),
  activity_state: z.enum(['walking', 'driving', 'flying', 'sailing', 'inside']),
})

const ENTRY_SCHEMAS = {
  'events.list': EventEntry,
  'fleet.city.activity': ActivityEntry,
  'runs.events': RunEventEntry,
  'fleet.status': FleetStatusEntry,
  'inventory.machines.list': MachineEntry,
  'work.items.list': WorkItemEntry,
  'ingest.jobs.list': IngestJobEntry,
  'a2a.peer.list': PeerEntry,
  'evolution.proposals.list': ProposalEntry,
  'fleet.city.presence': PresenceEntry,
} as const satisfies Record<ScenarioStream, z.ZodType>

const AtS = z
  .number()
  .min(0)
  .max(SCENARIO_MAX_DURATION_S)
  .refine((at) => Math.abs(at * SCENARIO_TICKS_PER_S - Math.round(at * SCENARIO_TICKS_PER_S)) < 1e-6, {
    message: 'at_s moves in steps of 0.05',
  })

const stepFor = <S extends ScenarioStream>(stream: S) =>
  z.strictObject({ at_s: AtS, stream: z.literal(stream), entry: ENTRY_SCHEMAS[stream] })

const StepSchema = z.discriminatedUnion('stream', [
  stepFor('events.list'),
  stepFor('fleet.city.activity'),
  stepFor('runs.events'),
  stepFor('fleet.status'),
  stepFor('inventory.machines.list'),
  stepFor('work.items.list'),
  stepFor('ingest.jobs.list'),
  stepFor('a2a.peer.list'),
  stepFor('evolution.proposals.list'),
  stepFor('fleet.city.presence'),
])

/** The scenario document schema. */
export const ScenarioSchema = z
  .strictObject({
    version: z.literal(1),
    id: z.string().regex(/^[a-z0-9-]{1,48}$/),
    title: z.string().min(1).max(80),
    seed: z.number().int().min(0).max(4294967295).optional(),
    duration_s: z.number().min(1).max(SCENARIO_MAX_DURATION_S),
    steps: z.array(StepSchema).max(SCENARIO_MAX_STEPS),
  })
  .superRefine((doc, ctx) => {
    for (let i = 0; i < doc.steps.length; i++) {
      const at = doc.steps[i].at_s
      if (at > doc.duration_s) ctx.addIssue({ code: 'custom', path: ['steps', i, 'at_s'], message: 'at_s is past duration_s' })
      if (i > 0 && at < doc.steps[i - 1].at_s) {
        ctx.addIssue({ code: 'custom', path: ['steps', i, 'at_s'], message: 'steps are not in non-decreasing order' })
      }
    }
  })

export type Scenario = z.infer<typeof ScenarioSchema>
export type ScenarioStep = Scenario['steps'][number]
export type ScenarioEntry = ScenarioStep['entry']

/** A JSON path such as `$.steps[3].entry.subject.role`. */
export function jsonPath(path: readonly PropertyKey[]): string {
  let out = '$'
  for (const key of path) out += typeof key === 'number' ? `[${key}]` : `.${String(key)}`
  return out
}

/** The path of the first secret-named key anywhere in `value`, or null. */
function secretKeyPath(value: unknown, path: PropertyKey[]): PropertyKey[] | null {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const found = secretKeyPath(value[i], [...path, i])
      if (found) return found
    }
    return null
  }
  if (value === null || typeof value !== 'object') return null
  for (const [key, child] of Object.entries(value)) {
    if ((SECRET_KEYS as readonly string[]).includes(key.toLowerCase())) return [...path, key]
    const found = secretKeyPath(child, [...path, key])
    if (found) return found
  }
  return null
}

/**
 * Parse a scenario document. An unknown key, a secret-named key, an unsorted
 * step, more than 2000 steps, an unknown stream or a role outside the catalog
 * refuses `SCENARIO_INVALID` with the JSON path of the first fault.
 */
export function parseScenario(json: unknown): Scenario {
  const secret = secretKeyPath(json, [])
  if (secret) throw new ScenarioError('SCENARIO_INVALID', jsonPath(secret), 'a secret-named key')
  const parsed = ScenarioSchema.safeParse(json)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    const path = [...issue.path]
    if (issue.code === 'unrecognized_keys' && issue.keys.length > 0) path.push(issue.keys[0])
    throw new ScenarioError('SCENARIO_INVALID', jsonPath(path), issue.message)
  }
  return parsed.data
}
