// spec: CITY-KIT-R019
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'

const SCRIPT = join(REPO_ROOT, 'scripts', 'scene-assets.mjs')
const MANIFEST = join(REPO_ROOT, 'kit', 'scene-manifest.json')
const work = mkdtempSync(join(tmpdir(), 'scene-assets-'))

function runner(...args: string[]): { status: number | null; out: string } {
  const r = spawnSync('node', [SCRIPT, ...args], { cwd: REPO_ROOT, encoding: 'utf8' })
  return { status: r.status, out: `${r.stdout}${r.stderr}` }
}

describe('the scene generator manifest (CITY-KIT-R019)', () => {
  afterAll(() => rmSync(work, { recursive: true, force: true }))

  it('check_passes_on_the_tracked_manifest_and_names_a_changed_hash', () => {
    const clean = runner('--check')
    expect(clean.out).toContain('manifest entries regenerate to their locked hashes')
    expect(clean.status).toBe(0)

    const copy = join(work, 'manifest.json')
    copyFileSync(MANIFEST, copy)
    const doc = JSON.parse(readFileSync(copy, 'utf8')) as { entries: { id: string; hash: number }[] }
    const changed = doc.entries[3]
    changed.hash += 1
    writeFileSync(copy, `${JSON.stringify(doc, null, 2)}\n`)
    const broken = runner('--check', '--manifest', copy)
    expect(broken.status).toBe(1)
    expect(broken.out).toContain(`${changed.id}: locked ${changed.hash}`)

    expect(runner('--write-hashes', '--manifest', copy).status).toBe(0)
    expect(readFileSync(copy, 'utf8')).toBe(readFileSync(MANIFEST, 'utf8'))
    expect(runner('--check', '--manifest', copy).status).toBe(0)
  })
})
