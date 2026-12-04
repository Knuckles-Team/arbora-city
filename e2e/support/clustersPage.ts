/**
 * @file clustersPage.ts
 * @description The page side of the cluster culling proof (CITY-RENDER-R012): it loads one large family with the
 * engine's loader and its meshlet sidecar, walks a camera route from far to the street and around the building, and
 * reports the triangles drawn and the frame times with the pass and without it, on the chosen backend.
 */
// spec: CITY-RENDER-R012
import * as THREE from 'three'
import { createRenderer } from '../../src/engine/render/backend'
import { createClusterCuller, type ClusterCuller } from '../../src/engine/render/clusters'
import { createKitLoader, loadFamily } from '../../src/engine/kit/load'
import { readMeshletSidecar } from '../../src/engine/kit/meshlets'

export interface RouteResult {
  backend: 'webgpu' | 'webgl2'
  culler: boolean
  steps: { distanceM: number; level: string; visibleTriangles: number; expectedTriangles: number; frameMs: number[] }[]
}

const SIZE = 256

export async function createClustersPage(base: string, backend: 'webgpu' | 'webgl2', file: string, meshletFile: string, lodDistancesM: number[], transcoderPath: string) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  document.body.append(canvas)
  const renderer = await createRenderer(canvas, backend, { antialias: false })
  renderer.setPixelRatio(1)
  renderer.setSize(SIZE, SIZE, false)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x9fc4e8)
  scene.add(new THREE.HemisphereLight(0xe8f1ff, 0x829089, 2.1), new THREE.DirectionalLight(0xffe5bd, 2.4))

  const loader = createKitLoader({ renderer: renderer as never, transcoderPath })
  const gltf = await loadFamily(await (await fetch(`${base}/${file}`)).arrayBuffer(), loader)
  const levels = new Map<string, THREE.Object3D>()
  gltf.scene.traverse((o) => {
    const name = (o.userData.name as string | undefined) ?? o.name
    const level = /\.(lod\d)$/.exec(name)?.[1]
    if (level) levels.set(level, o)
  })
  const lod = new THREE.LOD()
  lod.autoUpdate = false
  ;[...levels].sort(([a], [b]) => a.localeCompare(b)).forEach(([, node], i) => {
    node.removeFromParent()
    lod.addLevel(node, lodDistancesM[i] ?? 0)
  })
  gltf.scene.add(lod)
  scene.add(gltf.scene)
  const box = new THREE.Box3().setFromObject(levels.get('lod0')!)
  const sphere = box.getBoundingSphere(new THREE.Sphere())
  const sidecar = readMeshletSidecar(await (await fetch(`${base}/${meshletFile}`)).arrayBuffer())
  const culler: ClusterCuller | null = createClusterCuller(renderer, levels.get('lod0')!, sidecar)
  if (culler) await culler.prepare(new THREE.PerspectiveCamera(35, 1, 0.05, 4000))

  // the CPU twin of the pass: the meshlets whose sphere meets the frustum and whose cone does not face away
  const family = levels.get('lod0')!.parent!
  const expected = (camera: THREE.PerspectiveCamera): number => {
    family.updateWorldMatrix(true, false)
    const frustum = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(family.matrixWorld))
    const eye = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld).applyMatrix4(family.matrixWorld.clone().invert())
    let n = 0
    sidecar.bounds.forEach((b, i) => {
      const center = new THREE.Vector3(...b.center)
      if (frustum.planes.some((p) => p.distanceToPoint(center) < -b.radius)) return
      const toApex = new THREE.Vector3(...b.coneApex).sub(eye).normalize()
      if (toApex.dot(new THREE.Vector3(...b.coneAxis)) >= b.coneCutoff) return
      n += sidecar.meshlets[i * 4 + 3]
    })
    return n
  }
  const triangles = (o: THREE.Object3D): number => {
    let n = 0
    o.traverse((c) => {
      const mesh = c as THREE.Mesh
      if (mesh.isMesh && mesh.visible && !culler?.meshes.includes(mesh)) n += (mesh.geometry.index?.count ?? 0) / 3
    })
    return n
  }

  return {
    hasCuller: culler !== null,
    backend: (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'webgpu' : 'webgl2',
    lodDistancesM,
    /** Walk the route; `withPass` false leaves the LOD nodes alone (the WebGL2 behaviour). */
    async route(withPass: boolean, distances: number[], azimuthsDeg: number[], frames: number): Promise<RouteResult> {
      const steps: RouteResult['steps'] = []
      for (const distanceM of distances) {
        for (const azimuth of azimuthsDeg) {
          const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 4000)
          const a = (azimuth * Math.PI) / 180
          camera.position.set(sphere.center.x + Math.sin(a) * distanceM, Math.min(1.6 + distanceM * 0.15, 60), sphere.center.z - Math.cos(a) * distanceM)
          camera.lookAt(sphere.center)
          camera.updateMatrixWorld()
          lod.update(camera)
          const shown = lod.levels.find((l) => l.object.visible)!
          const level = (/\.(lod\d)$/.exec(((shown.object.userData.name as string | undefined) ?? shown.object.name)) ?? [])[1] ?? ''
          if (!withPass) culler?.bypass()
          const frameMs: number[] = []
          let visibleTriangles = 0
          for (let f = 0; f < frames; f++) {
            const start = performance.now()
            if (withPass && culler) culler.cull(camera)
            await renderer.renderAsync(scene, camera)
            await (renderer.backend as { device?: GPUDevice }).device?.queue.onSubmittedWorkDone()
            frameMs.push(performance.now() - start)
          }
          if (withPass && culler && level === 'lod0') visibleTriangles = (await culler.stats()).visibleTriangles
          else visibleTriangles = triangles(shown.object)
          steps.push({ distanceM, level, visibleTriangles, expectedTriangles: expected(camera), frameMs })
        }
      }
      return { backend: this.backend as 'webgpu' | 'webgl2', culler: withPass && culler !== null, steps }
    },
  }
}
