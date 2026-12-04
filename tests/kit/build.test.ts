/**
 * @file build.test.ts
 * @description CITY-KIT-R022.4: the build runs export, LOD, meshlets, compression, catalog in order.
 */
// spec: CITY-KIT-R022.4
import { describe, expect, it } from 'vitest'
import { builtKit, kitAvailable } from '../support/builtKit'

describe.skipIf(!kitAvailable)('CITY-KIT-R022.4 step order', () => {
  it('steps_run_in_order', async () => {
    const { report } = await builtKit()
    expect(report.steps).toEqual(['export', 'lod', 'meshlets', 'compress', 'catalog'])
    expect(Object.keys(report.families).length).toBeGreaterThan(0)
    for (const f of Object.values(report.families)) expect(f.steps).toEqual(['export', 'lod', 'meshlets', 'compress', 'catalog'])
  }, 300_000)
})
