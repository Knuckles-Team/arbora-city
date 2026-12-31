/**
 * @file kitPage.ts
 * @description The page side of the kit proof (CITY-KIT-R030.5): a brick wall of catalog material with the
 * relief variant and its flat counterpart, on the real scene pipeline, driven by `renderFrame`. The page
 * grows the maps from the seeded brick recipe, so the preview is deterministic without a baked asset and
 * the same seed gives the same world. It returns PNG bytes as base64 and the measured frame times.
 */
// spec: CITY-KIT-R030.5
import * as THREE from 'three'
import { WebGPURenderer } from 'three/webgpu'
import { kitStyle } from '../../src/engine/kit/style'
import { createMaterials, type CatalogMaps } from '../../src/engine/render/materials'
import { createScenePipeline } from '../../src/engine/scene3d/pipeline'

export const SIZE = 512

/** The brick height field of the kit recipe: 1 on the brick faces, 0.3 in the mortar grooves. */
const brick = (u: number, v: number): number => {
  const row = Math.floor(v * 6)
  const stagger = row % 2 === 0 ? 0 : 0.25
  const bx = (((u + stagger) * 3) % 1 + 1) % 1
  const by = ((v * 6) % 1 + 1) % 1
  const mortar = bx < 0.06 || bx > 0.94 || by < 0.1 || by > 0.9
  return mortar ? 0.3 : 1
}

/** The four maps of the wall, grown from the seeded brick recipe at 128 px. */
function brickMaps(): CatalogMaps {
  const n = 128
  const albedo = new Uint8Array(n * n * 4)
  const normal = new Uint8Array(n * n * 4)
  const orm = new Uint8Array(n * n * 4)
  const height = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4
      const h = brick(x / n, y / n)
      // the brick faces read warm, the mortar cool
      albedo[i] = h > 0.5 ? 154 : 110
      albedo[i + 1] = h > 0.5 ? 95 : 103
      albedo[i + 2] = h > 0.5 ? 67 : 93
      albedo[i + 3] = 255
      normal[i] = 128
      normal[i + 1] = 128
      normal[i + 2] = 255
      normal[i + 3] = 255
      orm[i] = 255
      orm[i + 1] = 204
      orm[i + 2] = 0
      orm[i + 3] = 255
      const hv = Math.round(h * 255)
      height[i] = hv
      height[i + 1] = hv
      height[i + 2] = hv
      height[i + 3] = 255
    }
  }
  const tex = (data: Uint8Array, srgb: boolean): THREE.DataTexture => {
    const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat)
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
    t.needsUpdate = true
    return t
  }
  return { albedo: tex(albedo, true), normal: tex(normal, false), orm: tex(orm, false), height: tex(height, false) }
}

/** The wall: a 4 m by 3 m plane carrying the baked occlusion as `COLOR_0`, as every kit surface does. */
function wall(maps: CatalogMaps, relief: boolean, set: ReturnType<typeof createMaterials>): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(4, 3)
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3))
  const material = relief
    ? set.catalogMaterial('kit-brick-wall', { ...maps, reliefClass: 'brick' })
    : set.catalogMaterial('kit-flat-wall', { albedo: maps.albedo, normal: maps.normal, orm: maps.orm })
  const mesh = new THREE.Mesh(geo, material)
  mesh.position.set(0, 1.5, 0)
  return mesh
}

export type KitView = 'relief' | 'flat'

export interface KitShot {
  view: KitView
  camX: number
  camY: number
  camZ: number
  lookX: number
  lookY: number
}

export async function createKitPage() {
  const canvas = document.createElement('canvas')
  const container = document.createElement('div')
  container.style.width = `${SIZE}px`
  container.style.height = `${SIZE}px`
  document.body.appendChild(container)
  const renderer = new WebGPURenderer({ canvas, antialias: false })
  await renderer.init()
  renderer.setPixelRatio(1)
  renderer.setSize(SIZE, SIZE, false)
  renderer.setClearColor(0x09141f)
  container.appendChild(canvas)
  const actual = (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'webgpu' : 'webgl2'

  const pipeline = createScenePipeline(container, { createRenderer: () => renderer, initialTier: 'high' })
  const { scene, camera } = pipeline
  const maps = brickMaps()
  const set = createMaterials(kitStyle)
  const reliefWall = wall(maps, true, set)
  const flatWall = wall(maps, false, set)
  flatWall.visible = false
  scene.add(reliefWall, flatWall, new THREE.HemisphereLight(0xe8f1ff, 0x829089, 1.6))
  camera.position.set(0, 1.5, 3)
  camera.lookAt(0, 1.5, 0)
  camera.updateProjectionMatrix()

  function place(shot: KitShot): void {
    reliefWall.visible = shot.view === 'relief'
    flatWall.visible = shot.view === 'flat'
    camera.position.set(shot.camX, shot.camY, shot.camZ)
    camera.lookAt(shot.lookX, shot.lookY, 0)
    camera.updateMatrixWorld()
  }

  return {
    actualBackend: actual,
    /** One frame of the real pipeline at one camera position; the PNG of the frame as base64. */
    async render(shot: KitShot): Promise<string> {
      place(shot)
      pipeline.renderFrame()
      return canvas.toDataURL('image/png').split(',')[1]
    },
    /** The wall-clock ms of `frames` rendered frames; the canvas read forces each frame to complete. */
    async frameTimes(shot: KitShot, frames: number): Promise<number[]> {
      place(shot)
      const times: number[] = []
      for (let i = 0; i < frames; i++) {
        const t0 = performance.now()
        pipeline.renderFrame()
        canvas.toDataURL('image/png')
        times.push(performance.now() - t0)
      }
      return times
    },
    dispose(): void {
      pipeline.dispose()
      renderer.dispose()
      container.remove()
    },
  }
}
