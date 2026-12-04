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
 * Vertices at one position are one vertex (to 10 micrometres), as the simplifier of `lod.mjs` sees the part: the Blender export
 * splits vertices at hard edges, and a clusterizer that reads those splits as borders cannot see which triangles touch.
 */
function weldPositions(positions) {
  const ids = new Map()
  const remap = new Uint32Array(positions.length / 3)
  const welded = []
  for (let v = 0; v < remap.length; v++) {
    const key = `${Math.round(positions[v * 3] * 1e5)},${Math.round(positions[v * 3 + 1] * 1e5)},${Math.round(positions[v * 3 + 2] * 1e5)}`
    let id = ids.get(key)
    if (id === undefined) {
      id = welded.length / 3
      ids.set(key, id)
      welded.push(positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2])
    }
    remap[v] = id
  }
  return { remap, positions: Float32Array.from(welded) }
}

/**
 * The face direction a triangle belongs to: the signed axis its normal is most aligned with, 0 to 5. A cluster made of
 * one direction has a narrow cone, where a cluster of a whole facade mixes the sides of every window reveal and trim.
 */
function faceBucket(indices, positions, t) {
  const p = (k) => [positions[indices[t * 3 + k] * 3], positions[indices[t * 3 + k] * 3 + 1], positions[indices[t * 3 + k] * 3 + 2]]
  const [a, b, c] = [p(0), p(1), p(2)]
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  const axis = Math.abs(n[0]) >= Math.abs(n[1]) && Math.abs(n[0]) >= Math.abs(n[2]) ? 0 : Math.abs(n[1]) >= Math.abs(n[2]) ? 1 : 2
  return axis * 2 + (n[axis] < 0 ? 1 : 0)
}

/** Cluster each face direction on its own and join the results into one set of meshlets. */
function clusterWelded(indices, positions, limits) {
  const buckets = Array.from({ length: 6 }, () => [])
  for (let t = 0; t < indices.length / 3; t++) buckets[faceBucket(indices, positions, t)].push(indices[t * 3], indices[t * 3 + 1], indices[t * 3 + 2])
  const parts = buckets.filter((b) => b.length > 0).map((b) => clusterBucket(Uint32Array.from(b), positions, limits))
  const meshlets = []
  const vertices = []
  const triangles = []
  for (const part of parts) {
    for (let m = 0; m < part.meshletCount; m++) {
      meshlets.push(part.meshlets[m * 4] + vertices.length, part.meshlets[m * 4 + 1] + triangles.length, part.meshlets[m * 4 + 2], part.meshlets[m * 4 + 3])
    }
    // offsets of this part were taken before its arrays were appended, so shift by the lengths at append time
    for (const v of part.vertices) vertices.push(v)
    for (const t of part.triangles) triangles.push(t)
  }
  return { meshletCount: meshlets.length / 4, meshlets: Uint32Array.from(meshlets), vertices: Uint32Array.from(vertices), triangles: Uint8Array.from(triangles) }
}

/**
 * Cluster the welded mesh, then give every cluster its real triangles and vertices: a cluster whose real vertices (the
 * split ones count again) pass `maxVertices` is cut into pieces in cluster order, so each piece fits the limits.
 */
function clusterBucket(indices, positions, { maxVertices, maxTriangles, coneWeight }) {
  const weld = weldPositions(positions)
  const welded = indices.map((i) => weld.remap[i])
  const clusters = MeshoptClusterizer.buildMeshlets(welded, weld.positions, 3, maxVertices, maxTriangles, coneWeight)
  // the real triangles by their welded corner set, so the clusterizer's triangles map back to the real ones
  const byKey = new Map()
  for (let t = 0; t < indices.length / 3; t++) {
    const key = [welded[t * 3], welded[t * 3 + 1], welded[t * 3 + 2]].sort((a, b) => a - b).join(',')
    const list = byKey.get(key)
    if (list) list.push(t)
    else byKey.set(key, [t])
  }
  const meshlets = []
  const vertices = []
  const triangles = []
  let open = null
  const flush = () => {
    if (!open || open.tris.length === 0) return
    meshlets.push(vertices.length, triangles.length, open.verts.size, open.tris.length / 3)
    for (const v of open.verts.keys()) vertices.push(v)
    for (const local of open.tris) triangles.push(local)
    open = null
  }
  for (let m = 0; m < clusters.meshletCount; m++) {
    const [vOff, tOff, , tCount] = [0, 1, 2, 3].map((k) => clusters.meshlets[m * 4 + k])
    flush()
    for (let t = 0; t < tCount; t++) {
      const key = [0, 1, 2].map((k) => clusters.vertices[vOff + clusters.triangles[tOff + t * 3 + k]]).sort((a, b) => a - b).join(',')
      const real = byKey.get(key)?.pop()
      if (real === undefined) throw new Error(`MESHLET_TRIANGLE_LOST: ${key}`)
      const corners = [indices[real * 3], indices[real * 3 + 1], indices[real * 3 + 2]]
      const fresh = corners.filter((v, i) => !open?.verts.has(v) && corners.indexOf(v) === i).length
      if (open && (open.verts.size + fresh > maxVertices || open.tris.length / 3 >= maxTriangles)) flush()
      open ??= { verts: new Map(), tris: [] }
      for (const v of corners) {
        if (!open.verts.has(v)) open.verts.set(v, open.verts.size)
        open.tris.push(open.verts.get(v))
      }
    }
  }
  flush()
  return {
    meshletCount: meshlets.length / 4,
    meshlets: Uint32Array.from(meshlets),
    vertices: Uint32Array.from(vertices),
    triangles: Uint8Array.from(triangles),
  }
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
  const buffers = clusterWelded(indices, positions, { maxVertices, maxTriangles, coneWeight })
  const bounds = MeshoptClusterizer.computeMeshletBounds(buffers, positions, 3)
  const bytes = encodeSidecar(buffers, bounds)
  const file = `meshlets/${family.id}.lod0.meshlets.bin`
  mkdirSync(join(outDir, 'meshlets'), { recursive: true })
  writeFileSync(join(outDir, file), bytes)
  return { file, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, count: buffers.meshletCount }
}
