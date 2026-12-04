/**
 * @file recast.digest.test.ts
 * @description The Recast half of CITY-ARCH-R020.4 on its own: the crowd scene digest is stable across
 * runs and two loads of one save agree. The joined proof with the Jolt half is the other lane's.
 */
// spec: CITY-ARCH-R020.4
import { beforeAll, describe, expect, it } from 'vitest'
import { RECAST_SCENE, resumeRecastScene, runRecastDigestScene } from './recast.digest'
import { startRecast } from '../../support/recast'

describe('the Recast digest scene', () => {
  beforeAll(startRecast, 60_000)

  // spec: CITY-ARCH-R020.4
  it('crowd_digest_is_stable_and_two_loads_agree', () => {
    const first = runRecastDigestScene()
    const second = runRecastDigestScene()
    expect(first.agents).toBe(RECAST_SCENE.agents)
    expect(first.ticks).toBe(RECAST_SCENE.ticks)
    expect(first.digest).toMatch(/^[0-9a-f]{64}$/)
    expect(second.digest).toBe(first.digest)
    expect(second.records).toEqual(first.records)
    // The agents walked: a digest of agents standing still would prove nothing.
    expect(first.records.some((r, i) => Math.abs(r.pos[0] - (12 + (i % 25) * 9.6)) > 5)).toBe(true)

    // Two loads of one save give equal digests after 600 more ticks.
    const a = resumeRecastScene(first.records)
    const b = resumeRecastScene(first.records)
    expect(a.ticks).toBe(600)
    expect(b.digest).toBe(a.digest)
    expect(a.digest).not.toBe(first.digest)
  }, 300_000)
})
