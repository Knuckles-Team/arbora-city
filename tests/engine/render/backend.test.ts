/**
 * @file backend.test.ts
 * @description CITY-RENDER-R001.1: the backend is chosen in a fixed order, a forced backend that is missing
 * refuses, and no backend means `none`.
 */
// spec: CITY-RENDER-R001.1
import { describe, expect, it } from 'vitest'
import { BackendError, selectBackend, type BackendEnv } from '../../../src/engine/render/backend'

const canvas = {} as HTMLCanvasElement
const adapter = (size: number) => ({ limits: { maxTextureDimension2D: size } })
interface Stub {
  gpu?: BackendEnv['gpu']
  /** The adapter's `maxTextureDimension2D`; null for an adapter that does not resolve; absent for no `navigator.gpu`. */
  adapterSize?: number | null
  webgl2?: boolean
  timeoutMs?: number
}
const env = (stub: Stub): BackendEnv => ({
  gpu: stub.gpu ?? (stub.adapterSize === undefined ? undefined : { requestAdapter: async () => (stub.adapterSize === null ? null : adapter(stub.adapterSize ?? 0)) }),
  webgl2: () => stub.webgl2 ?? true,
  timeoutMs: stub.timeoutMs,
})

describe('CITY-RENDER-R001.1 the backend is chosen once', () => {
  it('selection_order_and_forced_backend', async () => {
    // a capable adapter selects webgpu, even when WebGL2 exists
    expect(await selectBackend(canvas, '', env({ adapterSize: 16384 }))).toBe('webgpu')
    // an adapter under 8192 falls back to webgl2; a null adapter too; no navigator.gpu too
    expect(await selectBackend(canvas, '', env({ adapterSize: 4096 }))).toBe('webgl2')
    expect(await selectBackend(canvas, '', env({ adapterSize: null }))).toBe('webgl2')
    expect(await selectBackend(canvas, '', env({}))).toBe('webgl2')
    // an adapter that never answers is a miss after the time limit
    const hang: BackendEnv['gpu'] = { requestAdapter: () => new Promise(() => undefined) }
    expect(await selectBackend(canvas, '', env({ gpu: hang, timeoutMs: 20 }))).toBe('webgl2')
    // no adapter and no context is none
    expect(await selectBackend(canvas, '', env({ adapterSize: null, webgl2: false }))).toBe('none')

    // a forced backend wins when it exists, and refuses when it does not
    expect(await selectBackend(canvas, '?renderer=webgl2', env({ adapterSize: 16384 }))).toBe('webgl2')
    expect(await selectBackend(canvas, '?renderer=webgpu', env({ adapterSize: 16384 }))).toBe('webgpu')
    await expect(selectBackend(canvas, '?renderer=webgpu', env({ adapterSize: null }))).rejects.toMatchObject({ code: 'BACKEND_UNAVAILABLE' })
    await expect(selectBackend(canvas, '?renderer=webgl2', env({ webgl2: false }))).rejects.toBeInstanceOf(BackendError)
    // an unknown value is not a force
    expect(await selectBackend(canvas, '?renderer=metal', env({ adapterSize: null }))).toBe('webgl2')
  })
})
