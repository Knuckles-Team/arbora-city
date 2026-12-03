/**
 * @file buildData.test.ts
 * @description CITY-MAPPING-R004.2: the build publishes the coverage manifest.
 * CITY-SOURCE-R011.4: the build ships the scenarios and their schema.
 */
// spec: CITY-MAPPING-R004.2, CITY-SOURCE-R011.4
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { loadCatalog } from '../../src/engine/mapping/catalog'
import { buildCoverage } from '../../src/engine/mapping/coverage'
import { ensureBuilt } from '../support/build'
import { REPO_ROOT } from '../support/kit'

describe('the build data step', () => {
  // spec: CITY-MAPPING-R004.2
  it('build_publishes_the_coverage_manifest', () => {
    const dist = ensureBuilt()
    const built = JSON.parse(readFileSync(join(dist, 'mapping', 'coverage.json'), 'utf8')) as unknown
    expect(built).toEqual(JSON.parse(JSON.stringify(buildCoverage(loadCatalog()))))

    const exportsMap = (JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')) as { exports: Record<string, string> }).exports
    expect(exportsMap['./mapping/coverage.json']).toBe('./dist/mapping/coverage.json')

    const out = mkdtempSync(join(tmpdir(), 'city-pack-'))
    try {
      const listing = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts', '--pack-destination', out], {
        cwd: REPO_ROOT,
        encoding: 'utf8',
      })
      const files = (JSON.parse(listing) as { files: { path: string }[] }[])[0].files.map((f) => f.path)
      expect(files).toContain('dist/mapping/coverage.json')
    } finally {
      rmSync(out, { recursive: true, force: true })
    }

    const tracked = execFileSync('git', ['ls-files', '--', '*coverage.json'], { cwd: REPO_ROOT, encoding: 'utf8' })
    expect(tracked.trim()).toBe('')
  })

  // spec: CITY-SOURCE-R011.4
  it('build_ships_every_scenario_and_a_schema_that_accepts_them', () => {
    const dist = ensureBuilt()
    const dir = join(dist, 'scenarios')
    const files = readdirSync(dir).sort()
    expect(files.filter((f) => f !== 'scenario.schema.json')).toHaveLength(14)
    expect(files).toContain('scenario.schema.json')
    const schema = z.fromJSONSchema(JSON.parse(readFileSync(join(dir, 'scenario.schema.json'), 'utf8')))
    for (const file of files.filter((f) => f !== 'scenario.schema.json')) {
      const doc = JSON.parse(readFileSync(join(dir, file), 'utf8')) as Record<string, unknown>
      expect(schema.safeParse(doc).success, file).toBe(true)
      expect(doc).toEqual(JSON.parse(readFileSync(join(REPO_ROOT, 'scenarios', file), 'utf8')))
      expect(schema.safeParse({ ...doc, extra: 1 }).success).toBe(false)
    }
    const exportsMap = (JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')) as { exports: Record<string, string> }).exports
    expect(exportsMap['./scenarios/*']).toBe('./dist/scenarios/*')
    const tracked = execFileSync('git', ['ls-files', '--', '*scenario.schema.json'], { cwd: REPO_ROOT, encoding: 'utf8' })
    expect(tracked.trim()).toBe('')
  })
})
