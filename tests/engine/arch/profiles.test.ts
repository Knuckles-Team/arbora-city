/**
 * @file profiles.test.ts
 * @description CITY-ARCH-R016 and CITY-PERF-R014.1: profile selection and the budget table.
 */
// spec: CITY-ARCH-R016
// spec: CITY-PERF-R014.1
import { describe, expect, it } from 'vitest'
import { applyRasterScale, PROFILES, selectProfile, tierCeiling } from '../../../src/engine/arch/profiles'

describe('CITY-ARCH-R016 profiles', () => {
  it('profile_selection_and_budget_table', () => {
    const env = { coarsePointer: false, shorterSideCssPx: 900, maxTextureDimension2D: 8192, crossOriginIsolated: false, webgpuAdapter: false }
    expect(selectProfile({ ...env, coarsePointer: true, shorterSideCssPx: 390 }).name).toBe('phone')
    // The native-host profile: a coarse pointer, a short side, an isolated page and an answering adapter.
    const native = { ...env, coarsePointer: true, shorterSideCssPx: 390, crossOriginIsolated: true, webgpuAdapter: true }
    expect(selectProfile(native).name).toBe('phone-native')
    // Without either fact the phone profile holds: a page that is not isolated, or no adapter that answers.
    expect(selectProfile({ ...native, crossOriginIsolated: false }).name).toBe('phone')
    expect(selectProfile({ ...native, webgpuAdapter: false }).name).toBe('phone')
    // The shorter side must be at most 1024 CSS pixels; beyond that the device is not a phone.
    expect(selectProfile({ ...native, shorterSideCssPx: 1200 }).name).toBe('laptop')
    // A software renderer selects `software` before the others.
    expect(selectProfile({ ...native, softwareRenderer: true }).name).toBe('software')
    expect(selectProfile({ ...env, maxTextureDimension2D: 16384 }).name).toBe('desktop')
    expect(selectProfile(env).name).toBe('laptop')
    expect(selectProfile({ ...env, coarsePointer: true, shorterSideCssPx: 390, search: '?profile=laptop' }).name).toBe('laptop')
    expect(selectProfile({ ...env, option: 'desktop' }).name).toBe('desktop')
    // The query and the host option override the device, `phone-native` included.
    expect(selectProfile({ ...env, search: '?profile=phone-native' }).name).toBe('phone-native')
    expect(selectProfile({ ...env, option: 'phone-native' }).name).toBe('phone-native')
    expect(tierCeiling(PROFILES.phone)).toBe('low')
    expect(tierCeiling(PROFILES['phone-native'])).toBe('medium')
    expect(tierCeiling(PROFILES.desktop)).toBe('high')
    expect(PROFILES.phone).toMatchObject({ backend: 'webgl2', drawCalls: 150, visibleTriangles: 250_000, heapMiB: 180, gpuMiB: 128, initialDownloadMiB: 5, renderScale: 0.75, tier: 'low', frameMs: { percentile: 95, value: 33.4 } })
    expect(PROFILES['phone-native']).toMatchObject({ backend: 'webgpu', drawCalls: 300, visibleTriangles: 600_000, heapMiB: 320, gpuMiB: 384, initialDownloadMiB: 12, renderScale: 1, msaa: true, tier: 'medium', frameMs: { percentile: 95, value: 16.7 } })
    expect(PROFILES.laptop).toMatchObject({ drawCalls: 300, visibleTriangles: 1_000_000, heapMiB: 384, gpuMiB: 512, renderScale: 1, tier: 'medium', frameMs: { percentile: 50, value: 8.3 } })
    expect(PROFILES.desktop).toMatchObject({ drawCalls: 500, visibleTriangles: 3_000_000, heapMiB: 768, gpuMiB: 1024, tier: 'high' })
    expect(Object.isFrozen(PROFILES.phone.upstream)).toBe(true)
    expect(Object.isFrozen(PROFILES['phone-native'].upstream)).toBe(true)
    // multisampling is on for every real device and off only for the software-GL test profile
    expect(Object.values(PROFILES).filter((p) => !p.msaa).map((p) => p.name)).toEqual(['software'])
    expect(selectProfile({ ...env, softwareRenderer: true }).name).toBe('software')
    expect(selectProfile({ ...env, softwareRenderer: true, option: 'desktop' }).name).toBe('desktop')
    // the scene reads the render scale: the renderer receives the profile's value for every profile
    for (const profile of Object.values(PROFILES)) {
      const used: number[] = []
      applyRasterScale({ setPixelRatio: (ratio) => used.push(ratio) }, profile)
      expect(used).toEqual([profile.renderScale])
    }
    expect(PROFILES.phone.renderScale).toBe(0.75)
    expect(PROFILES['phone-native'].renderScale).toBe(1)
    expect(PROFILES.laptop.renderScale).toBe(1)
  })
  // spec: CITY-PERF-R014.1
  it('upstream_budget_table', () => {
    expect(PROFILES.phone.upstream).toEqual({ wasmBrotliKiB: 1536, startMs: 600, wasmMemoryMiB: 96, physicsTickMs: 6.0, crowdTickMs: 4.0, crowdAgents: 500, navTileBuildMs: 1000 })
    expect(PROFILES['phone-native'].upstream).toEqual({ wasmBrotliKiB: 1536, startMs: 400, wasmMemoryMiB: 128, physicsTickMs: 2.5, crowdTickMs: 3.0, crowdAgents: 1000, navTileBuildMs: 500 })
    expect(PROFILES.laptop.upstream).toEqual({ wasmBrotliKiB: 1536, startMs: 250, wasmMemoryMiB: 160, physicsTickMs: 2.0, crowdTickMs: 3.0, crowdAgents: 1400, navTileBuildMs: 250 })
    expect(PROFILES.desktop.upstream).toEqual({ wasmBrotliKiB: 1536, startMs: 200, wasmMemoryMiB: 256, physicsTickMs: 2.0, crowdTickMs: 3.0, crowdAgents: 2000, navTileBuildMs: 200 })
    // `software` is the laptop numbers with multisampling off.
    expect(PROFILES.software.upstream).toEqual(PROFILES.laptop.upstream)
  })
})
