// spec: CITY-EARTH-R001.1
/**
 * @file earthSource.ts
 * @description The data seam of earth mode (CITY-EARTH-R001). The globe reads
 * the planet only through an `EarthSource` that the host injects; the engine
 * holds no network code, exactly as in the city (CITY-SOURCE-R001.1). A
 * source is `arbora` when the served `world.*` envelopes produced its data
 * and `demo` when the deterministic synthetic table did.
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
 * - `EarthSource` is the interface: one method per served operation.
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

/** What the host's earth source can do: reads only, the planet is read-only here. */
export interface EarthSource {
  readonly kind: 'arbora' | 'demo'
  bbox(box: EarthBox): Promise<EarthRead>
  nearby(center: EarthCenter, radiusKm: number): Promise<EarthRead>
  track(asset: string): Promise<EarthRead>
  timeline(window: EarthWindow): Promise<EarthRead>
  layers(): Promise<EarthRead>
  resolve(entity: string): Promise<EarthRead>
}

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

/** The demo's provenance label: every synthetic element says so. */
export const DEMO_SOURCE_LABEL = 'demo-synthetic'

/** The demo's fixed epoch: 2024-12-06T00:00:00Z, no clock reads. */
const DEMO_EPOCH = '2024-12-06T00:00:00+00:00'

/** The demo fact table: three fixes, one event, two places. Deterministic. */
const DEMO_ITEMS: readonly EarthItem[] = [
  {
    id: 'demo:fix:D-ABCD:1733443200',
    class: 'Fix',
    name: 'D-ABCD',
    geoLatitude: 52.52,
    geoLongitude: 13.405,
    observedAt: DEMO_EPOCH,
    estimateKind: 'observed',
    source: DEMO_SOURCE_LABEL,
  },
  {
    id: 'demo:fix:D-ABCD:1733443260',
    class: 'Fix',
    name: 'D-ABCD',
    geoLatitude: 52.6,
    geoLongitude: 13.5,
    observedAt: '2024-12-06T00:01:00+00:00',
    estimateKind: 'observed',
    source: DEMO_SOURCE_LABEL,
  },
  {
    id: 'demo:earthquake:one',
    class: 'EarthquakeEvent',
    name: 'Demo event M4.2',
    geoLatitude: 35.68,
    geoLongitude: 139.76,
    observedAt: '2024-12-06T00:00:30+00:00',
    estimateKind: 'unreported',
    source: DEMO_SOURCE_LABEL,
  },
  {
    id: 'demo:place:berlin',
    class: 'Airport',
    name: 'Berlin (demo)',
    geoLatitude: 52.36,
    geoLongitude: 13.5,
    estimateKind: 'unreported',
    source: DEMO_SOURCE_LABEL,
  },
]

/** One served refusal as an `EarthRead`, reason passed through unchanged. */
export function refusedRead(code: string, reason: string): EarthRead {
  return { status: 'refused', code, reason }
}

/** One served envelope as an `EarthRead`, validated at the seam. */
export function servedRead(envelope: unknown): EarthRead {
  return { status: 'served', envelope: earthEnvelopeSchema.parse(envelope) }
}

/**
 * The demo earth source: every read resolves a deterministic synthetic
 * envelope labeled `demo-synthetic`. No network, no clock, no randomness.
 */
export function createDemoEarthSource(): EarthSource {
  const fixes = DEMO_ITEMS.filter((item) => item.class === 'Fix')
  return {
    kind: 'demo',
    async bbox(box) {
      return servedRead({
        version: 1,
        bbox: box,
        labels: ['Fix', 'Airport'],
        items: DEMO_ITEMS.map((item) => ({ ...item })),
        total: DEMO_ITEMS.length,
        truncated: false,
      })
    },
    async nearby(center, radiusKm) {
      return servedRead({
        version: 1,
        center,
        radius_km: radiusKm,
        items: DEMO_ITEMS.map((item) => ({ ...item })),
        total: DEMO_ITEMS.length,
        truncated: false,
      })
    },
    async track(asset) {
      const trackFixes =
        asset === 'D-ABCD' ? fixes.map((item) => ({ ...item })) : []
      return servedRead({
        version: 1,
        asset,
        fixes: trackFixes,
        count: trackFixes.length,
        first_seen: trackFixes.length ? DEMO_EPOCH : null,
        last_seen: trackFixes.length ? '2024-12-06T00:01:00+00:00' : null,
      })
    },
    async timeline(window) {
      return servedRead({
        version: 1,
        window,
        items: DEMO_ITEMS.map((item) => ({ ...item })),
        total: DEMO_ITEMS.length,
        truncated: false,
      })
    },
    async layers() {
      return servedRead({
        version: 1,
        layers: GEOSPATIAL_CLASSES.map((name) => ({
          class: name,
          count: DEMO_ITEMS.filter((item) => item.class === name).length,
          estimate_kinds: {
            observed: DEMO_ITEMS.filter(
              (item) => item.class === name && item.estimateKind === 'observed'
            ).length,
            estimated: 0,
            derived: 0,
            unreported: DEMO_ITEMS.filter(
              (item) => item.class === name && item.estimateKind === 'unreported'
            ).length,
          },
          latest_observed_at: null,
        })),
        classes_total: GEOSPATIAL_CLASSES.length,
        generated_at: DEMO_EPOCH,
      })
    },
    async resolve(entity) {
      const item = DEMO_ITEMS.find((candidate) => candidate.id === entity)
      if (!item) return refusedRead('NOT_FOUND', 'unknown entity')
      return servedRead({
        version: 1,
        entity,
        found: true,
        node: {
          id: item.id,
          class: item.class,
          properties: { ...item },
          provenance: { tenant: 'demo', node: item.id, source: DEMO_SOURCE_LABEL },
        },
      })
    },
  }
}
