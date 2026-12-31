import { expect, test } from '@playwright/test'

test('mounts through the injected Arbora transport when live is requested', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => {
    const ops: string[] = []
    Object.assign(window, {
      embedTestOps: ops,
      arboraCityHost: {
        kitBaseUrl: '/build/kit',
        transport: {
          async invoke(op: string) {
            ops.push(op)
            if (op === 'fleet.catalog.list') return { servers: [] }
            if (op === 'fleet.city.edit_layer.get') return null
            throw new Error(`Unexpected test operation: ${op}`)
          },
        },
      },
    })
  })
  await page.goto('/src/embed/index.html?source=host&seed=42')
  await expect(page.getByText('LIVE', { exact: true })).toBeVisible({ timeout: 10_000 })
  expect(await page.evaluate(() => [...new Set(Reflect.get(window, 'embedTestOps'))]))
    .toEqual(['fleet.catalog.list', 'fleet.city.edit_layer.get'])
  const renderer = page.locator('#city .city-holder canvas[data-engine]')
  await expect(renderer).toBeAttached()
  if (info.project.name === 'desktop') await expect(renderer).toBeVisible()
  expect(errors).toEqual([])
})

test('reports an unavailable host without switching to simulated data', async ({ page }) => {
  await page.goto('/src/embed/index.html?source=host&seed=42')
  await expect(page.getByRole('alert')).toHaveText(/Live city unavailable/)
  await expect(page.locator('#city canvas')).toHaveCount(0)
})
