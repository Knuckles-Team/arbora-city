/**
 * @file clusters.browser.ts
 * @description CITY-RENDER-R012: on a camera route from far to the street and around a large building, the cluster
 * culling pass draws at most 70% of the triangles of the same route without it and costs no frame time at the median;
 * the WebGL2 backend has no pass and draws LOD nodes only.
 */
// spec: CITY-RENDER-R012
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test, type Page } from '@playwright/test'
import { clustersOnByDefault } from '../src/engine/render/clusters'
import type { RouteResult } from './support/clustersPage'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = resolve(ROOT, process.env.CITY_KIT_OUT ?? 'build/kit')
const catalog = JSON.parse(readFileSync(join(OUT, 'catalog.json'), 'utf8')) as {
  families: { id: string; file: string; lodDistancesM: number[]; meshlets?: { file: string; count: number } }[]
}
const family = catalog.families.find((f) => f.id === 'building.skyscraper-setback')!
// the route: from the far edge of the LOD chain down to the street, and round the building at each stop
const DISTANCES = [1500, 900, 500, 300, 200, 120, 70, 40, 25, 15]
const AZIMUTHS = [0, 90, 180, 270]
const FRAMES = 9

test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-vulkan=swiftshader'] } })

async function open(page: Page, backend: 'webgl2' | 'webgpu'): Promise<void> {
  await page.goto('/city-kit/catalog.json')
  const error = await page.evaluate(`(async () => {
    try {
      const mod = await import('/@fs${ROOT}/e2e/support/clustersPage.ts')
      window.__clusters = await mod.createClustersPage('/city-kit', '${backend}', '${family.file}', '${family.meshlets!.file}', ${JSON.stringify(family.lodDistancesM)}, '/@fs${ROOT}/node_modules/three/examples/jsm/libs/basis/')
      return null
    } catch (e) { return String(e && e.stack || e) }
  })()`)
  expect(error).toBeNull()
}
const route = (page: Page, withPass: boolean): Promise<RouteResult> =>
  page.evaluate(`window.__clusters.route(${withPass}, ${JSON.stringify(DISTANCES)}, ${JSON.stringify(AZIMUTHS)}, ${FRAMES})`) as Promise<RouteResult>
const median = (values: number[]): number => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]

test.describe('cluster culling', () => {
  test('culling_cuts_triangles_without_costing_frames', async ({ page }) => {
    test.setTimeout(600_000)
    const problems: string[] = []
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text().slice(0, 300)) })
    page.on('pageerror', (e) => problems.push(e.message))
    await open(page, 'webgpu')
    expect(await page.evaluate('window.__clusters.backend')).toBe('webgpu')
    expect(await page.evaluate('window.__clusters.hasCuller')).toBe(true)
    const results: { off: RouteResult; on: RouteResult }[] = []
    // the two passes alternate so a drifting host load falls on both
    for (let round = 0; round < 3; round++) results.push({ off: await route(page, false), on: await route(page, true) })
    const last = results[results.length - 1]
    const lod0 = (r: RouteResult) => r.steps.map((s, i) => ({ s, i })).filter(({ s }) => s.level === 'lod0')
    const triOn = lod0(last.on).reduce((n, { s }) => n + s.visibleTriangles, 0)
    const triOff = lod0(last.off).reduce((n, { s }) => n + s.visibleTriangles, 0)
    expect(lod0(last.on).length, 'the route has LOD0 stops').toBeGreaterThan(4)
    expect(problems, 'no GPU validation error').toEqual([])
    expect(triOn, 'the pass keeps the meshlets that face the camera').toBeGreaterThan(0)
    // the pass is exact: it draws the triangles of the meshlets the frustum and cone tests keep, no more and no fewer
    for (const { s } of lod0(last.on)) expect(s.visibleTriangles, `at ${s.distanceM} m`).toBe(s.expectedTriangles)
    // and never more than the LOD0 node, which the other stops draw unchanged
    for (const { s, i } of lod0(last.on)) expect(s.visibleTriangles).toBeLessThanOrEqual(last.off.steps[i].visibleTriangles)
    for (const [i, s] of last.on.steps.entries()) if (s.level !== 'lod0') expect(s.visibleTriangles).toBe(last.off.steps[i].visibleTriangles)
    expect(triOn, 'the pass cuts something on the route').toBeLessThan(triOff)
    const p50 = (pick: 'on' | 'off') => median(results.flatMap((r) => r[pick].steps.flatMap((s) => s.frameMs)))
    const on = p50('on')
    const off = p50('off')
    mkdirSync(join(OUT), { recursive: true })
    writeFileSync(join(OUT, 'clusters-results.json'), JSON.stringify({ triangleRatio: triOn / triOff, triOn, triOff, p50OnMs: on, p50OffMs: off }, null, 2) + '\n')
    // the pass is on by default only once it cuts at least 30% of the route's triangles and costs no frame time at the median
    const earns = triOn / triOff <= 0.7 && on <= off
    expect(clustersOnByDefault, `default is ${clustersOnByDefault}; measured ratio ${(triOn / triOff).toFixed(3)}, p50 ${on.toFixed(2)} ms with, ${off.toFixed(2)} ms without`).toBe(earns)
  })

  test('webgl2_draws_lod_nodes_only', async ({ page }) => {
    test.setTimeout(300_000)
    await open(page, 'webgl2')
    expect(await page.evaluate('window.__clusters.hasCuller')).toBe(false)
    const r = await route(page, true)
    expect(r.culler).toBe(false)
    for (const s of r.steps) expect(s.level).toMatch(/^lod[012]$/)
    const lod0 = r.steps.filter((s) => s.level === 'lod0')
    expect(lod0.length).toBeGreaterThan(4)
    for (const s of lod0) expect(s.visibleTriangles).toBeGreaterThan(2000)
  })
})
