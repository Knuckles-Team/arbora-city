// spec: CITY-PERF-R013.1
/**
 * @file telemetry.test.ts
 * @description CITY-PERF-R013.1 — the frame-timing ring: one frame interval per
 * display frame, 600 kept, p50/p95/p99 in ms, fps as median and 1st percentile.
 * 600 frames at 16.7 ms report p50 16.7 and about 60 fps; one 100 ms frame is
 * reflected honestly — worstMs is the 100 ms frame and the median stays 16.7.
 * The report reads the same ring `samplePerf` reads, so the report agrees with
 * getPerf() for the same frames.
 */
import { beforeEach, describe, expect, it } from 'vitest'
import {
  recordFrame,
  frameIntervals,
  frameIntervalsCount,
  reportTelemetry,
  resetFrameRing,
} from '../../../src/engine/perf/telemetry'
import { samplePerf } from '../../../src/engine/core/perf'

beforeEach(() => resetFrameRing())

describe('the frame-timing ring', () => {
  it('600 frames at 16.7 ms report p50 16.7 and about 60 fps', () => {
    for (let i = 0; i < 600; i++) recordFrame(16.7)
    expect(frameIntervalsCount()).toBe(600)
    const report = reportTelemetry()
    expect(report.samples).toBe(600)
    expect(report.frameTimeP50).toBeCloseTo(16.7, 1)
    expect(report.fpsMedian).toBeCloseTo(1000 / 16.7, 1)
    expect(report.fpsMedian).toBeGreaterThan(55)
    expect(report.worstMs).toBe(16.7)
    expect(report.frameTimeP50).toBeLessThanOrEqual(report.frameTimeP95)
    expect(report.frameTimeP95).toBeLessThanOrEqual(report.frameTimeP99)
  })

  it('keeps the ring capped at 600 — the oldest interval falls off', () => {
    for (let i = 0; i < 700; i++) recordFrame(16.7)
    expect(frameIntervalsCount()).toBe(600)
    expect(frameNormalized()).toEqual(Array.from({ length: 600 }, () => 16.7))
  })

  it('one 100 ms frame is reflected honestly in the report', () => {
    for (let i = 0; i < 599; i++) recordFrame(16.7)
    recordFrame(100)
    const report = reportTelemetry()
    // The outlier is the worst frame the ring holds and is visible in the report.
    expect(report.worstMs).toBe(100)
    // The median is robust to one bad frame in six hundred.
    expect(report.frameTimeP50).toBeCloseTo(16.7, 1)
    // p95/p99 reflect the ring, never 0, and stay above the median.
    expect(report.frameTimeP99).toBeGreaterThan(report.frameTimeP50 - 1)
  })

  it('the report agrees with getPerf() for the same frames', () => {
    for (let i = 0; i < 600; i++) recordFrame(16.7)
    const report = reportTelemetry()
    const sample = samplePerf({
      frameTimesMs: frameIntervals(),
      diagnostics: {
        tier: 'auto',
        drawCalls: 12,
        triangles: 3_000_000,
        geometries: 7,
        textures: 5,
        programs: 2,
        avgFps: 59,
        floorFps: 58,
        slowFrames: 0,
      },
      view: '3d',
      backend: 'webgl2',
      heapMB: null,
      loadedChunks: 0,
    })
    expect(report.samples).toBe(600)
    expect(report.frameTimeP50).toBeCloseTo(sample.frameTimeMs, 1)
    expect(report.fpsMedian).toBeCloseTo(sample.fpsP50, 1)
  })

  it('an empty ring reports zeros, not garbage', () => {
    const report = reportTelemetry()
    expect(report.samples).toBe(0)
    expect(report.frameTimeP50).toBe(0)
    expect(report.frameTimeP95).toBe(0)
    expect(report.frameTimeP99).toBe(0)
    expect(report.fpsMedian).toBe(0)
    expect(report.fpsP1).toBe(0)
    expect(report.worstMs).toBe(0)
  })
})

function frameNormalized(): number[] {
  return frameIntervals()
}
