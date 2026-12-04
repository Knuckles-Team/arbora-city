/**
 * @file ao.test.ts
 * @description CITY-KIT-R006: ambient occlusion is baked into vertex colours.
 */
// spec: CITY-KIT-R006
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { MeshoptDecoder } from 'meshoptimizer'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'
import { builtKit, kitAvailable } from '../support/builtKit'

/** Every `.ts` file under `dir`. */
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? sources(p) : p.endsWith('.ts') ? [p] : []
  })
}

describe('CITY-KIT-R006 baked ambient occlusion', () => {
  it('every_mesh_has_baked_color_0_and_no_texture', async () => {
    // the engine renders no screen-space ambient occlusion pass
    for (const f of sources(join(REPO_ROOT, 'src', 'engine'))) expect(readFileSync(f, 'utf8'), f).not.toMatch(/SSAOPass|SAOPass|GTAOPass|N8AO|AmbientOcclusionPass/)
    // the Blender build bakes with Cycles at 64 samples and 1.0 m
    const lib = readFileSync(join(REPO_ROOT, 'kit', 'kitlib.py'), 'utf8')
    expect(lib).toContain('AO_SAMPLES = 64')
    expect(lib).toContain('AO_DISTANCE_M = 1.0')
    expect(lib).toContain('def bake_ao_to_vertex_colors(')
    if (!kitAvailable) return
    const { dir, files } = await builtKit()
    const lockPath = join(dir, 'materials', 'maps.lock.json')
    const maps = existsSync(lockPath) ? (JSON.parse(readFileSync(lockPath, 'utf8')) as { map: string; ktx2Sha256: string }[]) : []
    const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
    for (const f of files) {
      const doc = await io.readBinary(readFileSync(join(dir, f)))
      for (const mesh of doc.getRoot().listMeshes()) for (const prim of mesh.listPrimitives()) expect(prim.getAttribute('COLOR_0'), `${f} ${mesh.getName()}`).not.toBeNull()
      // an image is allowed only when it is a baked catalog map
      expect(doc.getRoot().listTextures().length, f).toBeLessThanOrEqual(maps.length ? 3 : 0)
    }
  }, 300_000)
})
