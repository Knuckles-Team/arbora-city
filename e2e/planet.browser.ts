// spec: CITY-PLANET-R015.7
import { readFileSync } from 'node:fs'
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
  await page.goto('/universe-preview/?seed=42&terrain=rust-v1')
  await expect(page.getByRole('img', { name: 'Procedural world preview' })).toHaveAttribute('data-terrain-recipe', 'rust-v1')

  const points = directions()
  const edge = border()
  const browser = await page.evaluate(async ({ points, edge }) => {
    const module = await import(/* @vite-ignore */ '/src/engine/planet/native-terrain.ts') as typeof import('../src/engine/planet/native-terrain.js')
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
  }, { points, edge })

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
