// spec: CITY-KIT-R029
/**
 * @file cc0.test.ts
 * @description CITY-KIT-R029 — CC0 assets import with their attribution
 * and their digest: every catalogue row of an imported asset names its
 * author, its source and `CC0-1.0`; a fixture byte that differs from
 * the manifest fails with `ASSET_HASH_MISMATCH`; a row without
 * attribution fails with `ATTRIBUTION_MISSING`; the token provenance of
 * CITY-KIT-R001.1 passes with the imported entries.
 */
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { fetchImportedAssets, type Cc0Asset } from '../../scripts/kit-import.mjs'
import { REPO_ROOT } from '../support/kit'

/** The one fixture asset byte the test grows the runs from. */
const FIXTURE = Buffer.from('cc0 fixture bytes, verified by digest')

/** The fixture manifest: one texture asset pinned by digest. */
const fixtureManifest = (patch = {}) => ({
  version: 1,
  assets: [
    {
      id: 'fixture-texture',
      kind: 'texture',
      author: 'Fixture Author',
      source: 'Fixture Source',
      url: 'https://example.invalid/fixture.bin',
      file: 'textures/fixture.bin',
      sha256: createHash('sha256').update(FIXTURE).digest('hex'),
      bytes: FIXTURE.length,
      licence: 'CC0-1.0',
      ...patch,
    },
  ],
})

/** An isolated root and kit output for one import run. */
const freshRoot = () => {
  const root = mkdtempSync(join(tmpdir(), 'cc0-import-'))
  const out = join(root, 'kit-out')
  mkdirSync(out, { recursive: true })
  return { root, out, manifestPath: join(root, 'cc0-manifest.json') }
}

/** A fetch implementation answering with the given bytes. */
const fetchBytes = (bytes: Buffer) => async () => ({
  ok: true,
  arrayBuffer: async () =>
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer,
})

describe('CITY-KIT-R029', () => {
  it('an imported asset carries its attribution', async () => {
    // The committed manifest: every catalogue row of an imported asset
    // names its author, its source and CC0-1.0, and carries its digest.
    const manifest = JSON.parse(readFileSync(join(REPO_ROOT, 'kit', 'cc0-manifest.json'), 'utf8')) as {
      assets: Cc0Asset[]
    }
    expect(manifest.assets.length).toBeGreaterThanOrEqual(3)
    const kinds = new Set(manifest.assets.map((a) => a.kind))
    for (const kind of ['hdri', 'texture', 'prop']) {
      expect(kinds.has(kind), `the manifest holds a ${kind}`).toBe(true)
    }
    for (const a of manifest.assets) {
      expect(typeof a.author === 'string' && a.author.length > 0, `${a.id} names its author`).toBe(true)
      expect(typeof a.source === 'string' && a.source.length > 0, `${a.id} names its source`).toBe(true)
      expect(a.licence, `${a.id} is CC0-1.0`).toBe('CC0-1.0')
      expect(a.sha256, `${a.id} carries its digest`).toMatch(/^[0-9a-f]{64}$/)
      expect(a.bytes, `${a.id} carries its byte count`).toBeGreaterThan(0)
      expect(a.url.startsWith('https://'), `${a.id} fetches over https`).toBe(true)
    }

    // The import places the verified bytes unchanged and writes one
    // catalogue row per asset.
    const a = freshRoot()
    writeFileSync(a.manifestPath, JSON.stringify(fixtureManifest()))
    const rows = await fetchImportedAssets({
      root: a.root,
      out: a.out,
      manifestPath: a.manifestPath,
      fetchImpl: fetchBytes(FIXTURE),
    })
    expect(rows).toEqual([{ file: 'textures/fixture.bin', licence: 'CC0-1.0', source: 'fixture-texture' }])
    expect(readFileSync(join(a.out, 'textures/fixture.bin'))).toEqual(FIXTURE)

    // The import is idempotent: a second run makes no request for a file
    // already present with the right digest.
    const again = await fetchImportedAssets({
      root: a.root,
      out: a.out,
      manifestPath: a.manifestPath,
      fetchImpl: (() => {
        throw new Error('no request expected')
      }) as never,
    })
    expect(again).toEqual(rows)

    // A fixture byte that differs from the manifest fails with
    // ASSET_HASH_MISMATCH.
    const b = freshRoot()
    writeFileSync(b.manifestPath, JSON.stringify(fixtureManifest()))
    await expect(
      fetchImportedAssets({
        root: b.root,
        out: b.out,
        manifestPath: b.manifestPath,
        fetchImpl: fetchBytes(Buffer.from('other bytes entirely, not the fixture')),
      }),
    ).rejects.toThrow(/ASSET_HASH_MISMATCH.*fixture-texture/)

    // A row without attribution fails with ATTRIBUTION_MISSING, and no
    // request is made for it.
    const c = freshRoot()
    writeFileSync(c.manifestPath, JSON.stringify(fixtureManifest({ author: '' })))
    await expect(
      fetchImportedAssets({
        root: c.root,
        out: c.out,
        manifestPath: c.manifestPath,
        fetchImpl: (() => {
          throw new Error('no request expected')
        }) as never,
      }),
    ).rejects.toThrow(/ATTRIBUTION_MISSING/)

    // The token provenance of CITY-KIT-R001.1 passes with the imported
    // entries: an imported asset motivates no colour of its own.
    const check = spawnSync(process.execPath, [join(REPO_ROOT, 'scripts', 'design-tokens-check.mjs')], {
      encoding: 'utf8',
    })
    expect(check.status, check.stdout + check.stderr).toBe(0)
  })
})
