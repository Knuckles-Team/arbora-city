// spec: CITY-KIT-R009, CITY-PACKAGE-R001.6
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

describe('the package project runs apart from the unit suites', () => {
  it('splits the vitest projects across two parallel jobs that ci-required waits on', () => {
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')) as { scripts: Record<string, string> }
    expect(pkg.scripts['test:core']).toContain("--project '!package'")
    expect(pkg.scripts['test:package']).toContain('--project package')
    expect(ci).toContain('test: pnpm run test:core')
    const job = ci.match(/package-suites:[\s\S]*?(?=\n {2}planet-engine:)/)
    expect(job, 'the package-suites job exists').not.toBeNull()
    expect(job![0]).toContain('pnpm run test:package')
    expect(job![0]).not.toContain('needs:')
    expect(ci.match(/ci-required:[\s\S]*?needs: \[([^\]]*)\]/)![1]).toContain('package-suites')
  })
})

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

describe('the spine acceptance lane gates the merge', () => {
  // spec: CITY-PACKAGE-R001.6
  it('the_spine_preview_lane_gates_the_slice', () => {
    const jobMatch = ci.match(/spine-preview:[\s\S]*?(?=\n {2}#|\n {2}[a-z][\w-]*:|$)/)
    expect(jobMatch, 'the spine-preview job exists').not.toBeNull()
    const job = jobMatch![0]
    // The lane reads the built kit and the planet module from the working tree, so both are built in the job.
    expect(job).toContain('pnpm run kit:build')
    expect(job).toContain('pnpm run planet:build')
    expect(job).toContain('playwright install')
    expect(job).toContain('universe-preview.config.ts')
    expect(ci.match(/ci-required:[\s\S]*?needs: \[([^\]]*)\]/)![1]).toContain('spine-preview')
  })
})
