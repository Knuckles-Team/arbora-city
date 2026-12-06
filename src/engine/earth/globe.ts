// spec: CITY-EARTH-R002
/**
 * @file globe.ts
 * @description The pure globe math (CITY-EARTH-R002..R005): the box guard,
 * two projections, layer grouping, freshness order, item normalization and
 * the envelope-to-globe-data mapping. Nothing here reads a clock, a network
 * or the DOM — the host's renderer (three.js globe, CesiumJS, terminal
 * table, desktop panel) owns the pixels, which is what lets one envelope
 * serve every renderer (locked D1).
 *
 * The module holds no generators and no defaults for missing facts: an empty
 * envelope yields empty render data, a refused read yields its own reason,
 * and a fact without coordinates is dropped, never placed (R004). No `Person`
 * token appears in this graph: people are not a query type (R005).
 */
import type {
  EarthBox,
  EarthCenter,
  EarthEnvelope,
  EarthItem,
  EarthRead,
  EarthWindow,
} from '../../source/earthSource'

/** One normalized globe point: coordinates, honesty and time, nothing else. */
export interface GlobePoint {
  id: string
  class: string
  lat: number
  lon: number
  /** ISO-8601 when the source timed the fact, else null. */
  when: string | null
  label: string
  estimateKind: string
  source: string | null
  /** Present on nearby reads: the great-circle distance in km. */
  distanceKm?: number
}

/** One marker: a point at its coordinates with its honest fields. */
export interface GlobeMarker extends GlobePoint {
  distanceKm?: number
}

/** One legend row: one census class, counted honestly. */
export interface LegendRow {
  class: string
  count: number
  estimateKinds: Record<string, number>
  latestObservedAt: string | null
}

/** What one served envelope renders as. */
export type GlobeView =
  | {
      kind: 'markers'
      markers: GlobeMarker[]
      total: number
      truncated: boolean
    }
  | {
      kind: 'track'
      polyline: GlobePoint[]
      firstSeen: string | null
      lastSeen: string | null
      count: number
    }
  | {
      kind: 'legend'
      layers: LegendRow[]
      classesTotal: number
      generatedAt: string
    }
  | {
      kind: 'focus'
      entity: string
      found: boolean
      marker: GlobeMarker | null
    }

/** What the render surface shows for one read. */
export type RenderState =
  | { status: 'served'; view: GlobeView; ages: { id: string; ageSeconds: number }[] }
  | { status: 'refused'; code: string; reason: string }

const DEG = Math.PI / 180

/** The box guard: the served family's own refusals, named, before any math. */
export function guardBox(
  box: EarthBox
): { ok: true } | { ok: false; reason: string } {
  if (box.west > box.east) {
    return {
      ok: false,
      reason: 'west exceeds east (antimeridian-crossing boxes are not served)',
    }
  }
  if (box.south > box.north) {
    return { ok: false, reason: 'south exceeds north' }
  }
  if (box.south < -90 || box.north > 90) {
    return { ok: false, reason: 'latitude outside [-90, 90]' }
  }
  if (box.west < -180 || box.east > 180) {
    return { ok: false, reason: 'longitude outside [-180, 180]' }
  }
  return { ok: true }
}

/** Equirectangular projection: x in [0,1] west-to-east, y in [0,1] north-to-south. */
export function projectEquirectangular(
  lat: number,
  lon: number
): { x: number; y: number } {
  return { x: (lon + 180) / 360, y: (90 - lat) / 180 }
}

/**
 * Orthographic projection of one point onto the unit disk, plus visibility.
 * Angles are degrees; `lambda0`/`phi0` are the view centre. A point is visible
 * when its cosine of angular distance from the centre is non-negative.
 */
export function projectOrthographic(
  lat: number,
  lon: number,
  lambda0: number,
  phi0: number
): { x: number; y: number; visible: boolean } {
  const phi = lat * DEG
  const lambda = lon * DEG
  const phiC = phi0 * DEG
  const lambdaC = lambda0 * DEG
  const cosC = Math.cos(phiC) * Math.cos(lambda - lambdaC)
  const sinPhi = Math.sin(phi)
  const visible =
    Math.sin(phiC) * sinPhi + Math.cos(phiC) * Math.cos(lambda - lambdaC) * Math.cos(phi) >= 0
  return {
    x: Math.cos(phi) * Math.sin(lambda - lambdaC),
    y:
      Math.cos(phiC) * sinPhi -
      Math.sin(phiC) * Math.cos(phi) * Math.cos(lambda - lambdaC),
    visible,
  }
}

/** Group normalized points by class, id-ordered within each class. */
export function groupLayers(points: readonly GlobePoint[]): Record<string, GlobePoint[]> {
  const layers: Record<string, GlobePoint[]> = {}
  for (const point of [...points].sort((a, b) => a.id.localeCompare(b.id))) {
    ;(layers[point.class] ??= []).push(point)
  }
  return layers
}

/**
 * Freshness order: newest `when` first; untimed facts sort last (id order
 * breaks ties within each group). The served track order stays the served
 * order; this orders a marker field.
 */
export function orderFresh(points: readonly GlobePoint[]): GlobePoint[] {
  const timed: GlobePoint[] = []
  const untimed: GlobePoint[] = []
  for (const point of points) {
    if (point.when === null) untimed.push(point)
    else timed.push(point)
  }
  timed.sort((a, b) => (a.when as string) < (b.when as string) ? 1 : -1)
  untimed.sort((a, b) => a.id.localeCompare(b.id))
  return [...timed, ...untimed]
}

/** Normalize one served item; items without coordinates drop, never placed. */
export function globeItems(items: readonly EarthItem[]): GlobePoint[] {
  const points: GlobePoint[] = []
  for (const item of items) {
    if (item.geoLatitude === null || item.geoLatitude === undefined) continue
    if (item.geoLongitude === null || item.geoLongitude === undefined) continue
    points.push({
      id: item.id,
      class: item.class,
      lat: item.geoLatitude,
      lon: item.geoLongitude,
      when: item.observedAt ?? null,
      label: item.name ?? item.id,
      estimateKind: item.estimateKind,
      source: item.source ?? null,
      ...(item.distance_km === null || item.distance_km === undefined
        ? {}
        : { distanceKm: item.distance_km }),
    })
  }
  return points
}

/**
 * Map one served envelope to render data (CITY-EARTH-R003). An empty envelope
 * yields empty render data, never a placeholder.
 */
export function globeView(envelope: EarthEnvelope): GlobeView {
  if ('bbox' in envelope) {
    return {
      kind: 'markers',
      markers: globeItems(envelope.items),
      total: envelope.total,
      truncated: envelope.truncated,
    }
  }
  if ('center' in envelope) {
    return {
      kind: 'markers',
      markers: globeItems(envelope.items),
      total: envelope.total,
      truncated: envelope.truncated,
    }
  }
  if ('asset' in envelope) {
    return {
      kind: 'track',
      polyline: orderFresh(globeItems(envelope.fixes)),
      firstSeen: envelope.first_seen,
      lastSeen: envelope.last_seen,
      count: envelope.count,
    }
  }
  if ('window' in envelope) {
    return {
      kind: 'markers',
      markers: orderFresh(globeItems(envelope.items)),
      total: envelope.total,
      truncated: envelope.truncated,
    }
  }
  if ('layers' in envelope) {
    return {
      kind: 'legend',
      layers: envelope.layers.map((layer) => ({
        class: layer.class,
        count: layer.count,
        estimateKinds: { ...layer.estimate_kinds },
        latestObservedAt: layer.latest_observed_at ?? null,
      })),
      classesTotal: envelope.classes_total,
      generatedAt: envelope.generated_at,
    }
  }
  const node = envelope.node
  const point = globeItems([
    {
      id: node.id,
      class: node.class ?? 'unknown',
      geoLatitude:
        typeof node.properties.geoLatitude === 'number'
          ? node.properties.geoLatitude
          : null,
      geoLongitude:
        typeof node.properties.geoLongitude === 'number'
          ? node.properties.geoLongitude
          : null,
      estimateKind:
        typeof node.properties.estimateKind === 'string'
          ? node.properties.estimateKind
          : 'unreported',
    },
  ])
  return {
    kind: 'focus',
    entity: envelope.entity,
    found: envelope.found,
    marker: point.length ? point[0] : null,
  }
}

/**
 * Degrade one read honestly (CITY-EARTH-R004): a refused read renders as its
 * served reason; a served read ages each timed item against the injected
 * `now` (epoch seconds) when one is given. No clock is read here.
 */
export function degrade(read: EarthRead, now?: number): RenderState {
  if (read.status === 'refused') {
    return { status: 'refused', code: read.code, reason: read.reason }
  }
  const view = globeView(read.envelope)
  const ages: { id: string; ageSeconds: number }[] = []
  if (now !== undefined) {
    const points =
      view.kind === 'markers'
        ? view.markers
        : view.kind === 'track'
        ? view.polyline
        : view.kind === 'focus' && view.marker
        ? [view.marker]
        : []
    for (const point of points) {
      if (point.when === null) continue
      const moment = Date.parse(point.when)
      if (Number.isNaN(moment)) continue
      ages.push({ id: point.id, ageSeconds: Math.max(0, now - moment / 1000) })
    }
  }
  return { status: 'served', view, ages }
}

/** One center as the box guard's input shape, for radius reads that carry one. */
export function centerBox(center: EarthCenter): EarthBox {
  return {
    west: center.longitude,
    south: center.latitude,
    east: center.longitude,
    north: center.latitude,
  }
}

/** The window type re-exported so the render surface types one import. */
export type { EarthWindow }
