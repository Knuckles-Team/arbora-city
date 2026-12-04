/**
 * @file planetPage.ts
 * @description The page side of the planet terrain golden render (the node material of CITY-RENDER-R001.2): it draws the
 * spherical terrain from fixed views on the chosen backend and returns PNG bytes as base64.
 */
// spec: CITY-RENDER-R001.2
import * as THREE from 'three'
import { WebGPURenderer } from 'three/webgpu'
import { createSphericalTerrain } from '../../src/engine/planet/spherical-terrain'

export type PlanetBackend = 'webgl2' | 'webgpu'
/** The four fixed views of the golden render. */
export const PLANET_VIEWS: PlanetView[] = [
  { id: 'starter-day', radii: 2.6, native: false, sun: [0.5, 0.3, 1] },
  { id: 'starter-night-settlement', radii: 1.5, native: false, sun: [-0.5, -0.3, -1], settlement: [0.28, 0.19, 0.94] },
  { id: 'native-day-water', radii: 2.0, native: true, sun: [0.6, 0.4, 1], waterSeconds: 3 },
  { id: 'native-orbit-clouds', radii: 3.4, native: true, sun: [1, 0.1, 0.5] },
]

export interface PlanetView {
  id: string
  /** Camera distance in planet radii. */
  radii: number
  native: boolean
  /** Sun direction (toward the sun) in body space. */
  sun: number[]
  settlement?: number[]
  waterSeconds?: number
}

const RADIUS_M = 600_000
const SIZE = 512

export async function createPlanetPage(backend: PlanetBackend) {
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const renderer = new WebGPURenderer({ canvas, antialias: false, forceWebGL: backend === 'webgl2' })
  await renderer.init()
  renderer.setPixelRatio(1)
  renderer.setSize(SIZE, SIZE, false)
  renderer.setClearColor(0x09141f)
  const actual = (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'webgpu' : 'webgl2'
  const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 100)
  return {
    actualBackend: actual,
    async render(view: PlanetView): Promise<string> {
      const terrain = createSphericalTerrain(RADIUS_M, 0.7, undefined, view.native)
      const scene = new THREE.Scene()
      scene.add(terrain.group, new THREE.HemisphereLight(0xe8f1ff, 0x829089, 2.1))
      const sunLight = new THREE.DirectionalLight(0xffe5bd, 2.1)
      sunLight.position.set(...(view.sun as [number, number, number])).normalize()
      scene.add(sunLight)
      const scale = 1e-6
      const eye = new THREE.Vector3(0.3, 0.2, 1).normalize().multiplyScalar(RADIUS_M * view.radii)
      camera.position.copy(eye).multiplyScalar(scale)
      camera.lookAt(0, 0, 0)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      const projectionPixels = SIZE / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))
      for (let i = 0; i < 6; i++) terrain.update(eye, new THREE.Vector3(), scale, projectionPixels)
      terrain.setLighting(new THREE.Vector3(...view.sun).normalize(), view.settlement ? new THREE.Vector3(...view.settlement).multiplyScalar(RADIUS_M) : undefined, 4000, eye)
      terrain.setWaterTime(view.waterSeconds ?? 0, 100)
      renderer.render(scene, camera)
      const url = canvas.toDataURL('image/png').split(',')[1]
      terrain.dispose()
      return url
    },
  }
}
