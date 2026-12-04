/**
 * @file meshlets.ts
 * @description Read the meshlet sidecar of a kit family (CITY-KIT-R022.3, R022.7): the layout written by
 * `kit/meshlets.mjs`. The cluster culling of CITY-RENDER-R012 consumes the result.
 */
// spec: CITY-KIT-R022.7

export interface MeshletBounds {
  readonly center: readonly [number, number, number]
  readonly radius: number
  readonly coneApex: readonly [number, number, number]
  readonly coneAxis: readonly [number, number, number]
  readonly coneCutoff: number
}
export interface MeshletSidecar {
  readonly count: number
  /** Per meshlet: first vertex index, first triangle byte, vertex count, triangle count. */
  readonly meshlets: Uint32Array
  readonly vertices: Uint32Array
  readonly triangles: Uint8Array
  readonly bounds: readonly MeshletBounds[]
}

/** Parse a sidecar; refuses `MESHLET_SIDECAR_BAD` for a wrong magic, version or length. */
export function readMeshletSidecar(bytes: ArrayBuffer): MeshletSidecar {
  const dv = new DataView(bytes)
  const magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3))
  if (magic !== 'AMSH' || dv.getUint32(4, true) !== 1) throw new Error('MESHLET_SIDECAR_BAD: magic or version')
  const count = dv.getUint32(8, true)
  const vertexCount = dv.getUint32(12, true)
  const triangleBytes = dv.getUint32(16, true)
  if (bytes.byteLength !== 20 + count * 16 + vertexCount * 4 + triangleBytes + count * 44) throw new Error('MESHLET_SIDECAR_BAD: length')
  const meshlets = new Uint32Array(count * 4)
  const vertices = new Uint32Array(vertexCount)
  let o = 20
  for (let i = 0; i < meshlets.length; i++, o += 4) meshlets[i] = dv.getUint32(o, true)
  for (let i = 0; i < vertexCount; i++, o += 4) vertices[i] = dv.getUint32(o, true)
  const triangles = new Uint8Array(bytes, o, triangleBytes).slice()
  o += triangleBytes
  const f = (): number => {
    const v = dv.getFloat32(o, true)
    o += 4
    return v
  }
  const bounds: MeshletBounds[] = []
  for (let i = 0; i < count; i++) {
    bounds.push({ center: [f(), f(), f()], radius: f(), coneApex: [f(), f(), f()], coneAxis: [f(), f(), f()], coneCutoff: f() })
  }
  return { count, meshlets, vertices, triangles, bounds }
}
