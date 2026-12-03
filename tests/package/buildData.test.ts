/**
 * @file buildData.test.ts
 * @description CITY-MAPPING-R004.2: the build publishes the coverage manifest.
 */
// spec: CITY-MAPPING-R004.2
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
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
})
