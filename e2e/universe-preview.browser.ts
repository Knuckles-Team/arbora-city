import { expect, test } from '@playwright/test'

test('keeps one body identity through atlas, globe and ground views', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/universe-preview/?seed=1729')
  const status = page.getByRole('status')
  await expect(status).toHaveText(/Seed 1729.*System/)
  const canvas = page.getByRole('img', { name: 'Procedural world preview' })
  const bodyId = 'starter-v1/1729/system/0/planet/1'
  await expect(canvas).toHaveAttribute('data-planet-id', bodyId)

  for (const [name, label] of [
    ['Planet', /gold marker/],
    ['Ground site', /10 m grid/],
    ['System', /schematic body sizes/],
  ] as const) {
    const button = page.getByRole('button', { name, exact: true })
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(status).toHaveText(label)
    await expect(canvas).toHaveAttribute('data-planet-id', bodyId)
  }
  expect(errors).toEqual([])
})
