/**
 * @file programs.test.ts
 * @description CITY-RENDER-R001.5: the compiled program count is a budget, not an aspiration. The gate
 * `programBreaches` stays silent at or below the budget and names `programs` above it; the budget is 96
 * against the measured 59 on the software profile (chromium, seed 42, low tier).
 */
// spec: CITY-RENDER-R001.5
import { describe, expect, it } from 'vitest'
import { BUDGETS, programBreaches } from '../../../src/engine/core/budgets'

describe('the compiled program budget', () => {
  // spec: CITY-RENDER-R001.5
  it('program_budget_guard_fails_on_growth', () => {
    expect(BUDGETS.programs).toBe(96)
    expect(programBreaches(0)).toEqual([])
    expect(programBreaches(59)).toEqual([])
    expect(programBreaches(BUDGETS.programs)).toEqual([])
    expect(programBreaches(BUDGETS.programs + 1)).toEqual(['programs'])
    expect(programBreaches(500)).toEqual(['programs'])
  })
})
