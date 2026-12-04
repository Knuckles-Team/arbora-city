/** In-memory GLB fixtures for the kit pipeline tests (no Blender needed). */
import { Document, NodeIO } from '@gltf-transform/core'

/** A flat `n` by `n` quad grid (2 n^2 triangles) with normals and vertex colours, as `<id>.lod0`. */
export async function gridGlb(id: string, n: number, opts: { bump?: number } = {}): Promise<Uint8Array> {
  const doc = new Document()
  doc.createBuffer()
  const pos = new Float32Array((n + 1) * (n + 1) * 3)
  const nor = new Float32Array(pos.length)
  const col = new Float32Array((n + 1) * (n + 1) * 4)
  for (let y = 0; y <= n; y++)
    for (let x = 0; x <= n; x++) {
      const v = y * (n + 1) + x
      const z = (opts.bump ?? 0) * Math.sin(x * 0.7) * Math.cos(y * 0.9)
      pos.set([x / n, y / n, z], v * 3)
      nor.set([0, 0, 1], v * 3)
      col.set([x / n, y / n, 0.5, 1], v * 4)
    }
  const idx = new Uint32Array(n * n * 6)
  let k = 0
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const a = y * (n + 1) + x
      idx.set([a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1], k)
      k += 6
    }
  const buf = doc.getRoot().listBuffers()[0]
  const prim = doc
    .createPrimitive()
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(pos).setBuffer(buf))
    .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(nor).setBuffer(buf))
    .setAttribute('COLOR_0', doc.createAccessor().setType('VEC4').setArray(col).setBuffer(buf))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(idx).setBuffer(buf))
  const mesh = doc.createMesh(`${id}.lod0`).addPrimitive(prim)
  const node = doc.createNode(`${id}.lod0`).setMesh(mesh)
  doc.createScene('s').addChild(node)
  return new NodeIO().writeBinary(doc)
}

/**
 * `count` flat-shaded unit cubes in a row as `<id>.lod0`: every face has its own four vertices, as the
 * Blender export writes a hard-edged part, and `degenerate` zero-area triangles are added on the first cube.
 */
export async function flatCubesGlb(id: string, count: number, opts: { degenerate?: number } = {}): Promise<Uint8Array> {
  const doc = new Document()
  const buf = doc.createBuffer()
  const faces: [number[], number[]][] = [
    [[1, 0, 0], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]].flat()],
    [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]].flat()],
    [[0, 1, 0], [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]].flat()],
    [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]].flat()],
    [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]].flat()],
    [[0, 0, -1], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]].flat()],
  ]
  const pos: number[] = []
  const nor: number[] = []
  const idx: number[] = []
  for (let c = 0; c < count; c++)
    for (const [n, quad] of faces) {
      const base = pos.length / 3
      for (let v = 0; v < 4; v++) {
        pos.push(quad[v * 3] + c * 3, quad[v * 3 + 1], quad[v * 3 + 2])
        nor.push(...n)
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3)
    }
  for (let d = 0; d < (opts.degenerate ?? 0); d++) idx.push(0, 0, 1)
  const col = new Float32Array((pos.length / 3) * 4).fill(1)
  const prim = doc
    .createPrimitive()
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(pos)).setBuffer(buf))
    .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(new Float32Array(nor)).setBuffer(buf))
    .setAttribute('COLOR_0', doc.createAccessor().setType('VEC4').setArray(col).setBuffer(buf))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(idx)).setBuffer(buf))
  const node = doc.createNode(`${id}.lod0`).setMesh(doc.createMesh(`${id}.lod0`).addPrimitive(prim))
  doc.createScene('s').addChild(node)
  return new NodeIO().writeBinary(doc)
}
