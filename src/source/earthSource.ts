// spec: CITY-EARTH-R001.2
/**
 * @file earthSource.ts
 * @description The seam types of earth mode (CITY-EARTH-R001). Earth mode is
 * a renderer: the planet arrives through the host's `CitySource`
 * (CITY-EARTH-R001.1) and this package holds no world data of its own.
 *
 * The envelopes are arbora's (ARBORA-WORLD-R001..R008, `arbora/api/ops/world.py`):
 * the schemas below mirror them field for field and validate at the seam. A
 * refusal carries the served refusal's own reason, never a rewritten one.
 *
 * Shapes:
 * - `EarthBox`, `EarthCenter` and `EarthWindow` are the query triples the
 *   served family answers.
 * - `EarthItem` is one served fact: honest (`estimateKind` always a string),
 *   timed when the source timed it, sourced when the source named one.
 * - `EarthRead` is one read's outcome: `served` with a validated envelope, or
 *   `refused` with the served code and reason.
 */
import { z } from 'zod'

/** A closed WGS84 box; west exceeding east is the antimeridian limitation. */
export const earthBoxSchema = z.object({
  west: z.number(),
  south: z.number(),
  east: z.number(),
  north: z.number(),
})
export type EarthBox = z.infer<typeof earthBoxSchema>

/** One radius centre. */
export const earthCenterSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
})
export type EarthCenter = z.infer<typeof earthCenterSchema>

/** A closed time window; the served family serves ISO-8601 bounds. */
export const earthWindowSchema = z.object({
  start: z.string(),
  end: z.string(),
})
export type EarthWindow = z.infer<typeof earthWindowSchema>

/**
 * One served fact. `estimateKind` is always a string — the graph's value,
 * else `unreported`, never a numeric and never absent (ARBORA-WORLD-R008).
 */
export const earthItemSchema = z.object({
  id: z.string(),
  class: z.string(),
  name: z.string().nullable().optional(),
  geoLatitude: z.number().nullable().optional(),
  geoLongitude: z.number().nullable().optional(),
  observedAt: z.string().nullable().optional(),
  estimateKind: z.string(),
  source: z.string().nullable().optional(),
  distance_km: z.number().nullable().optional(),
  fixSequence: z.number().nullable().optional(),
})
export type EarthItem = z.infer<typeof earthItemSchema>

/** `world.bbox`: positioned facts inside a closed box (ARBORA-WORLD-R002). */
export const bboxEnvelopeSchema = z.object({
  version: z.literal(1),
  bbox: earthBoxSchema,
  labels: z.array(z.string()),
  items: z.array(earthItemSchema),
  total: z.number(),
  truncated: z.boolean(),
})

/** `world.nearby`: the great-circle radius read (ARBORA-WORLD-R003). */
export const nearbyEnvelopeSchema = z.object({
  version: z.literal(1),
  center: earthCenterSchema,
  radius_km: z.number(),
  items: z.array(earthItemSchema),
  total: z.number(),
  truncated: z.boolean(),
})

/** `world.track`: one asset's fix record (ARBORA-WORLD-R004). */
export const trackEnvelopeSchema = z.object({
  version: z.literal(1),
  asset: z.string(),
  fixes: z.array(earthItemSchema),
  count: z.number(),
  first_seen: z.string().nullable(),
  last_seen: z.string().nullable(),
})

/** `world.timeline`: timed facts in a closed window (ARBORA-WORLD-R005). */
export const timelineEnvelopeSchema = z.object({
  version: z.literal(1),
  window: earthWindowSchema,
  items: z.array(earthItemSchema),
  total: z.number(),
  truncated: z.boolean(),
})

/** `world.layers.rollup`: the census of the twenty geospatial-v1 classes. */
export const rollupEnvelopeSchema = z.object({
  version: z.literal(1),
  layers: z.array(
    z.object({
      class: z.string(),
      count: z.number(),
      estimate_kinds: z.record(z.string(), z.number()),
      latest_observed_at: z.string().nullable().optional(),
    })
  ),
  classes_total: z.number(),
  generated_at: z.string(),
})

/** `world.entity.resolve`: one entity by node id, then by mark (ARBORA-WORLD-R007). */
export const resolveEnvelopeSchema = z.object({
  version: z.literal(1),
  entity: z.string(),
  found: z.boolean(),
  node: z.object({
    id: z.string(),
    class: z.string().nullable(),
    properties: z.record(z.string(), z.unknown()),
    provenance: z.object({
      tenant: z.string(),
      node: z.string(),
      source: z.string(),
    }),
  }),
})

/** The union over the six served kinds; a wrong kind refuses at the seam. */
export const earthEnvelopeSchema = z.union([
  bboxEnvelopeSchema,
  nearbyEnvelopeSchema,
  trackEnvelopeSchema,
  timelineEnvelopeSchema,
  rollupEnvelopeSchema,
  resolveEnvelopeSchema,
])
export type EarthEnvelope = z.infer<typeof earthEnvelopeSchema>

/** One read's outcome: the served envelope, or the served refusal's reason. */
export type EarthRead =
  | { status: 'served'; envelope: EarthEnvelope }
  | { status: 'refused'; code: string; reason: string }

/**
 * The twenty `geospatial-v1` classes the census counts (ARBORA-WORLD-R006,
 * `MEDULLA-GEOSPATIAL-R001`). Events, assets and infrastructure only: people
 * are not a query type, and no class below names a person.
 */
export const GEOSPATIAL_CLASSES: readonly string[] = [
  'Aircraft',
  'Vessel',
  'SpaceObject',
  'GroundStation',
  'Camera',
  'Datacenter',
  'Dam',
  'SubmarineCable',
  'Airport',
  'Corridor',
  'Airspace',
  'Fix',
  'Track',
  'Prediction',
  'ForecastCone',
  'CoverageVolume',
  'EarthquakeEvent',
  'WildfireEvent',
  'SpaceLaunchEvent',
  'CycloneAdvisoryEvent',
]

/** One served refusal as an `EarthRead`, reason passed through unchanged. */
export function refusedRead(code: string, reason: string): EarthRead {
  return { status: 'refused', code, reason }
}

/** One served envelope as an `EarthRead`, validated at the seam. */
export function servedRead(envelope: unknown): EarthRead {
  return { status: 'served', envelope: earthEnvelopeSchema.parse(envelope) }
}
