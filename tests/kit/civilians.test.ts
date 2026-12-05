/**
 * @file civilians.test.ts
 * @description The civilian pack generator (CITY-WORLD-R049) needs no Blender: it writes twelve skinned GLBs with the
 * shared clip set and a manifest from the roster and the style palette, byte for byte the same on every run.
 */
// spec: CITY-WORLD-R049, CITY-KIT-R008
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { buildCivilianGlb, buildCivilians, paletteOf } from '../../kit/civilians.mjs'

const dirs: string[] = []
const tmp = (): string => {
  const d = mkdtempSync(join(tmpdir(), 'civilians-'))
  dirs.push(d)
  return d
}
afterAll(() => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true })
})

describe('civilian pack generator (R049)', () => {
  it('writes twelve variants and the manifest, the same bytes on every run', async () => {
    const a = tmp()
    const b = tmp()
    const files = await buildCivilians(a)
    await buildCivilians(b)
    expect(files.filter((e) => e.file.endsWith('.glb'))).toHaveLength(12)
    expect(files.every((e) => e.licence === 'CC0-1.0' && e.source === 'civilian-pack')).toBe(true)
    expect(readdirSync(join(a, 'characters')).sort()).toEqual(files.map((e) => e.file.slice('characters/'.length)).sort())
    for (const { file: f } of files) expect(readFileSync(join(a, f)).equals(readFileSync(join(b, f))), f).toBe(true)
    const manifest = JSON.parse(readFileSync(join(a, 'characters', 'civilian-manifest.json'), 'utf8'))
    expect(manifest.clips).toEqual(['Idle', 'Walk', 'Sit', 'Talk', 'Interact'])
    expect(manifest.variants).toHaveLength(12)
  })

  it('refuses a swatch that is not in the style palette', async () => {
    const style = JSON.parse(readFileSync(join(__dirname, '..', '..', 'kit', 'style', 'style.json'), 'utf8'))
    const variant = { id: 'civilian-x', skin: 'no-such-swatch', shirt: 'white', pants: 'charcoal', hair: 'charcoal', build: 'average' as const, attire: 'trousers' as const }
    await expect(buildCivilianGlb(variant, paletteOf(style), {})).rejects.toThrow('CIVILIAN_SWATCH_UNKNOWN')
  })
})
