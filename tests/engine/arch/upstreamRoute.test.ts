/**
 * @file upstreamRoute.test.ts
 * @description The Node run of the route that CITY-ARCH-R020.8 runs in every browser.
 */
// spec: CITY-ARCH-R020.8
import { beforeAll, describe, expect, it } from 'vitest'
import { startJolt } from '../../support/jolt'
import { startRecast } from '../../support/recast'
import { runRoute } from '../../support/upstreamRoute'

beforeAll(async () => {
  await startRecast()
  await startJolt()
}, 60_000)

describe('the upstream route', () => {
  // spec: CITY-ARCH-R020.8
  it('walk_drive_and_crowd_hold_in_node', () => {
    const r = runRoute(10)
    expect(r.walkerZ).toBeGreaterThan(8.5)
    expect(r.walkerZ).toBeLessThan(9.5)
    expect(r.walkerLastSecondM).toBeLessThan(0.05)
    expect(r.driveSeconds).not.toBeNull()
    expect(r.minCitizenGapM).toBeGreaterThan(0.2)
  }, 120_000)
})
