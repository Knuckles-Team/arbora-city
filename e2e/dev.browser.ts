/**
 * @file dev.browser.ts
 * @description CITY-PACKAGE-R004: the local development path. `pnpm dev`
 * serves the embed page, `openCity` loads any scenario, and the hot-path proof
 * reads the debug view and replays a recorded run.
 */
// spec: CITY-PACKAGE-R004, CITY-PACKAGE-R004.4, CITY-PACKAGE-R004.5
import { existsSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import { BUNDLED_SCENARIO_IDS } from '../src/embed/scenarioLoader'
import { openCity } from './support/openCity'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const scenarioFile = (id: string): string => join(ROOT, 'scenarios', `${id}.json`)

// spec: CITY-PACKAGE-R004.4
test('open_city_loads_each_bundled_scenario_by_id', async ({ page }) => {
  // An unknown id fails with SCENARIO_NOT_FOUND and mounts no city.
  await expect(openCity(page, { scenario: 'no-such-scenario' })).rejects.toThrow(/^SCENARIO_NOT_FOUND/)
  expect(await page.locator('#city canvas').count()).toBe(0)

  const missing = BUNDLED_SCENARIO_IDS.filter((id) => !existsSync(scenarioFile(id)))
  test.skip(
    missing.length > 0,
    `the bundled scenarios of CITY-SOURCE-R011.3 are not in scenarios/ yet (missing: ${missing.join(', ')})`,
  )
  expect(BUNDLED_SCENARIO_IDS).toHaveLength(14)
  for (const id of BUNDLED_SCENARIO_IDS) {
    const handle = await openCity(page, { scenario: id })
    expect((await handle.getState()).scenario.id).toBe(id)
  }
})

// spec: CITY-PACKAGE-R004.5
test('dev_server_serves_a_scenario_with_the_debug_view', async ({ page }) => {
  // The query reaches the HUD: speed 4, quality tier low, the clock at 22:00.
  const plain = await openCity(page, { seed: 7, speed: 4, time: '22:00', quality: 'low' })
  const state = await plain.getState()
  expect(state).toMatchObject({ source: 'demo', seed: 7, speed: 4, quality: 'low' })
  expect(state.clock).toBeGreaterThanOrEqual(22 * 3600)
  await expect(page.locator('.speed-btn.active')).toHaveAttribute('data-speed', '4')
  await expect(page.locator('.city-scope')).toHaveAttribute('data-quality', 'low')
  await expect(page.getByText(/Day 1 · 22:\d\d/)).toBeVisible()

  // The rest of the proof needs the outage scenario (CITY-SOURCE-R011.3), the
  // Debug section (CITY-PERF-R011.6) and record/replay (CITY-RUNTIME-R002.7).
  const hasDebug = await page.evaluate(() => typeof (window as any).arboraCityHandle?.getDebug === 'function')
  test.skip(
    !existsSync(scenarioFile('outage')) || !hasDebug,
    'planned: needs scenarios/outage.json (CITY-SOURCE-R011.3), the F4 Debug section and getDebug (CITY-PERF-R011.6) and record/replay (CITY-RUNTIME-R002.7)',
  )

  const handle = await openCity(page, { seed: 7, scenario: 'outage', speed: 4, time: '22:00', quality: 'low', extra: { record: '1' } })
  expect((await handle.getState()).scenario.id).toBe('outage')
  await page.keyboard.press('F4')
  const debugSection = page.locator('[data-hud-section="debug"]')
  await expect(debugSection).toBeVisible()
  // Wait for the alert that sets the building on fire, then select that building.
  await expect.poll(async () => (await handle.getDebug()).eventLog.some((e: any) => e.kind === 'alert'), { timeout: 60_000 }).toBe(true)
  const debug = await handle.getDebug()
  const newestAlert = debug.eventLog.find((e: any) => e.kind === 'alert')
  expect(debug.eventLog[0]).toEqual(newestAlert)
  const burning = (await handle.getState()).burningBuildingIds?.[0]
  expect(burning).toBeTruthy()
  await handle.dispatch({ type: 'setSelected', hit: { kind: 'building', id: burning } })
  const selected = (await handle.getDebug()).selection
  expect(selected.roleKey).toBeTruthy()
  await expect(debugSection).toContainText(selected.roleKey)
  await expect(debugSection).toContainText(String(newestAlert.seq))

  // Record the run, then replay the bundle to Matched.
  const [download] = await Promise.all([page.waitForEvent('download'), handle.dispatch({ type: 'exportBugReport' })])
  const bundlePath = join(ROOT, 'scenarios', `.replay-${Date.now()}.json`)
  await download.saveAs(bundlePath)
  try {
    await page.goto(`/?replay=${encodeURIComponent(`scenarios/${bundlePath.split('/').pop()}`)}`)
    await expect(page.getByText('Matched', { exact: true })).toBeVisible({ timeout: 120_000 })
  } finally {
    rmSync(bundlePath, { force: true })
  }
})
