/**
 * @file particleFrame.ts
 * @description CITY-RENDER-R009.5: effects and weather call one particle system. Each frame calls `updateParticles`
 * and `renderParticles` once; precipitation spawns through the same system, so rain and sparks draw in the same
 * pass, one instanced draw per type. Rain that reaches the ground becomes a `vfx.rain-splash` preset particle.
 */
// spec: CITY-RENDER-R009.5
import type { Camera, Group } from 'three'
import { defineEffectPresets } from '../../game/rendering/particles/presets.js'
import { createParticleSystem, type ParticleSystem, type ParticleTier, type Vec3 } from '../../game/rendering/particles/system.js'
import { PrecipitationManager, PrecipitationType, RAIN_TYPE } from '../../game/weather/weather/precipitation/precipitation.js'
import { createParticleRenderer, type ParticleRenderer } from './particles.js'

export interface ParticleFrameOptions {
  tier: ParticleTier
  seed: number
  /** The ground height at x, z, for collisions. */
  ground: (x: number, z: number) => number
  /** Where precipitation spawns above: the player or the camera target. */
  anchor: () => Vec3
  /** Injection points for tests. */
  system?: ParticleSystem
  view?: ParticleRenderer
}

export interface ParticleFrame {
  readonly system: ParticleSystem
  readonly view: ParticleRenderer
  readonly group: Group
  readonly precipitation: PrecipitationManager
  /** Rain on or off; `null` is dry. */
  setPrecipitation(kind: PrecipitationType | null): void
  /** Rain particles spawned per 1/60 s. */
  setRainRate(perFrame: number): void
  /** One frame: spawn weather, update once, splash the rain that landed, render once. */
  step(dtSeconds: number, camera: Camera & { position: Vec3 }): { drawCalls: number; particles: number }
}

/** Splashes made per frame at most, so a downpour never floods the batch. */
const MAX_SPLASHES = 24
/** One frame never advances more than this, so a stalled tab does not teleport particles. */
const MAX_DT_S = 0.1

export function createParticleFrame(options: ParticleFrameOptions): ParticleFrame {
  defineEffectPresets()
  const system = options.system ?? createParticleSystem(options.tier, options.seed)
  const view = options.view ?? createParticleRenderer(system)
  system.setGround(options.ground)
  const precipitation = new PrecipitationManager()
  precipitation.bindParticles(system, options.anchor)
  return {
    system,
    view,
    group: view.group,
    precipitation,
    setPrecipitation: (kind) => precipitation.setFalling(kind),
    setRainRate: (perFrame) => precipitation.setRainRate(perFrame),
    step(dtSeconds, camera) {
      const dt = Math.min(MAX_DT_S, Math.max(0, dtSeconds))
      precipitation.tick(dt)
      system.updateParticles(dt, camera.position)
      let splashes = 0
      for (const hit of system.takeCollisions()) {
        if (hit.typeId === RAIN_TYPE && splashes < MAX_SPLASHES) {
          splashes++
          system.spawnParticles('vfx.rain-splash', hit.position, 1)
        }
      }
      return view.renderParticles(camera)
    },
  }
}
