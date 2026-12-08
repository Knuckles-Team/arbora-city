/**
 * @file earthSource.test.ts
 * @description The EarthSource contract (CITY-EARTH-R001): one interface
 * both kinds satisfy, the served envelope shapes parse at the seam, and the
 * demo source is deterministic, labeled and honest about its census.
 */
// spec: CITY-EARTH-R001
import { describe, expect, it } from 'vitest'

import {
  DEMO_SOURCE_LABEL,
  GEOSPATIAL_CLASSES,
  bboxEnvelopeSchema,
  createDemoEarthSource,
  earthEnvelopeSchema,
  earthItemSchema,
  refusedRead,
  resolveEnvelopeSchema,
  rollupEnvelopeSchema,
  servedRead,
  type EarthSource,
} from '../../src/source/earthSource'

/** The six served shapes, field for field as arbora serves them. */
const BBOX = {
  version: 1,
  bbox: { west: 13, south: 52, east: 14, north: 53 },
  labels: ['Fix', 'Airport'],
  items: [
    {
      id: 'fix:D-ABCD:1733443200',
      class: 'Fix',
      name: 'D-ABCD',
      geoLatitude: 52.52,
      geoLongitude: 13.405,
      observedAt: '2024-12-06T00:00:00+00:00',
      estimateKind: 'observed',
      source: 'opensky',
    },
  ],
  total: 1,
  truncated: false,
}

const NEARBY = {
  version: 1,
  center: { latitude: 52.52, longitude: 13.405 },
  radius_km: 50,
  items: [
    {
      id: 'fix:one',
      class: 'Fix',
      geoLatitude: 52.55,
      geoLongitude: 13.42,
      estimateKind: 'unreported',
      distance_km: 4.1,
    },
  ],
  total: 1,
  truncated: false,
}

const TRACK = {
  version: 1,
  asset: 'D-ABCD',
  fixes: [
    {
      id: 'fix:1',
      class: 'Fix',
      geoLatitude: 52.5,
      geoLongitude: 13.4,
      observedAt: '2024-12-06T00:00:00+00:00',
      estimateKind: 'observed',
      fixSequence: 1,
    },
  ],
  count: 1,
  first_seen: '2024-12-06T00:00:00+00:00',
  last_seen: '2024-12-06T00:00:00+00:00',
}

const TIMELINE = {
  version: 1,
  window: { start: '2024-12-06T00:00:00+00:00', end: '2024-12-07T00:00:00+00:00' },
  items: [
    {
      id: 'quake:one',
      class: 'EarthquakeEvent',
      geoLatitude: 35.68,
      geoLongitude: 139.76,
      observedAt: '2024-12-06T00:01:00+00:00',
      estimateKind: 'unreported',
    },
  ],
  total: 1,
  truncated: false,
}

const ROLLUP = {
  version: 1,
  layers: GEOSPATIAL_CLASSES.map((name) => ({
    class: name,
    count: name === 'Fix' ? 1 : 0,
    estimate_kinds: { observed: name === 'Fix' ? 1 : 0, estimated: 0, derived: 0, unreported: 0 },
    latest_observed_at: name === 'Fix' ? '2024-12-06T00:00:00+00:00' : null,
  })),
  classes_total: GEOSPATIAL_CLASSES.length,
  generated_at: '2026-12-06T00:00:00+00:00',
}

const RESOLVE = {
  version: 1,
  entity: 'fix:1',
  found: true,
  node: {
    id: 'fix:1',
    class: 'Fix',
    properties: { observedAt: '2024-12-06T00:00:00+00:00', estimateKind: 'observed' },
    provenance: { tenant: 'tenant:one', node: 'fix:1', source: 'graph' },
  },
}

const SERVED = [BBOX, NEARBY, TRACK, TIMELINE, ROLLUP, RESOLVE]

describe('the_contract (R001)', () => {
  it('arbora_and_demo_envelopes_satisfy_one_contract', async () => {
    // The arbora kind: a stub that serves the six shapes and refuses honestly.
    const arbora: EarthSource = {
      kind: 'arbora',
      bbox: async () => servedRead(BBOX),
      nearby: async () => servedRead(NEARBY),
      track: async () => servedRead(TRACK),
      timeline: async () => servedRead(TIMELINE),
      layers: async () => servedRead(ROLLUP),
      resolve: async () => refusedRead('NOT_FOUND', 'unknown entity'),
    }
    const demo = createDemoEarthSource()
    for (const source of [arbora, demo]) {
      expect(source.kind).toMatch(/arbora|demo/)
      expect((await source.bbox({ west: 13, south: 52, east: 14, north: 53 })).status).toBe('served')
      expect((await source.nearby({ latitude: 52.5, longitude: 13.4 }, 50)).status).toBe('served')
      expect((await source.track('D-ABCD')).status).toBe('served')
      expect((await source.timeline(TIMELINE.window)).status).toBe('served')
      expect((await source.layers()).status).toBe('served')
    }
    // A refusal carries the served reason through, unchanged.
    const refusal = await arbora.resolve('ghost')
    expect(refusal).toEqual({ status: 'refused', code: 'NOT_FOUND', reason: 'unknown entity' })
  })

  it('the_schemas_accept_the_served_shapes_and_refuse_drift', () => {
    for (const envelope of SERVED) {
      expect(() => earthEnvelopeSchema.parse(envelope)).not.toThrow()
    }
    expect(() => bboxEnvelopeSchema.parse(BBOX)).not.toThrow()
    expect(() => rollupEnvelopeSchema.parse(ROLLUP)).not.toThrow()
    expect(() => resolveEnvelopeSchema.parse(RESOLVE)).not.toThrow()
    // Version drift refuses.
    const drift = bboxEnvelopeSchema.safeParse({ ...BBOX, version: 2 })
    expect(drift.success).toBe(false)
    // A missing echo key refuses, with the key named.
    const noEcho: Record<string, unknown> = { ...BBOX }
    delete noEcho.bbox
    const missing = bboxEnvelopeSchema.safeParse(noEcho)
    expect(missing.success).toBe(false)
    if (!missing.success) {
      expect(missing.error.issues.map((issue) => issue.path[0])).toContain('bbox')
    } else {
      throw new Error('unreachable')
    }
    // A non-string estimateKind refuses: honesty is not a number.
    const numeric = earthItemSchema.safeParse({
      id: 'fix:x',
      class: 'Fix',
      estimateKind: 4.2,
    })
    expect(numeric.success).toBe(false)
  })
})

describe('the_demo_source (R001.3)', () => {
  it('the_demo_source_is_deterministic_and_labeled', async () => {
    const demo = createDemoEarthSource()
    expect(demo.kind).toBe('demo')
    const first = JSON.stringify(await demo.bbox({ west: -180, south: -90, east: 180, north: 90 }))
    const second = JSON.stringify(await demo.bbox({ west: -180, south: -90, east: 180, north: 90 }))
    expect(first).toBe(second)
    const served = await demo.bbox({ west: -180, south: -90, east: 180, north: 90 })
    if (served.status !== 'served' || !('items' in served.envelope)) {
      throw new Error('unreachable')
    }
    for (const item of served.envelope.items) {
      expect(item.source).toBe(DEMO_SOURCE_LABEL)
    }
    // The census is the twenty geospatial-v1 classes, counted honestly.
    const census = await demo.layers()
    if (census.status !== 'served' || !('layers' in census.envelope)) {
      throw new Error('unreachable')
    }
    expect(census.envelope.layers).toHaveLength(20)
    expect(census.envelope.classes_total).toBe(20)
    expect(census.envelope.layers.map((layer) => layer.class)).toEqual([...GEOSPATIAL_CLASSES])
    // An unknown entity refuses with the served family's own reason.
    const ghost = await demo.resolve('demo:nowhere')
    expect(ghost).toEqual({ status: 'refused', code: 'NOT_FOUND', reason: 'unknown entity' })
  })
})
