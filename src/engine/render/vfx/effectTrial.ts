/**
 * @file effectTrial.ts
 * @description CITY-RENDER-R011.1 and R011.3: the flagged adapter that loads the pinned Effekseer web runtime,
 * plays catalog effects by our ids and draws them after the three.js scene. This file and
 * `scripts/fetch-effekseer.mjs` are the only code that touches the runtime. Without the flag, on WebGPU, or
 * when a load refuses, the particle system draws every effect and this adapter adds no fallback of its own.
 */
// spec: CITY-RENDER-R011.1
// spec: CITY-RENDER-R011.3
import type { Camera, WebGLRenderer } from 'three'

/** The query value that turns the trial on; no release build sets it. */
export const VFX_FLAG = 'effect-runtime'

export class EffectTrialError extends Error {
  readonly code: 'VFX_BACKEND_UNSUPPORTED' | 'KERNEL_UNAVAILABLE' | 'VFX_EFFECT_UNKNOWN'
  constructor(code: 'VFX_BACKEND_UNSUPPORTED' | 'KERNEL_UNAVAILABLE' | 'VFX_EFFECT_UNKNOWN', detail: string) {
    super(`${code}: ${detail}`)
    this.code = code
  }
}

/** The part of the runtime the adapter calls. */
export interface EffekseerRuntime {
  initRuntime(path: string, onload: () => void, onerror: () => void): void
  createContext(): EffekseerContext
}
export interface EffekseerEffect {
  isLoaded?: boolean
}
export interface EffekseerContext {
  init(gl: WebGL2RenderingContext, settings?: object): void
  loadEffect(path: string, scale?: number, onload?: () => void, onerror?: (reason: string, path: string) => void, redirect?: (path: string) => string): EffekseerEffect
  play(effect: EffekseerEffect, x: number, y: number, z: number): { setRotation(x: number, y: number, z: number): void }
  update(deltaFrames: number): void
  setProjectionMatrix(m: Float32Array): void
  setCameraMatrix(m: Float32Array): void
  draw(): void
  /** Instances still free in the pool, not the live ones. */
  getRestInstancesCount(): number
  getUpdateTime(): number
  getDrawTime(): number
  setRestorationOfStatesFlag(flag: boolean): void
  stopAll(): void
}

export interface EffectPose {
  x: number
  y: number
  z: number
  /** Rotation about Y in radians. */
  yaw?: number
}

export interface EffectTrial {
  /** Play a catalog effect by our id at a pose. */
  play(effectId: string, pose: EffectPose): void
  /** Advance the effects by `deltaFrames` (60 Hz frames). */
  update(deltaFrames: number): void
  /** Draw after the three.js scene with the camera, then restore the renderer's GL state. */
  draw(camera: Camera): void
  stopAll(): void
  /** Effect instances still alive, and the runtime's own update and draw times of the last frame (ms). */
  stats(): { alive: number; updateMs: number; drawMs: number }
}

export interface EffectTrialOptions {
  /** The page query, such as `location.search`. */
  search: string
  /** Where `effekseer.min.js` and `effekseer.wasm` are served (the output of `fetch-effekseer`). */
  runtimeBase: string
  /** Catalog effect id to the URL of its `.efkefc` file. */
  effects: Record<string, string>
  /** The runtime, when already loaded; tests pass a double and the page passes `window.effekseer`. */
  runtime?: EffekseerRuntime
  /** Loads a script by URL; the page default appends a `script` element. */
  loadScript?: (url: string) => Promise<EffekseerRuntime>
  /** The backend of the renderer; `webgpu` refuses. */
  backend?: 'webgl2' | 'webgpu'
}

/** The packed folder of an effect holds its textures beside the file, whatever folder the file names them in. */
const packed = (effectUrl: string, path: string): string => `${effectUrl.slice(0, effectUrl.lastIndexOf('/'))}/${path.split('/').pop()}`

/** The runtime's instance pool; it reports what is left of it. */
const INSTANCE_MAX = 4000

const identity = (): Float32Array => new Float32Array(16)

function loadScriptElement(url: string): Promise<EffekseerRuntime> {
  return new Promise((resolve, reject) => {
    const el = document.createElement('script')
    el.src = url
    el.onload = () => resolve((globalThis as unknown as { effekseer: EffekseerRuntime }).effekseer)
    el.onerror = () => reject(new EffectTrialError('KERNEL_UNAVAILABLE', `${url} did not load`))
    document.head.append(el)
  })
}

/**
 * Create the trial, or return `null` when the flag is off (nothing loads). Refuses
 * `VFX_BACKEND_UNSUPPORTED` on WebGPU and `KERNEL_UNAVAILABLE` when the runtime or an effect does not load.
 */
export async function createEffectTrial(renderer: WebGLRenderer, options: EffectTrialOptions): Promise<EffectTrial | null> {
  if (new URLSearchParams(options.search).get('vfx') !== VFX_FLAG) return null
  if ((options.backend ?? 'webgl2') !== 'webgl2') throw new EffectTrialError('VFX_BACKEND_UNSUPPORTED', 'the effect runtime draws on WebGL2 only')
  const base = options.runtimeBase.replace(/\/$/, '')
  const runtime = options.runtime ?? (await (options.loadScript ?? loadScriptElement)(`${base}/effekseer.min.js`))
  await new Promise<void>((resolve, reject) => {
    runtime.initRuntime(`${base}/effekseer.wasm`, resolve, () => reject(new EffectTrialError('KERNEL_UNAVAILABLE', `${base}/effekseer.wasm did not load`)))
  })
  const context = runtime.createContext()
  context.init(renderer.getContext() as WebGL2RenderingContext, { instanceMaxCount: INSTANCE_MAX, squareMaxCount: 8000 })
  context.setRestorationOfStatesFlag(false)
  const loaded = new Map<string, EffekseerEffect>()
  await Promise.all(
    Object.entries(options.effects).map(
      ([id, url]) =>
        new Promise<void>((resolve, reject) => {
          const effect = context.loadEffect(url, 1, () => resolve(), (reason, path) => reject(new EffectTrialError('KERNEL_UNAVAILABLE', `${id}: ${reason} ${path}`)), (path) => packed(url, path))
          loaded.set(id, effect)
        }),
    ),
  )
  const alive: { count: number } = { count: 0 }
  return {
    play(effectId, pose) {
      const effect = loaded.get(effectId)
      if (!effect) throw new EffectTrialError('VFX_EFFECT_UNKNOWN', effectId)
      context.play(effect, pose.x, pose.y, pose.z).setRotation(0, pose.yaw ?? 0, 0)
    },
    update(deltaFrames) {
      context.update(deltaFrames)
    },
    draw(camera) {
      const projection = identity()
      const view = identity()
      projection.set(camera.projectionMatrix.elements)
      view.set(camera.matrixWorldInverse.elements)
      context.setProjectionMatrix(projection)
      context.setCameraMatrix(view)
      context.draw()
      // the runtime binds its own state; three.js must not trust its cache afterwards
      renderer.resetState()
      // the runtime reports the instances still free, so the live count is the pool less that
      alive.count = INSTANCE_MAX - context.getRestInstancesCount()
    },
    stopAll() {
      context.stopAll()
    },
    stats: () => ({ alive: alive.count, updateMs: context.getUpdateTime(), drawMs: context.getDrawTime() }),
  }
}
