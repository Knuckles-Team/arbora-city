/**
 * @file nightLights.ts
 * @description Night streets use clustered lights. Street lamps, windows and
 * vehicle headlights register point lights here. On `webgpu` the scene uses
 * the tiled lighting node of `three/addons` with 32-pixel tiles and at most
 * 1024 lights in view, nearest first; on `webgl2` the scene keeps the 8
 * nearest lamps as dynamic lights, and every other lamp shows an emissive
 * head and a projected light-pool decal. Tier `low` uses the decal path on
 * both backends. Lights switch with the light cycle of R002.2: at noon every
 * light is off. Caller chain: the frame loop -> `updateNightLights(camera,
 * backend, tier)`.
 */
import type { Camera } from 'three'
import type { QualityTier } from '../arch/profiles'

/**
 * The day/night factor on the fixed schedule: dusk from 18:00 to midnight eases
 * to full night, midnight to 06:00 eases back, and the rest of the day is 0.
 */
export function computeNightFactor(clock: number): number {
  const day = 24 * 3600
  const sunset = 18 * 3600
  const sunrise = 6 * 3600
  const smooth = (t: number) => t * t * (3 - 2 * t)
  if (clock >= sunset && clock <= day) return smooth((clock - sunset) / (day - sunset))
  if (clock >= 0 && clock <= sunrise) return 1 - smooth(clock / sunrise)
  return 0
}

/** The backends the night lights switch on. */
export type NightBackend = 'webgpu' | 'webgl2'

/** The tiled lighting node: 32-pixel tiles. */
export const TILE_PIXELS = 32
/** At most this many lights in view on `webgpu`, nearest first. */
export const TILED_LIGHT_LIMIT = 1024
/** `webgl2` keeps the this-many nearest lamps as dynamic lights. */
export const DYNAMIC_LIGHT_LIMIT = 8

/** One registered night light: a street lamp, a window or a vehicle headlight. */
export interface NightLight {
  id: string
  /** The light's position in world metres. */
  position: [number, number, number]
  kind: 'lamp' | 'window' | 'headlight'
}

/** The night lights of one update. */
export interface NightLightsSelection {
  /** The lights the scene carries as real lights, nearest first. */
  lights: NightLight[]
  /** The lamps that show an emissive head and a projected light-pool decal instead. */
  decals: NightLight[]
  /** True while the light cycle holds every night light off. */
  off: boolean
}

const distSq = (light: NightLight, camera: readonly [number, number, number]): number => {
  const dx = light.position[0] - camera[0]
  const dy = light.position[1] - camera[1]
  const dz = light.position[2] - camera[2]
  return dx * dx + dy * dy + dz * dz
}

/**
 * Select the night lights of one update (CITY-RENDER-R002.5): the lamps
 * nearest the camera become the scene's lights — at most 1024 on the tiled
 * `webgpu` node, 8 dynamic lights on `webgl2` with every other lamp on the
 * decal path — and tier `low` uses the decal path on both backends. The
 * light cycle of R002.2 switches them: at noon every light is off.
 */
export function selectNightLights(
  lamps: readonly NightLight[],
  cameraPosition: readonly [number, number, number],
  clockS: number,
  backend: NightBackend,
  tier: QualityTier,
): NightLightsSelection {
  if (computeNightFactor(clockS) === 0) return { lights: [], decals: [], off: true }
  const nearest = [...lamps].sort(
    (a, b) => distSq(a, cameraPosition) - distSq(b, cameraPosition) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  )
  if (tier === 'low') return { lights: [], decals: nearest, off: false }
  if (backend === 'webgpu') return { lights: nearest.slice(0, TILED_LIGHT_LIMIT), decals: [], off: false }
  return { lights: nearest.slice(0, DYNAMIC_LIGHT_LIMIT), decals: nearest.slice(DYNAMIC_LIGHT_LIMIT), off: false }
}

const registry: NightLight[] = []
let clockS = 0

/** Register one night light: a street lamp, a window or a vehicle headlight. */
export function registerNightLight(light: NightLight): void {
  registry.push(light)
}

/** Set the in-game clock the night lights switch with (the frame loop's light cycle). */
export function setNightClock(clock: number): void {
  clockS = clock
}

/** Empty the registry and the clock: scene teardown and tests. */
export function resetNightLights(): void {
  registry.length = 0
  clockS = 0
}

/**
 * Update the night lights for one frame (CITY-RENDER-R002.5): the registered
 * lamps nearest the camera become the scene's lights, and the light cycle
 * holds them off at noon. Returns the selection the frame applies.
 */
export function updateNightLights(camera: Camera, backend: NightBackend, tier: QualityTier): NightLightsSelection {
  return selectNightLights(registry, [camera.position.x, camera.position.y, camera.position.z], clockS, backend, tier)
}
