// spec: CITY-RENDER-R002.1
/**
 * @file sky.ts
 * @description CITY-RENDER-R002.1: one physical sky for views without WebGPU. The module adds one
 * `Sky` from `three/examples/jsm/objects` — the physical sky addon of the pinned `three` release for
 * WebGL views (the `SkyMesh` addon is WebGPU-only per its own docs, and this row is the sky of the
 * views *without* WebGPU; the WebGPU planet view uses the tables of CITY-RENDER-R004.5 instead) — with
 * the sun direction of R002.2. Turbidity is 2 for `Clear`, 6 for `Overcast`, 8 for `Rain` and 10 for
 * `Fog`; Rayleigh is 1.0 by day and 3.0 when the sun is below 0 degrees. The scene fog is a `FogExp2`
 * in the sky's horizon colour — the day horizon by day, the night horizon at night — with density
 * 0.00015 for `Clear`, 0.0004 for `Overcast`, 0.0012 for `Rain` and 0.004 for `Fog`. The sky also
 * drives the environment map: one PMREM bake per 15 minutes of game time or per weather change. The
 * frame loop drives `update` per frame (CITY-RENDER-R002's scene wiring).
 */
import * as THREE from 'three'
import { Sky } from 'three/examples/jsm/objects/Sky.js'
import { SCENE_COLORS } from '../scene3d/palette'
import type { WeatherView } from './weather'

/** The sky's turbidity and fog density per weather. */
const WEATHER_SKY: Record<WeatherView['state'], { turbidity: number; fogDensity: number }> = {
  Clear: { turbidity: 2, fogDensity: 0.00015 },
  Overcast: { turbidity: 6, fogDensity: 0.0004 },
  Rain: { turbidity: 8, fogDensity: 0.0012 },
  Fog: { turbidity: 10, fogDensity: 0.004 },
}

/** Rayleigh is 1.0 by day and 3.0 when the sun is below 0 degrees. */
const RAYLEIGH_DAY = 1.0
const RAYLEIGH_NIGHT = 3.0

/** The environment map bakes every 15 minutes of game time, or per weather change. */
const BAKE_EVERY_S = 15 * 60

/** The sky's settings for one clock second and weather view: pure. */
export interface SkySettings {
  /** The sky's turbidity for the weather. */
  turbidity: number
  /** Rayleigh: 1.0 by day, 3.0 when the sun is below 0 degrees. */
  rayleigh: number
  /** The `FogExp2` density the weather carries. */
  fogDensity: number
  /** The sun direction of R002.2 — the same angle the pipeline's sun follows, unclamped. */
  sun: { x: number; y: number; z: number }
}

/**
 * The sky's settings at game second `clockS` under weather `view`: the angle of R002.2's sun
 * (`sunFromClock`), the weather's turbidity and fog density, and Rayleigh by the sun's height.
 */
export function skySettingsFor(clockS: number, view: WeatherView): SkySettings {
  const t = (((clockS % 86400) + 86400) % 86400) / 86400
  const angle = (t - 0.25) * Math.PI * 2
  const elevation = Math.sin(angle)
  const azimuth = Math.cos(angle)
  const w = WEATHER_SKY[view.state]
  return {
    turbidity: w.turbidity,
    rayleigh: elevation < 0 ? RAYLEIGH_NIGHT : RAYLEIGH_DAY,
    fogDensity: w.fogDensity,
    sun: { x: azimuth * 110, y: elevation * 110, z: 30 },
  }
}

/** One view's sky: the physical sky mesh, the fog it drives, and the bake schedule. */
export interface SkyHandle {
  /** The one physical sky mesh of three's addons. */
  readonly mesh: THREE.Mesh
  /** The scene fog the sky drives: a `FogExp2` in the sky's horizon colour. */
  readonly fog: THREE.FogExp2
  /**
   * Drive the sky at game second `clockS` under weather `view`: the mesh's turbidity, Rayleigh and
   * sun direction and the fog's density and horizon colour follow. Returns whether this update bakes
   * the environment map — the 15-minute schedule or a weather change.
   */
  update(clockS: number, view: WeatherView): boolean
}

/**
 * The sky of one view: `update` is what the frame loop calls (`updateSky(clock, weather)`). The
 * environment bake is the injected `bake` — the PMREM generator the scene wires — and runs once per
 * 15 game minutes or once per weather change.
 */
export function createSky(opts: { bake?: () => void } = {}): SkyHandle {
  const mesh = new Sky()
  const fog = new THREE.FogExp2(0x000000, WEATHER_SKY.Clear.fogDensity)
  let lastBakeS = Number.NEGATIVE_INFINITY
  let lastState: WeatherView['state'] | null = null
  const update = (clockS: number, view: WeatherView): boolean => {
    const s = skySettingsFor(clockS, view)
    const uniforms = (mesh.material as THREE.ShaderMaterial).uniforms
    uniforms.turbidity.value = s.turbidity
    uniforms.rayleigh.value = s.rayleigh
    ;(uniforms.sunPosition.value as THREE.Vector3).set(s.sun.x, s.sun.y, s.sun.z)
    fog.density = s.fogDensity
    fog.color.set(s.sun.y < 0 ? SCENE_COLORS['sky-night'].hex : SCENE_COLORS['tropical-sky'].hex)
    const weatherChanged = lastState !== null && view.state !== lastState
    const due = clockS - lastBakeS >= BAKE_EVERY_S
    lastState = view.state
    if (!weatherChanged && !due) return false
    lastBakeS = clockS
    opts.bake?.()
    return true
  }
  return { mesh, fog, update }
}