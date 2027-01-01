/**
 * @file budgets.test.ts
 * @description The load budget is a gate
 * (CITY-PERF-R008 amendment 2026-11-20).
 */
// spec: CITY-PERF-R008
import { statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BUDGETS } from '../../src/engine/core/budgets'
import { KIT_DIR, kitBuilt, readKitLock } from '../support/kit'


describe('load_budgets', () => {
  // The kit loads a family only when a placed form needs it (CITY-KIT-R016), so the initial load is what the runtime
  // reads at startup: the catalog, the lock and the imported sources (the shared rig).
  it.skipIf(!kitBuilt)('fits the startup set of the built kit inside the initial-load budget', () => {
    const startup = ['catalog.json', 'assets.lock.json', ...readKitLock().filter((f) => f.source !== undefined).map((f) => f.file)]
    const bytes = startup.reduce((n, f) => n + statSync(join(KIT_DIR, f)).size, 0)
    expect(bytes).toBeLessThanOrEqual(BUDGETS.initialLoadBytes)
  })
})
