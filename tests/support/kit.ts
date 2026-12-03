/**
 * Locations of the generated kit for suites that read built assets. The kit is
 * a build product and is never committed (constitution R-IV). A suite that
 * needs it runs when the kit is present. Where the kit is required
 * (`CITY_KIT_REQUIRED=1`, the CI kit job), a missing kit fails every suite
 * that imports this module instead of skipping it (CITY-KIT-R020).
 */
// spec: CITY-KIT-R020
import { existsSync } from 'node:fs'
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
