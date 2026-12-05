/**
 * @file assetQa.test.ts
 * @description Automated asset QA for the locked city assets
 * (CITY-KIT-R007/R028): every pinned GLB is parsed from its real
 * bytes and checked against the one budgets table — triangles, material
 * count and texture size — so a failing asset never enters the lock. The
 * GLB container is read directly (glTF 2.0 binary layout), no renderer
 * required.
 */
// spec: CITY-KIT-R007, CITY-PERF-R008, CITY-WORLD-R048.1, CITY-WORLD-R048.2, CITY-WORLD-R048.4
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BUDGETS } from '../../src/engine/core/budgets'
import { KIT_DIR, kitBuilt, readKitLock } from '../support/kit'


interface GltfJson {
  meshes?: { primitives?: { indices?: number; attributes: Record<string, number> }[] }[]
  accessors?: { count: number }[]
  materials?: unknown[]
  images?: { width?: number; height?: number; uri?: string; mimeType?: string }[]
}

/** Parse the glTF JSON chunk out of a GLB binary (glTF 2.0 layout). */
function parseGlb(buf: Buffer): GltfJson {
  expect(buf.subarray(0, 4).toString('hex')).toBe('676c5446') // 'glTF' magic
  expect(buf.readUInt32LE(4)).toBe(2) // container version
  expect(buf.readUInt32LE(8)).toBe(buf.length) // declared length == file size
  let off = 12
  let json: GltfJson | null = null
  while (off < buf.length) {
    const chunkLength = buf.readUInt32LE(off)
    const chunkType = buf.readUInt32LE(off + 4)
    const data = buf.subarray(off + 8, off + 8 + chunkLength)
    if (chunkType === 0x4e4f534a) json = JSON.parse(data.toString('utf8')) // JSON chunk
    off += 8 + chunkLength
  }
  if (!json) throw new Error('GLB has no JSON chunk')
  return json
}

/** Total triangle count: indexed primitives divide by 3, else the position accessor. */
function trianglesOf(g: GltfJson): number {
  let total = 0
  for (const mesh of g.meshes ?? []) {
    for (const prim of mesh.primitives ?? []) {
      const accessor = g.accessors?.[prim.indices ?? prim.attributes.POSITION]
      total += accessor ? Math.floor(accessor.count / 3) : 0
    }
  }
  return total
}

describe.skipIf(!kitBuilt)('asset QA budgets (R013/R028)', () => {
  it('the budgets table states the per-locked-GLB QA limits', () => {
    expect(BUDGETS.assetTriangles).toBe(4000)
    expect(BUDGETS.assetMaterials).toBe(16)
    expect(BUDGETS.assetTexturePx).toBe(2048)
  })

  // The imported sources are held to the generic QA budgets; the built families are held to their category budgets by
  // tests/kit/budgets.test.ts (CITY-KIT-R004), so the generic limits apply to the files the build did not make.
  it('every imported GLB clears the triangle, material and texture budgets', () => {
    const imported = readKitLock().filter((e) => e.source !== undefined && e.file.endsWith('.glb'))
    expect(imported.map((e) => e.file)).toContain('characters/robot-expressive.glb')
    expect(imported.filter((e) => e.source === 'civilian-pack')).toHaveLength(12) // the civilian pack is held to the same budgets (CITY-WORLD-R049)
    for (const { file } of imported) {
      const g = parseGlb(readFileSync(join(KIT_DIR, file)))
      expect(trianglesOf(g), `${file} triangle budget`).toBeLessThanOrEqual(BUDGETS.assetTriangles)
      expect(g.materials?.length ?? 0, `${file} material budget`).toBeLessThanOrEqual(BUDGETS.assetMaterials)
      for (const img of g.images ?? []) {
        expect(Math.max(img.width ?? 0, img.height ?? 0), `${file} texture size budget`).toBeLessThanOrEqual(BUDGETS.assetTexturePx)
      }
    }
  })

  it('every embedded image of a built GLB is a KTX2 map of the bound material (R023.3)', () => {
    for (const { file } of readKitLock()) {
      if (!file.endsWith('.glb')) continue
      const g = parseGlb(readFileSync(join(KIT_DIR, file)))
      for (const img of g.images ?? []) expect(img.mimeType, `${file}: embedded image`).toBe('image/ktx2')
    }
  })
})
