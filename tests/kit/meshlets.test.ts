/**
 * @file meshlets.test.ts
 * @description CITY-KIT-R022.3: large families get meshlet clusters with culling bounds.
 */
// spec: CITY-KIT-R022.3
// spec: CITY-KIT-R022.7
import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { NodeIO } from '@gltf-transform/core'
import { describe, expect, it } from 'vitest'
import { buildMeshlets } from '../../kit/meshlets.mjs'
import { readMeshletSidecar } from '../../src/engine/kit/meshlets'
import { kitStyle } from '../../src/engine/kit/style'
import { gridGlb, splitBoxGlb } from '../support/glb'

describe('CITY-KIT-R022.3 meshlets', () => {
  it('sidecar_covers_every_triangle_within_limits', async () => {
    const out = mkdtempSync(join(tmpdir(), 'meshlets-'))
    const glb = await gridGlb('tower', 40, { bump: 0.1 }) // 3200 triangles
    const entry = await buildMeshlets(glb, { id: 'tower', category: 'skyscraper' }, kitStyle, out)
    expect(entry).not.toBeNull()
    const bytes = readFileSync(join(out, entry!.file))
    expect(entry!.sha256).toBe(createHash('sha256').update(bytes).digest('hex'))
    expect(entry!.bytes).toBe(bytes.length)
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.length)
    expect(String.fromCharCode(...bytes.subarray(0, 4))).toBe('AMSH')
    expect(dv.getUint32(4, true)).toBe(1)
    const count = dv.getUint32(8, true)
    const vtxCount = dv.getUint32(12, true)
    const triBytes = dv.getUint32(16, true)
    expect(count).toBe(entry!.count)
    const vtxAt = 20 + count * 16
    const triAt = vtxAt + vtxCount * 4
    const bndAt = triAt + triBytes
    expect(bytes.length).toBe(bndAt + count * 44)
    // geometry
    const doc = await new NodeIO().readBinary(glb)
    const prim = doc.getRoot().listNodes()[0].getMesh()!.listPrimitives()[0]
    const pos = prim.getAttribute('POSITION')!.getArray() as Float32Array
    const idx = prim.getIndices()!.getArray()!
    const want = new Set<string>()
    for (let i = 0; i < idx.length; i += 3) want.add([idx[i], idx[i + 1], idx[i + 2]].sort((a, b) => a - b).join(','))
    const got: string[] = []
    for (let m = 0; m < count; m++) {
      const o = 20 + m * 16
      const [vOff, tOff, vCount, tCount] = [0, 1, 2, 3].map((k) => dv.getUint32(o + k * 4, true))
      expect(vCount).toBeLessThanOrEqual(64)
      expect(tCount).toBeLessThanOrEqual(96)
      const b = bndAt + m * 44
      const [cx, cy, cz, r] = [0, 1, 2, 3].map((k) => dv.getFloat32(b + k * 4, true))
      const verts = Array.from({ length: vCount }, (_, i) => dv.getUint32(vtxAt + (vOff + i) * 4, true))
      for (const v of verts) expect(Math.hypot(pos[v * 3] - cx, pos[v * 3 + 1] - cy, pos[v * 3 + 2] - cz)).toBeLessThanOrEqual(r + 1e-4)
      for (let t = 0; t < tCount; t++) {
        const tri = [0, 1, 2].map((k) => verts[bytes[triAt + tOff + t * 3 + k]]).sort((a, b) => a - b)
        got.push(tri.join(','))
      }
    }
    expect(got.length).toBe(want.size)
    expect(new Set(got)).toEqual(want)
    // a family under 2000 triangles has no sidecar
    const small = await gridGlb('hut', 20)
    expect(await buildMeshlets(small, { id: 'hut', category: 'building-small' }, kitStyle, out)).toBeNull()
    expect(existsSync(join(out, 'meshlets', 'hut.lod0.meshlets.bin'))).toBe(false)
  })

  it('split_vertices_still_cluster_by_surface_and_get_usable_cones', async () => {
    const out = mkdtempSync(join(tmpdir(), 'meshlets-'))
    const glb = await splitBoxGlb('box', 20) // 4800 triangles, every triangle owns its vertices
    const entry = (await buildMeshlets(glb, { id: 'box', category: 'skyscraper' }, kitStyle, out))!
    const bytes = readFileSync(join(out, entry.file))
    const side = readMeshletSidecar(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) as ArrayBuffer)
    let triangles = 0
    let usable = 0
    for (let m = 0; m < side.count; m++) {
      triangles += side.meshlets[m * 4 + 3]
      expect(side.meshlets[m * 4 + 2]).toBeLessThanOrEqual(64)
      expect(side.meshlets[m * 4 + 3]).toBeLessThanOrEqual(96)
      if (side.bounds[m].coneCutoff < 1) usable++
    }
    expect(triangles).toBe(4800)
    // every face of a box is flat, so a cluster that follows the surface has a cone; a cluster of scattered triangles does not
    expect(usable / side.count).toBeGreaterThan(0.9)
  })

  it('engine_reader_agrees_with_the_sidecar', async () => {
    const out = mkdtempSync(join(tmpdir(), 'meshlets-'))
    const entry = (await buildMeshlets(await gridGlb('tower', 40, { bump: 0.1 }), { id: 'tower', category: 'skyscraper' }, kitStyle, out))!
    const bytes = readFileSync(join(out, entry.file))
    const buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) as ArrayBuffer
    const side = readMeshletSidecar(buf)
    expect(side.count).toBe(entry.count)
    expect(side.bounds).toHaveLength(entry.count)
    for (let i = 0; i < side.count; i++) {
      expect(side.meshlets[i * 4 + 2]).toBeLessThanOrEqual(64)
      expect(side.meshlets[i * 4 + 3]).toBeLessThanOrEqual(96)
      expect(side.bounds[i].radius).toBeGreaterThan(0)
    }
    expect(() => readMeshletSidecar(buf.slice(0, buf.byteLength - 4))).toThrow('MESHLET_SIDECAR_BAD')
  })
})
