/**
 * @file catalog.ts
 * @description The mapping catalog file and its schema (CITY-MAPPING-R001.1):
 * one data file maps roles, capabilities and scenery to city forms. The file is
 * parsed with zod and indexed by key.
 */
import { z } from 'zod'
import raw from './catalog.json'
import { ONTOLOGY_BASE } from './iri'

/** The closed set of stream kinds a capability driver may name. */
export const STREAM_KINDS = [
  'a2a.peer.list',
  'events.list',
  'evolution.proposals.list',
  'fleet.city.activity',
  'fleet.city.presence',
  'fleet.status',
  'ingest.jobs.list',
  'inventory.machines.list',
  'runs.events',
  'work.items.list',
] as const

const Iri = z.string().startsWith(ONTOLOGY_BASE)

const RoleEntry = z.strictObject({
  key: z.string().min(1),
  form: z.string().min(1),
  district: z.string().min(1),
  priority: z.union([z.literal(10), z.literal(15), z.literal(20), z.literal(25), z.literal(30)]),
  capabilityAnchors: z.array(Iri),
  classAnchors: z.array(z.strictObject({ iri: Iri, weight: z.union([z.literal(2), z.literal(10)]) })),
})

const CapabilityEntry = z.strictObject({
  key: z.string().min(1),
  form: z.string().min(1),
  driver: z.strictObject({ ops: z.array(z.string().min(1)), streams: z.array(z.enum(STREAM_KINDS)) }),
  encoding: z.strictObject({ channel: z.string().min(1), rule: z.string().min(1) }),
})

const SceneryEntry = z.strictObject({ key: z.string().min(1), form: z.string().min(1) })

const CatalogSchema = z.strictObject({
  version: z.number().int().positive(),
  roles: z.array(RoleEntry),
  capabilities: z.array(CapabilityEntry),
  scenery: z.array(SceneryEntry),
})

export type RoleEntry = z.infer<typeof RoleEntry>
export type CapabilityEntry = z.infer<typeof CapabilityEntry>
export type SceneryEntry = z.infer<typeof SceneryEntry>
export type Catalog = z.infer<typeof CatalogSchema>

/** The bundled catalog, parsed. A malformed file throws a `ZodError`. */
export function loadCatalog(): Catalog {
  return CatalogSchema.parse(raw)
}

/** Parse any catalog document with the catalog schema. */
export function parseCatalog(document: unknown): Catalog {
  return CatalogSchema.parse(document)
}
