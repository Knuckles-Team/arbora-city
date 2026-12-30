// spec: CITY-RENDER-R005.5
/**
 * @file ao.test.ts
 * @description CITY-RENDER-R005.5: the AO strength runs from 0 to 1 and
 * starts at 0.6 — 1.4 clamps to 1; the screen-space term runs on the high
 * tier only, so the low tier uses the baked vertex AO of CITY-KIT-R006;
 * a still camera runs 0 screen-space updates over 10 frames, and a camera
 * move of 0.1 m runs one.
 */
import { describe, expect, it } from 'vitest'
import { AO_SCREEN_RADIUS_M, AO_SCREEN_SAMPLES, AO_STRENGTH_DEFAULT, aoPass, clampAoStrength, createAoState } from '../../../src/engine/render/ao'

describe('ambient occlusion', () => {
  // spec: CITY-RENDER-R005.5
  it('type_strength_and_update_rate', () => {
    // The strength runs from 0 to 1 and starts at 0.6: 1.4 clamps to 1.
    expect(AO_STRENGTH_DEFAULT).toBe(0.6)
    expect(clampAoStrength(1.4)).toBe(1)
    expect(clampAoStrength(-0.5)).toBe(0)
    expect(clampAoStrength(0.6)).toBe(0.6)
    expect(createAoState().strength).toBe(0.6)

    // The screen-space term: radius 0.5 m, 8 samples at half resolution.
    expect(AO_SCREEN_RADIUS_M).toBe(0.5)
    expect(AO_SCREEN_SAMPLES).toBe(8)

    // The AO type: baked (the kit COLOR_0 vertex colour, always on) and
    // none run no screen term, even with a moving camera on the high tier.
    let baked = createAoState()
    for (let frame = 0; frame < 10; frame++) {
      baked = aoPass(baked, { x: frame * 0.1, z: 0 }, 'high', 'baked', frame * 16.7)
    }
    expect(baked.updates).toBe(0)
    let none = createAoState()
    for (let frame = 0; frame < 10; frame++) {
      none = aoPass(none, { x: frame * 0.1, z: 0 }, 'high', 'none', frame * 16.7)
    }
    expect(none.updates).toBe(0)

    // The low tier uses baked AO only: even a screen-space request with a
    // moving camera runs no screen term.
    let low = createAoState()
    for (let frame = 0; frame < 10; frame++) {
      low = aoPass(low, { x: frame * 0.1, z: 0 }, 'low', 'screen', frame * 16.7)
    }
    expect(low.updates).toBe(0)

    // A still camera runs 0 screen-space updates over 10 frames.
    let still = createAoState()
    for (let frame = 0; frame < 10; frame++) {
      still = aoPass(still, { x: 0, z: 0 }, 'high', 'screen', frame * 16.7)
    }
    expect(still.updates).toBe(0)

    // A camera move of 0.1 m runs 1: past the 0.05 m threshold, the
    // screen term updates once.
    let moved = createAoState()
    moved = aoPass(moved, { x: 0, z: 0 }, 'high', 'screen', 0)
    moved = aoPass(moved, { x: 0.1, z: 0 }, 'high', 'screen', 16.7)
    expect(moved.updates).toBe(1)

    // The 30 Hz cap: a move past the threshold updates at most once per
    // 1/30 s and keeps its last frame otherwise.
    let capped = createAoState()
    capped = aoPass(capped, { x: 0, z: 0 }, 'high', 'screen', 0) // first frame: records, no update
    capped = aoPass(capped, { x: 0.1, z: 0 }, 'high', 'screen', 16.7) // past 0.05 m, no update yet -> uncapped
    expect(capped.updates).toBe(1)
    capped = aoPass(capped, { x: 0.2, z: 0 }, 'high', 'screen', 20) // past 0.05 m, 3.3 ms since the update -> capped
    expect(capped.updates).toBe(1)
    capped = aoPass(capped, { x: 0.3, z: 0 }, 'high', 'screen', 60) // past 0.05 m, 43.3 ms since the update
    expect(capped.updates).toBe(2)
  })
})
