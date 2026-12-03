import { mulberry32 } from '../core/prng.js'

type Vector = readonly [number, number, number]
export type NativeElevation = (seed: number, x: number, y: number, z: number) => number

export interface Planet {
  id: string
  orbitM: number
  radiusM: number
  phase: number
  kind: 'rocky' | 'terrestrial' | 'giant'
}

const AU_METRES = 149_597_870_700
const FULL_CIRCLE = 2 * Math.PI
export const STARTER_RECIPE = 'starter-v1'
export const NATIVE_RECIPE = 'rust-v1'

function stream(seed: number, path: string) {
  let hash = seed | 0
  for (const char of path) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16_777_619)
  }
  return mulberry32(hash)
}

/** One playable system recipe. Paths identify independent streams within a save. */
export function generateStarterSystem(seed: number, systemIndex = 0, nativeElevation?: NativeElevation) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw new RangeError('World seed must be an unsigned 32-bit integer.')
  }
  const id = `${nativeElevation ? NATIVE_RECIPE : STARTER_RECIPE}/${seed}/system/${systemIndex}`
  const system = stream(seed, id)
  const count = 4 + Math.floor(system() * 4)
  const planets = Array.from({ length: count }, (_, index): Planet => {
    const planetId = `${id}/planet/${index}`
    const random = stream(seed, planetId)
    const kind = index === 1 ? 'terrestrial' : index >= 3 ? 'giant' : 'rocky'
    const minimumRadius = { rocky: 1_188_000, terrestrial: 5_800_000, giant: 24_000_000 }
    const radiusRange = { rocky: 3_500_000, terrestrial: 1_200_000, giant: 45_000_000 }
    return {
      id: planetId,
      orbitM: AU_METRES * (index === 1 ? 1 : 0.5 * 1.85 ** index * (0.9 + 0.2 * random())),
      radiusM: Math.round(minimumRadius[kind] + radiusRange[kind] * random()),
      phase: random() * FULL_CIRCLE,
      kind,
    }
  })
  const planet = planets[1]
  const surface = stream(seed, `${planet.id}/surface`)
  const terrainPhase = surface() * FULL_CIRCLE
  const terrainSeed = Math.floor(surface() * 0x1_0000_0000)
  const elevationAt = nativeElevation
    ? ([x, y, z]: Vector) => nativeElevation(terrainSeed, x, y, z)
    : (direction: Vector) => terrainHeight(direction, terrainPhase)
  const site = stream(seed, `${planet.id}/site`)
  let direction: Vector = [1, 0, 0]
  let heightM = -Infinity
  for (let i = 0; i < 128; i++) {
    const latitude = (site() - 0.5) * Math.PI * 0.75
    const longitude = site() * FULL_CIRCLE
    const candidate: Vector = [
      Math.cos(latitude) * Math.cos(longitude),
      Math.sin(latitude),
      Math.cos(latitude) * Math.sin(longitude),
    ]
    const height = elevationAt(candidate)
    if (height > 0 && (heightM <= 0 || height < heightM)) {
      direction = candidate
      heightM = height
    } else if (heightM <= 0 && height > heightM) {
      direction = candidate
      heightM = height
    }
  }
  return {
    id, planets, home: planet, terrainPhase, elevationAt,
    site: {
      id: `${planet.id}/site/0`,
      planetId: planet.id,
      direction,
      anchorM: scale(direction, planet.radiusM + heightM),
      dryLand: heightM > 0,
    },
  }
}

export function terrainHeight([x, y, z]: Vector, phase: number): number {
  const landmass = Math.sin(x * 7 + phase + 0.54 * Math.sin(y * 6 + z * 3)) *
    Math.cos(z * 5 - phase + 0.45 * Math.sin(x * 8 - y * 5))
  const relief = Math.sin(12 * (x + y + z)) * 0.18
  const ridges = Math.sin(x * 27 + z * 17 + phase) * Math.cos(y * 23 - z * 30) * 0.07
  const coast = Math.sin(x * 79 - y * 48 + z * 33) * Math.cos(y * 63 + z * 83 + phase) * 0.025
  const hills = Math.sin(x * 584 + y * 831 - z * 631) * Math.sin(x * 936 - y * 253 + z * 557) * 0.007
  return (landmass + relief + ridges + coast + hills - 0.2) * 1200
}

/** Keep the fragment coast and the CPU mesh elevation on the same directional field. */
export const terrainHeightGlsl = `
  float sampleTerrain(vec3 p, float phase) {
    float landmass = sin(p.x * 7. + phase + .54 * sin(p.y * 6. + p.z * 3.)) *
      cos(p.z * 5. - phase + .45 * sin(p.x * 8. - p.y * 5.));
    float relief = sin(12. * (p.x + p.y + p.z)) * .18;
    float ridges = sin(p.x * 27. + p.z * 17. + phase) * cos(p.y * 23. - p.z * 30.) * .07;
    float coast = sin(p.x * 79. - p.y * 48. + p.z * 33.) * cos(p.y * 63. + p.z * 83. + phase) * .025;
    float hills = sin(p.x * 584. + p.y * 831. - p.z * 631.) * sin(p.x * 936. - p.y * 253. + p.z * 557.) * .007;
    return (landmass + relief + ridges + coast + hills - .2) * 1200.;
  }
`

function scale([x, y, z]: Vector, magnitude: number): Vector {
  return [x * magnitude, y * magnitude, z * magnitude]
}

function dot(a: Vector, b: Vector) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

function cross(a: Vector, b: Vector): Vector {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}

/** Right-handed east/up/south frame. Subtract the anchor before any GPU conversion. */
export function createSurfaceFrame(anchorM: Vector) {
  const up = scale(anchorM, 1 / Math.hypot(...anchorM))
  const eastAxis = cross(up, Math.abs(up[1]) > 0.9999 ? [0, 0, 1] : [0, 1, 0])
  const east = scale(eastAxis, 1 / Math.hypot(...eastAxis))
  const south = cross(east, up)
  return {
    toLocal(point: Vector): Vector {
      const offset: Vector = [point[0] - anchorM[0], point[1] - anchorM[1], point[2] - anchorM[2]]
      return [dot(offset, east), dot(offset, up), dot(offset, south)]
    },
    toBody([x, y, z]: Vector): Vector {
      const axis = (i: 0 | 1 | 2) => anchorM[i] + x * east[i] + y * up[i] + z * south[i]
      return [axis(0), axis(1), axis(2)]
    },
  }
}
