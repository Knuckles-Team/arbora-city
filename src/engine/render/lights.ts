// spec: CITY-RENDER-R005.1
/**
 * @file lights.ts
 * @description CITY-RENDER-R005.1: the light registry holds global, ambient
 * and point lights. It holds one global directional light (sun or moon), one
 * ambient hemisphere light and the point lights of the city; the scene
 * carries at most 1024 of them on WebGPU and the nearest 8 on WebGL2, as
 * `R002.5` sets with its tile set. `setGlobal` and `setAmbient` take a colour
 * and an intensity: global intensity runs from 0 to 8 and starts at 3.0 by
 * day, ambient runs from 0 to 1 and starts at 0.35 by day and 0.08 by night.
 * The light cycle of `R002.2` and the night lights of `R002.5` write to it;
 * `frameEnvironment` applies it to the scene.
 */
import * as THREE from 'three'
import type { Scene } from 'three'
import { DYNAMIC_LIGHT_LIMIT, TILED_LIGHT_LIMIT } from './nightLights'

/** The global intensity runs from 0 to 8. */
export const GLOBAL_MAX_INTENSITY = 8
/** The global light starts at 3.0 by day. */
export const GLOBAL_DAY_INTENSITY = 3.0
/** The ambient intensity runs from 0 to 1. */
export const AMBIENT_MAX_INTENSITY = 1
/** The ambient light starts at 0.35 by day. */
export const AMBIENT_DAY_INTENSITY = 0.35
/** ... and at 0.08 by night. */
export const AMBIENT_NIGHT_INTENSITY = 0.08

/** The default colours until the light cycle writes the real ones. */
export const GLOBAL_DAY_COLOUR = '#fff6e0'
export const AMBIENT_DAY_COLOUR = '#bcd4ff'

/** The scene budget of `R002.5`: at most 1024 lights on the tiled WebGPU node, the nearest 8 on WebGL2. */
export const SCENE_POINT_LIMIT_WEBGPU = TILED_LIGHT_LIMIT
export const SCENE_POINT_LIMIT_WEBGL2 = DYNAMIC_LIGHT_LIMIT

/** Raised for an operation on an unknown light id. */
export class LightNotFound extends Error {
  readonly code = 'LIGHT_NOT_FOUND'
  readonly id: string
  constructor(id: string) {
    super(`LightNotFound: the light ${id} is not in the registry`)
    this.name = 'LightNotFound'
    this.id = id
  }
}

/** One global directional light (sun or moon): a colour and an intensity. */
export interface GlobalLight {
  colour: string
  intensity: number
}

/** One ambient hemisphere light: a colour and an intensity. */
export interface AmbientLight {
  colour: string
  intensity: number
}

/** One point light of the registry. */
export interface PointLightRecord {
  id: string
  /** The light's position in world metres. */
  position: [number, number, number]
  colour: string
  intensity: number
  range: number
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v))

/**
 * The light registry (CITY-RENDER-R005.1): the global and ambient lights and
 * the point lights of the city. A duplicate id replaces its light; an unknown
 * id refuses `LIGHT_NOT_FOUND`. `toggleAll` switches every point light for a
 * district blackout and keeps their settings.
 */
export class LightRegistry {
  private readonly byId = new Map<string, PointLightRecord>()
  private globalState: GlobalLight = { colour: GLOBAL_DAY_COLOUR, intensity: GLOBAL_DAY_INTENSITY }
  private ambientState: AmbientLight = { colour: AMBIENT_DAY_COLOUR, intensity: AMBIENT_DAY_INTENSITY }
  private blackoutHeld = false

  /** The global light's colour and intensity. */
  global(): GlobalLight {
    return { ...this.globalState }
  }

  /** The ambient light's colour and intensity. */
  ambient(): AmbientLight {
    return { ...this.ambientState }
  }

  /** The point lights in insertion order. */
  points(): PointLightRecord[] {
    return [...this.byId.values()].map((point) => ({ ...point, position: [...point.position] as [number, number, number] }))
  }

  /** One point light by id, or undefined. */
  point(id: string): PointLightRecord | undefined {
    const point = this.byId.get(id)
    return point === undefined ? undefined : { ...point, position: [...point.position] as [number, number, number] }
  }

  /** True while the district blackout hides every point light. */
  blackout(): boolean {
    return this.blackoutHeld
  }

  /** Set the global light; the intensity clamps to 0..8. */
  setGlobal(colour: string, intensity: number): void {
    this.globalState = { colour, intensity: clamp(intensity, 0, GLOBAL_MAX_INTENSITY) }
  }

  /** Set the ambient light; the intensity clamps to 0..1. */
  setAmbient(colour: string, intensity: number): void {
    this.ambientState = { colour, intensity: clamp(intensity, 0, AMBIENT_MAX_INTENSITY) }
  }

  /** Add one point light; a duplicate id replaces the light. */
  addPoint(id: string, position: readonly [number, number, number], colour: string, intensity: number, range: number): void {
    this.byId.set(id, { id, position: [position[0], position[1], position[2]], colour, intensity, range })
  }

  /** Remove one point light; an unknown id refuses `LIGHT_NOT_FOUND`. */
  removePoint(id: string): void {
    if (!this.byId.delete(id)) throw new LightNotFound(id)
  }

  /** Change one light's colour; an unknown id refuses `LIGHT_NOT_FOUND`. */
  setColor(id: string, colour: string): void {
    const point = this.byId.get(id)
    if (!point) throw new LightNotFound(id)
    point.colour = colour
  }

  /** Change one light's intensity; an unknown id refuses `LIGHT_NOT_FOUND`. */
  setIntensity(id: string, intensity: number): void {
    const point = this.byId.get(id)
    if (!point) throw new LightNotFound(id)
    point.intensity = intensity
  }

  /** Switch every point light, for a district blackout; the settings survive. */
  toggleAll(on: boolean): void {
    this.blackoutHeld = !on
  }

  /**
   * Apply the registry to the scene (CITY-RENDER-R005.1): the global
   * directional light, the ambient hemisphere light and, unless the blackout
   * holds, every point light. The scene budget of `R002.5` — at most 1024 on
   * the tiled WebGPU node, the nearest 8 on WebGL2 — is the selection's job;
   * the registry holds the set it selects from.
   */
  apply(scene: Scene): void {
    for (const child of scene.children) {
      if (child.userData['lightRegistry'] === this) scene.remove(child)
    }
    const global = new THREE.DirectionalLight(this.globalState.colour, this.globalState.intensity)
    global.userData['lightRegistry'] = this
    scene.add(global)
    const ambient = new THREE.HemisphereLight(this.ambientState.colour, this.ambientState.colour, this.ambientState.intensity)
    ambient.userData['lightRegistry'] = this
    scene.add(ambient)
    if (this.blackoutHeld) return
    for (const point of this.byId.values()) {
      const light = new THREE.PointLight(point.colour, point.intensity, point.range)
      light.position.set(point.position[0], point.position[1], point.position[2])
      light.userData['lightRegistry'] = this
      scene.add(light)
    }
  }
}