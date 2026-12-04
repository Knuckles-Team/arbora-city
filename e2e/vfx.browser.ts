/**
 * @file vfx.browser.ts
 * @description CITY-KIT-R024.4: every catalog effect loads on the WebGL2 backend through the trial adapter of
 * CITY-RENDER-R011, records its peak particle count and draw calls, and renders frames 10, 30 and 60 at
 * 512 by 512 pixels. Each frame is judged against the previous release (`CITY_GOLDEN_REFERENCE/vfx/`) by the
 * rule of `kit/golden/compare.mjs`. The results are written to `effects-results.json` for `kit:validate`.
 * Chromium only; the runtime is the pinned one `scripts/fetch-effekseer.mjs` copies to `dist/upstream/effekseer`.
 */
// spec: CITY-KIT-R024.4
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import { changedMessage, judgeRender, sha256Hex, type Judged } from '../kit/golden/compare.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = resolve(ROOT, process.env.CITY_KIT_OUT ?? 'build/kit')
const REFERENCE = process.env.CITY_GOLDEN_REFERENCE ? resolve(process.env.CITY_GOLDEN_REFERENCE, 'vfx') : undefined
const FRAMES = [10, 30, 60]
const SIZE = 512
const cameras = JSON.parse(readFileSync(join(ROOT, 'kit/golden/cameras.json'), 'utf8')) as { compare: { pixelThreshold: number; maxDifferingFraction: number } }
const approved = (JSON.parse(readFileSync(join(ROOT, 'kit/golden/approved.json'), 'utf8')) as { approved: { family: string; camera: string; sha256: string }[] }).approved
const effects = (JSON.parse(readFileSync(join(ROOT, 'kit/vfx/effects.json'), 'utf8')) as { effects: { id: string; file: string; maxParticles: number; maxDrawCalls: number }[] }).effects

test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } })

interface Measured {
  id: string
  peakParticles: number
  drawCalls: number
  frames: Record<string, string>
}

// spec: CITY-KIT-R024.4
test('every_effect_loads_and_matches_its_frames', async ({ page }) => {
  test.setTimeout(600_000)
  expect(existsSync(join(ROOT, 'dist/upstream/effekseer/effekseer.wasm')), 'VFX_RUNTIME_MISSING: run node scripts/fetch-effekseer.mjs').toBe(true)
  await page.goto('/city-kit/catalog.json?vfx=effect-runtime')
  const measured = (await page.evaluate(`(async () => {
    const THREE = await import('/@fs${ROOT}/node_modules/three/build/three.module.js')
    const trialMod = await import('/@fs${ROOT}/src/engine/render/vfx/effectTrial.ts')
    const canvas = document.createElement('canvas')
    canvas.width = ${SIZE}; canvas.height = ${SIZE}
    const renderer = new THREE.WebGLRenderer({ canvas, preserveDrawingBuffer: true, antialias: false })
    renderer.setPixelRatio(1); renderer.setSize(${SIZE}, ${SIZE}, false)
    const gl = renderer.getContext()
    let draws = 0
    for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      const original = gl[name].bind(gl)
      gl[name] = (...a) => { if (counting) draws++; return original(...a) }
    }
    var counting = false
    const catalog = ${JSON.stringify(effects)}
    const urls = Object.fromEntries(catalog.map((e) => [e.id, '/city-kit/vfx/' + e.id + '/' + e.file]))
    const trial = await trialMod.createEffectTrial(renderer, { search: location.search, runtimeBase: '/city-kit/upstream/effekseer', effects: urls })
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x30343c)
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100); camera.position.set(0, 3, 9); camera.lookAt(0, 2, 0); camera.updateMatrixWorld()
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert()
    const out = []
    for (const e of catalog) {
      trial.stopAll(); trial.update(1)
      trial.play(e.id, { x: 0, y: 0, z: 0 })
      let peak = 0, peakDraws = 0
      const frames = {}
      for (let f = 1; f <= 60; f++) {
        trial.update(1)
        renderer.render(scene, camera)
        draws = 0; counting = true
        trial.draw(camera)
        counting = false
        peak = Math.max(peak, trial.stats().alive); peakDraws = Math.max(peakDraws, draws)
        if (${JSON.stringify(FRAMES)}.includes(f)) frames[f] = canvas.toDataURL('image/png').split(',')[1]
      }
      out.push({ id: e.id, peakParticles: peak, drawCalls: peakDraws, frames })
    }
    return out
  })()`)) as Measured[]
  expect(measured.map((m) => m.id)).toEqual(effects.map((e) => e.id))

  const dir = join(OUT, 'golden-vfx')
  mkdirSync(dir, { recursive: true })
  const index: Record<string, string> = {}
  const judged: Judged[] = []
  const over: string[] = []
  const rows = measured.map((m) => {
    const budget = effects.find((e) => e.id === m.id)!
    if (m.peakParticles > budget.maxParticles) over.push(`VFX_OVER_BUDGET ${m.id} particles ${m.peakParticles} > ${budget.maxParticles}`)
    if (m.drawCalls > budget.maxDrawCalls) over.push(`VFX_OVER_BUDGET ${m.id} drawCalls ${m.drawCalls} > ${budget.maxDrawCalls}`)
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
