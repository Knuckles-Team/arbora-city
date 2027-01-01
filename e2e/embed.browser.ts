/**
 * @file embed.browser.ts
 * @description CITY-PACKAGE-R001.5: the BUILT page of the package starts the planet world, with a host and without one.
 * The files of `dist/embed/` are served as a host serves them: under a path of its own, with no cross-origin isolation
 * header, beside the built kit. Needs `pnpm run build` and `pnpm run kit:build`.
 */
// spec: CITY-PACKAGE-R001.5
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test, type Page } from '@playwright/test'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const KIT = process.env.CITY_KIT_OUT ?? join(ROOT, 'build/kit')
const MOUNTS: [string, string][] = [
  ['/app/city/city-kit/', KIT],
  ['/app/city/', join(ROOT, 'dist/embed')],
  ['/models/', KIT],
]
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary' }

let server: Server
let page0: string
const requested: string[] = []

test.beforeAll(async () => {
  server = createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url ?? '/', 'http://host').pathname)
    requested.push(path)
    const mount = MOUNTS.find(([prefix]) => path.startsWith(prefix))
    const file = mount ? normalize(join(mount[1], path.slice(mount[0].length))) : ''
    if (!mount || !file.startsWith(normalize(mount[1]) + sep) || !existsSync(file) || !statSync(file).isFile()) {
      response.writeHead(404).end()
      return
    }
    response.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' })
    createReadStream(file).pipe(response)
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  page0 = `http://127.0.0.1:${(server.address() as AddressInfo).port}/app/city/index.html`
})
test.afterAll(() => new Promise((resolve) => server.close(resolve)))
test.beforeEach(() => { requested.length = 0 })

/** Every uncaught error and every refusal of the page's own content security policy. */
function faults(page: Page): string[] {
  const seen: string[] = []
  page.on('pageerror', (error) => seen.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error' && /Content Security Policy|shader|WebGL/i.test(message.text())) seen.push(message.text())
  })
  return seen
}

const world = (page: Page) => page.getByRole('img', { name: 'Procedural world' })

test('the_built_page_plays_the_planet_world_alone', async ({ page }) => {
  const seen = faults(page)
  await page.goto(page0)
  await expect(page).toHaveTitle('Arbora City')
  await expect(world(page)).toHaveAttribute('data-planet-id', /^starter-v1\/\d+\/system\/0\/planet\/1$/)
  await expect(world(page)).toHaveAttribute('data-host', 'none')
  await expect(world(page)).toHaveAttribute('data-nebula-resolution', '2048x1024')
  expect(Number(await world(page).getAttribute('data-kit-families'))).toBeGreaterThan(0)
  expect(await page.evaluate(() => globalThis.crossOriginIsolated)).toBe(false)

  // The page drew a world of its own, named it in the address, and continues it on the next visit without a query.
  const planet = await world(page).getAttribute('data-planet-id')
  expect(new URL(page.url()).searchParams.get('seed')).toBe(planet!.split('/')[1])
  await page.goto(page0)
  await expect(world(page)).toHaveAttribute('data-planet-id', planet!)

  // A malformed seed refuses.
  await page.goto(`${page0}?seed=none`)
  await expect(page.getByRole('status')).toHaveText(/needs a seed/)
  expect(seen).toEqual(['BAD_QUERY: seed is not an integer from 0 to 4294967295'])
})

test('the_built_page_loads_its_planet_module', async ({ page }) => {
  const seen = faults(page)
  await page.goto(`${page0}?seed=42&terrain=rust-v1`)
  await expect(world(page)).toHaveAttribute('data-terrain-recipe', 'rust-v1')
  await expect(world(page)).toHaveAttribute('data-planet-id', 'rust-v1/42/system/0/planet/1')
  expect(requested).toContain('/app/city/planet-engine/terrain-v1.wasm')
  expect(seen).toEqual([])
})

test('a_host_gives_models_title_insets_and_appearance', async ({ page }) => {
  const seen = faults(page)
  await page.addInitScript(() => {
    const host = { transport: { invoke: () => Promise.reject(new Error('unused')) }, kitBaseUrl: '/models', showsTitle: true, insets: { top: 52, bottom: 30 }, appearance: 'night' }
    // As the native hosts do: the object on the window and a plain event, after the page started to load.
    setTimeout(() => {
      ;(window as unknown as { arboraCityHost: unknown }).arboraCityHost = host
      window.dispatchEvent(new Event('arbora-city:host'))
    }, 300)
  })
  await page.goto(`${page0}?seed=42`)
  await expect(world(page)).toHaveAttribute('data-host', 'present')
  await expect(world(page)).toHaveAttribute('data-planet-id', 'starter-v1/42/system/0/planet/1')
  expect(requested).toContain('/models/catalog.json')
  expect(requested.filter((path) => path.startsWith('/app/city/city-kit/'))).toEqual([])
  await expect(page.locator('h1')).toBeHidden()
  expect((await page.locator('header').boundingBox())!.y).toBeGreaterThanOrEqual(52)
  const controls = (await page.locator('.controls').boundingBox())!
  expect(controls.y + controls.height).toBeLessThanOrEqual(page.viewportSize()!.height - 30)
  const lighting = page.locator('#night-lighting')
  await expect(lighting).toHaveAttribute('aria-pressed', 'true')

  // A change arrives as the same event again.
  await page.evaluate(() => {
    const host = (window as unknown as { arboraCityHost: object }).arboraCityHost
    window.dispatchEvent(new CustomEvent('arbora-city:host', { detail: { ...host, showsTitle: false, appearance: 'light', insets: {} } }))
  })
  await expect(lighting).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-appearance', 'light')
  expect(seen).toEqual([])
})
