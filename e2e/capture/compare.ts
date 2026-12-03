// spec: CITY-CAPTURE-R003.1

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
import { readFileSync } from 'node:fs'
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
