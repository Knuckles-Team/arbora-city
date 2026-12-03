// spec: CITY-PACKAGE-R003.2
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, utimesSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'
import { writeKitFixture } from '../support/kitFixture'

const work = mkdtempSync(join(tmpdir(), 'kit-artifact-'))
const SCRIPT = join(REPO_ROOT, 'scripts', 'pack-kit.mjs')

function pack(out: string): { tarball: Buffer; pointer: { version: string; url: string; sha256: string; bytes: number } } {
  const kitJson = join(out, 'kit.json')
  const r = spawnSync('node', [SCRIPT, '--kit', join(work, 'kit'), '--out', out, '--version', '9.9.9', '--kit-json', kitJson], { encoding: 'utf8' })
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
    for (const p of ['assets.lock.json', 'kit/catalog.json', 'kit/building.fixture.glb', 'characters/npc-a.glb']) utimesSync(join(work, 'kit', p), later, later)
    const second = pack(join(work, 'b'))

    const digest = (b: Buffer): string => createHash('sha256').update(b).digest('hex')
    expect(digest(second.tarball)).toBe(digest(first.tarball))
    expect(first.pointer).toEqual({
      version: '9.9.9',
      url: 'https://github.com/Knuckles-Team/arbora-city/releases/download/v9.9.9/arbora-city-kit-9.9.9.tar.gz',
      sha256: digest(first.tarball),
      bytes: first.tarball.length,
    })
    // A standard tar reads it: sorted names, owner 0, time 0.
    const listing = execFileSync('tar', ['-tvzf', join(work, 'a', 'arbora-city-kit-9.9.9.tar.gz')], { encoding: 'utf8', env: { ...process.env, TZ: 'UTC' } })
    const names = listing.trim().split('\n').map((l) => l.split(/\s+/).pop())
    expect(names).toEqual(['assets.lock.json', 'characters/npc-a.glb', 'kit/building.fixture.glb', 'kit/catalog.json'])
    expect(listing).toContain('1970-01-01')
    // No kit directory means no pack.
    const none = spawnSync('node', [SCRIPT, '--kit', join(work, 'missing'), '--out', work], { encoding: 'utf8' })
    expect(none.status).toBe(1)
  })
})
