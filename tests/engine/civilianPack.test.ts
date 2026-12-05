/**
 * @file civilianPack.test.ts
 * @description The civilian character pack (CITY-WORLD-R049, T102): twelve
 * low-poly civilian variants over one shared skeleton, built by the kit
 * (`kit/civilians.mjs`, run by `pnpm run kit:build`) and read from the built
 * kit under `characters/`. Each variant is a locked kit file with its digest,
 * clears the QA budgets and carries the shared clip set. The kit job requires
 * the kit, so this suite can never skip there (CITY-KIT-R020).
 */
// spec: CITY-WORLD-R049, CITY-KIT-R007, CITY-KIT-R008, CITY-KIT-R020
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { KIT_DIR, kitBuilt, readKitLock } from '../support/kit'

const CHAR_DIR = join(KIT_DIR, 'characters')
const CLIPS = ['Idle', 'Walk', 'Sit', 'Talk', 'Interact']
const ids = Array.from({ length: 12 }, (_, i) => `civilian-${i.toString().padStart(3, '0')}`)

/** Parse glTF JSON from a GLB binary (minimal). */
function parseGlb(buf: Buffer): {
  meshes?: { primitives?: { indices?: number; attributes: Record<string, number> }[] }[]
  accessors?: { count: number }[]
  materials?: unknown[]
  animations?: { name: string }[]
  skins?: { joints: number[] }[]
} {
  if (buf.subarray(0, 4).toString('hex') !== '676c5446') throw new Error('not glTF')
  if (buf.readUInt32LE(4) !== 2) throw new Error('not glTF 2.0')
  let off = 12
  let json: { meshes?: unknown[]; accessors?: { count: number }[]; materials?: unknown[] } | null = null
  while (off < buf.length) {
    const cl = buf.readUInt32LE(off)
    const ct = buf.readUInt32LE(off + 4)
    const data = buf.subarray(off + 8, off + 8 + cl)
    if (ct === 0x4e4f534a) json = JSON.parse(data.toString('utf8'))
    off += 8 + cl
  }
  if (!json) throw new Error('no JSON chunk')
  return json as {
    meshes?: { primitives?: { indices?: number; attributes: Record<string, number> }[] }[]
    accessors?: { count: number }[]
    materials?: unknown[]
    animations?: { name: string }[]
    skins?: { joints: number[] }[]
  }
}

function trianglesOf(g: any): number {
  let total = 0
  for (const mesh of g.meshes ?? []) {
    for (const prim of mesh.primitives ?? []) {
      const acc = g.accessors?.[prim.indices ?? prim.attributes.POSITION]
      total += acc ? Math.floor(acc.count / 3) : 0
    }
  }
  return total
}

describe.skipIf(!kitBuilt)('civilian pack (R049 / T102)', () => {
  it('at least twelve civilian GLBs exist under characters/', () => {
    const files = readdirSync(CHAR_DIR).filter((f) => f.endsWith('.glb') && f.startsWith('civilian-'))
    expect(files.length).toBeGreaterThanOrEqual(12)
  })

  it('every civilian variant is a locked kit file with a matching digest, licence and source', () => {
    const lock = readKitLock()
    for (const name of ids) {
      const file = `characters/${name}.glb`
      const entry = lock.find((l) => l.file === file)
      expect(entry, `${name} missing from the lock`).toBeDefined()
      // the lock records the pack like an imported source: licence and source id, and no catalog family
      expect(entry?.licence, `${name} licence`).toBe('CC0-1.0')
      expect(entry?.source, `${name} source`).toBe('civilian-pack')
      const buf = readFileSync(join(KIT_DIR, file))
      expect(buf.byteLength).toBe(entry?.bytes)
      expect(createHash('sha256').update(buf).digest('hex')).toBe(entry?.sha256)
    }
    expect(lock.some((l) => l.file === 'characters/civilian-manifest.json')).toBe(true)
  })

  it('every civilian variant clears the QA budgets (4000 tris, 16 mats, no textures)', () => {
    for (const name of ids) {
      const g = parseGlb(readFileSync(join(CHAR_DIR, `${name}.glb`)))
      expect(trianglesOf(g), `${name}: triangles`).toBeLessThanOrEqual(4000)
      expect(g.materials?.length ?? 0, `${name}: materials`).toBeLessThanOrEqual(16)
      expect((g as any).images ?? [], `${name}: textures`).toHaveLength(0)
    }
  })

  it('every variant shares one skeleton and carries the full clip set', () => {
    let joints: number | undefined
    for (const name of ids) {
      const g = parseGlb(readFileSync(join(CHAR_DIR, `${name}.glb`)))
      expect(g.animations?.map((a) => a.name), `${name}: clips`).toEqual(CLIPS)
      expect(g.skins, `${name}: skins`).toHaveLength(1)
      joints ??= g.skins?.[0].joints.length
      expect(g.skins?.[0].joints.length, `${name}: joints`).toBe(joints)
    }
  })

  it('variants differ in skin tone, shirt, pants and build — every combo is unique', () => {
    const manifest = JSON.parse(readFileSync(join(CHAR_DIR, 'civilian-manifest.json'), 'utf8'))
    expect(manifest.clips).toEqual(CLIPS)
    const combos = new Set<string>()
    for (const v of manifest.variants) {
      const key = `${v.skin}-${v.shirt}-${v.pants}-${v.build}-${v.attire}`
      expect(combos.has(key), `${v.id} duplicates combo ${key}`).toBe(false)
      combos.add(key)
    }
    expect(combos.size).toBeGreaterThanOrEqual(12)
  })

  it('the shared robot rig still exists and is separate from the npc pack', () => {
    const files = readdirSync(CHAR_DIR).filter((f) => f.endsWith('.glb'))
    expect(files).toContain('robot-expressive.glb')
    const manifest = JSON.parse(readFileSync(join(CHAR_DIR, 'civilian-manifest.json'), 'utf8'))
    const manifestIds = manifest.variants.map((v: { id: string }) => v.id)
    expect(manifestIds).not.toContain('robot-expressive')
  })

  it('total character pack weight is reasonable (under 500 KB)', () => {
    let total = 0
    for (const f of readdirSync(CHAR_DIR).filter((f) => f.startsWith('civilian-') && f.endsWith('.glb'))) {
      total += readFileSync(join(CHAR_DIR, f)).byteLength
    }
    expect(total).toBeLessThan(500 * 1024)
  })
})
