/**
 * @file wiring.test.ts
 * @description CITY-RENDER-R009.5: effects and weather call one particle system. One frame updates it once and
 * renders it once; rain from precipitation draws in the same pass as sparks; a dry frame spawns no rain.
 */
// spec: CITY-RENDER-R009.5
import { PerspectiveCamera } from 'three'
import { describe, expect, it, vi } from 'vitest'
import { createParticleSystem } from '../../../src/game/rendering/particles/system'
import { PrecipitationType } from '../../../src/game/weather/weather/precipitation/precipitation'
import { createParticleRenderer } from '../../../src/engine/render/particles'
import { createParticleFrame } from '../../../src/engine/render/particleFrame'

const camera = (): PerspectiveCamera => {
  const c = new PerspectiveCamera(45, 1, 0.1, 500)
  c.position.set(0, 6, 20)
  c.lookAt(0, 0, 0)
  c.updateMatrixWorld()
  return c
}

describe('CITY-RENDER-R009.5 effects and weather share one system', () => {
  it('particles_update_and_render_once_per_frame', () => {
    const system = createParticleSystem('mid', 3)
    const view = createParticleRenderer(system)
    const update = vi.spyOn(system, 'updateParticles')
    const render = vi.spyOn(view, 'renderParticles')
    const frame = createParticleFrame({ tier: 'mid', seed: 3, ground: () => 0, anchor: () => ({ x: 0, y: 0, z: 0 }), system, view })

    // sparks from an effect, rain from the weather
    system.spawnParticles('vfx.spark-burst', { x: 0, y: 1, z: 0 }, 60)
    frame.setPrecipitation(PrecipitationType.Rain)
    const drawn = frame.step(1 / 60, camera())

    expect(update).toHaveBeenCalledTimes(1)
    expect(render).toHaveBeenCalledTimes(1)
    const types = system.stores().map((s) => s.def.id)
    expect(types).toEqual(expect.arrayContaining(['rain', 'vfx.spark-burst']))
    // rain and sparks are two batches of the one render call, one instanced draw each
    expect(drawn.drawCalls).toBe(types.length)
    expect(system.liveCount()).toBeLessThanOrEqual(system.cap)

    // a dry frame adds no rain
    frame.setPrecipitation(null)
    const before = system.stores().find((s) => s.def.id === 'rain')!.count
    frame.step(1 / 60, camera())
    expect(system.stores().find((s) => s.def.id === 'rain')!.count).toBeLessThanOrEqual(before)
    expect(update).toHaveBeenCalledTimes(2)
    expect(render).toHaveBeenCalledTimes(2)
  })

  it('rain_that_lands_makes_a_splash_preset_particle', () => {
    const frame = createParticleFrame({ tier: 'mid', seed: 4, ground: () => 0, anchor: () => ({ x: 0, y: 0, z: 0 }) })
    frame.setPrecipitation(PrecipitationType.Rain)
    const cam = camera()
    // rain starts 25 m up and falls at 18 m/s^2: it lands inside two seconds
    for (let i = 0; i < 120; i++) frame.step(1 / 60, cam)
    expect(frame.system.stores().map((s) => s.def.id)).toContain('vfx.rain-splash')
  })

  it('no_webgl_renderer_constructor_remains_in_the_engine', async () => {
    const { readdirSync, readFileSync, statSync } = await import('node:fs')
    const { join } = await import('node:path')
    const root = join(__dirname, '../../../src/engine')
    const walk = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : n.endsWith('.ts') ? [join(d, n)] : []))
    const offenders = walk(root).filter((f) => /new\s+(THREE\.)?WebGLRenderer\(/.test(readFileSync(f, 'utf8')))
    expect(offenders).toEqual([])
  })
})
