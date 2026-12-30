// spec: CITY-PERF-R006, OVERSTORY-DESIGN-R012.1
/**
 * @file lighting.test.ts
 * @description CITY-PERF-R006: the scene keeps the baked vertex AO of
 * CITY-KIT-R006 — no screen-space ambient occlusion pass exists at any
 * tier — the sun's shadow cascades follow the tier (CITY-PERF-R010.2), and
 * the auto tier starts at `medium` and steps with the measured p50 GPU
 * frame time: down above 8.3 ms, up below 5.0 ms, at most once per 10 s.
 */
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { applyTierToComposer, createScenePipeline, type PipelineRenderer } from '../../../src/engine/scene3d/pipeline'
import { TIER_ORDER, TIERS, applyTier, autoTierObserve, createAutoTierState } from '../../../src/engine/core/render3d/tiers'

/** A recording renderer stub: the pipeline sets, the test asserts. */
function stubRenderer(): PipelineRenderer {
  return {
    shadowMap: { enabled: false, type: 0 },
    toneMapping: 0,
    toneMappingExposure: 1,
    outputColorSpace: '',
    setPixelRatio: () => undefined,
    render: () => undefined,
  }
}

describe('baked lighting and quality tiers', () => {
  // spec: CITY-PERF-R006
  it('no_ssao_and_tier_shadows', () => {
    // Build the scene at each tier: the composer seam carries no ambient
    // occlusion pass — AO is baked into the kit's vertex colours
    // (CITY-KIT-R006) and no SSAO pass exists at any tier.
    for (const name of TIER_ORDER) {
      const container = document.createElement('div')
      const pipeline = createScenePipeline(container, { createRenderer: stubRenderer, initialTier: name })
      expect(pipeline.composer.aoPass, `${name}: no SSAO pass`).toBeNull()
      applyTierToComposer(pipeline.composer, name)
      expect(pipeline.composer.aoPass, `${name}: the tier adds no SSAO pass`).toBeNull()
      // The scene's light is the one directional sun; the low tier still
      // keeps the environment bound, so the scene is never unlit (R012).
      const suns = pipeline.scene.children.filter((child): child is THREE.DirectionalLight => child instanceof THREE.DirectionalLight)
      expect(suns, `${name}: one directional sun`).toHaveLength(1)
    }

    // Cascade counts follow the tier: 0, 2 and 3 (CITY-PERF-R010.2); the
    // shadow map sizes are 0, 1024 and 2048 (T-006), and the declarations
    // agree: the low tier declares no shadow map.
    const applications = [applyTier('low', 0.1), applyTier('medium', 0.1), applyTier('high', 0.1)]
    expect(applications.map((application) => application.shadows.cascades)).toEqual([0, 2, 3])
    expect(applications.map((application) => application.shadows.mapSizePx)).toEqual([0, 1024, 2048])
    expect(TIERS.low.shadowMapSize).toBe(0)
    expect(TIERS.medium.shadowMapSize).toBe(1024)
    expect(TIERS.high.shadowMapSize).toBe(2048)

    // `auto` starts at medium: a 9 ms p50 steps it down once — the low
    // tier is the floor, so sustained 9 ms never steps again.
    let auto = createAutoTierState()
    expect(auto.tier).toBe('medium')
    for (let t = 0; t <= 5000; t += 1000) auto = autoTierObserve(auto, 9, t)
    expect(auto.tier).toBe('low')
    expect(auto.steps).toBe(1)
    for (let t = 6000; t <= 30000; t += 1000) auto = autoTierObserve(auto, 9, t)
    expect(auto.steps).toBe(1)

    // A 4.5 ms p50 steps the auto tier up once — the high tier is the
    // ceiling, so sustained 4.5 ms never steps again.
    let up = createAutoTierState()
    for (let t = 0; t <= 5000; t += 1000) up = autoTierObserve(up, 4.5, t)
    expect(up.tier).toBe('high')
    expect(up.steps).toBe(1)
    for (let t = 6000; t <= 30000; t += 1000) up = autoTierObserve(up, 4.5, t)
    expect(up.steps).toBe(1)

    // A 14 ms frame series steps auto down once (T-006).
    let series = createAutoTierState()
    for (let t = 0; t <= 5000; t += 1000) series = autoTierObserve(series, 14, t)
    expect(series.tier).toBe('low')
    expect(series.steps).toBe(1)

    // The auto setting resolves through the auto tier's state; without one
    // it stands at its start, medium.
    expect(applyTier('auto', 0.1, auto).tier).toBe('low')
    expect(applyTier('auto', 0.1).tier).toBe('medium')
  })
})
