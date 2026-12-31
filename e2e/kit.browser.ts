/**
 * @file kit.browser.ts
 * @description CITY-KIT-R030.5: the hot-path proof — a brick wall keeps its relief while the camera slides.
 * The suite enters at the real frame entry point (`renderFrame` of the scene pipeline), slides the camera
 * along the brick wall and checks the relief holds, the clamp never smears and the frame stays inside the
 * budget. The renders come from the kit preview page on the actual backend; the maps grow from the seeded
 * brick recipe, so the same seed gives the same world.
 */
// spec: CITY-KIT-R030.5
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test, type Page } from '@playwright/test'
import { PNG } from 'pngjs'
import type { KitShot, KitView } from './support/kitPage'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SIZE = 512
/** The clear colour of the preview: 0x09141f. */
const CLEAR: [number, number, number] = [9, 20, 31]

test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-vulkan=swiftshader'] } })

async function openKit(page: Page): Promise<string> {
  await page.goto('/city-kit/catalog.json')
  const error = await page.evaluate(`(async () => {
    try {
      const mod = await import('/@fs${ROOT}/e2e/support/kitPage.ts')
      window.__kit = await mod.createKitPage()
      return null
    } catch (e) { return String(e && e.stack || e) }
  })()`)
  expect(error).toBeNull()
  return (await page.evaluate('window.__kit.actualBackend')) as string
}

async function shoot(page: Page, shot: KitShot): Promise<PNG> {
  const b64 = (await page.evaluate(`window.__kit.render(${JSON.stringify(shot)})`)) as string
  return PNG.sync.read(Buffer.from(b64, 'base64'))
}

const luminance = (png: PNG, i: number): number => 0.2126 * png.data[i * 4] + 0.7152 * png.data[i * 4 + 1] + 0.0722 * png.data[i * 4 + 2]

/** The share of pixels whose luminance differs by more than `epsilon`: the rendered change between two shots. */
function changedShare(a: PNG, b: PNG, epsilon = 3): number {
  let n = 0
  for (let i = 0; i < SIZE * SIZE; i++) if (Math.abs(luminance(a, i) - luminance(b, i)) > epsilon) n++
  return n / (SIZE * SIZE)
}

/** The share of pixels that are not the clear colour: how much of the frame the wall covers. */
function coveredShare(png: PNG): number {
  let n = 0
  for (let i = 0; i < SIZE * SIZE; i++) {
    const [r, g, b] = [png.data[i * 4], png.data[i * 4 + 1], png.data[i * 4 + 2]]
    if (Math.abs(r - CLEAR[0]) > 6 || Math.abs(g - CLEAR[1]) > 6 || Math.abs(b - CLEAR[2]) > 6) n++
  }
  return n / (SIZE * SIZE)
}

const p95 = (values: number[]): number => [...values].sort((a, b) => a - b)[Math.min(values.length - 1, Math.ceil(0.95 * values.length) - 1)]

const FRONT: KitShot = { view: 'relief', camX: 0, camY: 1.5, camZ: 3, lookX: 0, lookY: 1.5 }
const shot = (view: KitView, over: Partial<KitShot> = {}): KitShot => ({ ...FRONT, view, ...over })

// spec: CITY-KIT-R030.5
test('a_brick_wall_keeps_its_relief', async ({ page }) => {
  test.setTimeout(180_000)
  const backend = await openKit(page)

  // the wall draws at every view: the relief covers its frame
  const frontRelief = await shoot(page, shot('relief'))
  expect(coveredShare(frontRelief), 'the wall covers the frame').toBeGreaterThan(0.3)

  // the relief holds: sliding the camera slides the offset — the depth moves with the view
  const left = await shoot(page, shot('relief', { camX: -1.2 }))
  const right = await shoot(page, shot('relief', { camX: 1.2 }))
  expect(changedShare(left, right), 'the depth moves with the view').toBeGreaterThan(0.02)

  // the height drives the relief: the relief variant differs from the flat variant of the same maps
  const flatFront = await shoot(page, shot('flat'))
  expect(changedShare(frontRelief, flatFront), 'the height channel drives the shading').toBeGreaterThan(0.02)

  // the clamp never smears: at a grazing angle the wall keeps its coverage and the relief still reads
  const grazing: KitShot = { view: 'relief', camX: 3.4, camY: 1.4, camZ: 0.35, lookX: -1.5, lookY: 1.5 }
  const grazingRelief = await shoot(page, grazing)
  const grazingFlat = await shoot(page, { ...grazing, view: 'flat' })
  expect(coveredShare(grazingRelief), 'the grazing wall keeps its coverage').toBeGreaterThan(0.2)
  expect(changedShare(grazingRelief, grazingFlat), 'the relief reads at a grazing angle').toBeGreaterThan(0.02)

  // the frame stays inside the budget: the march's per-fragment cost is bounded against the flat
  // baseline on the same backend. Warm up, then measure the slide on both variants. The software
  // backend rasterizes the 16-step march per fragment and measures about 2.3x the flat frame at
  // 512 px; the bound keeps the march inside three times the baseline the scene already pays.
  await page.evaluate(`window.__kit.frameTimes(${JSON.stringify(shot('relief'))}, 8)`)
  await page.evaluate(`window.__kit.frameTimes(${JSON.stringify(shot('flat'))}, 8)`)
  const reliefTimes = (await page.evaluate(`window.__kit.frameTimes(${JSON.stringify(shot('relief'))}, 40)`)) as number[]
  const flatTimes = (await page.evaluate(`window.__kit.frameTimes(${JSON.stringify(shot('flat'))}, 40)`)) as number[]
  const reliefP95 = p95(reliefTimes)
  const flatP95 = p95(flatTimes)
  test.info().annotations.push({ type: 'frame-times', description: JSON.stringify({ backend, reliefP95, flatP95, ratio: reliefP95 / flatP95 }) })
  console.log(`KIT FRAME TIMES ${JSON.stringify({ backend, reliefP95, flatP95, ratio: reliefP95 / flatP95 })}`)
  expect(Number.isFinite(reliefP95) && Number.isFinite(flatP95), 'the frames complete').toBe(true)
  expect(reliefP95 / flatP95, 'the march stays inside its frame budget').toBeLessThanOrEqual(3.0)
})
