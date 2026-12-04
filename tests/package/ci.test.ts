// spec: CITY-KIT-R009
/**
 * @file ci.test.ts
 * @description CITY-KIT-R009: a generated kit file is never committed.
 * .gitignore lists build/, dist/ and public/. The CI job `kit-artifacts-untracked`
 * runs `git ls-files '*.glb' '*.gltf' 'kit/golden/*.png'` and fails on any output.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'

const gitignore = readFileSync(join(REPO_ROOT, '.gitignore'), 'utf8')
const ci = readFileSync(join(REPO_ROOT, '.github', 'workflows', 'ci.yml'), 'utf8')

describe('kit_artifacts_untracked_job_exists', () => {
  it('lists build/, dist/ and public/ in .gitignore', () => {
    for (const entry of ['build/', 'dist/', 'public/']) {
      expect(gitignore.split('\n').some((line) => line.trim() === entry), entry).toBe(true)
    }
  })

  it('has the kit-artifacts-untracked job running the git ls-files command', () => {
    const jobMatch = ci.match(/kit-artifacts-untracked:[\s\S]*?(?=\n\s*#|\n\s*ci-required:|$)/)
    expect(jobMatch, 'the kit-artifacts-untracked job exists').not.toBeNull()
    const job = jobMatch![0]
    expect(job).toContain("git ls-files '*.glb' '*.gltf' 'kit/golden/*.png'")
  })

  it('fails on non-empty ls-files output', () => {
    const jobMatch = ci.match(/kit-artifacts-untracked:[\s\S]*?(?=\n\s*#|\n\s*ci-required:|$)/)
    const job = jobMatch![0]
    // The job captures the output and exits 1 when it is non-empty.
    expect(job).toContain('if [ -n "$tracked" ]')
    expect(job).toContain('exit 1')
  })
})
