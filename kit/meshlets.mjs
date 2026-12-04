/**
 * Meshlet clusters with culling bounds for large families (CITY-KIT-R022.3).
 */
// spec: CITY-KIT-R022.3
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { NodeIO } from '@gltf-transform/core'
import { MeshoptClusterizer } from 'meshoptimizer'

/**
 * Sidecar layout, little-endian: header { 'AMSH', version 1, meshletCount,
 * vertexIndexCount, triangleByteCount } (u32 after the magic), per meshlet
 * { vertexOffset, triangleOffset, vertexCount, triangleCount } (u32), the
 * vertex indices (u32), the triangle indices (u8, no padding), then per
 * meshlet { center[3], radius, coneApex[3], coneAxis[3], coneCutoff } (f32).
 */
export function encodeSidecar(buffers, bounds) {
  const n = buffers.meshletCount
  const lastIdx = n - 1
  const triBytes = n ? buffers.meshlets[lastIdx * 4 + 1] + buffers.meshlets[lastIdx * 4 + 3] * 3 : 0
  const vtxCount = n ? buffers.meshlets[lastIdx * 4] + buffers.meshlets[lastIdx * 4 + 2] : 0
  const size = 20 + n * 16 + vtxCount * 4 + triBytes + n * 44
  const out = new Uint8Array(size)
  const dv = new DataView(out.buffer)
  out.set([0x41, 0x4d, 0x53, 0x48], 0)
  dv.setUint32(4, 1, true)
  dv.setUint32(8, n, true)
  dv.setUint32(12, vtxCount, true)
  dv.setUint32(16, triBytes, true)
  let o = 20
  for (let i = 0; i < n * 4; i++, o += 4) dv.setUint32(o, buffers.meshlets[i], true)
  for (let i = 0; i < vtxCount; i++, o += 4) dv.setUint32(o, buffers.vertices[i], true)
  out.set(buffers.triangles.subarray(0, triBytes), o)
  o += triBytes
  for (const b of bounds) {
    for (const v of [b.centerX, b.centerY, b.centerZ, b.radius, b.coneApexX, b.coneApexY, b.coneApexZ, b.coneAxisX, b.coneAxisY, b.coneAxisZ, b.coneCutoff]) {
      dv.setFloat32(o, v, true)
      o += 4
    }
  }
  return out
}

/** LOD0 primitives merged into one position and index space. */
function mergeLod0(doc, familyId) {
  const node = doc.getRoot().listNodes().find((n) => n.getName() === `${familyId}.lod0`)
  const positions = []
  const indices = []
  let base = 0
  for (const prim of node?.getMesh()?.listPrimitives() ?? []) {
    const pos = prim.getAttribute('POSITION').getArray()
    const idx = prim.getIndices()?.getArray() ?? Array.from({ length: pos.length / 3 }, (_, i) => i)
    positions.push(pos)
    for (const i of idx) indices.push(i + base)
    base += pos.length / 3
  }
  const all = new Float32Array(base * 3)
  let at = 0
  for (const p of positions) {
    all.set(p, at)
    at += p.length
  }
  return { positions: all, indices: Uint32Array.from(indices) }
}

/**
 * Write `<outDir>/meshlets/<family>.lod0.meshlets.bin` for a family whose LOD0
 * holds at least `minTriangles` triangles. Returns `{ file, sha256, bytes, count }`
 * (the catalog entry gains it) or `null` for a smaller family.
 */
export async function buildMeshlets(glb, family, style, outDir) {
  await MeshoptClusterizer.ready
  const { minTriangles, maxVertices, maxTriangles, coneWeight } = style.meshlets
  const doc = await new NodeIO().readBinary(glb)
  const { positions, indices } = mergeLod0(doc, family.id)
  if (indices.length / 3 < minTriangles) return null
  const buffers = MeshoptClusterizer.buildMeshlets(indices, positions, 3, maxVertices, maxTriangles, coneWeight)
  const bounds = MeshoptClusterizer.computeMeshletBounds(buffers, positions, 3)
  const bytes = encodeSidecar(buffers, bounds)
  const file = `meshlets/${family.id}.lod0.meshlets.bin`
  mkdirSync(join(outDir, 'meshlets'), { recursive: true })
  writeFileSync(join(outDir, file), bytes)
  return { file, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, count: buffers.meshletCount }
}
