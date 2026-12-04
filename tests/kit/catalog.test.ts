/**
 * @file catalog.test.ts
 * @description CITY-KIT-R016: the build writes the catalog and lock the engine reads.
 */
// spec: CITY-KIT-R016
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { glbFiles } from '../../scripts/kit-build.mjs'
import { builtKit, kitAvailable } from '../support/builtKit'


describe.skipIf(!kitAvailable)('CITY-KIT-R016 catalog', () => {
  it('catalog_and_lock_agree_with_the_files', async () => {
    const { dir, files } = await builtKit()
    const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
    const lock: { file: string; sha256: string; bytes: number }[] = JSON.parse(readFileSync(join(dir, 'assets.lock.json'), 'utf8'))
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
    // every locked file exists with its digest and size, and no file is unlisted
    for (const l of lock) {
      const bytes = readFileSync(join(dir, l.file))
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(l.sha256)
      expect(bytes.length).toBe(l.bytes)
    }

    const onDisk = glbFiles(dir)
    expect(lock.map((l) => l.file).sort()).toEqual([...onDisk].sort())
  }, 300_000)
})
