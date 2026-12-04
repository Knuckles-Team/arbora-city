/**
 * Effect catalog and packing (CITY-KIT-R024.1, R024.2, R024.3).
 * `kit/vfx/<id>.efkefc` is a committed effect, `kit/vfx/<id>/` its PNG textures.
 */
// spec: CITY-KIT-R024.1
// spec: CITY-KIT-R024.2
// spec: CITY-KIT-R024.3
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { KitError } from './lod.mjs'

export const CAPS = { maxParticles: 2000, maxDrawCalls: 4, texturePx: 512, totalBytes: 2 * 1024 * 1024 }
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex')

/** Read `kit/vfx/effects.json` under `root`; refuse `BAD_ARGUMENT` for a budget above the caps. */
export function loadEffects(root, catalogPath = join(root, 'kit', 'vfx', 'effects.json')) {
  const { effects } = JSON.parse(readFileSync(catalogPath, 'utf8'))
  for (const e of effects) {
    if (e.maxParticles > CAPS.maxParticles || e.maxDrawCalls > CAPS.maxDrawCalls) {
      throw new KitError('BAD_ARGUMENT', { id: e.id, maxParticles: e.maxParticles, maxDrawCalls: e.maxDrawCalls })
    }
  }
  return effects
}

/** Width and height from a PNG header, or null when the bytes are not a PNG. */
export function pngSize(buf) {
  if (buf.length < 24 || PNG_MAGIC.some((b, i) => buf[i] !== b)) return null
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}

/**
 * Copy every effect and its textures to `<out>/vfx/<id>/`, check them, write
 * `<out>/vfx/vfx.lock.json` and return the lock (the catalog gains `effects`).
 * Refuses `VFX_ASSET_MISSING` { id, path } and `VFX_OVER_BUDGET` { id, measure, value, cap };
 * with a machine, each refusal sends `Fail`.
 */
export function packEffects(root, out, machine, effects = loadEffects(root)) {
  const lock = []
  const fail = (code, detail) => {
    machine?.send('Fail', { code, ...detail })
    throw new KitError(code, detail)
  }
  for (const e of effects) {
    const files = [e.file, ...e.textures.map((t) => `${e.id}/${t}`)]
    let total = 0
    for (const f of files) {
      const src = join(root, 'kit', 'vfx', f)
      if (!existsSync(src)) fail('VFX_ASSET_MISSING', { id: e.id, path: f })
      total += statSync(src).size
      if (f.endsWith('.png')) {
        const size = pngSize(readFileSync(src))
        const side = size ? Math.max(size.width, size.height) : Infinity
        if (side > CAPS.texturePx) fail('VFX_OVER_BUDGET', { id: e.id, measure: `texturePx:${f}`, value: side, cap: CAPS.texturePx })
      }
    }
    if (total > CAPS.totalBytes) fail('VFX_OVER_BUDGET', { id: e.id, measure: 'totalBytes', value: total, cap: CAPS.totalBytes })
    for (const f of files) {
      const dst = join(out, 'vfx', e.id, f.replace(`${e.id}/`, ''))
      mkdirSync(dirname(dst), { recursive: true })
      copyFileSync(join(root, 'kit', 'vfx', f), dst)
      const buf = readFileSync(dst)
      lock.push({ id: e.id, file: f, sha256: sha256(buf), bytes: buf.length })
    }
  }
  mkdirSync(join(out, 'vfx'), { recursive: true })
  writeFileSync(join(out, 'vfx', 'vfx.lock.json'), `${JSON.stringify(lock, null, 2)}\n`)
  return lock
}

/**
 * Compare a measured peak with an effect's cap (the runtime measurement of R024.4).
 * Refuses `VFX_OVER_BUDGET` { id, measure, value, cap }.
 */
export function checkMeasured(effect, measure, value) {
  const cap = measure === 'particles' ? Math.min(effect.maxParticles, CAPS.maxParticles) : Math.min(effect.maxDrawCalls, CAPS.maxDrawCalls)
  if (value > cap) throw new KitError('VFX_OVER_BUDGET', { id: effect.id, measure, value, cap })
}
