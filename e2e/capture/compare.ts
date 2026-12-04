// spec: CITY-CAPTURE-R003.1
// spec: CITY-CAPTURE-R003.2
// spec: CITY-CAPTURE-R003.3, CITY-CAPTURE-R003.4

/**
 * Approved goldens: one tracked JSON file holding the 2304-byte luminance grid
 * and the informational SHA-256 of each reference capture (CITY-CAPTURE-R003.1).
 *
 * Keys are `<camera>-<time>` for the four reference cameras at noon and
 * midnight (8 keys). Each value is `{ "grid": <base64 of the 2304 grid bytes>,
 * "sha256": <hex SHA-256 of the full PNG> }`; the sha256 is for information and
 * never decides a result. No PNG file is tracked — constitution rule R-IV
 * forbids committed generated assets.
 *
 * The file is rewritten by `e2e/capture/compare.ts --regenerate` from real
 * captures (CITY-CAPTURE-R003.4). In environments with no capture harness it
 * carries zero-filled placeholder grids and a zero sha256, marked as such by
 * the commit that lands it — regenerate before relying on it.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { lumaGrid } from '../../src/engine/capture/lumaGrid'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

/** `e2e/goldens/approved.json`, relative to the repository root. */
export const APPROVED_PATH = join(ROOT, 'e2e', 'goldens', 'approved.json')

/** The 8 expected keys, one per reference camera at noon and midnight. */
export const APPROVED_KEYS = [
  'dense-core-noon', 'dense-core-midnight',
  'suburban-street-noon', 'suburban-street-midnight',
  'waterfront-canal-noon', 'waterfront-canal-midnight',
  'skyline-noon', 'skyline-midnight',
] as const

/** Decoded golden entry. */
export interface ApprovedGolden {
  /** Base64-encoded 2304-byte luminance grid. */
  grid: string
  /** Hex SHA-256 of the full PNG (informational only). */
  sha256: string
}

export type ApprovedGoldens = Record<string, ApprovedGolden>

/**
 * Parse and validate the approved-goldens file.
 * @param path - Override path (tests). Defaults to the tracked file.
 * @returns The approved goldens, keyed by `<camera>-<time>`.
 * @throws If the file is missing, malformed, or any entry is invalid.
 */
export function readApproved(path: string = APPROVED_PATH): ApprovedGoldens {
  const raw = JSON.parse(readFileSync(path, 'utf8')) as ApprovedGoldens

  const keys = Object.keys(raw).sort()
  const expected = [...APPROVED_KEYS].sort()
  if (keys.length !== expected.length || keys.some((k, i) => k !== expected[i])) {
    throw new Error(
      `approved goldens: expected keys ${JSON.stringify(expected)}, got ${JSON.stringify(keys)}`,
    )
  }

  for (const [key, value] of Object.entries(raw)) {
    if (typeof value?.grid !== 'string' || typeof value?.sha256 !== 'string') {
      throw new Error(`approved goldens: ${key} must be { grid, sha256 }`)
    }
    const grid = Buffer.from(value.grid, 'base64')
    if (grid.length !== 2304) {
      throw new Error(`approved goldens: ${key} grid decodes to ${grid.length} bytes, expected 2304`)
    }
    if (!/^[0-9a-f]{64}$/.test(value.sha256)) {
      throw new Error(`approved goldens: ${key} sha256 is not a 64-hex digest`)
    }
  }
  return raw
}

// --- CITY-CAPTURE-R003.2: the compare fails on a mean or a single-cell difference ----

/** The mean absolute cell difference threshold: 0.1 of 255. */
export const MEAN_THRESHOLD = 25.5
/** The largest single-cell difference threshold. */
export const MAX_THRESHOLD = 96

/** One capture under comparison: either its raw RGBA pixels, or a precomputed grid. */
export interface CaptureInput {
  /** Raw RGBA pixels (4 bytes per pixel, row-major) — the real e2e path. */
  rgba?: Uint8Array | number[]
  width?: number
  height?: number
  /** A precomputed luminance grid (used by tests; skips the lumaGrid decode). */
  grid?: Uint8Array | number[]
}

/** The outcome of comparing one capture against one approved golden. */
export interface GoldenComparison {
  key: string
  passed: boolean
  /** 'mean' | 'max' | 'missing-capture' | 'missing-approved' | null when it passes */
  reason: string | null
  mean: number
  max: number
}

/** Resolve the grid for one capture: either the precomputed one or the decoded one. */
function captureGrid(capture: CaptureInput): Uint8Array {
  if (capture.grid !== undefined) {
    const grid = capture.grid instanceof Uint8Array ? capture.grid : new Uint8Array(capture.grid)
    if (grid.length !== 2304) throw new Error(`grid must be 2304 bytes, got ${grid.length}`)
    return grid
  }
  if (capture.rgba === undefined || !capture.width || !capture.height) {
    throw new Error('capture needs rgba+width+height or a precomputed grid')
  }
  return lumaGrid(capture.rgba, capture.width, capture.height)
}

/** The approved grid for one key, decoded from the approved file. */
function approvedGrid(approved: ApprovedGoldens, key: string): Uint8Array {
  const entry = approved[key]
  if (!entry) throw new Error(`no approved entry for ${key}`)
  return new Uint8Array(Buffer.from(entry.grid, 'base64'))
}

/**
 * Compare captures against the approved goldens.
 *
 * For each capture key, the grid is compared cell-by-cell against the
 * approved grid: `mean` is the mean absolute cell difference and `max` the
 * largest single-cell difference. A capture with no approved entry fails.
 * An approved entry with no capture fails. A pass requires mean <= 25.5
 * AND max <= 96; exact boundaries pass.
 *
 * @param captures - Captures keyed by `<camera>-<time>`.
 * @param approved - The approved goldens (from `readApproved`).
 * @returns One comparison per capture key and per uncaptured golden, in sorted order.
 */
export function compareGoldens(
  captures: Record<string, CaptureInput>,
  approved: ApprovedGoldens,
): GoldenComparison[] {
  const results: GoldenComparison[] = []

  for (const key of Object.keys(captures).sort()) {
    if (!approved[key]) {
      results.push({ key, passed: false, reason: 'missing-approved', mean: NaN, max: NaN })
      continue
    }
    const grid = captureGrid(captures[key])
    const ref = approvedGrid(approved, key)
    let sum = 0
    let max = 0
    for (let i = 0; i < grid.length; i++) {
      const d = Math.abs(grid[i] - ref[i])
      sum += d
      if (d > max) max = d
    }
    const mean = sum / grid.length
    if (mean > MEAN_THRESHOLD) {
      results.push({ key, passed: false, reason: 'mean', mean, max })
    } else if (max > MAX_THRESHOLD) {
      results.push({ key, passed: false, reason: 'max', mean, max })
    } else {
      results.push({ key, passed: true, reason: null, mean, max })
    }
  }

  for (const key of Object.keys(approved).sort()) {
    if (!captures[key]) {
      results.push({ key, passed: false, reason: 'missing-capture', mean: NaN, max: NaN })
    }
  }

  return results
}

// --- CITY-CAPTURE-R003.3: the report shows both figures for every golden ----

/** One line per golden: `<camera>-<time> mean=<m> max=<x> PASS|FAIL`. */
export function formatReport(results: GoldenComparison[]): string {
  const lines: string[] = []
  for (const r of results) {
    const mean = Number.isNaN(r.mean) ? 'n/a' : r.mean.toFixed(1)
    const max = Number.isNaN(r.max) ? 'n/a' : r.max.toFixed(1)
    lines.push(`${r.key} mean=${mean} max=${max} ${r.passed ? 'PASS' : 'FAIL'}`)
  }
  return lines.join('\n')
}

/** Exit code for a report: 1 when any golden failed, 0 otherwise. */
export function reportExitCode(results: GoldenComparison[]): 0 | 1 {
  return results.some((r) => !r.passed) ? 1 : 0
}

// --- CITY-CAPTURE-R003.4: the regenerate flag rewrites the approved file only ----

/** A capture input for regeneration: raw RGBA + PNG bytes, or a precomputed grid. */
export interface RegenerateCapture {
  /** `<camera>-<time>` key. */
  key: string
  /** Raw RGBA pixels (with width/height) or a precomputed 2304-byte grid. */
  rgba?: Uint8Array | number[]
  width?: number
  height?: number
  grid?: Uint8Array | number[]
  /** The full PNG bytes — the informational sha256 is computed from these. */
  png: Buffer
}

/**
 * Compute the grid and SHA-256 of each capture and rewrite the approved
 * file. Only the approved file is rewritten — nothing else on disk changes.
 * Returns the approved record that was written.
 * @throws If the capture set does not cover exactly the expected keys, a
 *   capture lacks a PNG or grid, or the grid is not 2304 bytes.
 */
export function regenerate(captures: RegenerateCapture[], path: string = APPROVED_PATH): ApprovedGoldens {
  const expected = [...APPROVED_KEYS].sort()
  const keys = captures.map((c) => c.key).sort()
  if (keys.length !== expected.length || keys.some((k, i) => k !== expected[i])) {
    throw new Error(`regenerate: expected keys ${JSON.stringify(expected)}, got ${JSON.stringify(keys)}`)
  }

  const approved: ApprovedGoldens = {}
  for (const capture of captures) {
    if (!capture.png) {
      throw new Error(`regenerate: ${capture.key} has no PNG bytes — cannot compute the informational sha256`)
    }
    const grid = captureGrid(capture)
    approved[capture.key] = {
      grid: Buffer.from(grid).toString('base64'),
      sha256: createHash('sha256').update(capture.png).digest('hex'),
    }
  }

  // The written shape must pass readApproved before it lands.
  const json = JSON.stringify(approved, null, 2)
  writeFileSync(path, json, 'utf8')
  return approved
}
