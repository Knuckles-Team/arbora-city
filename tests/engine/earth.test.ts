/**
 * @file earth.test.ts
 * @description The pure globe math (CITY-EARTH-R002..R005): the box guard
 * names the antimeridian limitation, the projections match hand-computed
 * values, freshness order holds, every served envelope renders as globe data,
 * refusals render their own reason, and the globe holds no person concept.
 */
// spec: CITY-EARTH-R002
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import {
  GEOSPATIAL_CLASSES,
  servedRead,
  type EarthEnvelope,
  type EarthRead,
} from '../../src/source/earthSource'
import {
  degrade,
  globeItems,
  globeView,
  guardBox,
  groupLayers,
  orderFresh,
  projectEquirectangular,
  projectOrthographic,
} from '../../src/engine/earth'

const BOX = { west: 13, south: 52, east: 14, north: 53 }

/** The envelope of a served read; a refusal here would be a test bug. */
const envelopeOf = (read: EarthRead): EarthEnvelope => {
  if (read.status !== 'served') throw new Error('unreachable: servedRead validates')
  return read.envelope
}

const BBOX_ENVELOPE = {
  version: 1 as const,
  bbox: BOX,
  labels: ['Fix'],
  items: [
    {
      id: 'fix:in:1',
      class: 'Fix',
      geoLatitude: 52.52,
      geoLongitude: 13.405,
      observedAt: '2024-12-06T00:00:00+00:00',
      estimateKind: 'observed',
      source: 'opensky',
    },
    {
      id: 'fix:untimed',
      class: 'Fix',
      geoLatitude: 52.6,
      geoLongitude: 13.5,
      estimateKind: 'unreported',
    },
    { id: 'fix:nameless', class: 'Fix', estimateKind: 'unreported' },
  ],
  total: 3,
  truncated: false,
}

const NEARBY_ENVELOPE = {
  version: 1 as const,
  center: { latitude: 52.52, longitude: 13.405 },
  radius_km: 50,
  items: [
    {
      id: 'fix:near',
      class: 'Fix',
      geoLatitude: 52.55,
      geoLongitude: 13.42,
      estimateKind: 'observed',
      distance_km: 4.1,
    },
  ],
  total: 1,
  truncated: false,
}

const TRACK_ENVELOPE = {
  version: 1 as const,
  asset: 'D-ABCD',
  fixes: [
    {
      id: 'fix:2',
      class: 'Fix',
      geoLatitude: 52.6,
      geoLongitude: 13.5,
      observedAt: '2024-12-06T00:01:00+00:00',
      estimateKind: 'observed',
    },
    {
      id: 'fix:1',
      class: 'Fix',
      geoLatitude: 52.5,
      geoLongitude: 13.4,
      observedAt: '2024-12-06T00:00:00+00:00',
      estimateKind: 'observed',
    },
  ],
  count: 2,
  first_seen: '2024-12-06T00:00:00+00:00',
  last_seen: '2024-12-06T00:01:00+00:00',
}

const TIMELINE_ENVELOPE = {
  version: 1 as const,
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

const ROLLUP_ENVELOPE = {
  version: 1 as const,
  layers: GEOSPATIAL_CLASSES.map((name) => ({
    class: name,
    count: name === 'EarthquakeEvent' ? 1 : 0,
    estimate_kinds: { observed: 0, estimated: 0, derived: 0, unreported: name === 'EarthquakeEvent' ? 1 : 0 },
    latest_observed_at: null,
  })),
  classes_total: 20,
  generated_at: '2026-12-06T00:00:00+00:00',
}

const RESOLVE_ENVELOPE = {
  version: 1 as const,
  entity: 'fix:in:1',
  found: true,
  node: {
    id: 'fix:in:1',
    class: 'Fix',
    properties: {
      geoLatitude: 52.52,
      geoLongitude: 13.405,
      observedAt: '2024-12-06T00:00:00+00:00',
      estimateKind: 'observed',
    },
    provenance: { tenant: 'tenant:one', node: 'fix:in:1', source: 'graph' },
  },
}

describe('the_globe_math (R002)', () => {
  it('the_globe_math_guards_projects_and_orders', () => {
    // The box guard names the antimeridian limitation, as the served family does.
    const inverted = guardBox({ west: 14, south: 52, east: 13, north: 53 })
    expect(inverted).toEqual({
      ok: false,
      reason: 'west exceeds east (antimeridian-crossing boxes are not served)',
    })
    expect(guardBox({ west: 13, south: 53, east: 14, north: 52 })).toEqual({
      ok: false,
      reason: 'south exceeds north',
    })
    expect(guardBox(BOX)).toEqual({ ok: true })
    // Projections match hand-computed values.
    expect(projectEquirectangular(0, 0)).toEqual({ x: 0.5, y: 0.5 })
    expect(projectEquirectangular(90, -180)).toEqual({ x: 0, y: 0 })
    const centre = projectOrthographic(0, 0, 0, 0)
    expect(centre.visible).toBe(true)
    expect(centre.x).toBeCloseTo(0, 9)
    expect(centre.y).toBeCloseTo(0, 9)
    const antipode = projectOrthographic(0, 180, 0, 0)
    expect(antipode.visible).toBe(false)
    // Grouping keys by class; freshness orders newest first, untimed last.
    const points = globeItems(BBOX_ENVELOPE.items as never)
    expect(points.map((point) => point.id)).toEqual(['fix:in:1', 'fix:untimed'])
    const grouped = groupLayers(points)
    expect(Object.keys(grouped)).toEqual(['Fix'])
    const ordered = orderFresh(points)
    expect(ordered.map((point) => point.id)).toEqual(['fix:in:1', 'fix:untimed'])
    const mixed = [
      { ...points[0], when: '2024-12-06T00:00:00+00:00' },
      { ...points[1], when: '2024-12-07T00:00:00+00:00' },
      { ...points[0], id: 'fix:untimed', when: null },
    ]
    expect(orderFresh(mixed).map((point) => point.when)).toEqual([
      '2024-12-07T00:00:00+00:00',
      '2024-12-06T00:00:00+00:00',
      null,
    ])
  })
})

// spec: CITY-EARTH-R003
describe('the_render_data (R003)', () => {
  it('every_envelope_renders_as_globe_data', () => {
    const box = globeView(envelopeOf(servedRead(BBOX_ENVELOPE)))
    expect(box.kind).toBe('markers')
    if (box.kind !== 'markers') throw new Error('unreachable')
    // The coordinate-less item dropped; the honest fields carried through.
    expect(box.markers.map((marker) => marker.id)).toEqual(['fix:in:1', 'fix:untimed'])
    expect(box.markers[0]).toMatchObject({
      lat: 52.52,
      lon: 13.405,
      estimateKind: 'observed',
      source: 'opensky',
    })
    const nearby = globeView(envelopeOf(servedRead(NEARBY_ENVELOPE)))
    expect(nearby.kind).toBe('markers')
    if (nearby.kind === 'markers') {
      expect(nearby.markers[0].distanceKm).toBe(4.1)
    }
    const track = globeView(envelopeOf(servedRead(TRACK_ENVELOPE)))
    expect(track.kind).toBe('track')
    if (track.kind !== 'track') throw new Error('unreachable')
    // The polyline orders by observed time, newest first.
    expect(track.polyline.map((point) => point.id)).toEqual(['fix:2', 'fix:1'])
    expect(track.firstSeen).toBe('2024-12-06T00:00:00+00:00')
    expect(track.count).toBe(2)
    const timeline = globeView(envelopeOf(servedRead(TIMELINE_ENVELOPE)))
    expect(timeline.kind).toBe('markers')
    const legend = globeView(envelopeOf(servedRead(ROLLUP_ENVELOPE)))
    expect(legend.kind).toBe('legend')
    if (legend.kind !== 'legend') throw new Error('unreachable')
    expect(legend.layers).toHaveLength(20)
    expect(legend.layers.find((layer) => layer.class === 'EarthquakeEvent')?.count).toBe(1)
    expect(legend.classesTotal).toBe(20)
    const focus = globeView(envelopeOf(servedRead(RESOLVE_ENVELOPE)))
    expect(focus.kind).toBe('focus')
    if (focus.kind === 'focus') {
      expect(focus.found).toBe(true)
      expect(focus.marker?.id).toBe('fix:in:1')
      expect(focus.marker?.lat).toBe(52.52)
    }
    // An empty envelope yields empty render data, never a placeholder.
    const empty = globeView(
      envelopeOf(servedRead({ ...BBOX_ENVELOPE, items: [], total: 0 }))
    )
    expect(empty.kind).toBe('markers')
    if (empty.kind === 'markers') {
      expect(empty.markers).toEqual([])
      expect(empty.total).toBe(0)
    }
  })
})

// spec: CITY-EARTH-R004
describe('the_degradation (R004)', () => {
  it('a_refusal_renders_its_reason_and_stale_ages', () => {
    const reason = 'west exceeds east (antimeridian-crossing boxes are not served)'
    const refused = degrade({ status: 'refused', code: 'INVALID_ARGUMENT', reason })
    expect(refused).toEqual({ status: 'refused', code: 'INVALID_ARGUMENT', reason })
    // Aging comes only from the injected clock.
    const served = degrade(
      servedRead(BBOX_ENVELOPE),
      Date.parse('2024-12-06T01:00:00+00:00') / 1000
    )
    expect(served.status).toBe('served')
    if (served.status !== 'served') throw new Error('unreachable')
    expect(served.ages).toEqual([{ id: 'fix:in:1', ageSeconds: 3600 }])
    const untimed = degrade(servedRead(BBOX_ENVELOPE))
    expect(untimed.status).toBe('served')
    if (untimed.status === 'served') {
      expect(untimed.ages).toEqual([])
    }
  })
})

// spec: CITY-EARTH-R005
describe('the_ethics (R005)', () => {
  it('the_globe_holds_no_person_concept', () => {
    const legend = globeView(envelopeOf(servedRead(ROLLUP_ENVELOPE)))
    if (legend.kind !== 'legend') throw new Error('unreachable')
    // The census is the twenty geospatial classes; none names a person.
    expect(legend.layers).toHaveLength(20)
    for (const layer of legend.layers) {
      expect(layer.class).toMatch(/^[A-Z]/)
      expect(layer.class.toLowerCase()).not.toContain('person')
      expect(layer.class.toLowerCase()).not.toContain('human')
    }
    // The module graph holds no Person token: events, assets, infrastructure.
    // (dirname of the file URL: the jsdom global URL resolves relative refs
    // against the document URL, never against import.meta.url.)
    const here = dirname(fileURLToPath(import.meta.url))
    const sources = [
      readFileSync(join(here, '..', '..', 'src/engine/earth/globe.ts'), 'utf8'),
      readFileSync(join(here, '..', '..', 'src/engine/earth/index.ts'), 'utf8'),
      readFileSync(join(here, '..', '..', 'src/source/earthSource.ts'), 'utf8'),
    ]
    for (const source of sources) {
      expect(source).not.toContain('Person')
    }
  })
})
