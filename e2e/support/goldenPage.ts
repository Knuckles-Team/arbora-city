/**
 * @file goldenPage.ts
 * @description The page side of the golden suite (CITY-KIT-R012, R022.7, R023.5, R023.6): it renders kit
 * families with the engine's own loader (`loadFamily`, meshopt and KTX2) at the `high` tier on WebGL2 or
 * WebGPU, and returns PNG bytes as base64. Imported into the page through the dev server.
 */
// spec: CITY-KIT-R012
import * as THREE from 'three'
import { WebGPURenderer } from 'three/webgpu'
import { createKitLoader, loadFamily } from '../../src/engine/kit/load'
import { kitStyle } from '../../src/engine/kit/style'
import { TIERS } from '../../src/engine/core/render3d/tiers'

export interface CameraSpec {
  id: string
  direction: number[]
  distanceRadii?: number
  distanceM?: number
  fovDeg: number
  eyeHeightM?: number
  sphereRadiusM?: number
}
export interface CameraFile {
  sizePx: number
  light: { direction: number[]; intensity: number; hemisphereIntensity: number }
  cameras: CameraSpec[]
  materialCamera: CameraSpec
}
export type Backend = 'webgl2' | 'webgpu'

type AnyRenderer = THREE.WebGLRenderer | WebGPURenderer

export interface Loaded {
  root: THREE.Group
  levels: Map<string, THREE.Object3D>
  lod: THREE.LOD
  sphere: THREE.Sphere
  box: THREE.Box3
}

export interface GoldenPage {
  backend: Backend
  /** The backend the renderer really runs on (`WebGPURenderer` falls back to WebGL2 when no adapter exists). */
  actualBackend: Backend
  /** Load one family from `/city-kit/<file>` and keep it for the renders that follow. */
  load(file: string, lodDistancesM?: number[]): Promise<{ levels: string[]; triangles: Record<string, number>; radius: number }>
  /** Render the loaded family from a camera of `cameras.json`, showing one LOD node (default `lod0`); base64 PNG. */
  render(cameraId: string, level?: string): Promise<string>
  /** Render a 1 m sphere carrying the material of the loaded family, from the material camera; base64 PNG. */
  ball(): Promise<string>
  /** Render the loaded family from `distanceM` away at the street height and say which node and triangles are visible. */
  atDistance(distanceM: number): Promise<{ visible: string[]; triangles: number }>
}

/** The kit's scene colours are style data: the sky and the sun. */
const sceneColor = (id: string): THREE.Color => new THREE.Color(kitStyle.sceneColors[id].hex)

const triangleCount = (o: THREE.Object3D): number => {
  let n = 0
  o.traverse((c) => {
    const mesh = c as THREE.Mesh
    if (mesh.isMesh) n += (mesh.geometry.index?.count ?? mesh.geometry.getAttribute('position').count) / 3
  })
  return n
}

const levelOf = (name: string): string => /\.(lod\d)$/.exec(name)?.[1] ?? ''

export async function createGoldenPage(base: string, backend: Backend, cameras: CameraFile, transcoderPath: string): Promise<GoldenPage> {
  const size = cameras.sizePx
  const tier = TIERS.high
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  document.body.append(canvas)
  let renderer: AnyRenderer
  if (backend === 'webgpu') {
    const gpu = new WebGPURenderer({ canvas, antialias: tier.passes.antialiasing })
    await gpu.init()
    renderer = gpu
  } else {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: tier.passes.antialiasing, preserveDrawingBuffer: true })
  }
  renderer.setPixelRatio(1)
  renderer.setSize(size, size, false)
  renderer.toneMapping = tier.passes.toneMapping ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  scene.background = sceneColor('sky-day')
  const sun = new THREE.DirectionalLight(sceneColor('sun-day'), cameras.light.intensity)
  sun.position.set(...(cameras.light.direction as [number, number, number])).multiplyScalar(50)
  scene.add(sun)
  scene.add(new THREE.HemisphereLight(sceneColor('sky-day'), sceneColor('terrain-grass'), cameras.light.hemisphereIntensity))
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: sceneColor('park'), roughness: 1 }))
  ground.position.y = -0.002
  scene.add(ground)

  const loader = createKitLoader({ renderer: renderer as THREE.WebGLRenderer, transcoderPath })
  let loaded: Loaded | undefined
  let current: THREE.Group | undefined

  const show = (level: string | null): void => {
    for (const [name, node] of loaded!.levels) node.visible = level === null || name === level
  }
  const draw = async (camera: THREE.PerspectiveCamera): Promise<string> => {
    if (backend === 'webgpu') await (renderer as WebGPURenderer).renderAsync(scene, camera)
    else renderer.render(scene, camera)
    const copy = document.createElement('canvas')
    copy.width = size
    copy.height = size
    copy.getContext('2d')!.drawImage(canvas, 0, 0)
    return copy.toDataURL('image/png').slice('data:image/png;base64,'.length)
  }
  const aim = (spec: CameraSpec, sphere: THREE.Sphere): THREE.PerspectiveCamera => {
    const cam = new THREE.PerspectiveCamera(spec.fovDeg, 1, 0.05, 2000)
    const dir = new THREE.Vector3(...(spec.direction as [number, number, number])).normalize()
    const distance = spec.distanceM ?? (spec.distanceRadii ?? 2.8) * sphere.radius
    cam.position.copy(sphere.center).addScaledVector(dir, distance)
    if (spec.eyeHeightM !== undefined) cam.position.y = spec.eyeHeightM
    cam.lookAt(sphere.center)
    cam.updateMatrixWorld()
    return cam
  }

  const actualBackend: Backend = backend === 'webgpu' && (renderer as WebGPURenderer).backend?.isWebGPUBackend ? 'webgpu' : 'webgl2'
  return {
    backend,
    actualBackend,
    async load(file, lodDistancesM = []) {
      if (current) scene.remove(current)
      const bytes = await (await fetch(`${base}/${file}`)).arrayBuffer()
      const gltf = await loadFamily(bytes, loader)
      const root = gltf.scene
      const levels = new Map<string, THREE.Object3D>()
      root.traverse((o) => {
        const name = (o.userData.name as string | undefined) ?? o.name
        if (/\.lod\d$/.test(name)) levels.set(levelOf(name), o)
      })
      const box = new THREE.Box3().setFromObject(levels.get('lod0') ?? root)
      const sphere = box.getBoundingSphere(new THREE.Sphere())
      // the engine switches the nodes of a family by distance: `THREE.LOD` over `lod0..lod2` at the catalog distances
      const lod = new THREE.LOD()
      lod.autoUpdate = false
      ;[...levels].sort(([a], [b]) => a.localeCompare(b)).forEach(([, node], i) => {
        node.removeFromParent()
        lod.addLevel(node, lodDistancesM[i] ?? 0)
      })
      root.add(lod)
      loaded = { root, levels, lod, sphere, box }
      current = root
      scene.add(root)
      const triangles: Record<string, number> = {}
      for (const [name, node] of levels) triangles[name] = triangleCount(node)
      return { levels: [...levels.keys()].sort(), triangles, radius: sphere.radius }
    },
    async render(cameraId, level = 'lod0') {
      const spec = cameras.cameras.find((c) => c.id === cameraId)
      if (!spec || !loaded) throw new Error(`GOLDEN_BAD_CAMERA: ${cameraId}`)
      show(level)
      return draw(aim(spec, loaded.sphere))
    },
    async ball() {
      if (!loaded) throw new Error('GOLDEN_NO_FAMILY')
      let material: THREE.Material | undefined
      loaded.root.traverse((o) => {
        const mesh = o as THREE.Mesh
        const m = mesh.isMesh ? (mesh.material as THREE.MeshStandardMaterial) : undefined
        if (m?.map && !material) material = m
      })
      if (!material) throw new Error('GOLDEN_NO_MATERIAL_MAPS')
      const spec = cameras.materialCamera
      // the ball has no baked occlusion: the catalog maps alone drive its look
      const ballMaterial = material.clone() as THREE.MeshStandardMaterial
      ballMaterial.vertexColors = false
      // a part's swatch factor tints its map; the ball shows the catalog material itself
      ballMaterial.color.setRGB(1, 1, 1)
      const ball = new THREE.Mesh(new THREE.SphereGeometry(spec.sphereRadiusM ?? 0.5, 64, 32), ballMaterial)
      ball.position.set(0, 0.5, 0)
      loaded.root.visible = false
      scene.add(ball)
      const out = await draw(aim(spec, new THREE.Sphere(ball.position.clone(), 0.5)))
      scene.remove(ball)
      loaded.root.visible = true
      return out
    },
    async atDistance(distanceM) {
      if (!loaded) throw new Error('GOLDEN_NO_FAMILY')
      const cam = new THREE.PerspectiveCamera(35, 1, 0.05, 4000)
      cam.position.set(loaded.sphere.center.x, 1.6, loaded.sphere.center.z - distanceM)
      cam.lookAt(loaded.sphere.center)
      cam.updateMatrixWorld()
      loaded.lod.update(cam)
      const shown = loaded.lod.levels.filter((l) => l.object.visible)
      await draw(cam)
      return { visible: shown.map((l) => levelOf((l.object.userData.name as string | undefined) ?? l.object.name)), triangles: shown.reduce((n, l) => n + triangleCount(l.object), 0) }
    },
  }
}
