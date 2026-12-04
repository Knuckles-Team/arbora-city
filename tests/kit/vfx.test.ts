/**
 * @file vfx.test.ts
 * @description CITY-KIT-R024.1 to R024.3: the effect catalog, its packing and its refusals.
 */
// spec: CITY-KIT-R024.1
// spec: CITY-KIT-R024.2
// spec: CITY-KIT-R024.3
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { deflateSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { KitBuildMachine } from '../../kit/buildMachine.mjs'
import { type EffectEntry, checkMeasured, loadEffects, packEffects } from '../../kit/vfx.mjs'
import { REPO_ROOT } from '../support/kit'

/** A valid square PNG of the given side (grey, 8 bit). */
function png(side: number): Buffer {
  const crc = (b: Buffer) => {
    let c = ~0
    for (const x of b) {
      c ^= x
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
    }
    return ~c >>> 0
  }
  const chunk = (type: string, data: Buffer) => {
    const t = Buffer.concat([Buffer.from(type), data])
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length)
    const sum = Buffer.alloc(4)
    sum.writeUInt32BE(crc(t))
    return Buffer.concat([len, t, sum])
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(side, 0)
  ihdr.writeUInt32BE(side, 4)
  ihdr[8] = 8
  const raw = Buffer.alloc((side + 1) * side)
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

const entry = (id: string, over: Partial<EffectEntry> = {}): EffectEntry => ({ id, file: `${id}.efkefc`, textures: ['spark.png'], maxParticles: 500, maxDrawCalls: 2, durationFrames: 60, loop: false, ...over })

/** A scratch repo root holding `kit/vfx/` with the given effects written to disk. */
function fixture(effects: EffectEntry[], side = 64): string {
  const root = mkdtempSync(join(tmpdir(), 'vfx-'))
  mkdirSync(join(root, 'kit', 'vfx'), { recursive: true })
  for (const e of effects) {
    writeFileSync(join(root, 'kit', 'vfx', e.file), `effect ${e.id}`)
    mkdirSync(join(root, 'kit', 'vfx', e.id), { recursive: true })
    for (const t of e.textures) writeFileSync(join(root, 'kit', 'vfx', e.id, t), png(side))
  }
  writeFileSync(join(root, 'kit', 'vfx', 'effects.json'), JSON.stringify({ effects }))
  return root
}

describe('CITY-KIT-R024 effects', () => {
  it('catalog_shape_and_caps', () => {
    // the committed catalog and lock
    const effects = loadEffects(REPO_ROOT)
    for (const e of effects) {
      expect(existsSync(join(REPO_ROOT, 'kit', 'vfx', e.file))).toBe(true)
      for (const t of e.textures) expect(existsSync(join(REPO_ROOT, 'kit', 'vfx', e.id, t))).toBe(true)
    }
    const lock = JSON.parse(readFileSync(join(REPO_ROOT, 'kit', 'effekseer.lock.json'), 'utf8'))
    expect(lock.editor.version).toBe('1.80.8')
    expect(lock.runtime.archive).toBe('EffekseerForWebGL1.80.8.zip')
    expect(lock.runtime.sha256).toMatch(/^[0-9a-f]{64}$/)
    // a good fixture loads; 3000 particles refuse
    expect(loadEffects(fixture([entry('boom')]))).toHaveLength(1)
    expect(() => loadEffects(fixture([entry('big', { maxParticles: 3000 })]))).toThrow(/BAD_ARGUMENT/)
    expect(() => loadEffects(fixture([entry('draws', { maxDrawCalls: 5 })]))).toThrow(/BAD_ARGUMENT/)
  })

  it('pack_copies_and_locks_every_effect', () => {
    const root = fixture([entry('boom'), entry('smoke')])
    const out = mkdtempSync(join(tmpdir(), 'vfx-out-'))
    const lock = packEffects(root, out)
    expect(lock.map((l) => l.file).sort()).toEqual(['boom.efkefc', 'boom/spark.png', 'smoke.efkefc', 'smoke/spark.png'])
    for (const l of lock) {
      const packed = join(out, 'vfx', l.file.includes('/') ? l.file : `${l.id}/${l.file}`)
      expect(createHash('sha256').update(readFileSync(packed)).digest('hex')).toBe(l.sha256)
    }
    // no file outside the catalog is packed
    writeFileSync(join(root, 'kit', 'vfx', 'stray.png'), png(8))
    const out2 = mkdtempSync(join(tmpdir(), 'vfx-out-'))
    packEffects(root, out2)
    expect(readdirSync(join(out2, 'vfx')).sort()).toEqual(['boom', 'smoke', 'vfx.lock.json'])
    expect(JSON.parse(readFileSync(join(out2, 'vfx', 'vfx.lock.json'), 'utf8'))).toEqual(lock)
  })

  it('missing_texture_and_overbudget_refuse', () => {
    const e = entry('boom')
    const root = fixture([e])
    rmSync(join(root, 'kit', 'vfx', 'boom', 'spark.png'))
    const machine = new KitBuildMachine()
    machine.send('Start')
    expect(() => packEffects(root, mkdtempSync(join(tmpdir(), 'o-')), machine)).toThrow(/VFX_ASSET_MISSING.*boom.*spark\.png/)
    expect(machine.state).toBe('Failed')
    // a texture over 512 pixels
    expect(() => packEffects(fixture([entry('wide')], 1024), mkdtempSync(join(tmpdir(), 'o-')))).toThrow(/VFX_OVER_BUDGET.*texturePx/)
    // files over 2 MiB
    const heavy = fixture([entry('heavy')])
    writeFileSync(join(heavy, 'kit', 'vfx', 'heavy.efkefc'), Buffer.alloc(3 * 1024 * 1024))
    expect(() => packEffects(heavy, mkdtempSync(join(tmpdir(), 'o-')))).toThrow(/VFX_OVER_BUDGET.*totalBytes/)
    // measured at 2500 particles
    expect(() => checkMeasured(e, 'particles', 2500)).toThrow(/VFX_OVER_BUDGET.*2500.*500/)
    expect(() => checkMeasured(e, 'drawCalls', 3)).toThrow(/VFX_OVER_BUDGET/)
    expect(() => checkMeasured(e, 'particles', 500)).not.toThrow()
  })
})
