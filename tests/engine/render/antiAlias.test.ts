// spec: CITY-RENDER-R007.8
/**
 * @file antiAlias.test.ts
 * @description CITY-RENDER-R007.8: anti-aliasing has a type, a strength
 * and a performance guard. The types are MSAA 4x, FXAA and SMAA. MSAA
 * is the default on the high and mid tiers where the backend supports
 * it, and FXAA is the default on the low tier. A monitor measures the
 * 95th percentile frame time; when it exceeds the budget for 3 s in a
 * row, the type drops one step (SMAA to FXAA, MSAA to FXAA) and never
 * rises again in that session.
 */
import { describe, expect, it } from 'vitest'
import {
  AA_BREACH_MS,
  applyAa,
  createAaMonitorState,
  monitorAa,
  selectAa,
} from '../../../src/engine/render/antiAlias'

describe('anti-aliasing', () => {
  // spec: CITY-RENDER-R007.8
  it('type_by_tier_and_guard_drops_once', () => {
    // The low tier selects FXAA; the high tier selects MSAA.
    expect(selectAa('low', 'webgl2')).toBe('fxaa')
    expect(selectAa('low', 'webgpu')).toBe('fxaa')
    expect(selectAa('low', 'none')).toBe('fxaa')
    expect(selectAa('high', 'webgl2')).toBe('msaa4x')
    expect(selectAa('high', 'webgpu')).toBe('msaa4x')
    expect(selectAa('medium', 'webgl2')).toBe('msaa4x')
    expect(selectAa('medium', 'webgpu')).toBe('msaa4x')
    // No backend means no GPU path: the FXAA fallback.
    expect(selectAa('high', 'none')).toBe('fxaa')

    // MSAA multisamples the main target; FXAA and SMAA are post effects.
    expect(applyAa({ antialias: false }, 'msaa4x').antialias).toBe(true)
    expect(applyAa({ antialias: true }, 'fxaa').antialias).toBe(false)
    expect(applyAa({ antialias: true }, 'smaa').antialias).toBe(false)

    // A 3 s budget breach drops one step (MSAA to FXAA)...
    expect(AA_BREACH_MS).toBe(3000)
    let state = createAaMonitorState(selectAa('high', 'webgl2'))
    expect(state.type).toBe('msaa4x')
    state = monitorAa(state, { p95Ms: 20 }, 0)
    expect(state.type).toBe('msaa4x')
    state = monitorAa(state, { p95Ms: 20 }, 1500)
    expect(state.type).toBe('msaa4x')
    state = monitorAa(state, { p95Ms: 20 }, 2999)
    expect(state.type).toBe('msaa4x')
    state = monitorAa(state, { p95Ms: 20 }, 3000)
    expect(state.type).toBe('fxaa')
    expect(state.dropped).toBe(true)

    // ...a later fast second does not raise it.
    state = monitorAa(state, { p95Ms: 5 }, 4000)
    expect(state.type).toBe('fxaa')
    expect(state.dropped).toBe(true)
    state = monitorAa(state, { p95Ms: 50 }, 5000)
    expect(state.type).toBe('fxaa')

    // A fast sample breaks the breach streak before the drop; SMAA drops
    // to FXAA the same way.
    let other = createAaMonitorState('smaa')
    other = monitorAa(other, { p95Ms: 20 }, 0)
    other = monitorAa(other, { p95Ms: 5 }, 1000)
    expect(other.type).toBe('smaa')
    other = monitorAa(other, { p95Ms: 20 }, 2000)
    other = monitorAa(other, { p95Ms: 20 }, 4999)
    expect(other.type).toBe('smaa')
    other = monitorAa(other, { p95Ms: 20 }, 5000)
    expect(other.type).toBe('fxaa')
  })
})
