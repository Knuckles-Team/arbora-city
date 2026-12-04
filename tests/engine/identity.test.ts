/**
 * @file identity.test.ts
 * @description Original identity (CITY-WORLD-R046): licensed assets,
 * synthesized audio, pseudonymous names, and the interim third-party rig
 * flagged for replacement.
 */
// spec: CITY-WORLD-R046
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT, kitBuilt, readKitLock } from '../support/kit'
import { KIT_LICENCE_ALLOWLIST } from '../../src/source/schemas'
import { ROSTER } from '../../src/engine/core/ecosystem'

const lock = readKitLock()

describe('identity', () => {
  it.skipIf(!kitBuilt)('admits only allowlisted licences, each imported source with a recorded origin', () => {
    const origins = new Map((JSON.parse(readFileSync(join(REPO_ROOT, 'kit', 'sources.json'), 'utf8')) as { sources: { id: string; origin: string }[] }).sources.map((x) => [x.id, x.origin]))
    for (const f of lock) {
      if (f.licence === undefined && f.source === undefined) continue
      expect(KIT_LICENCE_ALLOWLIST as readonly string[], f.file).toContain(f.licence)
      expect(origins.get(f.source ?? '')?.length ?? 0, f.file).toBeGreaterThan(0)
    }
  })

  it('names every character by its pseudonymous id, never from a retired roster', () => {
    for (const r of ROSTER) expect(r.id).toMatch(/^(agent|operator)-\d{2}$/)
    const retired = ['kevin', 'mayor', 'officer', 'nightshift', 'speedwell', 'pruitt', 'dalrymple']
    const text = JSON.stringify(ROSTER).toLowerCase()
    for (const n of retired) expect(text.includes(n), n).toBe(false)
  })

  it('synthesizes its audio: the audio module carries no sample reference', () => {
    const src = readFileSync(join(REPO_ROOT, 'src/engine/core/audio.ts'), 'utf8')
    expect(src).not.toMatch(/\.(mp3|ogg|wav)['"]/)
    expect(src).not.toMatch(/fetch\(|decodeAudioData/)
  })

  it.skipIf(!kitBuilt)('flags the interim third-party rig for replacement by a generated rig', () => {
    // The only imported source of the kit is the shared rig; its origin is recorded in kit/sources.json (CITY-KIT-R018).
    const imported = lock.filter((f) => f.source !== undefined)
    expect(imported.map((f) => f.file)).toEqual(['characters/robot-expressive.glb'])
    // R046 states the rule: a third-party asset leaves when a generated equivalent lands.
    const rule = readFileSync(join(REPO_ROOT, 'specs', 'world', 'requirements.md'), 'utf8')
    expect(rule).toContain('leave when a generated equivalent lands')
  })
})
