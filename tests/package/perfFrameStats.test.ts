/**
 * @description CITY-PERF-R014.6: the arithmetic of the whole-frame measure.
 */
// spec: CITY-PERF-R014.6
import { describe, expect, it } from 'vitest'
import { checkAssertions, parseAssertion, percentile, profileShares, recommendCap, summarize, TARGET_P95_MS } from '../../scripts/perf-frame-stats.mjs'

const frame = (functionName: string, url = '') => ({ functionName, url })

describe('CITY-PERF-R014.6 the whole-frame measure', () => {
  // spec: CITY-PERF-R014.6
  it('percentile_shares_and_cap_follow_the_target', () => {
    expect(percentile([5, 1, 3, 2, 4], 50)).toBe(3)
    expect(percentile(Array.from({ length: 100 }, (_, i) => i + 1), 95)).toBe(95)
    expect(percentile([], 95)).toBeNaN()
    // a profile of four nodes: the root, a render call, a particle step under it, and a crowd update
    const profile = {
      nodes: [
        { id: 1, callFrame: frame('(root)'), children: [2, 5, 6] },
        { id: 2, callFrame: frame('render', 'http://h/src/engine/core/render3d/scene.ts'), children: [3, 4] },
        { id: 3, callFrame: frame('step', 'http://h/src/engine/render/particleFrame.ts') },
        { id: 4, callFrame: frame('draw', 'http://h/deps/three.js') },
        { id: 5, callFrame: frame('__crowdUpdate') },
        { id: 6, callFrame: frame('(idle)') },
      ],
      samples: [3, 4, 4, 5, 6],
      timeDeltas: [1000, 2000, 2000, 1000, 4000],
    }
    const shares = profileShares(profile)
    expect(shares).toMatchObject({ particles: 1, draw: 4, app: 0, crowd: 1, ui: 0, idle: 4 })
    const run = summarize([6, 7, 8, 9, 10], shares)
    expect(run.share.draw).toBeCloseTo(0.4)
    expect(run.msPerFrame.draw).toBeCloseTo(0.8)
    expect(run.idleShare).toBeCloseTo(0.4)
    expect(run.p95Ms).toBe(10)
    // an assertion bounds a section's ms per frame, a percentile or a census count (CITY-PERF-R016)
    expect(parseAssertion('matrices<=0.4')).toEqual({ name: 'matrices', max: 0.4 })
    expect(() => parseAssertion('matrices>0.4')).toThrow('PERF_ASSERTION_INVALID')
    const measured = { p50Ms: 6, p95Ms: 9, msPerFrame: { matrices: 0.3, particles: 1 }, census: { renderObjects: 120 } }
    expect(checkAssertions(measured, ['matrices<=0.4', 'p95<=9', 'renderObjects<=150'])).toEqual([])
    expect(checkAssertions(measured, ['particles<=0.4', 'p95<=6.67', 'shadowCasters<=10']).map((f) => f.assertion)).toEqual(['particles<=0.4', 'p95<=6.67', 'shadowCasters<=10'])
    // the cap is the largest size whose p95 holds 8.33 ms less 20 percent
    const limit = TARGET_P95_MS * 0.8
    expect(recommendCap([{ crowd: 1400, p95Ms: limit - 0.1 }, { crowd: 2000, p95Ms: limit + 0.1 }, { crowd: 3000, p95Ms: limit - 1 }])).toBe(3000)
    expect(recommendCap([{ crowd: 1400, p95Ms: limit + 0.1 }])).toBeNull()
  })
})
