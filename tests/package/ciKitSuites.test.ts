/**
 * @description CITY-KIT-R021: the CI job `kit-suites` builds the kit, stages it, and runs every suite that imports the
 * built kit with the kit required, and the single required check waits for it.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const REPO_ROOT = join(import.meta.dirname, '..', '..')
const ci = readFileSync(join(REPO_ROOT, '.github/workflows/ci.yml'), 'utf8')

function testFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? testFiles(join(dir, e.name)) : e.name.endsWith('.test.ts') ? [join(dir, e.name)] : []))
}

describe('CITY-KIT-R021 the kit-suites CI job', () => {
  // spec: CITY-KIT-R021
  it('kit_suites_job_builds_the_kit_and_requires_it', () => {
    const job = ci.slice(ci.indexOf('  kit-suites:'), ci.indexOf('  upstream-browsers:'))
    expect(job.length).toBeGreaterThan(0)
    expect(job.indexOf('pnpm run kit:build')).toBeGreaterThan(-1)
    expect(job.indexOf('pnpm run kit:build')).toBeLessThan(job.indexOf('pnpm exec vitest run'))
    expect(job).toContain('cp -r build/kit build/kit-public/city-assets')
    expect(job).toContain("CITY_KIT_REQUIRED: '1'")
    expect(job).toContain('CITY_KIT_PUBLIC_DIR: build/kit-public')
    // spec: CITY-PACKAGE-R003.2
    expect(job).toMatch(/pnpm run kit:pack\n\s+node dist\/bin\/fetch-kit\.js --out \S+ --from build\/arbora-city-kit-\*\.tar\.gz\n\s+node scripts\/check-packed-kit\.mjs/)
    expect(job).not.toMatch(/continue-on-error/)
    const importers = testFiles(join(REPO_ROOT, 'tests'))
      .filter((f) => readFileSync(f, 'utf8').includes(['kit', 'Built'].join('')))
      .map((f) => relative(REPO_ROOT, f))
    expect(importers.length).toBeGreaterThan(0)
    for (const f of importers) expect(job, f).toContain(f)
    expect(ci).toMatch(/ci-required:[\s\S]*needs: \[[^\]]*kit-suites/)
  })
})
