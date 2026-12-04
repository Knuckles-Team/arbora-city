/**
 * LOD chains from the meshopt simplifier (CITY-KIT-R022.2, R022.5).
 * `buildLods` runs after the Blender export and before `kit/compress.mjs`.
 */
// spec: CITY-KIT-R022.2
import { NodeIO } from '@gltf-transform/core'
import { MeshoptSimplifier } from 'meshoptimizer'

export class KitError extends Error {
  constructor(code, detail) {
    super(`${code}: ${JSON.stringify(detail)}`)
    this.code = code
    this.detail = detail
  }
}

/** Triangle area of an indexed primitive. */
function area(indices, pos) {
  let sum = 0
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3, b = indices[i + 1] * 3, c = indices[i + 2] * 3
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2]
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2]
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx
    sum += 0.5 * Math.sqrt(x * x + y * y + z * z)
  }
  return sum
}

/**
 * Read a primitive as plain arrays. `indices` is the topology the simplifier sees: every corner
 * points at the first vertex of its position, because the Blender export splits vertices at hard
 * edges and the simplifier treats a split vertex as an open border it never collapses (a bevelled
 * box then keeps every triangle). `wedges` lists, per first vertex, the exported vertices that share
 * its position, so the kept corners can take the normal and colour of the right side again.
 */
function readPrim(prim) {
  const pos = prim.getAttribute('POSITION').getArray()
  const idxAcc = prim.getIndices()
  const raw = idxAcc ? Uint32Array.from(idxAcc.getArray()) : Uint32Array.from({ length: pos.length / 3 }, (_, i) => i)
  // vertices at one position, to within 10 micrometres: the exporter's float noise must not open a border
  const seen = new Map()
  const remap = new Uint32Array(pos.length / 3)
  for (let v = 0; v < remap.length; v++) {
    const key = `${Math.round(pos[v * 3] * 1e5)},${Math.round(pos[v * 3 + 1] * 1e5)},${Math.round(pos[v * 3 + 2] * 1e5)}`
    const first = seen.get(key)
    if (first === undefined) {
      seen.set(key, v)
      remap[v] = v
    } else remap[v] = first
  }
  const weldId = new Map()
  const first = []
  for (let v = 0; v < remap.length; v++) {
    if (remap[v] === v) {
      weldId.set(v, first.length)
      first.push(v)
    }
  }
  const weldPos = new Float32Array(first.length * 3)
  first.forEach((v, i) => weldPos.set(pos.subarray(v * 3, v * 3 + 3), i * 3))
  // The bevel of a part thinner than its width leaves zero-area and doubled triangles in the export.
  // They make the simplifier see open and non-manifold edges it will not touch, so they are left out
  // of the simplifier's topology (LOD0 itself keeps them).
  const welded = raw.map((v) => weldId.get(remap[v]))
  const unique = new Set()
  const keep = []
  for (let i = 0; i < welded.length; i += 3) {
    const t = [welded[i], welded[i + 1], welded[i + 2]]
    if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue
    const key = [...t].sort((a, b) => a - b).join(',')
    if (unique.has(key)) continue
    unique.add(key)
    keep.push(...t)
  }
  const indices = Uint32Array.from(keep)
  const wedges = new Map()
  for (let v = 0; v < remap.length; v++) {
    const list = wedges.get(remap[v])
    if (list) list.push(v)
    else wedges.set(remap[v], [v])
  }
  return { prim, pos, raw, indices, weldPos, first, wedges }
}

/** Point each kept corner at the exported vertex whose normal best matches its triangle. */
function restoreWedges(src, simplified) {
  const normals = src.prim.getAttribute('NORMAL')?.getArray()
  if (!normals) return simplified
  const { pos, wedges } = src
  const out = Uint32Array.from(simplified)
  for (let i = 0; i < out.length; i += 3) {
    const a = out[i] * 3, b = out[i + 1] * 3, c = out[i + 2] * 3
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2]
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2]
    const fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx
    for (let k = 0; k < 3; k++) {
      const list = wedges.get(out[i + k])
      if (!list || list.length < 2) continue
      let best = list[0], bestDot = -Infinity
      for (const w of list) {
        const d = normals[w * 3] * fx + normals[w * 3 + 1] * fy + normals[w * 3 + 2] * fz
        if (d > bestDot) { bestDot = d; best = w }
      }
      out[i + k] = best
    }
  }
  return out
}

/** Keep only the vertices a simplified index list uses; remap indices and every attribute. */
function compact(doc, src, simplified) {
  const remap = new Map()
  const order = []
  const out = new Uint32Array(simplified.length)
  for (let i = 0; i < simplified.length; i++) {
    let n = remap.get(simplified[i])
    if (n === undefined) {
      n = order.length
      remap.set(simplified[i], n)
      order.push(simplified[i])
    }
    out[i] = n
  }
  const dst = doc.createPrimitive().setMode(src.prim.getMode()).setMaterial(src.prim.getMaterial())
  const count = src.pos.length / 3
  for (const semantic of src.prim.listSemantics()) {
    const acc = src.prim.getAttribute(semantic)
    if (acc.getCount() !== count) continue
    const size = acc.getElementSize()
    const from = acc.getArray()
    const arr = new from.constructor(order.length * size)
    order.forEach((v, i) => arr.set(from.subarray(v * size, v * size + size), i * size))
    dst.setAttribute(semantic, doc.createAccessor().setType(acc.getType()).setArray(arr).setNormalized(acc.getNormalized()))
  }
  dst.setIndices(doc.createAccessor().setType('SCALAR').setArray(out))
  return dst
}

/**
 * Add `<family>.lod1` and `.lod2` (interior families: `.lod1` only) to a GLB.
 * Returns `{ glb, report }`; report is `[{ level, triangles, budget, error }]`.
 * A level that no error step up to `maxError` brings under budget fails with
 * `LOD_BUDGET_UNREACHED` and, when a machine is given, sends it `Fail`.
 */
export async function buildLods(glb, family, style, machine) {
  await MeshoptSimplifier.ready
  const budgets = style.budgets[family.category]
  if (!budgets) throw new KitError('BAD_ARGUMENT', { category: family.category })
  const { startError, errorStep, maxError, lockBorder } = style.lod
  const io = new NodeIO()
  const doc = await io.readBinary(glb)
  const lod0 = doc.getRoot().listNodes().find((n) => n.getName() === `${family.id}.lod0`)
  if (!lod0?.getMesh()) throw new KitError('BAD_ARGUMENT', { family: family.id, missing: `${family.id}.lod0` })
  const prims = lod0.getMesh().listPrimitives().map(readPrim)
  const areas = prims.map((p) => area(p.indices, p.weldPos))
  const totalArea = areas.reduce((a, b) => a + b, 0) || 1
  const flags = lockBorder ? ['LockBorder'] : []
  // errors are relative to the extent of the whole mesh (R022.1), the simplifier's are relative to the
  // primitive it is given: scale the step so one error is the same distance in every primitive
  const scales = prims.map((p) => MeshoptSimplifier.getScale(p.weldPos, 3) || 1)
  const boxLo = [Infinity, Infinity, Infinity], boxHi = [-Infinity, -Infinity, -Infinity]
  for (const p of prims) {
    for (let v = 0; v < p.weldPos.length; v += 3) {
      for (let a = 0; a < 3; a++) {
        boxLo[a] = Math.min(boxLo[a], p.weldPos[v + a])
        boxHi[a] = Math.max(boxHi[a], p.weldPos[v + a])
      }
    }
  }
  const extent = Math.max(boxHi[0] - boxLo[0], boxHi[1] - boxLo[1], boxHi[2] - boxLo[2]) || 1
  const report = []
  let previous = prims.reduce((n, p) => n + p.raw.length / 3, 0)
  for (let level = 1; level < budgets.length; level++) {
    const budget = budgets[level]
    // a level falls below the one before it whenever the error bound lets the simplifier do so;
    // `want` is that goal, `budget` the hard cap
    const want = Math.min(budget, previous - 1)
    // `scale` shrinks every primitive's area share; 1 is the plain share of the budget
    const attempt = (error, scale) => {
      const outs = prims.map((p, i) => {
        const target = Math.max(3, Math.floor((scale * want * areas[i]) / totalArea) * 3)
        if (p.indices.length <= target) return p.raw
        const [kept] = MeshoptSimplifier.simplify(p.indices, p.weldPos, 3, target, Math.min(1, (error * extent) / scales[i]), flags)
        return restoreWedges(p, kept.map((v) => p.first[v]))
      })
      return { outs, triangles: outs.reduce((a, o) => a + o.length / 3, 0), error }
    }
    // The area shares can leave a part above its share while others sit far below theirs. When the
    // plain shares miss `want` at an error, shrink the shares by bisection to the largest scale
    // that meets it; only when even the smallest shares miss does the error step up.
    const solve = (error) => {
      let best = attempt(error, 1)
      if (best.triangles <= want) return best
      const floor = attempt(error, 0)
      if (floor.triangles > want) return floor
      best = floor
      let lo = 0, hi = 1
      for (let n = 0; n < 7; n++) {
        const mid = (lo + hi) / 2
        const tried = attempt(error, mid)
        if (tried.triangles <= want) { best = tried; lo = mid } else hi = mid
      }
      return best
    }
    let chosen = null
    const steps = Math.round((maxError - startError) / errorStep)
    for (let k = 0; k <= steps; k++) {
      const error = Math.round((startError + k * errorStep) * 1e6) / 1e6
      chosen = solve(error)
      if (chosen.triangles <= want) break
      if (k === steps) {
        if (chosen.triangles <= budget) break // already at the simplifier floor within the bound
        const detail = { family: family.id, lod: level, triangles: chosen.triangles, budget, error }
        machine?.send('Fail', { code: 'LOD_BUDGET_UNREACHED', ...detail })
        throw new KitError('LOD_BUDGET_UNREACHED', detail)
      }
    }
    const mesh = doc.createMesh(`${family.id}.lod${level}`)
    // a part the error bound lets the simplifier remove entirely leaves no primitive
    const kept = prims.map((p, i) => ({ p, out: chosen.outs[i] })).filter((x) => x.out.length > 0)
    for (const x of kept) mesh.addPrimitive(compact(doc, x.p, x.out))
    const node = doc.createNode(`${family.id}.lod${level}`).setMesh(mesh)
    node.setTranslation(lod0.getTranslation()).setRotation(lod0.getRotation()).setScale(lod0.getScale())
    for (const parent of lod0.listParents()) if (parent.propertyType === 'Scene') parent.addChild(node)
    for (const parent of lod0.listParents()) if (parent.propertyType === 'Node') parent.addChild(node)
    report.push({ level, triangles: chosen.triangles, budget, error: chosen.error, ...(chosen.triangles >= previous ? { floor: true } : {}) })
    previous = chosen.triangles
  }
  const distances = style.lodDistancesM[family.category]
  if (distances) doc.getRoot().setExtras({ ...doc.getRoot().getExtras(), lodDistancesM: distances })
  return { glb: await io.writeBinary(doc), report }
}

/** The LOD0 node's POSITION bounds `[[min], [max]]` and triangle count as `triangles: [n]`. */
export async function lod0Info(glb, familyId) {
  const doc = await new NodeIO().readBinary(glb)
  const node = doc.getRoot().listNodes().find((n) => n.getName() === `${familyId}.lod0`)
  const lo = [Infinity, Infinity, Infinity]
  const hi = [-Infinity, -Infinity, -Infinity]
  let triangles = 0
  for (const prim of node?.getMesh()?.listPrimitives() ?? []) {
    const acc = prim.getAttribute('POSITION')
    lo.forEach((_, i) => (lo[i] = Math.min(lo[i], acc.getMin([])[i])))
    hi.forEach((_, i) => (hi[i] = Math.max(hi[i], acc.getMax([])[i])))
    triangles += (prim.getIndices()?.getCount() ?? acc.getCount()) / 3
  }
  return { bounds: [lo, hi], triangles: [triangles] }
}
