import { existsSync, readFileSync } from 'node:fs'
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

  // spec: CITY-PACKAGE-R003.2
  it('the_release_attaches_the_kit_before_the_package_publishes', () => {
    const [kit, npm] = release.slice(release.indexOf('\n  kit:\n')).split('\n  npm:\n')
    const at = (step: string): number => {
      const index = kit.indexOf(step)
      expect(index, step).toBeGreaterThan(-1)
      return index
    }
    expect(at('CI_NOT_GREEN')).toBeLessThan(at('run: pnpm run release:kit'))
    expect(at('run: pnpm run release:kit')).toBeLessThan(at('gh release create'))
    expect(kit).toMatch(/arbora-city-kit-\$version\.tar\.gz" build\/kit\/assets\.lock\.json dist\/kit\.json/)
    expect(npm).toMatch(/needs: kit\n/)
    expect(npm).toMatch(/pre-publish: >-\n[^#]*-o dist\/kit\.json[^#]*node dist\/bin\/fetch-kit\.js --out/)
    const scripts = (manifest as unknown as { scripts: Record<string, string> }).scripts
    expect(scripts.prepublishOnly).toBe('node scripts/check-packed-kit.mjs')
    expect(scripts['release:kit']).toBe('pnpm run kit:build && pnpm run kit:pack')
    expect(scripts['kit:pack']).toBe('pnpm run kit:validate && node scripts/pack-kit.mjs')
  })

  // spec: CITY-PACKAGE-R003.4
  it('a_repeated_release_builds_and_attaches_no_second_kit', () => {
    const kit = release.slice(release.indexOf('\n  kit:\n'), release.indexOf('\n  npm:\n'))
    const steps = kit.split(/\n {6}- /).slice(1)
    const look = steps.findIndex((step) => step.includes('run: node scripts/released-kit.mjs'))
    expect(look).toBeGreaterThan(steps.findIndex((step) => step.includes('TAG_VERSION_MISMATCH')))
    expect(steps[look]).toContain('id: released')
    const after = steps.slice(look + 1)
    expect(after.some((step) => step.includes('gh release create'))).toBe(true)
    for (const step of after) expect(step).toContain("if: steps.released.outputs.reuse != 'true'")
    // The build and the attachment come only after the look.
    for (const step of steps.slice(0, look)) expect(step).not.toMatch(/release:kit|gh release/)
  })

  // spec: CITY-PACKAGE-R003.1
  it('package_json_declares_the_version_constant_autoversioner_keeps_equal', () => {
    const declared = (manifest as { autoversioner?: { extra?: { path: string; template: string }[] } }).autoversioner
    expect(declared?.extra).toEqual([
      expect.objectContaining({ path: 'src/engine/runtime/version.ts', template: "PACKAGE_VERSION = '{version}'" }),
    ])
    const source = readFileSync(join(REPO_ROOT, 'src/engine/runtime/version.ts'), 'utf8')
    expect(source).toContain(`PACKAGE_VERSION = '${manifest.version}'`)
    // One tool changes the version, so the retired bump configuration never comes back.
    expect(existsSync(join(REPO_ROOT, '.bumpversion.cfg'))).toBe(false)
  })

  // spec: CITY-PACKAGE-R001.1
  it('the_package_is_scoped_public_and_provenance_signed', () => {
    expect(manifest.name).toBe('@knuckles-team/arbora-city')
    expect(manifest.publishConfig).toEqual({ access: 'public', provenance: true })
  })
})
