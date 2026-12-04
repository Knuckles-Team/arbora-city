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

/** Read a primitive as plain arrays. */
function readPrim(prim) {
  const pos = prim.getAttribute('POSITION').getArray()
  const idxAcc = prim.getIndices()
  const indices = idxAcc ? Uint32Array.from(idxAcc.getArray()) : Uint32Array.from({ length: pos.length / 3 }, (_, i) => i)
  return { prim, pos, indices }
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
  const areas = prims.map((p) => area(p.indices, p.pos))
  const totalArea = areas.reduce((a, b) => a + b, 0) || 1
  const flags = lockBorder ? ['LockBorder'] : []
  const report = []
  for (let level = 1; level < budgets.length; level++) {
    const budget = budgets[level]
    let chosen = null
    const steps = Math.round((maxError - startError) / errorStep)
    for (let k = 0; k <= steps; k++) {
      const error = Math.round((startError + k * errorStep) * 1e6) / 1e6
      const outs = prims.map((p, i) => {
        const target = Math.max(3, Math.floor((budget * areas[i]) / totalArea) * 3)
        if (p.indices.length <= target) return p.indices
        return MeshoptSimplifier.simplify(p.indices, p.pos, 3, target, error, flags)[0]
      })
      const triangles = outs.reduce((a, o) => a + o.length / 3, 0)
      chosen = { outs, triangles, error }
      if (triangles <= budget) break
      if (k === steps) {
        const detail = { family: family.id, lod: level, triangles, budget, error }
        machine?.send('Fail', { code: 'LOD_BUDGET_UNREACHED', ...detail })
        throw new KitError('LOD_BUDGET_UNREACHED', detail)
      }
    }
    const mesh = doc.createMesh(`${family.id}.lod${level}`)
    prims.forEach((p, i) => mesh.addPrimitive(compact(doc, p, chosen.outs[i])))
    const node = doc.createNode(`${family.id}.lod${level}`).setMesh(mesh)
    node.setTranslation(lod0.getTranslation()).setRotation(lod0.getRotation()).setScale(lod0.getScale())
    for (const parent of lod0.listParents()) if (parent.propertyType === 'Scene') parent.addChild(node)
    for (const parent of lod0.listParents()) if (parent.propertyType === 'Node') parent.addChild(node)
    report.push({ level, triangles: chosen.triangles, budget, error: chosen.error })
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
