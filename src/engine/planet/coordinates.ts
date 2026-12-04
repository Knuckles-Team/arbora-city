/**
 * @file coordinates.ts
 * @description CITY-PLANET-R002.3: the globe's topology. Longitude wraps at the antimeridian, the poles are
 * ordinary points, and the six cube faces share their edge samples: a point past the edge of one face is the
 * same direction on the neighbouring face. Distances use the body radius and path geometry.
 */
// spec: CITY-PLANET-R002.3
export type Vec3 = readonly [number, number, number]

/** Each face: its outward normal, then the directions its u and v grow in. Shared with the terrain tiles. */
export const FACES: readonly (readonly [Vec3, Vec3, Vec3])[] = [
  [[1, 0, 0], [0, 0, -1], [0, 1, 0]],
  [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
  [[0, 1, 0], [1, 0, 0], [0, 0, -1]],
  [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
  [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
  [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
]

const norm = (v: Vec3): Vec3 => {
  const l = Math.hypot(...v)
  return [v[0] / l, v[1] / l, v[2] / l]
}

/** The unit direction of a face point; `u` and `v` run over [-1, 1] on the face and may leave it. */
export function faceDirection(face: number, u: number, v: number): Vec3 {
  const [n, h, w] = FACES[face]
  return norm([n[0] + h[0] * u + w[0] * v, n[1] + h[1] * u + w[1] * v, n[2] + h[2] * u + w[2] * v])
}

/** The face and face coordinates of a unit direction: the face whose normal it leans on most. */
export function faceOf(direction: Vec3): { face: number; u: number; v: number } {
  let best = 0
  let bestDot = -Infinity
  FACES.forEach(([n], face) => {
    const d = n[0] * direction[0] + n[1] * direction[1] + n[2] * direction[2]
    if (d > bestDot) {
      bestDot = d
      best = face
    }
  })
  const [n, h, w] = FACES[best]
  const dot = (a: Vec3) => a[0] * direction[0] + a[1] * direction[1] + a[2] * direction[2]
  const scale = dot(n)
  return { face: best, u: dot(h) / scale, v: dot(w) / scale }
}

/**
 * Carry a face point that has left its face across the edge: the same direction, named on the face it now lies on.
 * A point still on its face is returned unchanged.
 */
export function crossFace(face: number, u: number, v: number): { face: number; u: number; v: number } {
  if (Math.abs(u) <= 1 && Math.abs(v) <= 1) return { face, u, v }
  return faceOf(faceDirection(face, u, v))
}

/** Longitude wrapped to (-pi, pi]: the antimeridian has no seam. */
export function wrapLongitude(longitude: number): number {
  const turn = 2 * Math.PI
  const wrapped = longitude - turn * Math.floor((longitude + Math.PI) / turn)
  return wrapped === -Math.PI ? Math.PI : wrapped
}

/** Latitude and longitude of a unit direction; the poles are reachable with any longitude. */
export function latLon(direction: Vec3): { latitude: number; longitude: number } {
  return { latitude: Math.asin(Math.max(-1, Math.min(1, direction[1]))), longitude: Math.atan2(direction[0], direction[2]) }
}

/** The unit direction of a latitude and longitude. */
export function fromLatLon(latitude: number, longitude: number): Vec3 {
  const c = Math.cos(latitude)
  return [c * Math.sin(longitude), Math.sin(latitude), c * Math.cos(longitude)]
}

/** The great-circle distance in metres between two unit directions on a body of `radiusM`. */
export function surfaceDistance(a: Vec3, b: Vec3, radiusM: number): number {
  const cross: Vec3 = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  return radiusM * Math.atan2(Math.hypot(...cross), a[0] * b[0] + a[1] * b[1] + a[2] * b[2])
}

/** The length in metres of a path of unit directions, summing its great-circle legs. */
export function pathLength(path: readonly Vec3[], radiusM: number): number {
  let total = 0
  for (let i = 1; i < path.length; i++) total += surfaceDistance(path[i - 1], path[i], radiusM)
  return total
}
