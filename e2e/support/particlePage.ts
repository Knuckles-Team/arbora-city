/**
 * @file particlePage.ts
 * @description The page side of the particle proofs (CITY-RENDER-R009.6, R011.2): one scene of heavy rain,
 * 30 spark bursts and 4 smoke columns, drawn either by the particle system of R009 through `renderParticles`
 * or by the catalog effects of the effect runtime through `createEffectTrial`. It returns the measured numbers.
 */
// spec: CITY-RENDER-R009.6
import * as THREE from 'three'
import { WebGPURenderer } from 'three/webgpu'
import { defineParticleType } from '../../src/game/rendering/particles/define'
import { createParticleSystem, type ParticleTier } from '../../src/game/rendering/particles/system'
import { createEffectTrial } from '../../src/engine/render/vfx/effectTrial'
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

export async function runEffects(sizePx: number, frames = SCENE.frames, runtimeBase = '/city-kit/upstream/effekseer'): Promise<Run & { effectDrawCalls: number }> {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = sizePx
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1)
  renderer.setSize(sizePx, sizePx, false)
  renderer.setClearColor(0x30343c)
  const gl = renderer.getContext()
  let counting = false
  let draws = 0
  for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'] as const) {
    const original = (gl[name] as (...a: unknown[]) => void).bind(gl)
    ;(gl as unknown as Record<string, unknown>)[name] = (...a: unknown[]) => {
      if (counting) draws++
      return original(...a)
    }
  }
  const ids = ['vfx.rain-splash', 'vfx.spark-burst', 'vfx.smoke-column']
  const trial = (await createEffectTrial(renderer, { search: '?vfx=effect-runtime', runtimeBase, effects: Object.fromEntries(ids.map((id) => [id, `/city-kit/vfx/${id}/${id}.efkefc`])) }))!
  const scene = new THREE.Scene()
  const cam = camera()
  const out: Run & { effectDrawCalls: number } = { backend: 'webgl2', frameMs: [], passMs: [], drawCalls: 0, peakLive: 0, types: 3, heapMiB: 0, effectDrawCalls: 0 }
  const rand = (i: number) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1
  for (let f = 0; f < frames; f++) {
    const t0 = performance.now()
    for (let e = 0; e < SCENE.rainEventsPerFrame; e++) trial.play('vfx.rain-splash', { x: (rand(f * 7 + e) - 0.5) * 20, y: 0, z: (rand(f * 11 + e * 3) - 0.5) * 20 })
    if (f < SCENE.sparkBursts * 2 && f % 2 === 0) trial.play('vfx.spark-burst', { x: (rand(f) - 0.5) * 8, y: 1, z: (rand(f + 99) - 0.5) * 8 })
    if (f % 180 === 0) for (let c = 0; c < SCENE.smokeColumns; c++) trial.play('vfx.smoke-column', { x: -6 + c * 4, y: 0.2, z: -2 })
    trial.update(1)
    const t1 = performance.now()
    renderer.render(scene, cam)
    counting = true
    draws = 0
    const d0 = performance.now()
    trial.draw(cam)
    const d1 = performance.now()
    counting = false
    sync(gl as WebGL2RenderingContext)
    const t2 = performance.now()
    const stats = trial.stats()
    // the effect pass is the plays and update plus the runtime's draw submission, by the wall clock
    out.passMs.push(t1 - t0 + (d1 - d0))
    out.frameMs.push(t2 - t0)
    out.peakLive = Math.max(out.peakLive, stats.alive)
    out.effectDrawCalls = Math.max(out.effectDrawCalls, draws)
    out.drawCalls = out.effectDrawCalls
    await new Promise((r) => requestAnimationFrame(r))
  }
  out.heapMiB = await heap()
  return out
}

/** Start the soak: the scene of `runEffects` replayed on every frame until `stop`. Heap numbers are read by the caller. */
export async function startSoak(sizePx: number, runtimeBase = '/city-kit/upstream/effekseer'): Promise<void> {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = sizePx
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false })
  renderer.setSize(sizePx, sizePx, false)
  const ids = ['vfx.rain-splash', 'vfx.spark-burst', 'vfx.smoke-column']
  const trial = (await createEffectTrial(renderer, { search: '?vfx=effect-runtime', runtimeBase, effects: Object.fromEntries(ids.map((id) => [id, `/city-kit/vfx/${id}/${id}.efkefc`])) }))!
  const scene = new THREE.Scene()
  const cam = camera()
  const state = { running: true, frames: 0 }
  ;(window as unknown as { __soak: typeof state }).__soak = state
  const tick = (): void => {
    if (!state.running) return
    const f = state.frames++
    for (let e = 0; e < SCENE.rainEventsPerFrame; e++) trial.play('vfx.rain-splash', { x: ((f * 7 + e * 3) % 20) - 10, y: 0, z: ((f * 11 + e) % 20) - 10 })
    if (f % 60 === 0) for (let b = 0; b < 15; b++) trial.play('vfx.spark-burst', { x: (b % 5) - 2, y: 1, z: Math.floor(b / 5) - 1 })
    if (f % 180 === 0) for (let c = 0; c < SCENE.smokeColumns; c++) trial.play('vfx.smoke-column', { x: -6 + c * 4, y: 0.2, z: -2 })
    trial.update(1)
    renderer.render(scene, cam)
    trial.draw(cam)
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

export function soakFrames(): number {
  return (window as unknown as { __soak: { frames: number } }).__soak.frames
}

export function heapMiB(): number {
  const perf = performance as unknown as { memory?: { usedJSHeapSize: number } }
  return (perf.memory?.usedJSHeapSize ?? 0) / (1024 * 1024)
}
