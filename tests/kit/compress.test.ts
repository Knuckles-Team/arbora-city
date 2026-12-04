/**
 * @file compress.test.ts
 * @description CITY-KIT-R010: a meshopt pass compresses every GLB and the engine loads it.
 */
// spec: CITY-KIT-R010
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { compressGlb } from '../../kit/compress.mjs'
import { loadFamily } from '../../src/engine/kit/load'
import { gridGlb } from '../support/glb'
import { builtKit, kitAvailable } from '../support/builtKit'

/** The GLB JSON chunk. */
function json(glb: Uint8Array): { extensionsRequired?: string[] } {
  const dv = new DataView(glb.buffer, glb.byteOffset, glb.byteLength)
  return JSON.parse(Buffer.from(glb.subarray(20, 20 + dv.getUint32(12, true))).toString('utf8'))
}
const ab = (u: Uint8Array): ArrayBuffer => u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength) as ArrayBuffer

describe('CITY-KIT-R010 meshopt pass', () => {
  it('every_glb_uses_meshopt_and_loads_in_the_engine', async () => {
    // a fixture mesh compresses, lists the extension as required and loads in the engine
    const out = await compressGlb(await gridGlb('fx', 12, { bump: 0.05 }))
    expect(json(out).extensionsRequired).toContain('EXT_meshopt_compression')
    const gltf = await loadFamily(ab(out))
    // three strips the dot from node names and keeps the authored name in userData.name
    expect(gltf.scene.children.some((c) => c.userData.name === 'fx.lod0')).toBe(true)
    // every GLB of a built kit does the same
    if (!kitAvailable) return
    const { dir, files } = await builtKit()
    expect(files.length).toBeGreaterThan(0)
    for (const f of files) {
      const bytes = readFileSync(join(dir, f))
      expect(json(bytes).extensionsRequired, f).toContain('EXT_meshopt_compression')
      expect((await loadFamily(ab(bytes))).scene.children.length, f).toBeGreaterThan(0)
    }
  }, 300_000)
})
