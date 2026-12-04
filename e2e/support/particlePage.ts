/**
 * @file particlePage.ts
 * @description The page side of the particle proof (CITY-RENDER-R009.6): one scene of heavy rain, 30 spark bursts
 * and 4 smoke columns drawn by the particle system of R009 through `renderParticles`. It returns the measured numbers.
 */
// spec: CITY-RENDER-R009.6
import * as THREE from 'three'
import { WebGPURenderer } from 'three/webgpu'
import { defineParticleType } from '../../src/game/rendering/particles/define'
import { createParticleSystem, type ParticleTier } from '../../src/game/rendering/particles/system'
import { createParticleRenderer } from '../../src/engine/render/particles'

export const SCENE = { frames: 600, rainEventsPerFrame: 2, rainDropsPerEvent: 20, sparkBursts: 30, sparksPerBurst: 60, smokeColumns: 4, smokePerFramePerColumn: 3 }

export interface Run {
  backend: string
  frameMs: number[]
  /** Time in the effect or particle code alone: update plus upload plus draw submission, per frame. */
  passMs: number[]
  drawCalls: number
  peakLive: number
  types: number
  heapMiB: number
}

const camera = () => {
  const c = new THREE.PerspectiveCamera(40, 1, 0.1, 200)
  c.position.set(0, 4, 14)
  c.lookAt(0, 3, 0)
  c.updateMatrixWorld()
  c.matrixWorldInverse.copy(c.matrixWorld).invert()
  return c
}

const sync = (gl: WebGL2RenderingContext | null): void => {
  // a one pixel read waits for the software or hardware GPU to finish the frame
  if (gl) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
}

async function heap(): Promise<number> {
  const perf = performance as unknown as { memory?: { usedJSHeapSize: number } }
  return (perf.memory?.usedJSHeapSize ?? 0) / (1024 * 1024)
}

export async function runParticles(backend: 'webgl2' | 'webgpu', tier: ParticleTier, sizePx: number, frames = SCENE.frames): Promise<Run & { backendActual: string; typeCount: number }> {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = sizePx
  const renderer = new WebGPURenderer({ canvas, antialias: false, forceWebGL: backend === 'webgl2' })
  await renderer.init()
  renderer.setPixelRatio(1)
  renderer.setSize(sizePx, sizePx, false)
  renderer.setClearColor(0x30343c)
  const actual = (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'webgpu' : 'webgl2'
  defineParticleType({ id: 'rain', lifetime: 0.9, startSize: 0.08, endSize: 0.05, gravity: 14, startColor: { r: 0.6, g: 0.75, b: 1, a: 0.7 }, endColor: { r: 0.6, g: 0.75, b: 1, a: 0.3 }, velocityRange: { min: 1, max: 3 }, behavior: 1, onCollide: 'die' })
  defineParticleType({ id: 'spark', lifetime: 0.7, startSize: 0.12, endSize: 0.02, gravity: 9, startColor: { r: 1, g: 0.8, b: 0.4, a: 1 }, endColor: { r: 1, g: 0.4, b: 0.1, a: 1 }, velocityRange: { min: 2, max: 7 }, blending: 'additive', behavior: 2, onCollide: 'bounce' })
  defineParticleType({ id: 'smoke', lifetime: 3, startSize: 0.5, endSize: 2, gravity: -0.6, drag: 0.4, startColor: { r: 0.4, g: 0.4, b: 0.42, a: 0.6 }, endColor: { r: 0.6, g: 0.6, b: 0.62, a: 0 }, velocityRange: { min: 0.4, max: 1 }, behavior: 0 })
  const system = createParticleSystem(tier, 42)
  const view = createParticleRenderer(system)
  const scene = new THREE.Scene()
  scene.add(view.group)
  const cam = camera()
  const out: Run & { backendActual: string; typeCount: number } = { backend: actual, backendActual: actual, frameMs: [], passMs: [], drawCalls: 0, peakLive: 0, types: 3, typeCount: 3, heapMiB: 0 }
  const rand = (i: number) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1
  // the renderer's own draws (the clear) with nothing in the scene, so only particle draws are counted
  renderer.info.reset()
  renderer.render(new THREE.Scene(), cam)
  const baseline = renderer.info.render.drawCalls
  let calls = 0
  for (let f = 0; f < frames; f++) {
    const t0 = performance.now()
    for (let e = 0; e < SCENE.rainEventsPerFrame; e++) system.spawnParticles('rain', { x: (rand(f * 7 + e) - 0.5) * 20, y: 12, z: (rand(f * 11 + e * 3) - 0.5) * 20 }, SCENE.rainDropsPerEvent)
    if (f < SCENE.sparkBursts * 2 && f % 2 === 0) system.spawnParticles('spark', { x: (rand(f) - 0.5) * 8, y: 1, z: (rand(f + 99) - 0.5) * 8 }, SCENE.sparksPerBurst)
    for (let c = 0; c < SCENE.smokeColumns; c++) system.spawnParticles('smoke', { x: -6 + c * 4, y: 0.2, z: -2 }, SCENE.smokePerFramePerColumn)
    system.updateParticles(1 / 60, cam.position)
    const drawn = view.renderParticles(cam)
    const t1 = performance.now()
    renderer.info.reset()
    renderer.render(scene, cam)
    sync(null)
    const t2 = performance.now()
    out.passMs.push(t1 - t0)
    out.frameMs.push(t2 - t0)
    out.drawCalls = Math.max(out.drawCalls, drawn.drawCalls)
    out.peakLive = Math.max(out.peakLive, system.liveCount())
    calls = Math.max(calls, renderer.info.render.drawCalls - baseline)
    await new Promise((r) => requestAnimationFrame(r))
  }
  out.heapMiB = await heap()
  ;(out as unknown as Record<string, number>).rendererCalls = calls
  return out
}
