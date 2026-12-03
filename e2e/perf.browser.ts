/**
 * @file perf.browser.ts
 * @description CITY-PERF-R011.7: the Debug section shows live values for a
 * selected building of the `outage` scenario.
 */
// spec: CITY-PERF-R011.7
import { expect, test } from '@playwright/test'
import { openCity } from './support/openCity'

// spec: CITY-PERF-R011.7
test('debug_section_shows_live_values_for_a_selected_building', async ({ page }) => {
  const handle = await openCity(page, { seed: 42, scenario: 'outage', quality: 'low' })
  await page.keyboard.press('F4')
  const section = page.locator('[data-hud-section="debug"]')
  await expect(section).toBeVisible()
  // The critical alert (3 s) sets the subject building on fire.
  await expect.poll(async () => (await handle.getState()).burningBuildingIds.length, { timeout: 60_000 }).toBeGreaterThan(0)
  const burning = (await handle.getState()).burningBuildingIds[0]
  await handle.dispatch({ type: 'setSelected', hit: { kind: 'building', id: burning } })
  // Let the 5 s tick-rate window fill at speed 1.
  await page.waitForTimeout(5500)
  const debug = await handle.getDebug()
  expect(debug.tickRate).toBeGreaterThan(14)
  expect(debug.tickRate).toBeLessThan(26)
  expect(Number.isFinite(debug.workerLag.p50)).toBe(true)
  expect(Number.isFinite(debug.workerLag.p95)).toBe(true)
  const newestAlert = debug.eventLog.find((e: any) => e.kind === 'alert')
  expect(debug.eventLog[0]).toEqual(newestAlert)
  expect(debug.selection).toMatchObject({ id: burning, roleKey: 'records-office', formId: 'records-office' })
  await expect(section).toContainText('Tick rate:')
  await expect(section).toContainText('role records-office')
  await expect(section).toContainText('form records-office')
  await expect(section).toContainText(`#${newestAlert.seq} alert`)
})
