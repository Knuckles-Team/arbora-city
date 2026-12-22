/**
 * @file sources.test.ts
 * @description CITY-KIT-R018: imported sources are pinned by digest, fetched at build and never tracked.
 */
// spec: CITY-KIT-R018
import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFile, spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

const FETCHER = join(__dirname, '..', '..', 'kit', 'fetch_sources.py')
const SOURCES = join(__dirname, '..', '..', 'kit', 'sources.json')

/** Run Python without blocking this process, which also serves the fixture. */
function python(args: string[], env: Record<string, string> = {}): Promise<{ status: number; stderr: string }> {
  return new Promise((done) => {
    execFile('python3', ['-I', ...args], { encoding: 'utf8', env: { ...process.env, ...env } }, (err, _out, stderr) => {
      done({ status: err ? ((err as { code?: number }).code ?? 1) : 0, stderr })
    })
  })
}

/** Run the fetcher on one sources file. */
const run = (json: string, dest: string) => python([FETCHER, dest], { KIT_SOURCES_JSON: json })

describe('CITY-KIT-R018 sources', () => {
  it('sources_are_pinned_fetched_and_never_tracked', async () => {
    const listed = (JSON.parse(readFileSync(SOURCES, 'utf8')) as { sources: Record<string, unknown>[] }).sources
    for (const s of listed) {
      expect(Object.keys(s)).toEqual(expect.arrayContaining(['id', 'file', 'url', 'sha256', 'bytes', 'licence', 'origin']))
      expect(String(s.sha256)).toMatch(/^[0-9a-f]{64}$/)
    }
    // a local fixture server that counts requests
    const body = Buffer.from('fixture-bytes')
    let requests = 0
    let served = body
    const server = createServer((_req, res) => {
      requests++
      res.end(served)
    })
    await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/f.bin`
    try {
      const dir = mkdtempSync(join(tmpdir(), 'sources-'))
      const json = join(dir, 'sources.json')
      const entry = { id: 'fixture', file: 'f.bin', url, sha256: createHash('sha256').update(body).digest('hex'), bytes: body.length, licence: 'CC0-1.0', origin: 'test' }
      writeFileSync(json, JSON.stringify({ version: 1, sources: [entry] }))
      const dest = join(dir, 'out')
      expect((await run(json, dest)).status).toBe(0)
      expect(readFileSync(join(dest, 'f.bin'))).toEqual(body)
      expect(requests).toBe(1)
      // the second run finds the right bytes and makes no request
      expect((await run(json, dest)).status).toBe(0)
      expect(requests).toBe(1)
      // a changed byte in the source refuses by id
      served = Buffer.from('fixture-bytez')
      const fresh = join(dir, 'fresh')
      // the three refusals are independent, so their processes run side by side
      const unreachable = join(dir, 'unreachable.json')
      writeFileSync(unreachable, JSON.stringify({ version: 1, sources: [{ ...entry, url: 'http://127.0.0.1:9/none' }] }))
      const [bad, gone, unlisted] = await Promise.all([
        run(json, fresh),
        run(unreachable, join(dir, 'gone')),
        python(['-c', 'import sys; sys.path.insert(0, sys.argv[1]); import sources; sources.source_path("nope")', join(__dirname, '..', '..', 'kit')]),
      ])
      expect(bad.status).not.toBe(0)
      expect(bad.stderr).toContain('SOURCE_DIGEST_MISMATCH: fixture')
      expect(existsSync(join(fresh, 'f.bin'))).toBe(false)
      // an unreachable url is SOURCE_MISSING
      expect(gone.stderr).toContain('SOURCE_MISSING: fixture')
      // an id outside the file is refused by the one reader
      expect(unlisted.stderr).toContain('SOURCE_UNLISTED: nope')
    } finally {
      server.close()
    }
    // no tracked file is a mesh or a Blender file
    const tracked = spawnSync('git', ['ls-files'], { cwd: join(__dirname, '..', '..'), encoding: 'utf8' })
    if (tracked.status === 0) expect(tracked.stdout.split('\n').filter((f) => /\.(glb|gltf|stl|obj|fbx|blend)$/.test(f) && existsSync(join(__dirname, '..', '..', f)) && statSync(join(__dirname, '..', '..', f)).isFile())).toEqual([])
  })
})
