import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const REPO_ROOT = join(import.meta.dirname, '..', '..')
const release = readFileSync(join(REPO_ROOT, '.github/workflows/release.yml'), 'utf8')
const manifest = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')) as {
  name: string
  version: string
  publishConfig: { access: string; provenance: boolean }
}

describe('release workflow', () => {
  // spec: CITY-PACKAGE-R003.1
  it('release_workflow_calls_the_shared_npm_lane_on_tags_only', () => {
    expect(release).toMatch(/on:\n {2}push:\n {4}tags: \['v\*'\]\n/)
    expect(release).not.toMatch(/branches:|pull_request/)
    expect(release).toContain('uses: Knuckles-Team/pipelines/.github/workflows/npm_pipeline.yml@main')
    expect(release).toMatch(/publish: true/)
    expect(release).toContain('NPM_TOKEN: ${{ secrets.NPM_TOKEN }}')
    expect(release).toMatch(/id-token: write/)
  })

  // spec: CITY-PACKAGE-R003.1
  it('bumpversion_names_package_json_at_the_package_version', () => {
    const bump = readFileSync(join(REPO_ROOT, '.bumpversion.cfg'), 'utf8')
    expect(bump).toContain('[bumpversion:file:package.json]')
    expect(bump).toContain(`current_version = ${manifest.version}`)
  })

  // spec: CITY-PACKAGE-R001.1
  it('the_package_is_scoped_public_and_provenance_signed', () => {
    expect(manifest.name).toBe('@knuckles-team/arbora-city')
    expect(manifest.publishConfig).toEqual({ access: 'public', provenance: true })
  })
})
