/**
 * Canonical vertex and triangle order for a GLB (CITY-KIT-R008).
 *
 * Blender's glTF exporter finds duplicate vertices by sorting structured rows
 * whose padding bytes are uninitialised, so the same scene can export with its
 * triangles in a different order from one run to the next. This step sorts the
 * vertices of each primitive by their attribute values and the triangles by
 * their remapped indices, so two builds of one commit give the same bytes.
 */
// spec: CITY-KIT-R008
import { NodeIO } from '@gltf-transform/core'

/** Compare two rows of numbers. */
function cmpRows(a, b) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1
  return 0
}

/** Re-order one primitive's vertices and triangles in place. */
function canonicalPrimitive(prim) {
  const idxAcc = prim.getIndices()
  if (!idxAcc || prim.getMode() !== 4) return
  const semantics = prim.listSemantics().sort()
  const accs = semantics.map((s) => prim.getAttribute(s))
  const count = accs[0].getCount()
  const rows = new Array(count)
  const key = (v) => {
    const row = []
    for (const acc of accs) {
      const e = acc.getElement(v, new Array(acc.getElementSize()).fill(0))
      for (const x of e) row.push(x)
    }
    return row
  }
  for (let v = 0; v < count; v++) rows[v] = key(v)
  const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => cmpRows(rows[a], rows[b]) || a - b)
  const remap = new Uint32Array(count)
  order.forEach((old, n) => {
    remap[old] = n
  })
  accs.forEach((acc) => {
    const size = acc.getElementSize()
    const from = acc.getArray()
    const out = new from.constructor(from.length)
    order.forEach((old, n) => out.set(from.subarray(old * size, old * size + size), n * size))
    acc.setArray(out)
  })
  const idx = idxAcc.getArray()
  const tris = []
  for (let i = 0; i < idx.length; i += 3) {
    const t = [remap[idx[i]], remap[idx[i + 1]], remap[idx[i + 2]]]
    const lo = t.indexOf(Math.min(...t))
    tris.push([t[lo], t[(lo + 1) % 3], t[(lo + 2) % 3]])
  }
  tris.sort(cmpRows)
  const out = new idx.constructor(idx.length)
  tris.forEach((t, n) => out.set(t, n * 3))
  idxAcc.setArray(out)
}

/** Return the GLB with every primitive in canonical order. */
export async function canonicalize(glb) {
  const io = new NodeIO()
  const doc = await io.readBinary(glb)
  for (const mesh of doc.getRoot().listMeshes()) for (const prim of mesh.listPrimitives()) canonicalPrimitive(prim)
  return io.writeBinary(doc)
}
