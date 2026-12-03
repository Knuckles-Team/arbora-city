import { mulberry32 } from '../core/prng.js'

type Vector = readonly [number, number, number]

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

function stream(seed: number, path: string) {
  let hash = seed | 0
  for (const char of path) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16_777_619)
  }
  return mulberry32(hash)
}

/** One playable system recipe. Paths identify independent streams within a save. */
export function generateStarterSystem(seed: number) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw new RangeError('World seed must be an unsigned 32-bit integer.')
  }
  const id = `${STARTER_RECIPE}/${seed}/system/0`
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
    const height = terrainHeight(candidate, terrainPhase)
    if (height > 0 && (heightM <= 0 || height < heightM)) {
      direction = candidate
      heightM = height
    } else if (heightM <= 0 && height > heightM) {
      direction = candidate
      heightM = height
    }
  }
  return {
    id, planets, home: planet, terrainPhase,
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
  const landmass = Math.sin(x * 7 + phase) * Math.cos(z * 5 - phase)
  const relief = Math.sin(12 * (x + y + z)) * 0.18
  return (landmass + relief - 0.2) * 1200
}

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
