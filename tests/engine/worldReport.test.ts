/**
 * @file worldReport.test.ts
 * @description The generated world's fingerprint, its generation report and the frame-budget check.
 */
// spec: CITY-WORLD-R069
import { describe, expect, it } from 'vitest'
import {
  GENERATION_BUDGET_MS,
  generateWorld,
  getGenerationReport,
  meetsPerformanceTarget,
  worldHash,
} from '../../src/engine/core/worldgen'

describe('world fingerprint', () => {
  it('is the same for the same seed and differs between seeds', () => {
    expect(worldHash(generateWorld(7))).toBe(worldHash(generateWorld(7)))
    expect(worldHash(generateWorld(7))).not.toBe(worldHash(generateWorld(8)))
  })
})

describe('generation report', () => {
  it('counts what the world holds and judges the time against one frame', () => {
    const w = generateWorld(7)
    const kind = (k: string) => w.placements.filter((p) => p.kind === k).length
    const r = getGenerationReport(w, 10)
    expect(r.buildingsGenerated).toBe(kind('building'))
    expect(r.vegetationElements).toBe(kind('vegetation'))
    expect(r.roadSegments).toBe(kind('road'))
    expect(r.meetsTarget).toBe(true)
    expect(r.fpsEstimate).toBe(60)
    expect(getGenerationReport(w, 50).fpsEstimate).toBeCloseTo(20)
    expect(getGenerationReport(w, 50).meetsTarget).toBe(false)
  })

  it('meets the target only under one 60 fps frame', () => {
    expect(meetsPerformanceTarget(GENERATION_BUDGET_MS - 0.01)).toBe(true)
    expect(meetsPerformanceTarget(GENERATION_BUDGET_MS)).toBe(false)
  })
})
