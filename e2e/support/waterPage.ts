/**
 * @file waterPage.ts
 * @description The page side of the water proof (CITY-PLANET-R002.6): the spherical terrain's native ocean seen
 * from 120 m above a patch of uniform depth, on the chosen backend, with the nearby-water effects of one
 * profile tier. It returns PNG bytes as base64.
 */
// spec: CITY-PLANET-R002.6
import * as THREE from 'three'
import { MeshBasicNodeMaterial, WebGPURenderer } from 'three/webgpu'
import { float, positionLocal, vec4 } from 'three/tsl'
import { createSphericalTerrain } from '../../src/engine/planet/spherical-terrain'
import { rippleAmplitudeNode, waterFeaturesFor, type WaterTier } from '../../src/engine/planet/surface-water'

export type WaterBackend = 'webgl2' | 'webgpu'
export const RADIUS_M = 600_000
export const SIZE = 512
export const HEIGHT_M = 120

export interface WaterShot {
  tier: WaterTier
  /** Sea floor depth in metres (positive). */
  depthM: number
  /** Unit direction to the star in the view's frame: x right, y up (toward the camera), z toward the viewer's back. */
  sun: [number, number, number]
  seconds: number
  /** Camera distance to the surface: within 1.8 km the nearby effects are on, beyond 6 km they are off. */
  distanceM?: number
  /** Splash at the point under the camera at second 0. */
  splash?: boolean
  /** Camera height above the surface (default 120 m). */
  heightM?: number
}

export async function createWaterPage(backend: WaterBackend) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const renderer = new WebGPURenderer({ canvas, antialias: false, forceWebGL: backend === 'webgl2' })
  await renderer.init()
  renderer.setPixelRatio(1)
  renderer.setSize(SIZE, SIZE, false)
  renderer.setClearColor(0x09141f)
  const actual = (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'webgpu' : 'webgl2'
  const scale = 1e-6
  const surface = new THREE.Vector3(0.3, 0.2, 1).normalize()
  // the frame of the view: `up` is the surface normal, `right` and `back` span the tangent plane
  const right = new THREE.Vector3(0, 1, 0).cross(surface).normalize()
  const back = new THREE.Vector3().crossVectors(right, surface).normalize()
  return {
    actualBackend: actual,
    /** The ripple amplitude the shader's function returns for each `[ageS, reachM]`, read back from a float target. */
    async amplitudes(points: [number, number][]): Promise<number[]> {
      const target = new THREE.RenderTarget(points.length, 1, { type: THREE.FloatType, format: THREE.RGBAFormat, depthBuffer: false })
      const ages = new Float32Array(points.map((p) => p[0]))
      const reaches = new Float32Array(points.map((p) => p[1]))
      const index = positionLocal.x.mul(0.5).add(0.5).mul(points.length).floor()
      const pick = (data: Float32Array) => {
        let node = float(data[0])
        for (let i = 1; i < data.length; i++) node = index.equal(i).select(float(data[i]), node)
        return node
      }
      const material = new MeshBasicNodeMaterial()
      material.colorNode = vec4(rippleAmplitudeNode(pick(ages), pick(reaches)), 0, 0, 1)
      material.toneMapped = false
      const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
      const scene = new THREE.Scene()
      scene.add(quad)
      renderer.setRenderTarget(target)
      renderer.render(scene, new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1))
      renderer.setRenderTarget(null)
      const data = (await renderer.readRenderTargetPixelsAsync(target, 0, 0, points.length, 1)) as Float32Array
      target.dispose()
      return points.map((_, i) => data[i * 4])
    },
    async render(shot: WaterShot): Promise<string> {
      const terrain = createSphericalTerrain(RADIUS_M, 0.7, () => -shot.depthM, true, waterFeaturesFor(shot.tier))
      const scene = new THREE.Scene()
      scene.add(terrain.group, new THREE.HemisphereLight(0xe8f1ff, 0x829089, 2.1))
      const height = shot.heightM ?? HEIGHT_M
      const eye = surface.clone().multiplyScalar(RADIUS_M + height)
      const camera = new THREE.PerspectiveCamera(40, 1, height * scale * 0.05, 100)
      camera.position.copy(eye).multiplyScalar(scale)
      camera.up.copy(back)
      camera.lookAt(surface.clone().multiplyScalar(RADIUS_M * scale))
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      const projectionPixels = SIZE / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))
      // refine until no tile is waiting to be built: a camera 120 m up needs the deepest level
      for (let i = 0; i < 80 && terrain.update(eye, new THREE.Vector3(), scale, projectionPixels); i++);
      terrain.update(eye, new THREE.Vector3(), scale, projectionPixels)
      const sun = right.clone().multiplyScalar(shot.sun[0]).addScaledVector(surface, shot.sun[1]).addScaledVector(back, shot.sun[2]).normalize()
      terrain.setLighting(sun, undefined, 0, eye)
      const sunLight = new THREE.DirectionalLight(0xffe5bd, 2.1)
      sunLight.position.copy(sun)
      scene.add(sunLight)
      if (shot.splash) {
        terrain.setWaterTime(0, shot.distanceM ?? HEIGHT_M)
        terrain.splash(surface)
      }
      terrain.setWaterTime(shot.seconds, shot.distanceM ?? HEIGHT_M)
      renderer.render(scene, camera)
      const url = canvas.toDataURL('image/png').split(',')[1]
      terrain.dispose()
      return url
    },
  }
}
