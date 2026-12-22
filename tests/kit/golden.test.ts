/**
 * @file golden.test.ts
 * @description CITY-KIT-R012 and R023.5: the rule that judges a golden render, and the `materials` section
 * of `kit:validate` (the browser suite itself is `e2e/golden.browser.ts`).
 */
// spec: CITY-KIT-R012
// spec: CITY-KIT-R023.5
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PNG } from 'pngjs'
import { describe, expect, it } from 'vitest'
import { changedMessage, judgeRender } from '../../kit/golden/compare.mjs'
import { py } from '../support/pyvalidate'

const compare = { pixelThreshold: 0.1, maxDifferingFraction: 0.005 }
/** A 100 by 100 grey PNG with the first `rows` rows turned white. */
function image(rows: number): Uint8Array {
  const png = new PNG({ width: 100, height: 100 })
  for (let y = 0; y < 100; y++)
    for (let x = 0; x < 100; x++) png.data.writeUInt32LE(y < rows ? 0xffffffff : 0xff808080, (y * 100 + x) * 4)
  return PNG.sync.write(png)
}

describe('CITY-KIT-R012 golden judgement', () => {
  const ref = image(0)
  const reference = { sha256: judgeRender({ family: 'f', camera: 'c', png: ref, approved: [], compare }).sha256, png: ref }
  it('a_render_matches_within_half_a_percent_or_is_approved', () => {
    expect(judgeRender({ family: 'f', camera: 'c', png: ref, reference, approved: [], compare }).status).toBe('match')
    // 0.4% of the pixels differ: within the threshold
    expect(judgeRender({ family: 'f', camera: 'c', png: image(0), reference: { ...reference, sha256: 'x' }, approved: [], compare }).status).toBe('match')
    const two = image(2)
    const changed = judgeRender({ family: 'tower.x', camera: 'top-down', png: two, reference, approved: [], compare })
    expect(changed.status).toBe('changed')
    expect(changed.fraction).toBeCloseTo(0.02, 3)
    expect(changedMessage(changed)).toContain('tower.x.top-down')
    expect(judgeRender({ family: 'tower.x', camera: 'top-down', png: two, reference, approved: [{ family: 'tower.x', camera: 'top-down', sha256: changed.sha256 }], compare }).status).toBe('approved')
    // an approval of another camera does not help
    expect(judgeRender({ family: 'tower.x', camera: 'top-down', png: two, reference, approved: [{ family: 'tower.x', camera: 'street-level', sha256: changed.sha256 }], compare }).status).toBe('changed')
    // a render with no reference is new
    expect(judgeRender({ family: 'f', camera: 'c', png: ref, approved: [], compare }).status).toBe('new')
  })
})

describe('CITY-KIT-R023.5 materials section', () => {
  it('map_digests_and_ball_renders_are_checked', () => {
    const out = mkdtempSync(join(tmpdir(), 'kit-mat-'))
    mkdirSync(join(out, 'materials', 'm1'), { recursive: true })
    const ktx = Buffer.from('ktx')
    writeFileSync(join(out, 'materials', 'm1', 'albedo.ktx2'), ktx)
    const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex')
    const lock = (digest: string) => JSON.stringify([{ id: 'm1', map: 'albedo', sha256: 'a'.repeat(64), width: 512, height: 512, ktx2Sha256: digest }])
    const section = (balls: string) => `(setattr(v, 'run_suite', lambda o, s, n: {'materials': ${balls}}), v.check_materials(out))[1]`
    const matching = section("[{'key': 'm1.material-ball', 'status': 'match'}]")
    const relock = `__import__('pathlib').Path(out, 'materials', 'maps.lock.json').write_text(${JSON.stringify(lock('0'.repeat(64)))})`
    writeFileSync(join(out, 'materials', 'maps.lock.json'), lock(sha(ktx)))
    // one interpreter judges the four cases in order; the last one runs after a changed lock
    const cases = [matching, section("[{'key': 'm1.material-ball', 'status': 'changed'}]"), section("[{'key': 'other.material-ball', 'status': 'match'}]"), `(${relock}, ${matching})[1]`]
    const [good, changed, missing, flipped] = py(out, `[${cases.join(', ')}]`).value
    expect(good.passed).toBe(true)
    // a ball that changed with no approval fails; a material with no ball fails
    expect(changed).toMatchObject({ passed: false, changed: ['m1.material-ball'] })
    expect(missing).toMatchObject({ passed: false, missingBalls: ['m1'] })
    // a flipped map digest fails
    expect(flipped.bad).toEqual([{ id: 'm1', map: 'albedo', problem: 'KTX2_DIGEST' }])
  })
})
