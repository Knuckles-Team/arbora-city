/**
 * @file catalog.test.ts
 * @description CITY-KIT-R016: the build writes the catalog and lock the engine reads.
 */
// spec: CITY-KIT-R016
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { builtKit, kitAvailable } from '../support/builtKit'


const REPORTS = new Set(['build-report.json', 'catalog.json', 'assets.lock.json', 'validation.json'])

/** Every kit file under `dir` (relative, sorted), without the build's own reports and the raw bakes. */
function kitFiles(dir: string, base = dir): string[] {
  return readdirSync(dir).sort().flatMap((n) => {
    const p = join(dir, n)
    const rel = p.slice(base.length + 1)
    if (statSync(p).isDirectory()) return rel === 'materials/raw' ? [] : kitFiles(p, base)
    return REPORTS.has(rel) ? [] : [rel]
  })
}

describe.skipIf(!kitAvailable)('CITY-KIT-R016 catalog', () => {
  it('catalog_and_lock_agree_with_the_files', async () => {
    const { dir, files } = await builtKit()
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
    const lock: { file: string; sha256: string; bytes: number; licence?: string; source?: string }[] = JSON.parse(readFileSync(join(dir, 'assets.lock.json'), 'utf8'))
    expect(catalog.families.length).toBe(files.length)
    for (const f of catalog.families) {
      expect(Object.keys(f).sort()).toEqual(expect.arrayContaining(['bounds', 'bytes', 'category', 'file', 'id', 'lodDistancesM', 'sha256', 'sockets', 'triangles']))
      expect(f.triangles[0]).toBeGreaterThan(0)
      expect(f.bounds).toHaveLength(2)
      const path = join(dir, f.file)
      expect(existsSync(path)).toBe(true)
      const bytes = readFileSync(path)
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(f.sha256)
      expect(statSync(path).size).toBe(f.bytes)
      expect(lock).toContainEqual({ file: f.file, sha256: f.sha256, bytes: f.bytes })
    }
    // an imported source is a locked file with its licence and source id, and no family
    {
      const rig = lock.find((l) => l.file === 'characters/robot-expressive.glb')
      expect(rig).toMatchObject({ licence: 'CC0-1.0', source: 'character-rig' })
    }
    // every locked file exists with its digest and size, and no file is unlisted
    for (const l of lock) {
      const bytes = readFileSync(join(dir, l.file))
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(l.sha256)
      expect(bytes.length).toBe(l.bytes)
    }

    expect(lock.map((l) => l.file).sort()).toEqual(kitFiles(dir))
  }, 300_000)
})
