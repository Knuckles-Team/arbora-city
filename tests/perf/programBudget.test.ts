/**
 * @file programBudget.test.ts
 * @description CITY-RENDER-R001.5: the city scene's compiled program count, measured by
 * `e2e/render.browser.ts::city_program_count_under_budget` on the software profile and written to
 * `build/bench/programs.json`. This test judges the recorded count against `BUDGETS.programs` and fails
 * when the count has grown past the budget. It runs only in the `perf` vitest project (`pnpm run perf`,
 * the perf CI job), never in the browser suite or the per-commit unit suite.
 */
// spec: CITY-RENDER-R001.5
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BUDGETS, programBreaches } from '../../src/engine/core/budgets'
import { REPO_ROOT } from '../support/kit'

const FILE = join(REPO_ROOT, 'build', 'bench', 'programs.json')

describe('the compiled program budget', () => {
  // spec: CITY-RENDER-R001.5
  it('measured_program_count_within_budget', () => {
    const record = JSON.parse(readFileSync(FILE, 'utf8')) as { programs: number }
    expect(programBreaches(record.programs), `PROGRAM_BUDGET_EXCEEDED the scene compiles ${record.programs} programs, budget ${BUDGETS.programs}`).toEqual([])
  })
})
