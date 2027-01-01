/**
 * @file memory.test.ts
 * @description CITY-PERF-R010.4: the GPU and heap budgets of each tier.
 */
import { describe, expect, it } from 'vitest'
import { memoryBudgetMB } from '../../../src/engine/core/budgets'

describe('memory budgets per tier', () => {
  it('budget_table_per_tier', () => {
    expect(memoryBudgetMB).toEqual({
      low: { gpu: 256, heap: 256 },
      medium: { gpu: 512, heap: 384 },
      high: { gpu: 1024, heap: 512 },
    })
  })
})
