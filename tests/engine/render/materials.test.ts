/**
 * @file materials.test.ts
 * @description CITY-RENDER-R001.2: one node material per class, catalog materials read their three maps, and no
 * raw shader under `src/engine/` passes the lint.
 */
// spec: CITY-RENDER-R001.2
import { ESLint } from 'eslint'
import { DataTexture } from 'three'
import { MeshPhysicalNodeMaterial, MeshStandardNodeMaterial } from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { kitStyle } from '../../../src/engine/kit/style'
import { GLASS, createMaterials } from '../../../src/engine/render/materials'

describe('CITY-RENDER-R001.2 node materials', () => {
  it('one_node_material_per_class_and_no_raw_shader', async () => {
    const set = createMaterials(kitStyle)
    for (const cls of Object.keys(kitStyle.materialClasses)) {
      const m = set.materialFor(cls)
      expect(m).toBeInstanceOf(MeshStandardNodeMaterial)
      expect(m.colorNode, cls).toBeTruthy()
      expect(set.materialFor(cls), 'built once').toBe(m)
    }
    // glass is physical, opaque to transmission and 35% opaque
    const glass = set.materialFor('glass') as MeshPhysicalNodeMaterial
    expect(glass).toBeInstanceOf(MeshPhysicalNodeMaterial)
    expect([glass.transmission, glass.opacity]).toEqual([GLASS.transmission, GLASS.opacity])
    // the swatch's roughness and metalness are node inputs
    const steel = kitStyle.palette.find((s) => s.id === 'steel')!
    const node = (n: unknown) => (n as { node: { value: number } }).node.value
    expect(node(set.materialFor(steel.materialClass, steel.id).metalnessNode)).toBe(steel.metalness)
    expect(node(set.materialFor(steel.materialClass, steel.id).roughnessNode)).toBe(steel.roughness)
    // a window swatch has an emissive node; a wall does not
    expect(set.materialFor('glass', 'window_warm').emissiveNode).toBeTruthy()
    expect(set.materialFor('masonry').emissiveNode).toBeFalsy()
    // a catalog material reads its three maps
    const tex = () => new DataTexture(new Uint8Array(4), 1, 1)
    const maps = { albedo: tex(), normal: tex(), orm: tex() }
    const cat = set.catalogMaterial('masonry-brick-floor', maps)
    expect(cat.colorNode).toBeTruthy()
    expect(cat.normalMap).toBe(maps.normal)
    expect([cat.aoNode, cat.roughnessNode, cat.metalnessNode].every(Boolean)).toBe(true)
    expect(set.catalogMaterial('masonry-brick-floor', maps)).toBe(cat)

    // a fixture with a raw shader under src/engine/ reports lint errors; a node material file reports none
    const eslint = new ESLint({ cwd: process.cwd() })
    const lint = async (code: string) => (await eslint.lintText(code, { filePath: 'src/engine/render/fixture.ts' }))[0].messages.filter((m) => m.ruleId === 'no-restricted-syntax')
    expect(await lint("import { ShaderMaterial } from 'three'\nexport const m = new ShaderMaterial()\n")).toHaveLength(1)
    expect(await lint('export const p = { onBeforeCompile: () => 1 }\n')).toHaveLength(1)
    expect(await lint("import { MeshStandardNodeMaterial } from 'three/webgpu'\nexport const m = new MeshStandardNodeMaterial()\n")).toHaveLength(0)
  })
})
