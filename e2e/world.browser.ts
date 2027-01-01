import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'

async function cameraDistance(canvas: Locator) {
  return Number(await canvas.getAttribute('data-camera-distance'))
}

async function zoomByWheel(page: Page, canvas: Locator, delta: number, steps: number) {
  await canvas.hover({ position: { x: 180, y: 180 } })
  for (let index = 0; index < steps; index++) await page.mouse.wheel(0, delta)
}

test('zooms through system, spherical planet and ground on the same canvas', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/universe-preview/?seed=1729')
  const status = page.getByRole('status')
  await expect(status).toHaveText(/Seed 1729.*System/)
  const canvas = page.getByRole('img', { name: 'Procedural world preview' })
  const bodyId = 'starter-v1/1729/system/0/planet/1'
  const siteId = `${bodyId}/site/0`
  const initial = await cameraDistance(canvas)

  await zoomByWheel(page, canvas, -420, 4)
  await expect(status).toHaveText(/Planet/)
  const orbital = initial * Math.exp(-4 * 420 * 0.008)
  await expect.poll(() => cameraDistance(canvas)).toBeLessThan(orbital * 1.1)

  await zoomByWheel(page, canvas, -420, 4)
  await expect(status).toHaveText(/Ground site/)
  await expect.poll(() => cameraDistance(canvas)).toBeLessThan(300)
  await expect(canvas).toHaveAttribute('data-planet-id', bodyId)
  await expect(canvas).toHaveAttribute('data-site-id', siteId)
  await expect.poll(async () => Number(await canvas.getAttribute('data-draw-calls'))).toBeGreaterThan(4)

  await zoomByWheel(page, canvas, 420, 4)
  await expect(status).toHaveText(/Planet/)
  await expect.poll(() => cameraDistance(canvas)).toBeGreaterThan(orbital * 0.8)
  await zoomByWheel(page, canvas, 420, 4)
  await expect(status).toHaveText(/System/)
  await expect.poll(() => cameraDistance(canvas)).toBeGreaterThan(initial * 0.98)
  await expect(canvas).toHaveAttribute('data-site-id', siteId)
  expect(errors).toEqual([])
})

test('the_spine_canvas_fills_the_viewport_and_panels_overlay', async ({ page }) => {
  // spec: CITY-HUD-R032 — the world-preview spine pins the viewport-fill contract: a fixed, edge-to-edge
  // canvas that the overlay panels float above, on every lane project.
  await page.goto('/universe-preview/?seed=42')
  const canvas = page.getByRole('img', { name: 'Procedural world preview' })
  await expect(canvas).toBeVisible()
  const viewport = page.viewportSize()!
  const box = (await canvas.boundingBox())!
  expect(box.x).toBe(0)
  expect(box.y).toBe(0)
  expect(Math.abs(box.width - viewport.width)).toBeLessThan(1)
  expect(Math.abs(box.height - viewport.height)).toBeLessThan(1)
  const header = page.locator('header')
  await expect(header).toBeVisible()
  const headerBox = (await header.boundingBox())!
  expect(headerBox.x).toBeGreaterThanOrEqual(box.x)
  expect(headerBox.y).toBeGreaterThanOrEqual(box.y)
  expect(headerBox.x + headerBox.width).toBeLessThanOrEqual(box.x + box.width)
  expect(headerBox.y + headerBox.height).toBeLessThanOrEqual(box.y + box.height)
})

test('walks from a founded settlement street into city hall and restores the pose', async ({ page, context }, info) => {
  test.setTimeout(150_000)
  await page.goto('/universe-preview/?seed=42&instance=street-playtest')
  const canvas = page.getByRole('img', { name: 'Procedural world preview' })
  const status = page.getByRole('status')
  await expect(status).toHaveText(/System/)
  await zoomByWheel(page, canvas, -420, 4)
  await expect(status).toHaveText(/Planet/)
  await page.getByRole('button', { name: 'Survey inland' }).click()
  await expect(page.getByText('Dry footprint ready')).toBeVisible()
  await page.getByRole('button', { name: 'Found settlement' }).click()
  const walk = page.getByRole('button', { name: 'Walk settlement' })
  await walk.click({ timeout: 12_000 })
  await expect(canvas).toHaveAttribute('data-walk-location', 'street')

  if (info.project.name === 'touch') {
    const forward = await page.getByRole('button', { name: 'Move forward' }).boundingBox()
    expect(forward).not.toBeNull()
    const cdp = await context.newCDPSession(page)
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: forward!.x + forward!.width / 2, y: forward!.y + forward!.height / 2 }],
    })
    try {
      await expect(status).toHaveText(/City hall/, { timeout: 15_000 })
    } finally {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
  } else {
    await expect(canvas).toBeFocused()
    await page.keyboard.down('w')
    try {
      await expect(status).toHaveText(/City hall/, { timeout: 15_000 })
    } finally {
      await page.keyboard.up('w')
    }
  }
  const settlementId = await canvas.getAttribute('data-settlement-id')
  expect(settlementId).toMatch(/\/planet\/1\/settlement\/0$/)
  await page.getByRole('button', { name: 'Return to atlas' }).click()
  await expect(canvas).toHaveAttribute('data-walking', 'false')
  await page.reload()
  await expect(canvas).toHaveAttribute('data-settlement-id', settlementId!)
  await zoomByWheel(page, canvas, -420, 8)
  await walk.click({ timeout: 12_000 })
  await expect(canvas).toHaveAttribute('data-walk-location', 'city-hall')
})

test('pinch changes distance in the same scene', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'touch', 'Uses two touch points in a touch browser context')
  await page.goto('/universe-preview/?seed=42')
  const canvas = page.getByRole('img', { name: 'Procedural world preview' })
  await expect(canvas).toHaveAttribute('data-scale-band', 'System')
  const initial = await cameraDistance(canvas)
  const cdp = await context.newCDPSession(page)
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart', touchPoints: [{ x: 160, y: 370, id: 1 }, { x: 205, y: 370, id: 2 }],
  })
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchMove', touchPoints: [{ x: 60, y: 370, id: 1 }, { x: 310, y: 370, id: 2 }],
  })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect.poll(() => cameraDistance(canvas)).toBeLessThan(initial * 0.08)
  await expect(canvas).toHaveAttribute('data-site-id', /\/planet\/1\/site\/0$/)
})

test('surveys and walks a Rust-generated planet @native-planet', async ({ page }, info) => {
  test.skip(process.env.ARBORA_NATIVE_PLANET !== '1', 'Build and enable the Rust terrain recipe for this suite')
  test.setTimeout(45_000)
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error' && /shader|WebGL/i.test(message.text())) errors.push(message.text())
  })
  const url = '/universe-preview/?seed=42&terrain=rust-v1&instance=native-playtest'
  const canvas = page.getByRole('img', { name: 'Procedural world preview' })
  const activate = (button: Locator) => info.project.name === 'touch' ? button.tap() : button.click()
  const status = page.getByRole('status')
  const bodyId = 'rust-v1/42/system/0/planet/1'
  await page.goto(url)
  await expect(status).toHaveText(/System/)
  await expect(canvas).toHaveAttribute('data-terrain-recipe', 'rust-v1')
  await zoomByWheel(page, canvas, -420, 4)
  await expect(status).toHaveText(/Planet/)
  await expect(canvas).toHaveAttribute('data-planet-id', bodyId)
  await expect.poll(() => cameraDistance(canvas)).toBeLessThan(5_000_000)
  await activate(page.getByRole('button', { name: 'Survey coast' }))
  await expect(page.getByText('Dry footprint ready')).toBeVisible()
  await activate(page.getByRole('button', { name: 'Found settlement' }))
  await expect(canvas).toHaveAttribute('data-settlement-id', `${bodyId}/settlement/0`)
  await expect(status).toHaveText(/Ground site/, { timeout: 12_000 })
  await activate(page.getByRole('button', { name: 'Walk settlement' }))
  await expect(status).toHaveText(/Walking/)
  await activate(page.getByRole('button', { name: 'Return to atlas' }))
  await zoomByWheel(page, canvas, 420, 3)
  await expect(status).toHaveText(/Planet/)
  await expect(canvas).toHaveAttribute('data-planet-id', bodyId)
  await page.reload()
  await expect(canvas).toHaveAttribute('data-settlement-id', `${bodyId}/settlement/0`)
  await page.goto(url.replace('rust-v1', 'starter-v1'))
  await expect(canvas).toHaveAttribute('data-planet-id', 'starter-v1/42/system/0/planet/1')
  await expect(canvas).toHaveAttribute('data-settlement-id', '')
  expect(errors).toEqual([])
})

test('finds the galactic center and selects a second system without leaving the atlas', async ({ page }) => {
  const shaderErrors: string[] = []
  page.on('console', message => {
    if (message.type() === 'error' && /shader|WebGL/i.test(message.text())) shaderErrors.push(message.text())
  })
  await page.goto('/universe-preview/?seed=42&start=galaxy')
  const canvas = page.getByRole('img', { name: 'Procedural world preview' })
  await expect(page.getByRole('status')).toHaveText(/Galaxy.*galaxy/)
  await expect(page.getByText('Galactic center', { exact: true })).toBeVisible()
  await expect(page.locator('#galactic-system')).toBeVisible()
  await expect(canvas).toHaveAttribute('data-system-id', 'starter-v1/42/system/0')
  await expect(canvas).toHaveAttribute('data-nebula-resolution', '2048x1024', { timeout: 15_000 })
  await expect.poll(() => cameraDistance(canvas)).toBeGreaterThan(1.5e21)

  const picker = page.getByRole('combobox', { name: 'Focus system' })
  await picker.selectOption('1')
  await expect(canvas).toHaveAttribute('data-system-id', 'starter-v1/42/system/1')
  await zoomByWheel(page, canvas, -420, 6)
  await expect(page.getByRole('status')).toHaveText(/System · System 2/)

  await page.getByRole('button', { name: 'Inspect star' }).click()
  await expect(page.getByRole('status')).toHaveText(/Star · System 2/)
  await page.getByRole('button', { name: 'Center on survey site' }).click()
  await expect(page.getByRole('status')).toHaveText(/System · System 2/)
  expect(shaderErrors).toEqual([])
})

test('founds a settlement on spherical terrain and reloads its lights and location', async ({ page }) => {
  // The full flow — survey, found, ground band, a day, night lighting, a reload and two zooms — is animated;
  // under a software GL backend the frames it needs do not fit the default timeout.
  test.setTimeout(120_000)
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error' && /shader|WebGL/i.test(message.text())) errors.push(message.text())
  })
  await page.goto('/universe-preview/?seed=42')
  const canvas = page.getByRole('img', { name: 'Procedural world preview' })
  const status = page.getByRole('status')
  await expect(status).toHaveText(/System/)
  await zoomByWheel(page, canvas, -420, 4)
  await expect(status).toHaveText(/Planet/)

  await page.getByRole('button', { name: 'Survey inland' }).click()
  await expect(page.getByText('Dry footprint ready')).toBeVisible()
  await page.getByRole('button', { name: 'Found settlement' }).click()
  const settlementId = 'starter-v1/42/system/0/planet/1/settlement/0'
  await expect(status).toHaveText(/Ground site/)
  await expect(canvas).toHaveAttribute('data-settlement-id', settlementId)
  await page.getByRole('button', { name: 'Advance one day' }).click()
  await expect(canvas).toHaveAttribute('data-settlement-day', '1')
  await expect(canvas).toHaveAttribute('data-projects', '1')
  await page.getByRole('button', { name: 'Night lighting' }).click()
  await expect(canvas).toHaveAttribute('data-lighting', 'night')

  await zoomByWheel(page, canvas, 420, 3)
  await expect(status).toHaveText(/Planet/)
  await expect(page.locator('#settlement-label')).toBeVisible()
  await page.reload()
  await expect(canvas).toHaveAttribute('data-settlement-id', settlementId)
  await expect(canvas).toHaveAttribute('data-settlement-day', '1')
  await zoomByWheel(page, canvas, -420, 4)
  await expect(page.locator('#settlement-label')).toBeVisible()
  await page.getByRole('button', { name: 'Night lighting' }).click()
  await expect(canvas).toHaveAttribute('data-lighting', 'night')
  await page.goto('/universe-preview/?seed=42&instance=separate-playtest')
  await expect(canvas).toHaveAttribute('data-planet-id', 'starter-v1/42/system/0/planet/1')
  await expect(canvas).toHaveAttribute('data-settlement-id', '')
  expect(errors).toEqual([])
})

// spec: CITY-WORLD-R122
test('mayor funds a district', async ({ page }) => {
  test.setTimeout(75_000)
  await page.goto('/universe-preview/?seed=42&instance=mayor')
  const canvas = page.locator('canvas').first()
  await expect(page.getByRole('status')).toHaveText(/System/)
  await page.getByRole('button', { name: 'Survey planet' }).click()
  await page.getByText('Survey inland').click()
  await page.getByLabel('Mayor name').fill('Ada')
  await page.getByText('Found settlement').click()
  for (const project of ['road', 'water', 'farm']) await page.locator('[data-build="' + project + '"]').click()
  await expect(canvas).toHaveAttribute('data-projects', '1')
  await expect(page.locator('#charter')).toContainText('Ada')
  await page.reload()
  await expect(canvas).toHaveAttribute('data-projects', '1')
  await page.getByRole('button', { name: 'Survey planet' }).click()
  await expect(page.locator('[data-build="road"]')).toBeDisabled()
  await expect(page.locator('[data-build="water"]')).toBeDisabled()
  await expect(page.locator('#charter')).toContainText('Ada')
})

// spec: CITY-RENDER-R013
test('photograph the settlement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/universe-preview/?seed=42&instance=scenery&start=survey')
  await page.getByText('Survey inland').click()
  await page.getByText('Found settlement').click()
  const canvas = page.locator('canvas').first()
  await expect(canvas).toHaveAttribute('data-scale-band', 'Ground site')
  const id = await canvas.getAttribute('data-settlement-id')
  await page.getByRole('button', { name: 'Photo mode' }).click()
  await expect(page.locator('.controls')).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(page.locator('.controls')).toBeVisible()
  await expect(canvas).toHaveAttribute('data-settlement-id', id!)
  expect(Number(await canvas.getAttribute('data-draw-calls'))).toBeLessThan(150)
  expect(Number(await canvas.getAttribute('data-triangles'))).toBeLessThan(250000)
  expect(Number(await canvas.getAttribute('data-triangles'))).toBeGreaterThan(100)
})

// spec: CITY-WORLD-R123
test('choose a new map', async ({ page }) => {
  await page.goto('/universe-preview/?seed=42&instance=roll')
  await page.getByRole('button', { name: 'New map' }).click()
  await page.waitForURL(url => url.searchParams.get('start') === 'survey')
  const query = new URL(page.url()).searchParams
  const seed = query.get('seed')
  expect(seed).toMatch(/^\d+$/)
  expect(seed).not.toBe('42')
  expect(query.get('instance')).toBe('roll')
  const status = page.getByRole('status')
  await expect(status).toContainText('Seed ' + seed + ' · Planet')
  await page.reload()
  await expect(status).toContainText('Seed ' + seed + ' · Planet')
  await page.goBack()
  await expect(status).toContainText('Seed 42 · System')
})

// spec: CITY-RENDER-R018
test('weather follows the calendar', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/universe-preview/?seed=42&instance=forecast&start=survey')
  await page.getByText('Survey coast').click()
  await page.getByText('Found settlement').click()
  const canvas = page.locator('canvas').first()
  await expect(canvas).toHaveAttribute('data-scale-band','Ground site')
  const weather = page.getByRole('combobox', {name:'Weather'})
  const id = await canvas.getAttribute('data-settlement-id')
  const initial = await canvas.getAttribute('data-weather')
  for (const kind of ['rain','fog','snow']) {
    await weather.selectOption(kind)
    await expect(canvas).toHaveAttribute('data-weather',kind)
  }
  await expect(canvas).toHaveAttribute('data-season','winter')
  await weather.selectOption('auto')
  await expect(canvas).toHaveAttribute('data-weather',initial!)
  await expect(canvas).toHaveAttribute('data-season','spring')
  await expect(canvas).toHaveAttribute('data-settlement-id',id!)
})

// spec: CITY-WORLD-R125
test('region journey', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/universe-preview/?seed=42&instance=region&start=survey')
  await page.getByText('Survey inland').click()
  await page.getByText('Found settlement').click()
  await page.locator('[data-build="road"]').click()
  const picker = page.locator('#region')
  await picker.selectOption('all')
  const name = await picker.locator('option').nth(2).innerText()
  await picker.selectOption({index:2})
  await expect(page.locator('#regional-info')).toContainText('residents')
  await page.reload()
  await expect(picker.locator('option').nth(2)).toHaveText(name)
})

// spec: CITY-PLANET-R016
test('drainage journey', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/universe-preview/?seed=42&start=survey')
  const toggle = page.locator('#drainage')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('#runoff')).toContainText('outlets')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed','false')
})

// spec: CITY-WORLD-R126
test('freight journey', async ({page}) => {
  test.setTimeout(60000)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/universe-preview/?seed=42&instance=freight&start=survey')
  await page.getByText('Survey inland').click()
  await page.getByText('Found settlement').click()
  await page.locator('[data-build="road"]').click()
  await page.locator('#freight-open').click()
  await page.locator('#import-food').click()
  await expect(page.locator('#freight-report')).toContainText('Loaded')
  await expect(page.locator('#export-food')).toBeDisabled()
  await expect(page.locator('#export-food')).toBeHidden()
  await page.locator('#freight-day').click()
  await expect(page.locator('#freight-report')).toContainText('In transit')
  await page.reload()
  await page.locator('#freight-open').click()
  await expect(page.locator('#freight-report')).toContainText('In transit')
  for(let i=0;i<3;i++) {
    if ((await page.locator('#freight-report').innerText()).includes('Delivered')) break
    await page.locator('#freight-day').click()
  }
  await expect(page.locator('#freight-report')).toContainText('Delivered')
})

// spec: CITY-WORLD-R127
test('councils journey', async ({page}) => {
  test.setTimeout(60000)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/universe-preview/?seed=42&instance=councils&start=survey')
  await page.getByText('Survey inland').click()
  await page.getByText('Found settlement').click()
  await page.locator('[data-build="road"]').click()
  await page.locator('#towns').click()
  await page.locator('#councils select').first().selectOption('conservation')
  await page.locator('#town-day').click()
  await page.reload()
  await page.locator('#towns').click()
  await expect(page.locator('#councils select').first()).toHaveValue('conservation')
})

// spec: CITY-PLANET-R017
test('erosion journey', async ({page}) => {
  test.setTimeout(120000)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/universe-preview/?seed=42&instance=erosion&start=survey')
  await page.locator('#erode').click()
  await expect(page.locator('#runoff')).toContainText('Epoch 1')
  await page.locator('#restore-bed').click()
  await expect(page.locator('#runoff')).toBeEmpty()
})

// spec: CITY-WORLD-R128
test('goods journey', async ({page}) => {
  test.setTimeout(60000)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/universe-preview/?seed=42&instance=goods&start=survey')
  await page.getByText('Survey inland').click()
  await page.getByText('Found settlement').click()
  await page.locator('[data-build="road"]').click()
  await page.locator('#freight-open').click()
  await page.locator('#commodity').selectOption('timber')
  await page.locator('#export-food').click()
  await expect(page.locator('#freight-report')).toContainText('8 timber')
  await expect(page.locator('#commodity')).toBeDisabled()
})

// spec: CITY-PLANET-R018
test('aircolumn journey', async ({page}) => {
  test.setTimeout(60000)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/universe-preview/?seed=42&instance=aircolumn&start=survey')
  await page.locator('#air-open').click()
  const content=await page.locator('#aircolumn section').innerText()
  await page.locator('#aircolumn select').selectOption({index:0})
  await expect(page.locator('#aircolumn section')).not.toHaveText(content)
})
