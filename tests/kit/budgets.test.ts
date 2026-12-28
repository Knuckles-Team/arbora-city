/**
 * @file budgets.test.ts
 * @description CITY-KIT-R004: triangle budgets per category and level of detail.
 */
// spec: CITY-KIT-R004
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { kitStyle } from '../../src/engine/kit/style'
import { py } from '../support/pyvalidate'
import { builtKit, kitAvailable } from '../support/builtKit'

const catalog = (families: unknown[]): string => {
  const dir = mkdtempSync(join(tmpdir(), 'kit-bud-'))
  writeFileSync(join(dir, 'catalog.json'), JSON.stringify({ families }))
  return dir
}

describe('CITY-KIT-R004 budgets', () => {
  it('every_family_lod_is_within_its_budget', async () => {
    // the numbers of the row
    const { materials: _materials, ...triangles } = kitStyle.budgets
    expect(triangles).toEqual({
      prop: [5600, 140, 60],
      vehicle: [11300, 1050, 290],
      character: [4000, 1500, 400],
      'building-small': [10900, 1150, 290],
      'building-large': [13800, 2500, 700],
      skyscraper: [6000, 2000, 500],
      road: [6100, 180, 50],
      nature: [3900, 290, 70],
      interior: [10600, 230],
    })
    expect(py(catalog([{ id: 'ok', category: 'prop', triangles: [5600, 140, 60] }]), 'v.check_budgets(out)').value.passed).toBe(true)
    // a fixture family over the cap fails with its name and count
    const bad = py(catalog([{ id: 'fat.prop', category: 'prop', triangles: [5601, 140, 60] }]), 'v.check_budgets(out)').value
    expect(bad.passed).toBe(false)
    expect(bad.over).toEqual([{ family: 'fat.prop', lod: 0, triangles: 5601, budget: 5600 }])
    // a category with no budget cannot pass
    const unknown = py(catalog([{ id: 'x', category: 'arch', triangles: [1, 1, 1] }]), 'v.check_budgets(out)').value
    expect(unknown.over[0]).toMatchObject({ family: 'x', problem: 'BUDGET_CATEGORY_UNKNOWN' })
    if (!kitAvailable) return
    const { dir } = await builtKit()
    expect(py(dir, 'v.check_budgets(out)').value.passed).toBe(true)
  }, 300_000)
})
