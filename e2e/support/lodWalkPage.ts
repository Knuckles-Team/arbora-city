/**
 * @file lodWalkPage.ts
 * @description The page side of the LOD walk proof (CITY-RENDER-R008.5): the embed page at
 * seed 42 hosts the walk — the camera starts 10 m from a street of five LOD buildings, walks
 * along it, retreats to 800 m and comes back, one 2 m sample per step. The landed LOD modules
 * (R008.1 define, R008.2 switch, R008.3 fade) drive every step: `switchLOD` reads each
 * building's level from the camera distance, a level change starts the 250 ms cross-fade, and
 * across each change the camera is held while the fade steps, capturing a frame per step — the
 * frames between levels are compared pair by pair. The walk returns the measured numbers: each
 * building's level sequence, the triangle count at 10 m and at 800 m, the frame pairs compared
 * and the worst pair's differing fraction. The proof drives the same seams the production
 * caller chain (`renderFrame` -> `switchLod`) will consume — the modules the wiring rows land on.
 */
// spec: CITY-RENDER-R008.5
import * as THREE from 'three'
import { defineStandardLOD, getLodClass, registerLodClass } from '../../src/game/rendering/lod/define'
import { lodDistances, setLODDistances } from '../../src/game/rendering/lod/distances'
import { resetLODState, switchLOD } from '../../src/game/rendering/lod/switch'
import { DEFAULT_FADE_MS, clearFades, fadeLod, getLODFadeOpacity, isFading, updateLODFades } from '../../src/game/rendering/lod/fade'

/** The walk's fixed numbers: the 2 m sample, the fade's 20 sub-steps, the 0.1 pixel threshold. */
const STEP_M = 2
const FADE_STEPS = 20
const SIZE = 256
/** The per-pixel threshold of the suite's comparator (0.1, as in R001.4), on the 0–255 channel delta. */
const PIXEL_THRESHOLD = 0.1 * 255

/** The street: five buildings along x at z = 0, the camera path at z = 10 and the retreat at x = 320. */
const BUILDING_XS = [-300, -150, 0, 150, 300]
const PATH_START = { x: -320, z: 10 }
const PATH_EAST = { x: 320, z: 10 }
const PATH_FAR = { x: 320, z: 800 }

/** The four level meshes: a segmented box thinned to a plane, with a closing ramp of colours. */
const LEVEL_COLORS = [0x5a4632, 0x6e5a42, 0x82705a, 0x968672]

const levelGeometry = (level: number): THREE.BufferGeometry => {
  if (level === 0) return new THREE.BoxGeometry(12, 18, 12, 7, 7, 7)
  if (level === 1) return new THREE.BoxGeometry(12, 18, 12, 3, 3, 3)
  if (level === 2) return new THREE.BoxGeometry(12, 18, 12, 2, 2, 2)
  return new THREE.PlaneGeometry(12, 18)
}

interface WalkBuilding {
  id: string
  pos: THREE.Vector3
  /** The four level meshes, only the active one drawn outside a fade. */
  meshes: THREE.Mesh[]
  /** The recorded level sequence: the level at the first sample, then every change. */
  levels: number[]
  level: number
  from: number
  to: number
}

export interface LodWalkRun {
  buildings: { id: string; levels: number[] }[]
  trianglesAt10m: number
  trianglesAt800m: number
  framePairs: number
  worstFrameDiff: number
  samples: number
}

/** The differing fraction of two frames: the pixels whose largest channel delta passes the threshold. */
function diffFraction(a: Uint8Array, b: Uint8Array): number {
  let n = 0
  for (let i = 0; i < a.length; i += 4) {
    const dr = Math.abs(a[i] - b[i])
    const dg = Math.abs(a[i + 1] - b[i + 1])
    const db = Math.abs(a[i + 2] - b[i + 2])
    if (dr > PIXEL_THRESHOLD || dg > PIXEL_THRESHOLD || db > PIXEL_THRESHOLD) n++
  }
  return n / (a.length / 4)
}

/** One leg of the walk: the sample positions from `from` to `to`, `to` included, at STEP_M. */
function leg(from: { x: number; z: number }, to: { x: number; z: number }): { x: number; z: number }[] {
  const steps = Math.round(Math.hypot(to.x - from.x, to.z - from.z) / STEP_M)
  const out: { x: number; z: number }[] = []
  for (let s = 1; s <= steps; s++) {
    out.push({ x: from.x + ((to.x - from.x) * s) / steps, z: from.z + ((to.z - from.z) * s) / steps })
  }
  return out
}

export async function runLodWalk(): Promise<LodWalkRun> {
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false })
  renderer.setPixelRatio(1)
  renderer.setSize(SIZE, SIZE, false)
  renderer.setClearColor(0x87b7d9)
  const gl = renderer.getContext()

  // The street: the class of R008.1 (guarded, as the chunk wiring guards it), the standard four
  // levels per building, and the building class distances of R008.1 bridged to the per-object seam.
  if (!getLodClass('building')) registerLodClass('building')
  const distances = lodDistances('building')
  resetLODState()
  clearFades()
  const scene = new THREE.Scene()
  const buildings: WalkBuilding[] = BUILDING_XS.map((x, i) => {
    const id = `lodwalk-b${i}`
    defineStandardLOD(id)
    setLODDistances(id, distances[0], distances[1], distances[2])
    const pos = new THREE.Vector3(x, 9, 0)
    const meshes = [0, 1, 2, 3].map((level) => {
      // depthWrite off: the two meshes of a cross-fade blend in draw order, never fighting the
      // depth buffer for the same pixels (the pair sits metres apart, the camera sees it from
      // hundreds — depth precision alone would flicker the blend).
      const mesh = new THREE.Mesh(levelGeometry(level), new THREE.MeshBasicMaterial({ color: LEVEL_COLORS[level], transparent: true, depthWrite: false }))
      mesh.position.set(x, 9, level === 3 ? 6.2 : 0)
      // The count is the level's, never the frustum's: every mesh is always considered.
      mesh.frustumCulled = false
      mesh.visible = false
      scene.add(mesh)
      return mesh
    })
    return { id, pos, meshes, levels: [], level: -1, from: -1, to: -1 }
  })

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 2000)
  const applyOpacities = (): void => {
    for (const b of buildings) {
      const fading = isFading(b.id)
      const g = fading ? getLODFadeOpacity(b.id) : 1
      for (let l = 0; l < 4; l++) {
        const mesh = b.meshes[l]
        const material = mesh.material as THREE.MeshBasicMaterial
        if (fading) {
          mesh.visible = l === b.from || l === b.to
          material.opacity = l === b.from ? g : l === b.to ? 1 - g : 1
        } else {
          mesh.visible = l === b.level
          material.opacity = 1
        }
      }
    }
  }
  // A frame: render, then read the live buffer in the same task (the frameDigest pattern).
  const grab = (): Uint8Array => {
    renderer.render(scene, camera)
    const buf = new Uint8Array(SIZE * SIZE * 4)
    gl.readPixels(0, 0, SIZE, SIZE, gl.RGBA, gl.UNSIGNED_BYTE, buf)
    return buf
  }
  const place = (p: { x: number; z: number }): void => {
    camera.position.set(p.x, 1.6, p.z)
    camera.lookAt(p.x, 1.6, 0)
    camera.updateMatrixWorld()
  }

  // The first sample sets every building's level (no fade: the first sight of an object).
  place(PATH_START)
  for (const b of buildings) {
    b.level = switchLOD(b.id, camera.position.distanceTo(b.pos)).activeLevel
    b.levels.push(b.level)
  }
  applyOpacities()
  renderer.render(scene, camera)
  const trianglesAt10m = renderer.info.render.triangles

  let framePairs = 0
  let worstFrameDiff = 0
  let samples = 0
  let trianglesAt800m = 0
  const legs = [
    leg(PATH_START, PATH_EAST),
    leg(PATH_EAST, PATH_FAR),
    leg(PATH_FAR, PATH_EAST),
    leg(PATH_EAST, PATH_START),
  ]
  legs.forEach((positions, legIndex) => {
    for (const p of positions) {
      samples++
      place(p)
      const changes: WalkBuilding[] = []
      for (const b of buildings) {
        const state = switchLOD(b.id, camera.position.distanceTo(b.pos))
        if (state.activeLevel !== b.level) {
          b.from = b.level
          b.to = state.activeLevel
          b.level = state.activeLevel
          b.levels.push(state.activeLevel)
          fadeLod(b.id, DEFAULT_FADE_MS)
          changes.push(b)
        }
      }
      if (changes.length > 0) {
        // Across the change the camera is held while the 250 ms fade steps: the frames between
        // the levels, one per sub-step, compared pair by pair.
        applyOpacities()
        let prev = grab()
        for (let s = 0; s < FADE_STEPS; s++) {
          updateLODFades(DEFAULT_FADE_MS / FADE_STEPS)
          applyOpacities()
          const cur = grab()
          const fraction = diffFraction(prev, cur)
          framePairs++
          if (fraction > worstFrameDiff) worstFrameDiff = fraction
          prev = cur
        }
        applyOpacities()
      }
      if (legIndex === 1 && p === positions[positions.length - 1]) {
        // The 800 m measure: the camera held at the far end, every fade settled.
        applyOpacities()
        renderer.render(scene, camera)
        trianglesAt800m = renderer.info.render.triangles
      }
    }
  })

  return {
    buildings: buildings.map((b) => ({ id: b.id, levels: b.levels })),
    trianglesAt10m,
    trianglesAt800m,
    framePairs,
    worstFrameDiff,
    samples,
  }
}