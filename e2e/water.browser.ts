/**
 * @file water.browser.ts
 * @description CITY-PLANET-R002.6: the sea's depth tint, the star's glint, and the nearby-water effects of each
 * profile tier, measured on rendered pixels on both backends. The renders come from the native ocean of
 * `createSphericalTerrain` seen from 120 m above a patch of one depth. The node shaders do not evaluate in the unit
 * suite, so the bound test lives here; `tests/engine/planet/surfaceWater.test.ts` holds the tier table.
 * Chromium only, software GL and SwiftShader's Vulkan.
 */
// spec: CITY-PLANET-R002.6
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test, type Page } from '@playwright/test'
import { PNG } from 'pngjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SIZE = 512
/** Pixels per metre at the patch under the camera: 120 m up, 40 degree view. */
const PX_PER_M = SIZE / (2 * 120 * Math.tan((20 * Math.PI) / 180))

test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-vulkan=swiftshader'] } })

interface Shot {
  tier: 'low' | 'medium' | 'high'
  depthM: number
  sun: [number, number, number]
  seconds: number
  distanceM?: number
  splash?: boolean
}
const DAY: [number, number, number] = [0.3, 0.8, 0.2]
const OVERHEAD: [number, number, number] = [0, 1, 0]

async function open(page: Page, backend: 'webgl2' | 'webgpu'): Promise<void> {
  await page.goto('/city-kit/catalog.json')
  const error = await page.evaluate(`(async () => {
    try {
      const mod = await import('/@fs${ROOT}/e2e/support/waterPage.ts')
      window.__water = await mod.createWaterPage('${backend}')
      return window.__water.actualBackend === '${backend}' ? null : 'backend ' + window.__water.actualBackend
    } catch (e) { return String(e && e.stack || e) }
  })()`)
  expect(error).toBeNull()
}

async function shoot(page: Page, shot: Shot): Promise<PNG> {
  const b64 = (await page.evaluate(`window.__water.render(${JSON.stringify({ seconds: 0, sun: DAY, ...shot })})`)) as string
  return PNG.sync.read(Buffer.from(b64, 'base64'))
}

const pixel = (png: PNG, i: number): [number, number, number] => [png.data[i * 4], png.data[i * 4 + 1], png.data[i * 4 + 2]]
const luminance = ([r, g, b]: [number, number, number]): number => 0.2126 * r + 0.7152 * g + 0.0722 * b

function stats(png: PNG, within?: (x: number, y: number) => boolean): { mean: number; sd: number; r: number; b: number } {
  let n = 0
  let sum = 0
  let sq = 0
  let r = 0
  let b = 0
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (within && !within(x, y)) continue
      const p = pixel(png, y * SIZE + x)
      const l = luminance(p)
      n++
      sum += l
      sq += l * l
      r += p[0]
      b += p[2]
    }
  }
  const mean = sum / n
  return { mean, sd: Math.sqrt(Math.max(0, sq / n - mean * mean)), r: r / n, b: b / n }
}

/** The fraction of pixels (within a region) whose channels differ by more than `tol`. */
function differing(a: PNG, b: PNG, within: (x: number, y: number) => boolean = () => true, tol = 6): number {
  let n = 0
  let d = 0
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (!within(x, y)) continue
      n++
      const i = (y * SIZE + x) * 4
      if (Math.abs(a.data[i] - b.data[i]) > tol || Math.abs(a.data[i + 1] - b.data[i + 1]) > tol || Math.abs(a.data[i + 2] - b.data[i + 2]) > tol) d++
    }
  }
  return d / n
}

/** Where the star's glint sits: the centroid x of the red excess over the image's median red. */
function glintCentroidX(png: PNG): number {
  const reds: number[] = []
  for (let i = 0; i < SIZE * SIZE; i++) reds.push(png.data[i * 4])
  const median = [...reds].sort((a, b) => a - b)[reds.length >> 1]
  let w = 0
  let wx = 0
  for (let i = 0; i < reds.length; i++) {
    const excess = Math.max(0, reds[i] - median - 20)
    w += excess
    wx += excess * (i % SIZE)
  }
  return w === 0 ? SIZE / 2 : wx / w
}

for (const backend of ['webgl2', 'webgpu'] as const) {
  test.describe(backend, () => {
    // spec: CITY-PLANET-R002.6
    test('depth_tint_glint_and_profile_limits', async ({ page }) => {
      test.setTimeout(600_000)
      await open(page, backend)

      // the depth tint grows with depth, whatever the profile
      const shallow = stats(await shoot(page, { tier: 'low', depthM: 6, sun: DAY, seconds: 0 }))
      const middle = stats(await shoot(page, { tier: 'low', depthM: 60, sun: DAY, seconds: 0 }))
      const deep = stats(await shoot(page, { tier: 'low', depthM: 600, sun: DAY, seconds: 0 }))
      expect(shallow.mean, 'shallow brighter than middle').toBeGreaterThan(middle.mean)
      expect(middle.mean, 'middle brighter than deep').toBeGreaterThan(deep.mean)

      // the glint follows the star: strongest when the star is where the water mirrors the eye, and it moves with the star's side
      const mirror = stats(await shoot(page, { tier: 'low', depthM: 600, sun: [0, 1, 0], seconds: 0 }))
      const away = stats(await shoot(page, { tier: 'low', depthM: 600, sun: [0.95, 0.31, 0], seconds: 0 }))
      expect(mirror.r, 'star over the eye').toBeGreaterThan(away.r * 1.15)
      const east = glintCentroidX(await shoot(page, { tier: 'low', depthM: 600, sun: [0.26, 0.97, 0], seconds: 0 }))
      const west = glintCentroidX(await shoot(page, { tier: 'low', depthM: 600, sun: [-0.26, 0.97, 0], seconds: 0 }))
      expect(Math.abs(east - west), 'the glint moves to the star side').toBeGreaterThan(30)
      expect(Math.sign(east - SIZE / 2), 'the two glints lie on opposite sides').toBe(-Math.sign(west - SIZE / 2))

      // low profile: no refraction and no caustics; a splash changes nothing
      const low = await shoot(page, { tier: 'low', depthM: 3, sun: DAY, seconds: 2 })
      const lowSplash = await shoot(page, { tier: 'low', depthM: 3, sun: DAY, seconds: 2, splash: true })
      expect(differing(low, lowSplash), 'low profile ignores a splash').toBe(0)
      const medium = await shoot(page, { tier: 'medium', depthM: 3, sun: DAY, seconds: 2 })
      const high = await shoot(page, { tier: 'high', depthM: 3, sun: DAY, seconds: 2 })
      expect(differing(low, medium), 'medium shows the sea floor through the water').toBeGreaterThan(0.2)
      expect(differing(medium, high), 'high adds caustics on the floor').toBeGreaterThan(0.2)
      expect(stats(high).mean, 'caustics add light to the floor').toBeGreaterThan(stats(medium).mean)

      // distance-limited: seen from beyond 6 km the nearby effects are off, so medium and high equal low
      const far = { depthM: 3, sun: DAY, seconds: 2, distanceM: 20_000 }
      const farLow = await shoot(page, { tier: 'low', ...far })
      expect(differing(farLow, await shoot(page, { tier: 'medium', ...far }), () => true, 3), 'medium far from the water').toBeLessThan(0.002)
      expect(differing(farLow, await shoot(page, { tier: 'high', ...far }), () => true, 3), 'high far from the water').toBeLessThan(0.002)
      // and depth hides the floor: in deep water the refraction has nothing to show
      const deepLow = await shoot(page, { tier: 'low', depthM: 600, sun: DAY, seconds: 2 })
      expect(differing(deepLow, await shoot(page, { tier: 'high', depthM: 600, sun: DAY, seconds: 2 }), () => true, 3), 'deep water').toBeLessThan(0.002)
    })

    // spec: CITY-PLANET-R002.6
    test('ripple_amplitude_follows_the_row_numbers', async ({ page }) => {
      await open(page, backend)
      // the row states 0.2 at the front, e^(-0.3 t) with age and a spread of 1 / (1 + 0.15 reach); the GPU function returns
      // it within float32 rounding, taken here as 0.5% relative
      const points: [number, number][] = [[0, 0], [1, 0], [2, 3], [3.5, 10.5], [6, 20], [0.5, 100]]
      const gpu = (await page.evaluate(`window.__water.amplitudes(${JSON.stringify(points)})`)) as number[]
      points.forEach(([age, reach], i) => {
        const row = (0.2 * Math.exp(-0.3 * age)) / (1 + 0.15 * reach)
        expect(Math.abs(gpu[i] - row) / row, `age ${age} s, reach ${reach} m: ${gpu[i]} against ${row}`).toBeLessThan(0.005)
      })
      expect(gpu[0]).toBeCloseTo(0.2, 4)
      // a second of age costs a factor e^(-0.3) at the same reach
      expect(gpu[1] / gpu[0]).toBeCloseTo(Math.exp(-0.3), 3)
    })

    test('refraction_ripples_and_caustics_on_supported_profiles', async ({ page }) => {
      test.setTimeout(600_000)
      await open(page, backend)

      // refraction: the floor's brown shows through shallow water, so red rises against blue
      const low = stats(await shoot(page, { tier: 'low', depthM: 3, sun: DAY, seconds: 1 }))
      const medium = stats(await shoot(page, { tier: 'medium', depthM: 3, sun: DAY, seconds: 1 }))
      expect(medium.r / medium.b, 'floor colour shows').toBeGreaterThan((low.r / low.b) * 1.03)
      expect(medium.sd, 'floor texture shows').toBeGreaterThan(low.sd)

      // ripples: a splash makes a ring that grows at 3 m/s and leaves the water outside it alone. The star is overhead, so
      // its glint sits on the flat water and the ring's slopes break it up.
      const still = await shoot(page, { tier: 'medium', depthM: 600, sun: OVERHEAD, seconds: 2 })
      const ringed = await shoot(page, { tier: 'medium', depthM: 600, sun: OVERHEAD, seconds: 2, splash: true })
      const radius = (x: number, y: number): number => Math.hypot(x - SIZE / 2, y - SIZE / 2) / PX_PER_M
      expect(differing(still, ringed, (x, y) => radius(x, y) > 1 && radius(x, y) < 6), 'the ring at 2 s lies inside 6 m').toBeGreaterThan(0.05)
      expect(differing(still, ringed, (x, y) => radius(x, y) > 11), 'nothing beyond the front').toBeLessThan(0.001)
      const later = await shoot(page, { tier: 'medium', depthM: 600, sun: OVERHEAD, seconds: 3.5, splash: true })
      const laterStill = await shoot(page, { tier: 'medium', depthM: 600, sun: OVERHEAD, seconds: 3.5 })
      expect(differing(laterStill, later, (x, y) => radius(x, y) > 7 && radius(x, y) < 10.2), 'the ring body is at 7 to 10 m at 3.5 s').toBeGreaterThan(0.02)
      expect(differing(laterStill, later, (x, y) => radius(x, y) > 11.5), 'nothing beyond the front at 3.5 s').toBeLessThan(0.001)

      // caustics: moving lines on the floor, so two moments of the high profile differ more than medium's
      const h0 = await shoot(page, { tier: 'high', depthM: 3, sun: DAY, seconds: 1 })
      const h1 = await shoot(page, { tier: 'high', depthM: 3, sun: DAY, seconds: 1.4 })
      const m0 = await shoot(page, { tier: 'medium', depthM: 3, sun: DAY, seconds: 1 })
      const m1 = await shoot(page, { tier: 'medium', depthM: 3, sun: DAY, seconds: 1.4 })
      expect(differing(h0, h1), 'caustic lines move').toBeGreaterThan(differing(m0, m1))
    })
  })
}
