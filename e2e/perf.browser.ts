/**
 * @file perf.browser.ts
 * @description CITY-PERF-R011.7: the Debug section shows live values for a
 * selected building of the `outage` scenario.
 */
// spec: CITY-PERF-R011.7
import { expect, test } from '@playwright/test'
import { PROFILES, type ProfileName } from '../src/engine/arch/profiles'
import { animationTrigger } from '../src/engine/core/perf'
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

// spec: CITY-PERF-R014.5
const p95 = (values: number[]): number => [...values].sort((a, b) => a - b)[Math.min(values.length - 1, Math.ceil(0.95 * values.length) - 1)]

for (const [name, throttle] of [['laptop', 1], ['phone', 4]] as [ProfileName, number][]) {
  test(`upstream_budgets_hold_per_profile_${name}`, async ({ page, context }) => {
    test.setTimeout(180_000)
    // The prebuilt physics engine reserves 128 MiB of wasm memory, fixed in its binary, against the 96 MiB of the
    // phone budget: the row's number does not hold today, so the test is expected to fail until the budget or the
    // engine build changes. `test.fail` turns into an error the day it starts to pass.
    test.fail(name === 'phone', 'UPSTREAM_BUDGET_EXCEEDED wasmMemoryMiB: jolt reserves 128 MiB, the phone budget is 96 MiB')
    const budget = PROFILES[name].upstream
    if (throttle > 1) await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: throttle })
    const handle = await openCity(page, { seed: 42, scenario: 'outage', quality: 'low', extra: { profile: name } })
    // the route runs at speed 4 so citizens and vehicles are on the engines; sample getPerf every second
    await handle.dispatch({ type: 'setClock', action: 'speed', speed: 4 })
    const physics: number[] = []
    const crowd: number[] = []
    let memory = 0
    let agents = 0
    let refusals: unknown[] = []
    for (let second = 0; second < 30; second++) {
      await page.waitForTimeout(1000)
      const sample = await handle.getPerf()
      if (second < 3) continue
      physics.push(sample.physicsTickMs)
      crowd.push(sample.crowdTickMs)
      memory = Math.max(memory, sample.wasmMemoryMiB)
      agents = Math.max(agents, sample.crowdAgents)
      refusals = sample.engineRefusals
    }
    expect(refusals, 'both engines started').toEqual([])
    expect(memory, 'the engines are loaded').toBeGreaterThan(0)
    expect(p95(physics), `UPSTREAM_BUDGET_EXCEEDED physicsTickMs on ${name}`).toBeLessThanOrEqual(budget.physicsTickMs)
    expect(p95(crowd), `UPSTREAM_BUDGET_EXCEEDED crowdTickMs on ${name}`).toBeLessThanOrEqual(budget.crowdTickMs)
    expect(memory, `UPSTREAM_BUDGET_EXCEEDED wasmMemoryMiB on ${name}`).toBeLessThanOrEqual(budget.wasmMemoryMiB)
    expect(agents).toBeLessThanOrEqual(budget.crowdAgents)
  })
}

// spec: CITY-PERF-R015
for (const [name, throttle] of [['laptop', 1], ['phone', 4]] as [ProfileName, number][]) {
  test(`skinned_animation_trigger_${name}`, async ({ page, context }) => {
    test.setTimeout(120_000)
    if (throttle > 1) await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: throttle })
    const handle = await openCity(page, { seed: 42, quality: 'low', extra: { profile: name } })
    await handle.dispatch({ type: 'setClock', action: 'speed', speed: 4 })
    let animationMs = 0
    let skinnedVisible = 0
    for (let second = 0; second < 20; second++) {
      await page.waitForTimeout(1000)
      const sample = await handle.getPerf()
      if (second < 3) continue
      animationMs = Math.max(animationMs, sample.animationMs)
      skinnedVisible = Math.max(skinnedVisible, sample.skinnedVisible)
    }
    // Without the shared character rig the city draws placeholders and there is nothing skinned to measure; a zero is not
    // a measurement, so the case skips and says why rather than passing.
    test.skip(skinnedVisible === 0, 'no skinned character was drawn: the shared rig (characters/robot-expressive.glb) is not in this kit build')
    // recorded for the report of the run, and the trigger of the row must not fire
    test.info().annotations.push({ type: 'animation', description: JSON.stringify({ profile: name, animationMs, skinnedVisible }) })
    console.log(`ANIMATION ${JSON.stringify({ profile: name, animationMs, skinnedVisible })}`)
    expect(Number.isFinite(animationMs) && Number.isFinite(skinnedVisible)).toBe(true)
    expect(animationTrigger(name, { animationMs, skinnedVisible }), `measured ${JSON.stringify({ animationMs, skinnedVisible })}`).toBeNull()
  })
}

test('skinned_animation_trigger_fires_on_400_visible_characters', () => {
  expect(animationTrigger('laptop', { animationMs: 0.5, skinnedVisible: 400 })).toMatch(/^ANIMATION_REVISIT .*"skinnedVisible":400/)
  expect(animationTrigger('laptop', { animationMs: 1.6, skinnedVisible: 10 })).toMatch(/^ANIMATION_REVISIT/)
  expect(animationTrigger('phone', { animationMs: 3.9, skinnedVisible: 150 })).toBeNull()
  expect(animationTrigger('phone', { animationMs: 0.1, skinnedVisible: 151 })).toMatch(/^ANIMATION_REVISIT/)
})
