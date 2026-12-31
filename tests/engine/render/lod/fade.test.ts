// spec: CITY-RENDER-R008.3
/**
 * @file test-004.test.ts
 * @description CITY-RENDER-R008.3: LOD transitions fade.
 */
// spec: CITY-RENDER-R008.3
import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_FADE_MS,
  FADE_MAX_MS,
  REDUCED_MOTION_MIN_MS,
  clearFades,
  fadeLod,
  getFadeState,
  getLODFadeOpacity,
  isFading,
  setReducedMotion,
  updateLODFades,
} from '../../../../src/engine/render/lod/fade.js'

describe('CITY-RENDER-R008.3 — LOD fading', () => {
  beforeEach(() => {
    clearFades()
    setReducedMotion(false)
  })

  // spec: CITY-RENDER-R008.3
  it('LOD fading should set fade duration', () => {
    // A level change cross-fades over 250 ms by default.
    fadeLod('tower-a')
    expect(getFadeState('tower-a')?.duration).toBe(DEFAULT_FADE_MS)
    expect(DEFAULT_FADE_MS).toBe(250)

    // An explicit duration is set.
    fadeLod('tower-b', 500)
    expect(getFadeState('tower-b')?.duration).toBe(500)

    // The duration runs from 0 to 1000 ms: above the range clamps to 1000.
    fadeLod('tower-c', 1500)
    expect(getFadeState('tower-c')?.duration).toBe(FADE_MAX_MS)
    expect(FADE_MAX_MS).toBe(1000)
    // Below the range clamps to 0.
    fadeLod('tower-d', -5)
    expect(getFadeState('tower-d')?.duration).toBe(0)

    // Reduced-motion settings keep the fade and never shorten it below 100 ms.
    setReducedMotion(true)
    fadeLod('tower-e', 50)
    expect(getFadeState('tower-e')?.duration).toBe(REDUCED_MOTION_MIN_MS)
    expect(REDUCED_MOTION_MIN_MS).toBe(100)
    // A duration at or above the floor is untouched by the setting.
    fadeLod('tower-f', 300)
    expect(getFadeState('tower-f')?.duration).toBe(300)
    setReducedMotion(false)

    // Both meshes draw only while the fade runs.
    expect(isFading('tower-a')).toBe(true)
    updateLODFades(DEFAULT_FADE_MS)
    expect(isFading('tower-a')).toBe(false)
    expect(getLODFadeOpacity('tower-a')).toBe(0)
    // Once the fade ran, the mesh no longer cross-fades.
    expect(getLODFadeOpacity('not-fading')).toBe(1)
  })

  // spec: CITY-RENDER-R008.3
  it('the cross-fade progress runs over the duration', () => {
    fadeLod('tower-g', 1000)
    updateLODFades(500)
    const opacity = getLODFadeOpacity('tower-g')
    expect(opacity).toBeGreaterThan(0)
    expect(opacity).toBeLessThan(1)
    updateLODFades(500)
    expect(isFading('tower-g')).toBe(false)
    expect(getFadeState('tower-g')?.progress).toBe(1)

    // A zero duration completes at once.
    fadeLod('tower-h', 0)
    updateLODFades(0)
    expect(isFading('tower-h')).toBe(false)
  })
})
