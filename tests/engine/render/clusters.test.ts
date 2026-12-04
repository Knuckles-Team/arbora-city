// spec: CITY-RENDER-R012
import { describe, expect, it } from 'vitest'
import { clustersEnabled, createClusterCuller } from '../../../src/engine/render/clusters'
import type { MeshletSidecar } from '../../../src/engine/kit/meshlets'

describe('cluster culling switches', () => {
  it('is off unless ?clusters=1 while the route proof has not earned it', () => {
    expect(clustersEnabled('')).toBe(false)
    expect(clustersEnabled('?clusters=0')).toBe(false)
    expect(clustersEnabled('?clusters=1')).toBe(true)
  })
  it('builds no culler on a backend without compute', () => {
    const webgl2 = { backend: { isWebGPUBackend: false } } as never
    const empty: MeshletSidecar = { count: 0, meshlets: new Uint32Array(), vertices: new Uint32Array(), triangles: new Uint8Array(), bounds: [] }
    expect(createClusterCuller(webgl2, {} as never, empty)).toBeNull()
  })
})
