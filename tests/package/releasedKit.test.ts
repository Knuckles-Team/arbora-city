// spec: CITY-PACKAGE-R003.4
import { spawnSync } from 'node:child_process'
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'
import { writeKitFixture } from '../support/kitFixture'

const work = mkdtempSync(join(tmpdir(), 'released-kit-test-'))
const release = join(work, 'release')
const COMMIT = 'a'.repeat(40)
const TARBALL = 'arbora-city-kit-9.9.9.tar.gz'

/** A `gh` that answers from the `release` directory, as the real one answers for a published release. */
const GH = `#!/usr/bin/env node
const { copyFileSync, existsSync, readdirSync } = require('node:fs')
const { join } = require('node:path')
const args = process.argv.slice(2)
if (process.env.GH_BROKEN) { console.error('gh: Bad gateway (HTTP 502)'); process.exit(1) }
const dir = process.env.RELEASE_DIR
if (args[0] === 'api') {
  if (!existsSync(dir)) { console.error('gh: Not Found (HTTP 404)'); process.exit(1) }
  console.log(JSON.stringify({ assets: readdirSync(dir).map((name) => ({ name })) }))
} else if (args[0] === 'release' && args[1] === 'download') {
  const out = args[args.indexOf('--dir') + 1]
  args.forEach((arg, i) => { if (arg === '--pattern') copyFileSync(join(dir, args[i + 1]), join(out, args[i + 1])) })
} else { console.error('unexpected: gh ' + args.join(' ')); process.exit(9) }
`

function look(env: Record<string, string> = {}): { status: number | null; stderr: string; output: string } {
  const output = join(work, 'output')
  rmSync(output, { force: true })
  const r = spawnSync('node', [join(REPO_ROOT, 'scripts', 'released-kit.mjs')], {
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: `${join(work, 'bin')}:${process.env.PATH}`,
      RELEASE_DIR: release,
      TAG: 'v9.9.9',
      GITHUB_REPOSITORY: 'Knuckles-Team/arbora-city',
      GITHUB_SHA: COMMIT,
      GITHUB_OUTPUT: output,
      ...env,
    },
  })
  return { status: r.status, stderr: r.stderr, output: existsSync(output) ? readFileSync(output, 'utf8') : '' }
}

/** Attach a freshly packed kit to the release, as the kit job does. */
function publish(): void {
  rmSync(release, { recursive: true, force: true })
  mkdirSync(release)
  writeKitFixture(join(work, 'kit'))
  const args = ['--kit', join(work, 'kit'), '--out', release, '--version', '9.9.9', '--commit', COMMIT, '--kit-json', join(release, 'kit.json')]
  const r = spawnSync('node', [join(REPO_ROOT, 'scripts', 'pack-kit.mjs'), ...args], { encoding: 'utf8' })
  expect(r.status, r.stderr).toBe(0)
  copyFileSync(join(work, 'kit', 'assets.lock.json'), join(release, 'assets.lock.json'))
}

describe('a repeated release run (CITY-PACKAGE-R003.4)', () => {
  beforeAll(() => {
    mkdirSync(join(work, 'bin'))
    writeFileSync(join(work, 'bin', 'gh'), GH)
    chmodSync(join(work, 'bin', 'gh'), 0o755)
  })
  afterAll(() => rmSync(work, { recursive: true, force: true }))

  it('a_repeat_keeps_the_released_kit_and_a_first_run_builds_one', () => {
    rmSync(release, { recursive: true, force: true })
    expect(look()).toMatchObject({ status: 0, output: 'reuse=false\n' })
    publish()
    expect(look()).toMatchObject({ status: 0, output: 'reuse=true\n' })
  })

  it('a_release_that_is_not_the_kit_of_this_commit_is_refused', () => {
    const refused = (code: string, env?: Record<string, string>): void => {
      const r = look(env)
      expect(r.status, r.stderr).toBe(1)
      expect(r.stderr).toContain(`::error::${code}: `)
      expect(r.output).toBe('')
    }
    publish()
    refused('KIT_RELEASE_MISMATCH', { GITHUB_SHA: 'b'.repeat(40) })
    // A failed read is never taken for a missing release.
    refused('KIT_RELEASE_UNREADABLE', { GH_BROKEN: '1' })

    const tarball = readFileSync(join(release, TARBALL))
    tarball[tarball.length - 1] ^= 1
    writeFileSync(join(release, TARBALL), tarball)
    refused('KIT_RELEASE_MISMATCH')

    publish()
    writeFileSync(join(release, 'assets.lock.json'), '[]\n')
    refused('KIT_RELEASE_MISMATCH')

    publish()
    rmSync(join(release, 'kit.json'))
    refused('KIT_RELEASE_INCOMPLETE')
  })
})
