// spec: CITY-PLANET-R008
// spec: CITY-PLANET-R015.7
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import { loadNativeElevation } from '../src/engine/planet/native-terrain.js'

type Direction = [number, number, number]

/** 1000 unit directions on a golden spiral, rounded to f32 so both sides read equal inputs. */
function directions(): Direction[] {
  const golden = Math.PI * (3 - Math.sqrt(5))
  return Array.from({ length: 1000 }, (_, index) => {
    const y = 1 - 2 * (index + 0.5) / 1000
    const radius = Math.sqrt(1 - y * y)
    const angle = golden * index
    return [Math.fround(radius * Math.cos(angle)), Math.fround(y), Math.fround(radius * Math.sin(angle))]
  })
}

/** Points of one cube-face border, normalised from the two faces that share the edge. */
function border(): [Direction, Direction][] {
  const unit = (v: number[]): Direction => {
    const length = Math.hypot(...v)
    return [Math.fround(v[0] / length), Math.fround(v[1] / length), Math.fround(v[2] / length)]
  }
  return Array.from({ length: 33 }, (_, step) => {
    const along = (step - 16) / 16
    return [unit([1, 1, along]), unit([2, 2, 2 * along])]
  })
}

test('graph_terrain_borders_and_bits', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/?seed=42&terrain=rust-v1')
  await expect(page.getByRole('img', { name: 'Procedural world' })).toHaveAttribute('data-terrain-recipe', 'rust-v1')

  const points = directions()
  const edge = border()
  const browser = await page.evaluate(async ({ points, edge, source }) => {
    const module = await import(/* @vite-ignore */ source) as typeof import('../src/engine/planet/native-terrain.js')
    const response = await fetch('/planet-engine/terrain-v1.wasm')
    const elevation = await module.loadNativeElevation(await response.arrayBuffer())
    const bits = (value: number) => {
      const view = new DataView(new ArrayBuffer(4))
      view.setFloat32(0, value)
      return view.getUint32(0)
    }
    return {
      heights: points.map(([x, y, z]) => bits(elevation(42, x, y, z))),
      edge: edge.map(pair => pair.map(([x, y, z]) => bits(elevation(42, x, y, z)))),
    }
  }, { points, edge, source: `/@fs${fileURLToPath(new URL('../src/engine/planet/native-terrain.ts', import.meta.url))}` })

  const file = readFileSync(new URL('../public/planet-engine/terrain-v1.wasm', import.meta.url))
  const node = await loadNativeElevation(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer)
  const bits = (value: number) => {
    const view = new DataView(new ArrayBuffer(4))
    view.setFloat32(0, value)
    return view.getUint32(0)
  }
  expect(browser.heights).toHaveLength(1000)
  expect(browser.heights).toEqual(points.map(([x, y, z]) => bits(node(42, x, y, z))))
  for (const [first, second] of browser.edge) expect(first).toBe(second)
  expect(errors).toEqual([])
})

// spec: CITY-PLANET-R002.4
test('continuous_1to1_render', async ({ page }) => {
  test.setTimeout(120_000)
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/?seed=42&instance=hot-path')
  const canvas = page.getByRole('img', { name: 'Procedural world' })
  const status = page.getByRole('status')
  const distance = async () => Number(await canvas.getAttribute('data-camera-distance'))
  const focus = async () => (await canvas.getAttribute('data-focus'))!.split(',').map(Number)
  const wheel = async (delta: number, steps: number) => {
    await canvas.hover({ position: { x: 180, y: 180 } })
    for (let index = 0; index < steps; index++) await page.mouse.wheel(0, delta)
  }
  const settle = () => page.waitForFunction(() => document.querySelector('canvas')?.getAttribute('data-draw-calls') !== null)
  const angleBetween = (a: number[], b: number[]) => Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))

  // the normal globe and claim UI
  await expect(status).toHaveText(/System/)
  await wheel(-420, 4)
  await expect(status).toHaveText(/Planet/)
  await page.getByRole('button', { name: 'Survey inland' }).click()
  await expect(page.getByText('Dry footprint ready')).toBeVisible()
  await page.getByRole('button', { name: 'Found settlement' }).click()
  await expect(status).toHaveText(/Ground site/, { timeout: 12_000 })
  const bodyId = (await canvas.getAttribute('data-planet-id'))!
  const claimId = (await canvas.getAttribute('data-settlement-id'))!
  const buildings = (await canvas.getAttribute('data-building-ids'))!
  expect(claimId).toBe(`${bodyId}/settlement/0`)
  expect(buildings.split(',')).toContain(`${claimId}/building/city-hall`)
  expect((await canvas.getAttribute('data-profile'))).toMatch(/^(phone|laptop|desktop|software)$/)
  await expect.poll(() => distance()).toBeLessThan(400)
  const radiusM = Number(await canvas.getAttribute('data-planet-radius'))
  // the camera eases onto the claim; the focus is the claim's once it stops moving
  await expect.poll(async () => { const first = await focus(); await page.waitForTimeout(300); return angleBetween(first, await focus()) * radiusM }, { timeout: 20_000 }).toBeLessThan(0.2)
  const home = await focus()

  const same = async (label: string) => {
    expect(await canvas.getAttribute('data-planet-id'), `${label}: body`).toBe(bodyId)
    expect(await canvas.getAttribute('data-settlement-id'), `${label}: claim`).toBe(claimId)
    expect(await canvas.getAttribute('data-building-ids'), `${label}: buildings`).toBe(buildings)
    expect(angleBetween(await focus(), home) * radiusM, `${label}: focus drift in metres`).toBeLessThan(1)
  }

  // out to the whole globe and back, reversing at intermediate distances, then again with detail delayed
  for (const route of [[3, -2, 4, -3, 5, -6], [4, -4, 3, -2, 6, -8]]) {
    for (const [index, steps] of route.entries()) {
      await wheel(steps > 0 ? 420 : -420, Math.abs(steps))
      if (index === 1) await page.waitForTimeout(400)
      await settle()
      await same(`route step ${index}`)
    }
  }

  // pan the focus over the refining terrain; the ids and buildings must not change with it
  await expect.poll(() => distance()).toBeLessThan(5_000)
  const before = await focus()
  const box = (await canvas.boundingBox())!
  await page.keyboard.down('Shift')
  await page.mouse.move(box.x + 200, box.y + 200)
  await page.mouse.down()
  for (let step = 1; step <= 40; step++) await page.mouse.move(box.x + 200 + step * 4, box.y + 200 + step * 2)
  await page.mouse.up()
  await page.keyboard.up('Shift')
  await expect.poll(async () => angleBetween(await focus(), before) * radiusM, { message: 'the pan moved the focus' }).toBeGreaterThan(0.05)
  expect(await canvas.getAttribute('data-planet-id')).toBe(bodyId)
  expect(await canvas.getAttribute('data-settlement-id')).toBe(claimId)
  expect(await canvas.getAttribute('data-building-ids')).toBe(buildings)
  expect(errors).toEqual([])
})
