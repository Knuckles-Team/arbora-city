/**
 * Locations of the generated kit for suites that read built assets. The kit is
 * a build product and is never committed (constitution R-IV). A suite that
 * needs it runs when the kit is present. Where the kit is required
 * (`CITY_KIT_REQUIRED=1`, the CI kit job), a missing kit fails every suite
 * that imports this module instead of skipping it (CITY-KIT-R020).
 */
// spec: CITY-KIT-R020
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const REPO_ROOT = join(__dirname, '..', '..')

/** The directory holding `city-assets/`; `CITY_KIT_PUBLIC_DIR` overrides it. */
export const PUBLIC_DIR = process.env.CITY_KIT_PUBLIC_DIR ?? join(REPO_ROOT, 'public')

/** True when the run must have a built kit. */
export const kitRequired = process.env.CITY_KIT_REQUIRED === '1'

const LOCK = join(PUBLIC_DIR, 'city-assets', 'assets.lock.json')

/** True when the lock file of a built kit is present. */
export const kitBuilt = existsSync(LOCK)

if (kitRequired && !kitBuilt) throw new Error(`KIT_MISSING: the kit is required and ${LOCK} does not exist`)

/** The directory of the built kit as the suites read it: `build/kit/` staged as `city-assets/` (CITY-KIT-R021). */
export const KIT_DIR = join(PUBLIC_DIR, 'city-assets')

/** One kit family of `catalog.json` (CITY-KIT-R016). */
export interface KitFamily {
  id: string
  file: string
  category: string
  bounds: [[number, number, number], [number, number, number]]
  triangles: [number, number, number]
  sha256: string
  bytes: number
}

/** One file of the kit lock (CITY-KIT-R016, R018): an imported source also names its `licence` and `source`. */
export interface KitLockEntry {
  file: string
  sha256: string
  bytes: number
  licence?: string
  source?: string
}

/** The families of the built kit; empty where no kit is built. */
export function readKitCatalog(): KitFamily[] {
  return kitBuilt ? (JSON.parse(readFileSync(join(KIT_DIR, 'catalog.json'), 'utf8')) as { families: KitFamily[] }).families : []
}

/** The lock of the built kit; empty where no kit is built. */
export function readKitLock(): KitLockEntry[] {
  return kitBuilt ? (JSON.parse(readFileSync(LOCK, 'utf8')) as KitLockEntry[]) : []
}

/** Footprint (x, z) and height of a family from its bounds. */
export function sizeOf(f: KitFamily): { footprint: [number, number]; height: number } {
  const [lo, hi] = f.bounds
  return { footprint: [hi[0] - lo[0], hi[2] - lo[2]], height: hi[1] - lo[1] }
}
