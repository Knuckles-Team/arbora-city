/**
 * @file staticBatches.ts
 * @description CITY-PERF-R016.3: static city geometry that shares a material draws through one `THREE.BatchedMesh`
 * instead of one mesh per piece. Identity is kept: every part is an instance with its own matrix, its own colour, and
 * an id the caller maps back to the house, shelter or building it belongs to.
 */
// spec: CITY-PERF-R016.3
import * as THREE from 'three'

/** One part to batch: its geometry, where it stands, and the colour its instance multiplies the material by. */
export interface BatchPart {
  geometry: THREE.BufferGeometry
  matrix: THREE.Matrix4
  color: THREE.ColorRepresentation
  /** The id of the thing the part belongs to (a house index, a building id); read back through `ownerOf`. */
  owner: number | string
}

/** A batched mesh and the table from its instances to the things they belong to. */
export interface PartBatch {
  mesh: THREE.BatchedMesh
  /** The owner of an instance id. */
  ownerOf(instanceId: number): number | string
  /** The instance ids of one owner, in the order its parts were given. */
  instancesOf(owner: number | string): readonly number[]
}

/**
 * Batch `parts` into one `BatchedMesh` that draws with `material`. The mesh does not sort (its parts are opaque) and
 * casts and receives shadows as given.
 */
export function batchParts(parts: readonly BatchPart[], material: THREE.Material, options: { castShadow?: boolean; receiveShadow?: boolean } = {}): PartBatch {
  let vertices = 0
  let indices = 0
  for (const p of parts) {
    vertices += p.geometry.getAttribute('position').count
    indices += p.geometry.index?.count ?? 0
  }
  const mesh = new THREE.BatchedMesh(Math.max(1, parts.length), Math.max(1, vertices), Math.max(1, indices), material)
  mesh.sortObjects = false
  mesh.castShadow = options.castShadow ?? true
  mesh.receiveShadow = options.receiveShadow ?? true
  const owners: Array<number | string> = []
  const byOwner = new Map<number | string, number[]>()
  const geometryIds = new Map<THREE.BufferGeometry, number>()
  const color = new THREE.Color()
  for (const p of parts) {
    let geometryId = geometryIds.get(p.geometry)
    if (geometryId === undefined) {
      geometryId = mesh.addGeometry(p.geometry)
      geometryIds.set(p.geometry, geometryId)
    }
    const id = mesh.addInstance(geometryId)
    mesh.setMatrixAt(id, p.matrix)
    mesh.setColorAt(id, color.set(p.color))
    owners[id] = p.owner
    const list = byOwner.get(p.owner)
    if (list) list.push(id)
    else byOwner.set(p.owner, [id])
  }
  return { mesh, ownerOf: (id) => owners[id] as number | string, instancesOf: (owner) => byOwner.get(owner) ?? [] }
}

/**
 * The lit and unlit variants of a batch that share instances: a window's lit state is a material value, so a house
 * shows in the lit batch or the unlit one. `setLit` flips one owner between them.
 */
export interface LitPair {
  off: PartBatch
  on: PartBatch
  setLit(owner: number | string, lit: boolean): void
}

/** Two batches over the same parts, `off` with `materialOff` and `on` with `materialOn`, with every owner starting unlit. */
export function batchLitPair(parts: readonly BatchPart[], materialOff: THREE.Material, materialOn: THREE.Material): LitPair {
  const off = batchParts(parts, materialOff)
  const on = batchParts(parts, materialOn)
  for (const p of parts) for (const id of on.instancesOf(p.owner)) on.mesh.setVisibleAt(id, false)
  const lit = new Map<number | string, boolean>()
  return {
    off,
    on,
    setLit(owner, value) {
      if (lit.get(owner) === value) return
      lit.set(owner, value)
      for (const id of off.instancesOf(owner)) off.mesh.setVisibleAt(id, !value)
      for (const id of on.instancesOf(owner)) on.mesh.setVisibleAt(id, value)
    },
  }
}
