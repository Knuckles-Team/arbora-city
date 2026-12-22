// spec: CITY-KIT-R019
import { execFile } from 'node:child_process'
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'

const SCRIPT = join(REPO_ROOT, 'scripts', 'scene-assets.mjs')
const MANIFEST = join(REPO_ROOT, 'kit', 'scene-manifest.json')
const work = mkdtempSync(join(tmpdir(), 'scene-assets-'))

function runner(...args: string[]): Promise<{ status: number; out: string }> {
  return new Promise((done) => {
    execFile('node', [SCRIPT, ...args], { cwd: REPO_ROOT, encoding: 'utf8' }, (err, stdout, stderr) => {
      done({ status: err ? ((err as { code?: number }).code ?? 1) : 0, out: `${stdout}${stderr}` })
    })
  })
}

describe('the scene generator manifest (CITY-KIT-R019)', () => {
  afterAll(() => rmSync(work, { recursive: true, force: true }))

  it('check_passes_on_the_tracked_manifest_and_names_a_changed_hash', async () => {
    const copy = join(work, 'manifest.json')
    copyFileSync(MANIFEST, copy)
    const doc = JSON.parse(readFileSync(copy, 'utf8')) as { entries: { id: string; hash: number }[] }
    const changed = doc.entries[3]
    changed.hash += 1
    const text = `${JSON.stringify(doc, null, 2)}\n`
    writeFileSync(copy, text)
    const rewritten = join(work, 'rewritten.json')
    writeFileSync(rewritten, text)
    // the three runs are independent, so their processes run side by side
    const [clean, broken, write] = await Promise.all([runner('--check'), runner('--check', '--manifest', copy), runner('--write-hashes', '--manifest', rewritten)])
    expect(clean.out).toContain('manifest entries regenerate to their locked hashes')
    expect(clean.status).toBe(0)
    expect(broken.status).toBe(1)
    expect(broken.out).toContain(`${changed.id}: locked ${changed.hash}`)

    expect(write.status).toBe(0)
    expect(readFileSync(rewritten, 'utf8')).toBe(readFileSync(MANIFEST, 'utf8'))
    expect((await runner('--check', '--manifest', rewritten)).status).toBe(0)
  })
})
