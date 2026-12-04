// spec: CITY-RENDER-R001.1
import { describe, expect, it } from 'vitest'
import {
  selectBackend,
  createRenderer,
  forcedBackendFromQuery,
  MIN_MAX_TEXTURE_DIMENSION,
  BACKEND_UNAVAILABLE,
  type GPULike,
} from '../../../src/engine/render/backend'

const CANVAS = () => document.createElement('canvas')

/** A stub GPU whose adapter resolves a capable adapter. */
const capableGpu: GPULike = {
  requestAdapter: async () => ({ limits: { maxTextureDimension2D: MIN_MAX_TEXTURE_DIMENSION } }),
}

/** A stub GPU whose adapter resolves a null. */
const nullAdapterGpu: GPULike = {
  requestAdapter: async () => null,
}

/** A stub GPU whose adapter resolves an undersized adapter. */
const smallAdapterGpu: GPULike = {
  requestAdapter: async () => ({ limits: { maxTextureDimension2D: 2048 } }),
}

/** A stub GPU whose adapter never resolves in time. */
const slowAdapterGpu: GPULike = {
  requestAdapter: () => new Promise(() => {}),
}

describe('selection_order_and_forced_backend', () => {
  // spec: CITY-RENDER-R001.1
  it('selects webgpu when a capable adapter resolves within the limit', async () => {
    const decision = await selectBackend(CANVAS(), '', { gpu: capableGpu, probeWebGL2: () => true })
    expect(decision.backend).toBe('webgpu')
    expect(decision.forced).toBeNull()
    expect(decision.refusal).toBeNull()
  })

  it('selects webgl2 when the adapter is null', async () => {
    const decision = await selectBackend(CANVAS(), '', { gpu: nullAdapterGpu, probeWebGL2: () => true })
    expect(decision.backend).toBe('webgl2')
    expect(decision.refusal).toBeNull()
  })

  it('selects none when the adapter is null and there is no webgl2 context', async () => {
    const decision = await selectBackend(CANVAS(), '', { gpu: nullAdapterGpu, probeWebGL2: () => false })
    expect(decision.backend).toBe('none')
    expect(decision.refusal).toBeNull()
  })

  it('selects none when the global is absent and there is no webgl2 context', async () => {
    const decision = await selectBackend(CANVAS(), '', { gpu: null, probeWebGL2: () => false })
    expect(decision.backend).toBe('none')
  })

  it('selects webgl2 when the adapter times out', async () => {
    const decision = await selectBackend(CANVAS(), '', {
      gpu: slowAdapterGpu,
      adapterTimeoutMs: 20,
      probeWebGL2: () => true,
    })
    expect(decision.backend).toBe('webgl2')
  })

  it('selects webgl2 when the adapter is undersized', async () => {
    const decision = await selectBackend(CANVAS(), '', { gpu: smallAdapterGpu, probeWebGL2: () => true })
    expect(decision.backend).toBe('webgl2')
  })

  it('forces webgpu through the query', async () => {
    const decision = await selectBackend(CANVAS(), '?renderer=webgpu', { gpu: capableGpu, probeWebGL2: () => true })
    expect(decision.backend).toBe('webgpu')
    expect(decision.forced).toBe('webgpu')
    expect(decision.refusal).toBeNull()
  })

  it('forces webgl2 through the query and refuses BACKEND_UNAVAILABLE when unavailable', async () => {
    const forced = await selectBackend(CANVAS(), '?renderer=webgl2', { gpu: capableGpu, probeWebGL2: () => false })
    expect(forced.backend).toBe('none')
    expect(forced.forced).toBe('webgl2')
    expect(forced.refusal).toBe(BACKEND_UNAVAILABLE)
    const forcedAvailable = await selectBackend(CANVAS(), '?renderer=webgl2', { gpu: capableGpu, probeWebGL2: () => true })
    expect(forcedAvailable.backend).toBe('webgl2')
    expect(forcedAvailable.forced).toBe('webgl2')
  })

  it('refuses BACKEND_UNAVAILABLE when a forced webgpu is unavailable', async () => {
    const decision = await selectBackend(CANVAS(), '?renderer=webgpu', { gpu: null, probeWebGL2: () => true })
    expect(decision.backend).toBe('none')
    expect(decision.forced).toBe('webgpu')
    expect(decision.refusal).toBe(BACKEND_UNAVAILABLE)
  })

  it('does not fall back silently when a forced backend is unavailable', async () => {
    // The 2D renderer is the only honest answer when the forced backend fails —
    // never a silent switch to the other backend.
    const decision = await selectBackend(CANVAS(), '?renderer=webgpu', { gpu: nullAdapterGpu, probeWebGL2: () => true })
    expect(decision.backend).not.toBe('webgl2')
    expect(decision.refusal).toBe(BACKEND_UNAVAILABLE)
  })

  it('createRenderer refuses none', () => {
    expect(() => createRenderer(CANVAS(), 'none')).toThrow(BACKEND_UNAVAILABLE)
  })

  it('parses the forced backend from the query', () => {
    expect(forcedBackendFromQuery('?renderer=webgpu')).toBe('webgpu')
    expect(forcedBackendFromQuery('renderer=webgl2')).toBe('webgl2')
    expect(forcedBackendFromQuery('?renderer=webgl2&sandbox=1')).toBe('webgl2')
    expect(forcedBackendFromQuery('')).toBeNull()
    expect(forcedBackendFromQuery('?renderer=bogus')).toBeNull()
  })
})
