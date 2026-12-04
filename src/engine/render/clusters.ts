/**
 * @file clusters.ts
 * @description Meshlet cluster culling for large static families on the WebGPU backend (CITY-RENDER-R012). A compute pass
 * tests each meshlet's bounds sphere against the camera frustum and its cone against the view direction, and writes
 * the triangles of the surviving meshlets into an index buffer; the family is then drawn with indirect draws read
 * from that pass. The WebGL2 backend has no compute: `createClusterCuller` returns null and the LOD nodes of
 * CITY-KIT-R005 are drawn as before.
 */
// spec: CITY-RENDER-R012
import * as THREE from 'three'
import { IndirectStorageBufferAttribute, StorageBufferAttribute, type WebGPURenderer } from 'three/webgpu'
import {
  Fn, If, Loop, atomicAdd, atomicLoad, atomicStore, dot, instanceIndex, normalize, storage, uint, uniform, uniformArray, int,
} from 'three/tsl'
import type { Node } from 'three/webgpu'
import type { MeshletSidecar } from '../kit/meshlets'

/** `?clusters=1` turns the pass on until `e2e/clusters.browser.ts` has shown that it pays on the route. */
export const clustersOnByDefault = false
export const clustersEnabled = (search: string): boolean => {
  const value = new URLSearchParams(search).get('clusters')
  return value === null ? clustersOnByDefault : value === '1'
}

export class ClusterError extends Error {
  readonly code: 'CLUSTERS_SIDECAR_MISMATCH' | 'CLUSTERS_NO_MESHES'
  constructor(code: 'CLUSTERS_SIDECAR_MISMATCH' | 'CLUSTERS_NO_MESHES', message: string) {
    super(`${code}: ${message}`)
    this.code = code
  }
}

export interface ClusterCuller {
  /** The meshes that replace the family's LOD0 meshes while the pass runs, one per material. */
  readonly meshes: readonly THREE.Mesh[]
  /** Register the GPU buffers with the renderer; call once before the first `cull`. */
  prepare(camera: THREE.Camera): Promise<void>
  /** Test every meshlet against `camera` and rewrite the draws. Does nothing while the LOD0 node is hidden. */
  cull(camera: THREE.Camera): void
  /** Draw the family's own LOD0 meshes again (the pass is off). */
  bypass(): void
  /** The triangles the last `cull` left to draw and the family's LOD0 total (reads the draw arguments back). */
  stats(): Promise<{ visibleTriangles: number; totalTriangles: number }>
  dispose(): void
}

const DRAW_WORDS = 5

/**
 * Build the culler of one family. `lod0` is the node of the family's LOD0 (its child meshes are the primitives, in the
 * order the sidecar was built from) and `sidecar` the parsed `*.lod0.meshlets.bin`. Refuses
 * `CLUSTERS_SIDECAR_MISMATCH` when the sidecar does not index the node's vertices.
 */
export function createClusterCuller(renderer: WebGPURenderer, lod0: THREE.Object3D, sidecar: MeshletSidecar): ClusterCuller | null {
  if (!(renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend) return null
  const sources: THREE.Mesh[] = []
  lod0.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) sources.push(child as THREE.Mesh)
  })
  if (sources.length === 0) throw new ClusterError('CLUSTERS_NO_MESHES', 'the LOD0 node has no mesh')

  const bases: number[] = []
  const regions: number[] = []
  let vertices = 0
  let indices = 0
  for (const mesh of sources) {
    const index = mesh.geometry.index
    if (!index) throw new ClusterError('CLUSTERS_SIDECAR_MISMATCH', 'a primitive has no index')
    bases.push(vertices)
    regions.push(indices)
    vertices += mesh.geometry.getAttribute('position').count
    indices += index.count
  }
  bases.push(vertices)
  let top = 0
  for (const v of sidecar.vertices) if (v > top) top = v
  let totalTriangles = 0
  for (let m = 0; m < sidecar.count; m++) totalTriangles += sidecar.meshlets[m * 4 + 3]
  if (top >= vertices || totalTriangles * 3 !== indices) {
    throw new ClusterError('CLUSTERS_SIDECAR_MISMATCH', `sidecar has ${totalTriangles} triangles over ${top + 1} vertices, the node ${indices / 3} over ${vertices}`)
  }

  const primitives = sources.length
  const count = sidecar.count
  const asStorage = <T extends Uint32Array | Float32Array>(array: T, size: number): StorageBufferAttribute => new StorageBufferAttribute(array, size)
  // three vec4 per meshlet in one buffer (centre and radius, cone apex and cutoff, cone axis): a compute stage may
  // bind only 8 storage buffers on a default device
  const bounds = new Float32Array(count * 12)
  sidecar.bounds.forEach((b, i) => bounds.set([...b.center, b.radius, ...b.coneApex, b.coneCutoff, ...b.coneAxis, 0], i * 12))

  const infoNode = storage(asStorage(sidecar.meshlets, 4), 'uvec4', count).toReadOnly()
  const vertexNode = storage(asStorage(sidecar.vertices, 1), 'uint', sidecar.vertices.length).toReadOnly()
  const triangleNode = storage(asStorage(Uint32Array.from(sidecar.triangles), 1), 'uint', sidecar.triangles.length).toReadOnly()
  const boundsNode = storage(asStorage(bounds, 4), 'vec4', count * 3).toReadOnly()
  // the vertex base of each primitive (and the end), then the first output index of each primitive's region
  const layoutNode = storage(asStorage(Uint32Array.from([...bases, ...regions]), 1), 'uint', bases.length + primitives).toReadOnly()
  const baseNode = { element: (k: Parameters<typeof layoutNode.element>[0]) => layoutNode.element(k) }
  const regionNode = { element: (k: Node<'uint'>) => layoutNode.element(k.add(primitives + 1)) }
  const counterAttribute = asStorage(new Uint32Array(primitives), 1)
  const counterNode = storage(counterAttribute, 'uint', primitives).toAtomic()
  const indexAttribute = asStorage(new Uint32Array(indices), 1)
  const outNode = storage(indexAttribute, 'uint', indices)
  const indirect = new IndirectStorageBufferAttribute(new Uint32Array(primitives * DRAW_WORDS), 1)
  const indirectNode = storage(indirect, 'uint', primitives * DRAW_WORDS)

  const planes = uniformArray(Array.from({ length: 6 }, () => new THREE.Vector4()), 'vec4')
  const eye = uniform(new THREE.Vector3())

  const cullPass = Fn(() => {
    const m = instanceIndex
    If(m.lessThan(uint(count)), () => {
      const sphere = boundsNode.element(m.mul(3))
      const visible = uint(1).toVar()
      Loop(6, ({ i }) => {
        const plane = planes.element(i) as unknown as Node<'vec4'>
        If(dot(plane.xyz, sphere.xyz).add(plane.w).lessThan(sphere.w.negate()), () => {
          visible.assign(0)
        })
      })
      const apex = boundsNode.element(m.mul(3).add(1))
      const axis = boundsNode.element(m.mul(3).add(2))
      If(dot(normalize(apex.xyz.sub(eye)), axis.xyz).greaterThanEqual(apex.w), () => {
        visible.assign(0)
      })
      If(visible.equal(1), () => {
        const info = infoNode.element(m)
        Loop(int(info.w), ({ i }) => {
          const at = info.y.add(uint(i).mul(3))
          const a = vertexNode.element(info.x.add(triangleNode.element(at)))
          const b = vertexNode.element(info.x.add(triangleNode.element(at.add(1))))
          const c = vertexNode.element(info.x.add(triangleNode.element(at.add(2))))
          const primitive = uint(0).toVar()
          Loop(primitives, ({ i: k }) => {
            If(a.greaterThanEqual(baseNode.element(k)), () => {
              primitive.assign(uint(k))
            })
          })
          const base = baseNode.element(primitive)
          const slot = regionNode.element(primitive).add(atomicAdd(counterNode.element(primitive), uint(3)))
          outNode.element(slot).assign(a.sub(base))
          outNode.element(slot.add(1)).assign(b.sub(base))
          outNode.element(slot.add(2)).assign(c.sub(base))
        })
      })
    })
  })().compute(count)

  // one thread per primitive: copy the counter into its draw arguments and start the next frame from zero
  const finishPass = Fn(() => {
    const p = instanceIndex
    If(p.lessThan(uint(primitives)), () => {
      const at = p.mul(DRAW_WORDS)
      indirectNode.element(at).assign(atomicLoad(counterNode.element(p)))
      indirectNode.element(at.add(1)).assign(1)
      indirectNode.element(at.add(2)).assign(regionNode.element(p))
      indirectNode.element(at.add(3)).assign(0)
      indirectNode.element(at.add(4)).assign(0)
      atomicStore(counterNode.element(p), uint(0))
    })
  })().compute(primitives)

  const meshes = sources.map((source, p) => {
    const geometry = new THREE.BufferGeometry()
    for (const name of Object.keys(source.geometry.attributes)) geometry.setAttribute(name, source.geometry.getAttribute(name))
    geometry.setIndex(indexAttribute)
    geometry.setIndirect(indirect, p * DRAW_WORDS * 4)
    const mesh = new THREE.Mesh(geometry, source.material)
    mesh.frustumCulled = false
    mesh.visible = false
    mesh.position.copy(source.position)
    mesh.quaternion.copy(source.quaternion)
    mesh.scale.copy(source.scale)
    ;(source.parent ?? lod0).add(mesh)
    return mesh
  })

  const frustum = new THREE.Frustum()
  const matrix = new THREE.Matrix4()
  const model = new THREE.Matrix4()
  const eyeLocal = new THREE.Vector3()
  const setFrame = (camera: THREE.Camera): void => {
    lod0.updateWorldMatrix(true, false)
    // the sidecar's bounds are in the family space: the space of the parent of the LOD node
    model.copy((lod0.parent ?? lod0).matrixWorld)
    camera.updateMatrixWorld()
    matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(model)
    frustum.setFromProjectionMatrix(matrix, renderer.coordinateSystem)
    for (let i = 0; i < 6; i++) {
      const plane = frustum.planes[i]
      ;(planes.array[i] as THREE.Vector4).set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant)
    }
    eyeLocal.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(model.clone().invert())
    eye.value.copy(eyeLocal)
  }
  const active = (): boolean => lod0.visible

  return {
    meshes,
    async prepare(camera) {
      // the index buffer must be created as an index buffer before a compute pass binds it as storage: draw the
      // family once into a 1 by 1 target, where the indirect arguments are still zero and nothing is drawn
      const holder = new THREE.Scene()
      for (const mesh of meshes) {
        const probe = new THREE.Mesh(mesh.geometry, mesh.material)
        probe.frustumCulled = false
        holder.add(probe)
      }
      const target = new THREE.RenderTarget(1, 1)
      const previous = renderer.getRenderTarget()
      renderer.setRenderTarget(target)
      await renderer.renderAsync(holder, camera)
      renderer.setRenderTarget(previous)
      target.dispose()
    },
    cull(camera) {
      const on = active()
      for (const [p, source] of sources.entries()) {
        source.visible = !on
        meshes[p].visible = on
      }
      if (!on) return
      setFrame(camera)
      renderer.compute([cullPass, finishPass])
    },
    bypass() {
      for (const [p, source] of sources.entries()) {
        source.visible = true
        meshes[p].visible = false
      }
    },
    async stats() {
      const data = new Uint32Array(await renderer.getArrayBufferAsync(indirect))
      let visible = 0
      for (let p = 0; p < primitives; p++) visible += data[p * DRAW_WORDS] / 3
      return { visibleTriangles: visible, totalTriangles }
    },
    dispose() {
      for (const mesh of meshes) {
        mesh.removeFromParent()
        mesh.geometry.dispose()
      }
    },
  }
}
