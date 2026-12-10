/**
 * @file earthSource.test.ts
 * @description The seam schemas (CITY-EARTH-R001.2): the served envelope
 * shapes parse at the seam and drift refuses with a named path.
 */
import { describe, expect, it } from 'vitest'

import {
  bboxEnvelopeSchema,
  earthEnvelopeSchema,
  earthItemSchema,
  GEOSPATIAL_CLASSES,
  resolveEnvelopeSchema,
  rollupEnvelopeSchema,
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

// spec: CITY-EARTH-R001.2
describe('the_seam_schemas (R001.2)', () => {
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
