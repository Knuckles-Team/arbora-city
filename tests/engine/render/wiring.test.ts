/**
 * @file wiring.test.ts
 * @description CITY-RENDER-R009.5: effects and weather call one particle system. One frame updates it once and
 * renders it once; rain from precipitation draws in the same pass as sparks; a dry frame spawns no rain.
 * CITY-RENDER-R001.3: the renderer is created once per render thread through the one backend seam, the
 * `init3D` facade calls the one scene builder, and no `WebGLRenderer` constructor remains in the engine.
 */
// spec: CITY-RENDER-R009.5
// spec: CITY-RENDER-R001.3
import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { PerspectiveCamera } from 'three'
import { describe, expect, it, vi } from 'vitest'
import { createParticleSystem } from '../../../src/game/rendering/particles/system'
import { PrecipitationType } from '../../../src/game/weather/weather/precipitation/precipitation'
import { createParticleRenderer } from '../../../src/engine/render/particles'
import { createParticleFrame } from '../../../src/engine/render/particleFrame'
import { REPO_ROOT } from '../../support/kit'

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
    system.spawnParticles('vfx.spark-burst', { x: 0, y: 0, z: 0 }, 60)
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

describe('the render wiring', () => {
  // spec: CITY-RENDER-R001.3
  it('one_backend_seam_for_both_threads', () => {
    const read = (rel: string): string => readFileSync(join(REPO_ROOT, rel), 'utf8')
    // The seam exports the two functions both threads use.
    const backend = read('src/engine/render/backend.ts')
    expect(backend).toContain('export async function selectBackend(')
    expect(backend).toContain('export async function createRenderer(')

    // The main-thread scene path chooses the backend and creates the renderer through the seam.
    const scene = read('src/engine/core/render3d/scene.ts')
    expect(scene).toContain("import { backendOf, createRenderer, selectBackend } from '../../render/backend'")
    expect(scene).toMatch(/await selectBackend\(/)
    expect(scene).toMatch(/await createRenderer\(/)
    expect(scene).toMatch(/export async function createCityScene\(/)

    // The init3D facade calls the one scene builder.
    const render3d = read('src/engine/core/render3d.ts')
    expect(render3d).toContain("import { createCityScene } from './render3d/scene'")
    expect(render3d).toMatch(/await createCityScene\(/)

    // The render worker creates the renderer on the transferred canvas through the same seam.
    const worker = read('src/engine/runtime/render.worker.ts')
    expect(worker).toContain("import { createRenderer, selectBackend, type Backend, type BackendEnv } from '../render/backend'")
    expect(worker).toMatch(/await selectBackend\(/)
    expect(worker).toMatch(/await createRenderer\(/)

    // No raw WebGLRenderer constructor remains anywhere in the engine.
    const offenders = globSync('src/engine/**/*.ts', { cwd: REPO_ROOT }).filter((f) => /new\s+(THREE\.)?WebGLRenderer\s*\(/.test(read(f)))
    expect(offenders).toEqual([])
  })
})
