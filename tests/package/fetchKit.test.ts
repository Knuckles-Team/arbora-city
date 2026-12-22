// spec: CITY-PACKAGE-R003.3
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import { afterAll, describe, expect, it, vi } from 'vitest'
import { EXIT, main, type KitPointer } from '../../src/bin/fetch-kit'
import { readTar } from '../../src/bin/untar'
import { REPO_ROOT } from '../support/kit'
import { KIT_FIXTURE_FILES, writeKitFixture } from '../support/kitFixture'

const work = mkdtempSync(join(tmpdir(), 'fetch-kit-'))
const digest = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex')

function pointerFor(tarball: Uint8Array): KitPointer {
  return { version: '9.9.9', url: 'https://example.invalid/kit.tar.gz', sha256: digest(tarball), bytes: tarball.length }
}

describe('fetching the kit at host build time (CITY-PACKAGE-R003.3)', () => {
  afterAll(() => rmSync(work, { recursive: true, force: true }))

  it('refuses_a_tampered_tarball_and_a_tampered_file', async () => {
    vi.spyOn(process.stderr, 'write').mockImplementation(() => true)
    vi.spyOn(process.stdout, 'write').mockImplementation(() => true)
    writeKitFixture(join(work, 'kit'))
    const packed = spawnSync('node', [join(REPO_ROOT, 'scripts', 'pack-kit.mjs'), '--kit', join(work, 'kit'), '--out', work, '--version', '9.9.9', '--kit-json', join(work, 'kit.json')], { encoding: 'utf8' })
    expect(packed.status, packed.stderr).toBe(0)
    const clean = new Uint8Array(readFileSync(join(work, 'arbora-city-kit-9.9.9.tar.gz')))
    const cleanPath = join(work, 'clean.tar.gz')
    writeFileSync(cleanPath, clean)

    // The clean tarball installs every file.
    const out = join(work, 'public', 'city-kit')
    expect(await main(['--out', out, '--from', cleanPath], pointerFor(clean))).toBe(EXIT.ok)
    for (const f of KIT_FIXTURE_FILES) expect(readFileSync(join(out, f))).toEqual(readFileSync(join(work, 'kit', f)))
    expect(readTar(gunzipSync(clean)).map((m) => m.path)).toEqual(KIT_FIXTURE_FILES)

    // A flipped byte in the archive fails the tarball digest and leaves no directory.
    const flipped = clean.slice()
    flipped[flipped.length - 20] ^= 0xff
    const flippedPath = join(work, 'flipped.tar.gz')
    writeFileSync(flippedPath, flipped)
    const out2 = join(work, 'out-archive')
    expect(await main(['--out', out2, '--from', flippedPath], pointerFor(clean))).toBe(EXIT.digest)
    expect(existsSync(out2)).toBe(false)

    // A flipped byte in a member file, with a pointer that matches the tampered tarball, fails the lock.
    const raw = Buffer.from(gunzipSync(clean))
    const at = raw.indexOf('glTF-fixture-bytes')
    raw[at] ^= 0x01
    const memberTampered = new Uint8Array(gzipSync(raw))
    const memberPath = join(work, 'member.tar.gz')
    writeFileSync(memberPath, memberTampered)
    const out3 = join(work, 'out-member')
    expect(await main(['--out', out3, '--from', memberPath], pointerFor(memberTampered))).toBe(EXIT.digest)
    expect(existsSync(out3)).toBe(false)
    expect(readTar(raw).find((m) => m.path === 'building/building.fixture.glb')).toBeDefined()

    // Usage errors and a non-HTTPS URL.
    expect(await main([], pointerFor(clean))).toBe(EXIT.usage)
    const out4 = join(work, 'out-http')
    expect(await main(['--out', out4], { ...pointerFor(clean), url: 'http://example.invalid/kit.tar.gz?token=secret' })).toBe(EXIT.download)
    expect(existsSync(out4)).toBe(false)
    const printed = (process.stderr.write as unknown as { mock: { calls: unknown[][] } }).mock.calls.map((c) => String(c[0])).join('')
    expect(printed).not.toContain('token=secret')
  })
})
