/**
 * @file surface-water.ts
 * @description Body-fixed ocean shading as a node function (CITY-RENDER-R001.2, CITY-PLANET-R002.6). Elevation
 * provides the shared shoreline datum. From orbit the sea has a depth tint and the star's glint; on approach it
 * gains local waves and shore foam. Near the water, and only on profiles that support them, it adds refraction
 * of the sea floor, interactive ripples and submerged caustics. A feature that a profile does not support is
 * not in the node graph at all, so it costs nothing. The Fresnel blend is adapted from Martin Renou's water
 * shader; see THIRD_PARTY_NOTICES.md.
 */
// spec: CITY-RENDER-R001.2
// spec: CITY-PLANET-R002.6
import { Vector4 } from 'three'
import { Fn, abs, clamp, cos, dot, exp, float, fwidth, length, max, min, mix, normalize, pow, reflect, refract, sin, smoothstep, uniform, uniformArray, vec3 } from 'three/tsl'
import type { Node } from 'three/webgpu'
import { surfaceNoise } from './surface-noise.js'

/** Which of the nearby-water effects a profile supports. */
export interface WaterFeatures {
  readonly refraction: boolean
  readonly ripples: boolean
  readonly caustics: boolean
}

/** The quality tier of a device profile (CITY-ARCH-R016). */
export type WaterTier = 'low' | 'medium' | 'high'

/** `low` keeps the orbital look only; `medium` adds refraction and ripples; `high` adds caustics. */
export function waterFeaturesFor(tier: WaterTier): WaterFeatures {
  return { refraction: tier !== 'low', ripples: tier !== 'low', caustics: tier === 'high' }
}

/** Ripples live at once, and how a ripple moves. */
export const RIPPLE_SLOTS = 4
export const RIPPLE_SPEED_MPS = 3
export const RIPPLE_LIFE_S = 8
/** The slope a ripple tilts the surface by at its front, as a fraction of the flat surface's unit slope. */
export const RIPPLE_FRONT_SLOPE = 0.2
/** The rate (1/s) at which a ripple's slope falls with its age. */
export const RIPPLE_DECAY_PER_S = 0.3
/** How fast the slope spreads thin with distance from the splash: it is divided by `1 + 0.15 * reachM`. */
export const RIPPLE_SPREAD_PER_M = 0.15

/** The slope amplitude of a ripple `ageS` seconds old at `reachM` metres from its splash (the row's number, on the CPU). */
export const rippleAmplitude = (ageS: number, reachM: number): number =>
  (RIPPLE_FRONT_SLOPE * Math.exp(-RIPPLE_DECAY_PER_S * ageS)) / (1 + RIPPLE_SPREAD_PER_M * reachM)

/** The same amplitude as a node function; the shader and the CPU twin share the three constants above. */
export const rippleAmplitudeNode = Fn(([age, reach]: [Node<'float'>, Node<'float'>]) =>
  exp(age.mul(-RIPPLE_DECAY_PER_S)).mul(RIPPLE_FRONT_SLOPE).div(reach.mul(RIPPLE_SPREAD_PER_M).add(1)),
) as unknown as (age: Node<'float'>, reach: Node<'float'>) => Node<'float'>

/** Water index of refraction against air. */
const WATER_INDEX = 1.333

export interface Ocean {
  readonly features: WaterFeatures
  /** Seconds, written each frame. */
  readonly time: { value: number }
  /** 1 within about 1.8 km of the surface, 0 beyond 6 km; the nearby-water gate. */
  readonly detail: { value: number }
  /** Start a ripple at a body-fixed direction, now. The oldest of `RIPPLE_SLOTS` is reused. */
  splash(direction: { x: number; y: number; z: number }): void
  /** Distinguishes the compiled program of one feature set from another. */
  readonly cacheKey: string
  /** The sea colour at a surface point, given its body-fixed direction, elevation (m), the direction to the eye and to the star. */
  shade(direction: Node<'vec3'>, elevation: Node<'float'>, viewDirection: Node<'vec3'>, lightDirection: Node<'vec3'>): Node<'vec3'>
}

/** Build the ocean of one body: `radiusM` turns a body-fixed distance into metres. */
export function createOcean(features: WaterFeatures, radiusM: number): Ocean {
  const time = uniform(0)
  const detail = uniform(0)
  const sources = Array.from({ length: RIPPLE_SLOTS }, () => new Vector4(0, 1, 0, -1e9))
  const sourceArray = uniformArray(sources, 'vec4')
  let next = 0
  const radius = float(radiusM)

  const shade = Fn(([direction, elevation, viewDirection, lightDirection]: [Node<'vec3'>, Node<'float'>, Node<'vec3'>, Node<'vec3'>]) => {
    const near = smoothstep(0.2, 0.8, detail)
    const wavePhase = direction.zxy.mul(1650000).add(vec3(0.85, -0.62, 1.05).mul(time))
    const waveMask = smoothstep(0.3, 1.3, length(fwidth(wavePhase))).oneMinus()
    let slope: Node<'vec3'> = sin(wavePhase).mul(detail.mul(0.045).mul(waveMask)) as Node<'vec3'>

    if (features.ripples) {
      // Each ripple is a ring that runs outward at RIPPLE_SPEED_MPS, spreads and fades; its slope tilts the normal
      // along the line from the splash.
      for (let i = 0; i < RIPPLE_SLOTS; i++) {
        const source = sourceArray.element(i) as unknown as Node<'vec4'>
        const delta = direction.sub(source.xyz)
        const reach = length(delta).mul(radius)
        const age = time.sub(source.w)
        const front = age.mul(RIPPLE_SPEED_MPS)
        const phase = reach.sub(front).mul(3.9)
        const behindFront = smoothstep(front.sub(0.2), front.add(0.4), reach).oneMinus()
        const tail = smoothstep(front.sub(6), front.sub(1), reach)
        const alive = smoothstep(0, 0.05, age).mul(smoothstep(RIPPLE_LIFE_S - 2, RIPPLE_LIFE_S, age).oneMinus())
        const strength = behindFront.mul(tail).mul(alive).mul(rippleAmplitudeNode(age, reach))
        const outward = delta.div(max(length(delta), 1e-9))
        slope = slope.add(outward.mul(cos(phase).mul(strength).mul(near))) as Node<'vec3'>
      }
    }

    const normal = normalize(direction.add(slope))
    const depth = max(0, elevation.negate())
    let transmitted: Node<'vec3'> = mix(vec3(0.065, 0.42, 0.36), vec3(0.006, 0.045, 0.124), exp(depth.mul(-0.006)).oneMinus()) as Node<'vec3'>

    if (features.refraction) {
      // The ray into the water bends toward the normal and reaches the floor `travel` metres on; the floor seen
      // there is the one the surface shows, so a moving wave moves the floor pattern.
      const toFloor = refract(viewDirection.negate(), normal, float(1 / WATER_INDEX))
      const down = max(0.15, dot(toFloor, direction).negate())
      const travel = min(depth, 40).div(down)
      const floorDirection = normalize(direction.add(toFloor.mul(travel).div(radius)))
      const bedCell = floorDirection.mul(radiusM / 8)
      const bedNoise = surfaceNoise(bedCell).mul(0.6).add(surfaceNoise(bedCell.mul(3.1)).mul(0.4))
      let bed: Node<'vec3'> = mix(vec3(0.5, 0.45, 0.3), vec3(0.2, 0.2, 0.16), bedNoise) as Node<'vec3'>
      if (features.caustics) {
        // Thin bright lines where two drifting noise fields agree, brightest in sunlit shallow water.
        const q = floorDirection.mul(radiusM / 3)
        const a = surfaceNoise(q.add(vec3(time.mul(0.35), time.mul(0.12), 0)))
        const b = surfaceNoise(q.mul(1.37).sub(vec3(0, time.mul(0.28), time.mul(0.21))))
        const lines = pow(max(0, abs(a.sub(b)).mul(3).oneMinus()), 6)
        const sun = smoothstep(0, 0.3, dot(direction, lightDirection))
        bed = bed.mul(lines.mul(2.6).mul(exp(depth.mul(-0.09))).mul(sun).add(1)) as Node<'vec3'>
      }
      const visible = exp(depth.mul(-0.22)).mul(near).mul(0.85)
      transmitted = mix(transmitted, bed.mul(vec3(0.75, 0.95, 0.95)), visible) as Node<'vec3'>
    }

    const reflectedRay = reflect(viewDirection.negate(), normal)
    const fresnel = mix(0.035, 1, pow(clamp(dot(normal, viewDirection), 0, 1).oneMinus(), 3))
    const glint = pow(max(0, dot(reflectedRay, lightDirection)), mix(42, 120, detail))
    const reflected = vec3(0.17, 0.32, 0.45).add(vec3(1.9, 1.4, 0.82).mul(glint))
    const color = mix(transmitted, reflected, fresnel)
    const foam = smoothstep(0.1, 2.8, depth).oneMinus().mul(detail)
    const wave = sin(wavePhase.x)
    return mix(color, vec3(0.62, 0.79, 0.75), foam.mul(waveMask.mul(wave).mul(wave).mul(0.34).add(0.14)))
  })

  return {
    features,
    time,
    detail,
    splash(direction) {
      sources[next].set(direction.x, direction.y, direction.z, time.value)
      next = (next + 1) % RIPPLE_SLOTS
    },
    cacheKey: `${features.refraction ? 'r' : '-'}${features.ripples ? 'p' : '-'}${features.caustics ? 'c' : '-'}`,
    shade: shade as unknown as Ocean['shade'],
  }
}
