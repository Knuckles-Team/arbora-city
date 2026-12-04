/**
 * @file recipes.test.ts
 * @description CITY-KIT-R025: kit:validate runs one verifier per authoring recipe.
 */
// spec: CITY-KIT-R025
import { readFileSync } from 'node:fs'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'
import { py } from '../support/pyvalidate'

const SECTIONS = ['gltf', 'budgets', 'lod', 'meshlets', 'materials', 'effects', 'noiseGraphs', 'golden']

describe('CITY-KIT-R025 recipe verifiers', () => {
  it('validate_runs_every_recipe_verifier', () => {
    const out = mkdtempSync(join(tmpdir(), 'kit-rec-'))
    // every section present and passing: the report holds the eight sections in order
    const all = py(out, `v.validate(out, {n: (lambda o: {'passed': True}) for n in v.SECTIONS})`)
    expect(all.ok).toBe(true)
    expect(Object.keys(JSON.parse(readFileSync(join(out, 'validation.json'), 'utf8')))).toEqual(SECTIONS)
    expect(py(out, 'v.SECTIONS').value).toEqual(SECTIONS)
    // removing the noiseGraphs verifier refuses KIT_VERIFIER_MISSING
    const missing = py(out, `v.validate(out, {n: (lambda o: {'passed': True}) for n in v.SECTIONS if n != 'noiseGraphs'})`)
    expect(missing.ok).toBe(false)
    expect(missing.error).toContain('KIT_VERIFIER_MISSING')
    expect(missing.error).toContain('noiseGraphs')
    // a failed section fails the run
    const failed = py(out, `v.validate(out, {n: (lambda o, n=n: {'passed': n != 'golden'}) for n in v.SECTIONS})`)
    expect(failed.ok).toBe(false)
    expect(failed.error).toContain('KIT_VALIDATION_FAILED')
    // the real registry has a verifier for every section, in order
    expect(py(out, 'list(v.VERIFIERS)').value).toEqual(SECTIONS)
    // every recipe names an existing section
    const recipes = readFileSync(join(REPO_ROOT, 'skills', 'arbora-city-kit', 'references', 'recipes.md'), 'utf8')
    const rows = recipes.split('\n').filter((l) => /^\| \d\. /.test(l))
    expect(rows).toHaveLength(5)
    for (const row of rows) {
      const names = [...row.split('|')[4].matchAll(/`(\w+)`/g)].map((m) => m[1])
      expect(names.length).toBeGreaterThan(0)
      for (const n of names) expect(SECTIONS, row).toContain(n)
    }
  })
})
