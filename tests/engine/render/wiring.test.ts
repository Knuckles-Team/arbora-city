/**
 * @file wiring.test.ts
 * @description CITY-RENDER-R009.5: effects and weather call one particle system. One frame updates it once and
 * renders it once; rain from precipitation draws in the same pass as sparks; a dry frame spawns no rain.
 * CITY-RENDER-R001.3: the renderer is created once per render thread through the one backend seam, the
 * `init3D` facade calls the one scene builder, and no `WebGLRenderer` constructor remains in the engine.
 * CITY-RENDER-R008.4: chunk loading and the frame loop use the LOD switch — loading a chunk registers every
 * instance with its class, and one frame calls `switchLod` once per visible object.
 */
// spec: CITY-RENDER-R009.5
// spec: CITY-RENDER-R001.3
// spec: CITY-RENDER-R008.4
import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { BoxGeometry, Matrix4, MeshStandardMaterial, PerspectiveCamera } from 'three'
import { describe, expect, it, vi } from 'vitest'
import { createParticleSystem } from '../../../src/game/rendering/particles/system'
import { PrecipitationType } from '../../../src/game/weather/weather/precipitation/precipitation'
import { getLODDefinition, getLodClass, lodLevels, resetLodClasses } from '../../../src/game/rendering/lod/define'
import { clearFades, fadeLod, isFading } from '../../../src/game/rendering/lod/fade'
import { switchLOD } from '../../../src/game/rendering/lod/switch'
import { chunkInstanceIds, chunkLodInstances, loadChunk, type Chunk } from '../../../src/engine/core/chunks'
import { switchVisibleLods } from '../../../src/engine/core/render3d'
import type { ChunkPiece } from '../../../src/engine/core/render3d/batching'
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

describe('CITY-RENDER-R008.4 chunks register lod and frames switch', () => {
  it('chunks_register_lod_and_frames_switch', () => {
    // The two classes the chunk uses start unregistered.
    resetLodClasses()
    expect(getLodClass('masonry')).toBeNull()
    expect(getLodClass('foliage')).toBeNull()

    // A chunk of four pieces over two material classes, standing at 10,
    // 20, 60 and 120 metres from the camera's home.
    const geometry = new BoxGeometry(1, 1, 1)
    const at = (x: number, z: number): Matrix4 => new Matrix4().makeTranslation(x, 0, z)
    const pieces: ChunkPiece[] = [
      { geometry, matrix: at(10, 0), materialClass: 'masonry' },
      { geometry, matrix: at(20, 0), materialClass: 'masonry' },
      { geometry, matrix: at(0, 60), materialClass: 'foliage' },
      { geometry, matrix: at(0, 120), materialClass: 'foliage' },
    ]
    const chunk: Chunk = { id: 11, pieces }
    const material = new MeshStandardMaterial()
    const meshes = loadChunk(chunk, () => material)
    expect(meshes).toHaveLength(2)

    // Loading a chunk registers every instance with its class: the class
    // with its four levels, the instance with its definition and its spot.
    for (const piece of pieces) {
      expect(getLodClass(piece.materialClass)).not.toBeNull()
      expect(lodLevels(piece.materialClass).map((l) => l.mesh)).toEqual(['full', 'reduced', 'simple', 'billboard'])
    }
    const ids = chunkInstanceIds(chunk)
    for (let i = 0; i < ids.length; i++) {
      const instance = chunkLodInstances.get(ids[i])
      expect(instance, `${ids[i]} is registered`).toBeDefined()
      expect(instance!.materialClass).toBe(pieces[i].materialClass)
      expect(instance!.x).toBe(pieces[i].matrix.elements[12])
      const def = getLODDefinition(ids[i])
      expect(def, `${ids[i]} holds a definition`).not.toBeNull()
      expect(def!.levels).toHaveLength(4)
    }

    // A second load of the same chunk registers nothing twice.
    loadChunk(chunk, () => material)
    expect(chunkLodInstances.size).toBe(4)

    // One frame calls switchLod once per visible object.
    clearFades()
    const calls: Array<{ objectId: string; distance: number }> = []
    const faded: string[] = []
    const camera = { position: { x: 0, y: 0, z: 0 } }
    const countSwitch = (objectId: string, distance: number) => {
      calls.push({ objectId, distance })
      return switchLOD(objectId, distance)
    }
    const countFade = (objectId: string) => {
      faded.push(objectId)
      fadeLod(objectId)
    }
    switchVisibleLods(camera, countSwitch, countFade)
    expect(calls).toHaveLength(4)
    // Each instance switches exactly once, by its own distance.
    expect(new Set(calls.map((c) => c.objectId)).size).toBe(4)
    expect(calls[0]).toEqual({ objectId: ids[0], distance: 10 })
    expect(calls[2].distance).toBe(60)
    // The first frame sees every object for the first time: each fades in,
    // and the fade is the one LOD fade.
    expect(faded).toEqual(ids)
    expect(isFading(ids[0])).toBe(true)

    // The next frame with the camera unmoved switches each once more and
    // fades nothing: no level changed.
    calls.length = 0
    faded.length = 0
    switchVisibleLods(camera, countSwitch, countFade)
    expect(calls).toHaveLength(4)
    expect(faded).toHaveLength(0)

    // The frame loop itself uses the switch: every frame calls it.
    const source = readFileSync(join(REPO_ROOT, 'src/engine/core/render3d.ts'), 'utf8')
    expect(source).toContain('switchVisibleLods(camera)')
  })
})
