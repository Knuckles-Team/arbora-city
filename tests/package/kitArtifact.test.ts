// spec: CITY-PACKAGE-R003.2
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, utimesSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { ensureBuilt } from '../support/build'
import { REPO_ROOT } from '../support/kit'
import { KIT_FIXTURE_FILES, writeKitFixture } from '../support/kitFixture'

const work = mkdtempSync(join(tmpdir(), 'kit-artifact-'))
const SCRIPT = join(REPO_ROOT, 'scripts', 'pack-kit.mjs')

function pack(out: string): { tarball: Buffer; pointer: { version: string; url: string; sha256: string; bytes: number } } {
  const kitJson = join(out, 'kit.json')
  const r = spawnSync('node', [SCRIPT, '--kit', join(work, 'kit'), '--out', out, '--version', '9.9.9', '--commit', 'c0ffee', '--kit-json', kitJson], { encoding: 'utf8' })
  expect(r.status, r.stderr).toBe(0)
  return {
    tarball: readFileSync(join(out, 'arbora-city-kit-9.9.9.tar.gz')),
    pointer: JSON.parse(readFileSync(kitJson, 'utf8')) as { version: string; url: string; sha256: string; bytes: number },
  }
}

describe('the kit release artifact (CITY-PACKAGE-R003.2)', () => {
  afterAll(() => rmSync(work, { recursive: true, force: true }))

  it('pack_is_byte_reproducible_and_kit_json_matches', () => {
    writeKitFixture(join(work, 'kit'))
    const first = pack(join(work, 'a'))
    // A later build of the same tree: every file's time moves on.
    const later = new Date(Date.now() + 2000)
    for (const p of KIT_FIXTURE_FILES) utimesSync(join(work, 'kit', p), later, later)
    const second = pack(join(work, 'b'))

    const digest = (b: Buffer): string => createHash('sha256').update(b).digest('hex')
    expect(digest(second.tarball)).toBe(digest(first.tarball))
    expect(first.pointer).toEqual({
      version: '9.9.9',
      url: 'https://github.com/Knuckles-Team/arbora-city/releases/download/v9.9.9/arbora-city-kit-9.9.9.tar.gz',
      sha256: digest(first.tarball),
      bytes: first.tarball.length,
      commit: 'c0ffee',
    })
    // A standard tar reads it: sorted names, owner 0, time 0.
    const listing = execFileSync('tar', ['-tvzf', join(work, 'a', 'arbora-city-kit-9.9.9.tar.gz')], { encoding: 'utf8', env: { ...process.env, TZ: 'UTC' } })
    const names = listing.trim().split('\n').map((l) => l.split(/\s+/).pop())
    expect(names).toEqual(KIT_FIXTURE_FILES)
    expect(listing).toContain('1970-01-01')
    // No kit directory means no pack.
    const none = spawnSync('node', [SCRIPT, '--kit', join(work, 'missing'), '--out', work], { encoding: 'utf8' })
    expect(none.status).toBe(1)
  })
  it('a_packed_package_without_its_kit_is_refused', () => {
    // The built package itself, so its `files` list decides what is packed.
    const root = join(work, 'package')
    mkdirSync(root)
    cpSync(join(REPO_ROOT, 'package.json'), join(root, 'package.json'))
    cpSync(ensureBuilt(), join(root, 'dist'), { recursive: true })
    const kitJson = join(root, 'dist', 'kit.json')
    rmSync(kitJson, { force: true })
    const check = (): { status: number | null; stderr: string } => spawnSync('node', [join(REPO_ROOT, 'scripts', 'check-packed-kit.mjs'), '--root', root], { encoding: 'utf8' })

    const bare = check()
    expect(bare.status).toBe(1)
    expect(bare.stderr).toContain('KIT_FILES_MISSING: the packed file holds no dist/kit.json')

    const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { version: string }
    writeKitFixture(join(work, 'kit'))
    const packFor = (v: string): void => {
      const r = spawnSync('node', [SCRIPT, '--kit', join(work, 'kit'), '--out', work, '--version', v, '--kit-json', kitJson], { encoding: 'utf8' })
      expect(r.status, r.stderr).toBe(0)
    }
    packFor('9.9.9')
    expect(check().stderr).toContain(`KIT_POINTER_INVALID: kit.json is for 9.9.9, the package is ${version}`)
    packFor(version)
    const whole = check()
    expect(whole.status, whole.stderr).toBe(0)

    // The installed command, started through a link as package managers do, gives a host the kit and the engines.
    const link = join(work, 'arbora-city-kit')
    symlinkSync(join(root, 'dist', 'bin', 'fetch-kit.js'), link)
    const out = join(work, 'host-kit')
    const fetched = spawnSync('node', [link, '--out', out, '--from', join(work, `arbora-city-kit-${version}.tar.gz`)], { encoding: 'utf8' })
    expect(fetched.status, fetched.stderr).toBe(0)
    for (const f of [...KIT_FIXTURE_FILES, 'upstream/upstream.lock.json']) expect(existsSync(join(out, f)), f).toBe(true)
  })
})
