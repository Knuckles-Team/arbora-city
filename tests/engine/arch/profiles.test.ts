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
    const env = { coarsePointer: false, shorterSideCssPx: 900, maxTextureDimension2D: 8192 }
    expect(selectProfile({ ...env, coarsePointer: true, shorterSideCssPx: 390 }).name).toBe('phone')
    expect(selectProfile({ ...env, maxTextureDimension2D: 16384 }).name).toBe('desktop')
    expect(selectProfile(env).name).toBe('laptop')
    expect(selectProfile({ ...env, coarsePointer: true, shorterSideCssPx: 390, search: '?profile=laptop' }).name).toBe('laptop')
    expect(selectProfile({ ...env, option: 'desktop' }).name).toBe('desktop')
    expect(tierCeiling(PROFILES.phone)).toBe('low')
    expect(tierCeiling(PROFILES.desktop)).toBe('high')
    expect(PROFILES.phone).toMatchObject({ drawCalls: 150, visibleTriangles: 250_000, heapMiB: 180, gpuMiB: 128, initialDownloadMiB: 5, renderScale: 0.75, tier: 'low', frameMs: { percentile: 95, value: 33.4 } })
    expect(PROFILES.laptop).toMatchObject({ drawCalls: 300, visibleTriangles: 1_000_000, heapMiB: 384, gpuMiB: 512, renderScale: 1, tier: 'medium', frameMs: { percentile: 50, value: 8.3 } })
    expect(PROFILES.desktop).toMatchObject({ drawCalls: 500, visibleTriangles: 3_000_000, heapMiB: 768, gpuMiB: 1024, tier: 'high' })
    expect(Object.isFrozen(PROFILES.phone.upstream)).toBe(true)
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
    expect(PROFILES.laptop.renderScale).toBe(1)
  })
  // spec: CITY-PERF-R014.1
  it('upstream_budget_table', () => {
    expect(PROFILES.phone.upstream).toEqual({ wasmBrotliKiB: 1536, startMs: 600, wasmMemoryMiB: 96, physicsTickMs: 6.0, crowdTickMs: 4.0, crowdAgents: 500, navTileBuildMs: 1000 })
    expect(PROFILES.laptop.upstream).toEqual({ wasmBrotliKiB: 1536, startMs: 250, wasmMemoryMiB: 160, physicsTickMs: 2.0, crowdTickMs: 3.0, crowdAgents: 2000, navTileBuildMs: 250 })
    expect(PROFILES.desktop.upstream).toEqual({ wasmBrotliKiB: 1536, startMs: 200, wasmMemoryMiB: 256, physicsTickMs: 2.0, crowdTickMs: 3.0, crowdAgents: 2000, navTileBuildMs: 200 })
  })
})
