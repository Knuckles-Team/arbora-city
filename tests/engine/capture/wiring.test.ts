// spec: CITY-CAPTURE-R002.5
/**
 * @file wiring.test.ts
 * @description CITY-CAPTURE-R002.5: one script runs capture then compare —
 * `test:golden` in package.json runs the golden capture suite, the CI job
 * `golden` runs the script, and ci-required waits on the job.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../../support/kit'

const ci = readFileSync(join(REPO_ROOT, '.github', 'workflows', 'ci.yml'), 'utf8')
const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')) as { scripts: Record<string, string> }

/** The `golden` job block of ci.yml: from its key to the next comment or job. */
function goldenJob(): string {
  const job = ci.match(/\n {2}golden:[\s\S]*?(?=\n {2}#|\n {2}[a-z][\w-]*:|$)/)
  expect(job, 'the golden job exists').not.toBeNull()
  return job![0]
}

describe('the golden wiring', () => {
  it('test_golden_script_and_ci_job_exist', () => {
    const script = pkg.scripts['test:golden']
    expect(script, 'package.json holds test:golden').toBeDefined()
    expect(script).toContain('playwright test')
    expect(script).toContain('--project=chromium')
    expect(script).toContain('e2e/capture/golden.browser.ts')
    expect(goldenJob()).toContain('pnpm run test:golden')
    expect(ci.match(/ci-required:[\s\S]*?needs: \[([^\]]*)\]/)![1], 'ci-required waits on golden').toContain('golden')
  })
})

// spec: CITY-CAPTURE-R003.5
describe('the capture artifact upload', () => {
  it('ci_uploads_capture_artifact_always', () => {
    const job = goldenJob()
    const upload = job.slice(job.indexOf('- uses: actions/upload-artifact@'))
    expect(upload, 'the golden job uploads an artifact').toContain('actions/upload-artifact@')
    expect(upload).toContain('name: golden-captures')
    expect(upload).toContain('path: build/captures/*.png')
    // The upload runs even when the compare fails, so the pictures of the regression are readable.
    expect(upload).toContain('if: always()')
  })
})
