/**
 * @file dev.browser.ts
 * @description CITY-PACKAGE-R004: the local development path. `pnpm dev`
 * serves the embed page, `openCity` loads any scenario, and the hot-path proof
 * reads the debug view and replays a recorded run.
 */
// spec: CITY-PACKAGE-R004, CITY-PACKAGE-R004.4, CITY-PACKAGE-R004.5, CITY-PACKAGE-R007.5
import { existsSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import { BUNDLED_SCENARIO_IDS } from '../src/embed/bundledScenarios'
import { openCity } from './support/openCity'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const scenarioFile = (id: string): string => join(ROOT, 'scenarios', `${id}.json`)

// spec: CITY-PACKAGE-R004.4
test('open_city_loads_each_bundled_scenario_by_id', async ({ page }) => {
  // Fifteen page boots on a loaded host.
  test.setTimeout(420_000)
  // An unknown id fails with SCENARIO_NOT_FOUND and mounts no city.
  await expect(openCity(page, { seed: 7, scenario: 'no-such-scenario' })).rejects.toThrow(/^SCENARIO_NOT_FOUND/)
  expect(await page.locator('#city canvas').count()).toBe(0)

  expect(BUNDLED_SCENARIO_IDS).toHaveLength(14)
  expect(BUNDLED_SCENARIO_IDS.filter((id) => !existsSync(scenarioFile(id)))).toEqual([])
  for (const id of BUNDLED_SCENARIO_IDS) {
    const handle = await openCity(page, { seed: 7, scenario: id })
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

  // The outage scenario (CITY-SOURCE-R011.3), the Debug section (CITY-PERF-R011.6) and record/replay (CITY-RUNTIME-R002.7).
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
    await page.goto(`/?seed=7&replay=${encodeURIComponent(`scenarios/${bundlePath.split('/').pop()}`)}`)
    await expect(page.getByText('Matched', { exact: true })).toBeVisible({ timeout: 120_000 })
  } finally {
    rmSync(bundlePath, { force: true })
  }
})

// spec: CITY-PACKAGE-R007.5
test('two_mods_load_in_order_and_a_bad_one_is_refused', async ({ page }) => {
  // The dev page serves the three fixture mods under ?mods=1; the mount loads them before the first frame.
  const handle = await openCity(page, { seed: 7, extra: { mods: '1' } })
  await expect
    .poll(async () => (await handle.getDebug()).mods.entries.length, { timeout: 60_000 })
    .toBe(3)
  const debug = await handle.getDebug()
  // Two Loaded mods in dependency order (mod-b depends on mod-a, so mod-a loads first),
  // and one Failed with MOD_EXECUTABLE: the mod carries a .js file.
  expect(debug.mods.entries).toEqual([
    { id: 'mod-a', status: 'Loaded', refusal: null },
    { id: 'mod-b', status: 'Loaded', refusal: null },
    { id: 'mod-bad', status: 'Failed', refusal: 'MOD_EXECUTABLE' },
  ])
  // The merged items appear in the inventory; the refused mod merges nothing.
  expect(debug.mods.items).toEqual(['item-a1', 'item-b1'])

  // The debug view lists them.
  await page.keyboard.press('F4')
  const debugSection = page.locator('[data-hud-section="debug"]')
  await expect(debugSection).toBeVisible()
  await expect(debugSection).toContainText('mod-a Loaded')
  await expect(debugSection).toContainText('mod-b Loaded')
  await expect(debugSection).toContainText('mod-bad Failed (MOD_EXECUTABLE)')
  await expect(debugSection).toContainText('Merged items: item-a1, item-b1')
})
