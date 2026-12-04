/**
 * @file effects.browser.ts
 * @description CITY-KIT-R025 (the `effects` section of `kit:validate`): every catalog effect, a particle preset of
 * CITY-RENDER-R009, plays through the one particle system on the WebGL2 backend, records its peak live count and
 * particle draw calls against its caps, and renders frames 10, 30 and 60 at 512 by 512 pixels. Each frame is judged
 * against the previous release (`CITY_GOLDEN_REFERENCE/vfx/`) by the rule of `kit/golden/compare.mjs`. The results
 * are written to `effects-results.json` for `kit:validate`. Chromium only.
 */
// spec: CITY-KIT-R025
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import { EFFECT_PRESETS } from '../src/game/rendering/particles/presets'
import { changedMessage, judgeRender, sha256Hex, type Judged } from '../kit/golden/compare.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = resolve(ROOT, process.env.CITY_KIT_OUT ?? 'build/kit')
const REFERENCE = process.env.CITY_GOLDEN_REFERENCE ? resolve(process.env.CITY_GOLDEN_REFERENCE, 'vfx') : undefined
const FRAMES = [10, 30, 60]
const SIZE = 512
const cameras = JSON.parse(readFileSync(join(ROOT, 'kit/golden/cameras.json'), 'utf8')) as { compare: { pixelThreshold: number; maxDifferingFraction: number } }
const approved = (JSON.parse(readFileSync(join(ROOT, 'kit/golden/approved.json'), 'utf8')) as { approved: { family: string; camera: string; sha256: string }[] }).approved

test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } })

interface Measured {
  id: string
  peakParticles: number
  drawCalls: number
  frames: Record<string, string>
}

// spec: CITY-KIT-R025
test('every_effect_plays_and_matches_its_frames', async ({ page }) => {
  test.setTimeout(600_000)
  await page.goto('/city-kit/catalog.json')
  const measured = (await page.evaluate(`(async () => {
    const mod = await import('/@fs${ROOT}/e2e/support/effectsPage.ts')
    return mod.playPresets(${SIZE}, ${JSON.stringify(FRAMES)})
  })()`)) as Measured[]
  const effects = EFFECT_PRESETS.map((p) => ({ id: p.id, maxParticles: p.maxParticles, maxDrawCalls: p.maxBatches }))
  expect(measured.map((m) => m.id)).toEqual(effects.map((e) => e.id))

  const dir = join(OUT, 'golden-vfx')
  mkdirSync(dir, { recursive: true })
  const index: Record<string, string> = {}
  const judged: Judged[] = []
  const over: string[] = []
  const rows = measured.map((m) => {
    const budget = effects.find((e) => e.id === m.id)!
    if (m.peakParticles > budget.maxParticles) over.push(`EFFECT_OVER_BUDGET ${m.id} particles ${m.peakParticles} > ${budget.maxParticles}`)
    if (m.drawCalls > budget.maxDrawCalls) over.push(`EFFECT_OVER_BUDGET ${m.id} drawCalls ${m.drawCalls} > ${budget.maxDrawCalls}`)
    for (const f of FRAMES) {
      const key = `${m.id}.frame-${f}`
      const png = Buffer.from(m.frames[String(f)], 'base64')
      const refFile = REFERENCE && join(REFERENCE, `${key}.png`)
      const refIndex = REFERENCE && existsSync(join(REFERENCE, 'index.json')) ? (JSON.parse(readFileSync(join(REFERENCE, 'index.json'), 'utf8')) as Record<string, string>) : undefined
      judged.push(
        judgeRender({
          family: m.id,
          camera: `frame-${f}`,
          png,
          reference: refFile && refIndex && existsSync(refFile) ? { sha256: refIndex[key], png: readFileSync(refFile) } : undefined,
          approved,
          compare: cameras.compare,
        }),
      )
      writeFileSync(join(dir, `${key}.png`), png)
      index[key] = sha256Hex(png)
    }
    return { id: m.id, peakParticles: m.peakParticles, drawCalls: m.drawCalls, budget: { maxParticles: budget.maxParticles, maxDrawCalls: budget.maxDrawCalls } }
  })
  writeFileSync(join(dir, 'index.json'), `${JSON.stringify(index, Object.keys(index).sort(), 2)}\n`)
  const failed = judged.filter((j) => j.status === 'changed').map(changedMessage)
  writeFileSync(
    join(OUT, 'effects-results.json'),
    `${JSON.stringify({ passed: over.length === 0 && failed.length === 0, reference: REFERENCE ? 'previous-release' : 'none', effects: rows, frames: judged, failed: [...over, ...failed] }, null, 2)}\n`,
  )
  expect(over).toEqual([])
  expect(failed).toEqual([])
  // every frame has something drawn: a blank frame is not a loaded effect
  for (const m of measured) expect(m.peakParticles, m.id).toBeGreaterThan(0)
})
