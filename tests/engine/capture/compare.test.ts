// spec: CITY-CAPTURE-R003.1
// spec: CITY-CAPTURE-R003.2
import { execSync } from 'node:child_process'
import { describe, it, expect } from 'vitest'
import { readApproved, APPROVED_KEYS, compareGoldens, MEAN_THRESHOLD, MAX_THRESHOLD, type ApprovedGoldens } from '../../../e2e/capture/compare'
import type { CaptureInput } from '../../../e2e/capture/compare'

describe('approved_file_shape_and_no_png_tracked', () => {
  it('holds exactly the 8 camera-time keys', () => {
    const approved = readApproved()
    expect(Object.keys(approved).sort()).toEqual([...APPROVED_KEYS].sort())
    expect(Object.keys(approved)).toHaveLength(8)
  })

  it('decodes each grid to exactly 2304 bytes and keeps a 64-hex sha256', () => {
    const approved = readApproved()
    for (const [key, value] of Object.entries(approved)) {
      expect(Buffer.from(value.grid, 'base64'), key).toHaveLength(2304)
      expect(value.sha256, key).toMatch(/^[0-9a-f]{64}$/)
    }
  })

  it('tracks no .png files under e2e/goldens/', () => {
    const tracked = execSync('git ls-files e2e/goldens', { encoding: 'utf8' })
      .split('\n').filter(Boolean)
    expect(tracked.length).toBeGreaterThan(0)
    for (const path of tracked) {
      expect(path.endsWith('.png'), path).toBe(false)
      expect(path.endsWith('.json'), path).toBe(true)
    }
    expect(tracked).toContain('e2e/goldens/approved.json')
  })
})

// --- CITY-CAPTURE-R003.2: compare fails on a mean or a single-cell difference ---

/** Build an approved record with a uniform approved grid (all cells `value`). */
function approvedWith(value: number, key: string): ApprovedGoldens {
  const grid = new Uint8Array(2304).fill(value)
  return { [key]: { grid: Buffer.from(grid).toString('base64'), sha256: '00'.repeat(32) } }
}

/** Grid with every cell at `value`, except `at` (index) at `value2`. */
function gridAt(value: number, at?: { index: number; value: number }): Uint8Array {
  const grid = new Uint8Array(2304).fill(value)
  if (at) grid[at.index] = at.value
  return grid
}

describe('mean_and_max_thresholds', () => {
  it('a grid shifted by 20 passes', () => {
    const approved = approvedWith(100, 'dense-core-noon')
    const captures: Record<string, CaptureInput> = { 'dense-core-noon': { grid: gridAt(120) } }
    const [result] = compareGoldens(captures, approved)
    expect(result.passed).toBe(true)
    expect(result.reason).toBeNull()
    expect(result.mean).toBeCloseTo(20, 5)
    expect(result.max).toBe(20)
  })

  it('a shift of 30 fails on mean', () => {
    const approved = approvedWith(100, 'dense-core-noon')
    const captures: Record<string, CaptureInput> = { 'dense-core-noon': { grid: gridAt(130) } }
    const [result] = compareGoldens(captures, approved)
    expect(result.passed).toBe(false)
    expect(result.reason).toBe('mean')
    expect(result.mean).toBeCloseTo(30, 5)
  })

  it('one cell shifted by 97 fails on max', () => {
    const approved = approvedWith(50, 'suburban-street-noon')
    const captures: Record<string, CaptureInput> = {
      'suburban-street-noon': { grid: gridAt(50, { index: 0, value: 147 }) },
    }
    const [result] = compareGoldens(captures, approved)
    expect(result.passed).toBe(false)
    expect(result.reason).toBe('max')
    expect(result.max).toBe(97)
    expect(result.mean).toBeLessThan(25.5)
  })

  it('a missing approved entry fails', () => {
    const captures: Record<string, CaptureInput> = { 'dense-core-noon': { grid: gridAt(100) } }
    const [result] = compareGoldens(captures, { other: approvedWith(0, 'other').other })
    expect(result.passed).toBe(false)
    expect(result.reason).toBe('missing-approved')
  })

  it('a mean of exactly 25.5 and a max of 26 passes', () => {
    // 1152 cells at +25 and 1152 cells at +26 → mean 25.5, max 26
    const grid = new Uint8Array(2304)
    for (let i = 0; i < 2304; i++) grid[i] = i < 1152 ? 125 : 126
    const approved = approvedWith(100, 'skyline-noon')
    const captures: Record<string, CaptureInput> = { 'skyline-noon': { grid } }
    const [result] = compareGoldens(captures, approved)
    expect(result.passed).toBe(true)
    expect(result.reason).toBeNull()
    expect(result.mean).toBeCloseTo(25.5, 5)
    expect(result.max).toBe(26)
  })

  it('a max of exactly 96 passes', () => {
    const grid = new Uint8Array(2304)
    for (let i = 0; i < 2304; i++) grid[i] = 50
    grid[0] = 50 + 96
    const approved = approvedWith(50, 'skyline-noon')
    const captures: Record<string, CaptureInput> = { 'skyline-noon': { grid } }
    const [result] = compareGoldens(captures, approved)
    expect(result.passed).toBe(true)
    expect(result.max).toBe(96)
  })

  it('an approved entry with no capture fails', () => {
    const approved = approvedWith(100, 'dense-core-noon')
    const [result] = compareGoldens({}, approved)
    expect(result.passed).toBe(false)
    expect(result.reason).toBe('missing-capture')
  })

  it('MEAN and MAX thresholds are the spec values', () => {
    expect(MEAN_THRESHOLD).toBe(25.5)
    expect(MAX_THRESHOLD).toBe(96)
  })
})
